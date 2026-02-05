// This file contains JavaScript functions specific to student operations, such as form validation and AJAX requests for student-related actions.

function handleStudentSecurity() {
    const userType = sessionStorage.getItem('userType');
    const currentPage = window.location.pathname;

    // If on Student Dashboard, ensure user is a student
    if (currentPage.includes('student_dashboard.html')) {
        if (userType !== 'student') {
            alert("Access Denied: You are not authorized to view this page.");
            // Use .replace() to prevent the user from clicking "back" to a cached page.
            window.location.replace("login.html");
            return false; // Indicate that execution should stop
        }
    }
    return true; // Indicate that it's safe to proceed
}

// This event listener handles back-button navigation to cached pages.
// It re-runs the security check to ensure a logged-out user can't see the dashboard.
window.addEventListener('pageshow', function(event) {
    if (event.persisted) {
        handleStudentSecurity();
    }
});

document.addEventListener("DOMContentLoaded", function() {
    // Run security check on initial page load. If it fails, stop script execution.
    if (!handleStudentSecurity()) return;

    const currentPage = window.location.pathname;
    const registrationForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");
    const profileInfoDiv = document.getElementById("profile-info");
    const profileIcon = document.getElementById("profileIcon");
    const profileDropdown = document.getElementById("profileDropdown");
    const logoutBtn = document.getElementById("studentLogout");

    if (registrationForm) {
        registrationForm.addEventListener("submit", function(event) {
            event.preventDefault();
            validateRegistrationForm();
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", function(event) {
            event.preventDefault();
            validateLoginForm();
        });
    }

    // Load profile data immediately if on the dashboard
    if (profileInfoDiv) {
        displayStudentProfile();
    }
    
    if (currentPage.includes('student_dashboard.html')) {
        initializeStudentDashboard();
        fetchNotices();
    }

    // Toggle Profile Dropdown
    if (profileIcon && profileDropdown) {
        profileIcon.addEventListener("click", function(e) {
            e.stopPropagation(); // Prevent event from bubbling up
            profileDropdown.classList.toggle("active");
        });

        // Close dropdown when clicking outside
        document.addEventListener("click", function(e) {
            if (!profileIcon.contains(e.target) && !profileDropdown.contains(e.target)) {
                profileDropdown.classList.remove("active");
            }
        });
    }

    // Handle Student Logout
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function() {
            sessionStorage.clear();
            window.location.href = "login.html";
        });
    }

    // Tab Switching Logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    if (tabBtns.length > 0) {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons and contents
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                // Add active class to clicked button and corresponding content
                btn.classList.add('active');
                const tabId = btn.getAttribute('data-tab');
                const content = document.getElementById(tabId);
                if (content) {
                    content.classList.add('active');
                }
            });
        });
    }

    // Handle Complaint Form Submission
    const complaintForm = document.getElementById('complaintForm');
    if (complaintForm) {
        complaintForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const subject = document.getElementById('complaintSubject').value;
            const description = document.getElementById('complaintDescription').value;
            
            // Get student ID from session storage
            const profileData = sessionStorage.getItem('studentProfile');
            let studentId = null;
            if (profileData) {
                try { studentId = JSON.parse(profileData).id; } catch(e) {}
            }

            if (!studentId) {
                alert("Error: Could not identify student. Please log in again.");
                return;
            }

            fetch('/api/student/complaint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ student_id: studentId, subject: subject, description: description })
            })
            .then(response => {
                if (!response.ok) {
                    // Handle HTTP errors (e.g., 404, 500)
                    return response.text().then(text => { throw new Error(text || response.statusText) });
                }
                return response.json();
            })
            .then(data => {
                alert(data.message || 'Complaint submitted successfully!');
                complaintForm.reset();
            })
            .catch(error => {
                console.error('Error submitting complaint:', error);
                // Try to parse the error message if it's JSON string
                let msg = error.message;
                try {
                    msg = JSON.parse(error.message).message || msg;
                } catch(e) {}
                alert('Failed to submit complaint: ' + msg);
            });
        });
    }
});

function validateRegistrationForm() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const password = document.getElementById("password").value;
    const course = document.getElementById("course").value;
    const year = document.getElementById("year").value;
    const address = document.getElementById("address").value;

    if (!name || !email || !password || !phone || !course || !year || !address) {
        alert("All fields are required!");
        return;
    }

    const data = { name, email, phone, password, course, year, address };

    fetch('/api/student/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (response.status !== 201) {
            return response.json().then(err => { throw new Error(err.message || 'Registration failed') });
        }
        return response.json();
    })
    .then(data => {
        alert(data.message || "Registration successful!");
        window.location.href = "/pages/login.html";
    })
    .catch(error => {
        alert(`Registration failed: ${error.message}`);
    });
}

function validateLoginForm() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        alert("Both fields are required!");
        return;
    }

    fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    })
    .then(response => {
        if (!response.ok) {
            // Try to parse error message from backend, otherwise throw generic error
            return response.json().then(err => { throw new Error(err.message || 'Login failed. Please check your credentials.') });
        }
        return response.json();
    })
    .then(response => {
        // Show success notification
        if (document.body) {
            const notification = document.createElement("div");
            notification.textContent = "Login successful";
            notification.className = "notification-toast";
            document.body.appendChild(notification);
        }

        // Redirect after a short delay
        setTimeout(() => {
            if (response.user_type === 'admin') {
                sessionStorage.setItem('userType', 'admin');
                sessionStorage.setItem('adminProfile', JSON.stringify(response.user));
                window.location.href = "/pages/admin_dashboard.html";
            } else {
                sessionStorage.setItem('userType', 'student');
                sessionStorage.setItem('studentProfile', JSON.stringify(response.user));
                window.location.href = "/pages/student_dashboard.html";
            }
        }, 1500);
    })
    .catch(error => {
        alert(error.message);
    });
}

function displayStudentProfile() {
    const profileData = sessionStorage.getItem('studentProfile');
    const profileInfoDiv = document.getElementById('profile-info');
    const profileIcon = document.getElementById('profileIcon');
    const welcomeMessage = document.getElementById('welcome-message');

    if (!profileInfoDiv) {
        return; // Exit if the profile element doesn't exist
    }

    let student;
    try {
        // Ensure profileData is a non-empty string before parsing
        if (profileData) {
            student = JSON.parse(profileData);
        }
    } catch (e) {
        console.error("Failed to parse student profile data from session storage:", e);
        student = null; // Ensure student is null if parsing fails
    }

    if (student && typeof student === 'object') {
        // Populate the profile-info div with the student's data
        profileInfoDiv.innerHTML = `
            <p><strong>Student ID:</strong> ${student.id || 'N/A'}</p>
            <p><strong>Name:</strong> ${student.name || 'N/A'}</p>
            <p><strong>Email:</strong> ${student.email || 'N/A'}</p>
            <p><strong>Phone:</strong> ${student.phone || 'N/A'}</p>
            <p><strong>Course:</strong> ${student.course || 'N/A'}</p>
            <p><strong>Year of Admission:</strong> ${student.year || 'N/A'}</p>
            <p><strong>Address:</strong> ${student.address || 'N/A'}</p>
            <p><strong>Room Number:</strong> ${student.room_number || 'Not Assigned'}</p>
        `;

        // Set the profile circle initial
        if (profileIcon && student.name) {
            profileIcon.textContent = student.name.charAt(0).toUpperCase();
        }

        // Update welcome message with student name
        if (welcomeMessage && student.name) {
            welcomeMessage.textContent = `Welcome ${student.name}`;
            welcomeMessage.insertAdjacentHTML('afterend', '<p style="color: #4b5563; margin-top: 5px; font-size: 1.1rem;">Welcome to your room.</p>');
        }

        // Fetch and display roommates
        if (student.id) {
            fetchRoommates(student.id);
        }
    } else {
        // If no data is found or it's invalid, prompt the user to log in again
        profileInfoDiv.innerHTML = '<p>Could not load your profile data. Please <a href="login.html">log in</a> again.</p>';
    }
}

function fetchRoommates(studentId) {
    fetch(`/api/student/roommates/${studentId}`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('roommatesTableBody');
            if (tbody) {
                tbody.innerHTML = '';
                if (data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="2" style="padding: 8px;">No roommates found or room not assigned.</td></tr>';
                } else {
                    data.forEach(mate => {
                        const row = `<tr>
                            <td>${mate.name}</td>
                            <td>${mate.room_number}</td>
                        </tr>`;
                        tbody.innerHTML += row;
                    });
                }
            }
        })
        .catch(err => console.error('Error fetching roommates:', err));
}

function fetchNotices() {
    fetch('/api/notices')
        .then(response => response.json())
        .then(data => {
            let noticeContainer = document.getElementById('notice-board-content');
            
            // If container is missing, try to initialize dashboard first
            if (!noticeContainer) {
                initializeStudentDashboard();
                noticeContainer = document.getElementById('notice-board-content');
            }

            if (noticeContainer) {
                noticeContainer.innerHTML = '';
                if (Array.isArray(data)) {
                    if (data.length === 0) {
                        noticeContainer.innerHTML = '<p>No new notices.</p>';
                    } else {
                        data.forEach(notice => {
                            const div = document.createElement('div');
                            div.className = 'notice-item';
                            div.innerHTML = `
                                <p class="notice-date">${notice.created_at}</p>
                                <p class="notice-message">${notice.message}</p>
                            `;
                            noticeContainer.appendChild(div);
                        });
                    }
                }
            }
        })
        .catch(err => console.error('Error fetching notices:', err));
}

function initializeStudentDashboard() {
    const container = document.querySelector('.container');
    if (!container) return;

    // Check if sections already exist to avoid duplication
    if (document.getElementById('dashboard-sections')) return;

    const dashboardHTML = `
        <div id="dashboard-sections">
            <section class="card" id="notice-board">
                <h2>📢 Notice Board</h2>
                <div id="notice-board-content" style="max-height: 200px; overflow-y: auto;">
                    <p>Loading notices...</p>
                </div>
            </section>

            <div class="info-grid">
                <section class="card">
                    <h2>Facilities Information</h2>
                    <ul class="custom-list facilities-list">
                        <li><strong>Accommodation:</strong> Bed, Table, Chair, Cupboard.</li>
                        <li><strong>Utilities:</strong> 24/7 Water, RO Drinking Water, Hot Water.</li>
                        <li><strong>Mess:</strong> Hygienic nutritious meals.</li>
                        <li><strong>Services:</strong> Daily housekeeping.</li>
                    </ul>
                </section>

                <section class="card">
                    <h2>Rules & Regulations</h2>
                    <ul class="custom-list rules-list">
                        <li><strong>No Ragging:</strong> Strictly prohibited.</li>
                        <li><strong>No Smoking/Alcohol:</strong> Strictly banned.</li>
                        <li><strong>Curfew:</strong> 10:00 PM.</li>
                        <li><strong>Visitors:</strong> Not allowed in rooms.</li>
                    </ul>
                </section>
            </div>

            <div class="info-grid">
                <section class="card">
                    <h2>Register Complaint</h2>
                    <form id="complaintForm">
                        <div class="form-group">
                            <label>Subject</label>
                            <input type="text" id="complaintSubject" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <textarea id="complaintDescription" class="form-control" rows="3" required></textarea>
                        </div>
                        <button type="submit" class="btn-primary">Submit Complaint</button>
                    </form>
                </section>

                <section class="card">
                    <h2>Contact & Support</h2>
                    <p class="contact-item"><strong>📍 Address:</strong> Sangola Mahavidyalaya, Kadlas Road, Sangola.</p>
                    <p class="contact-item"><strong>📞 Phone:</strong> (02187) 220508</p>
                    <p class="contact-item"><strong>📧 Email:</strong> prinscsgl@gmail.com</p>
                </section>
            </div>
        </div>
    `;

    // Append to container
    container.insertAdjacentHTML('beforeend', dashboardHTML);
}