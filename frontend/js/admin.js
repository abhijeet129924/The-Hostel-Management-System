// admin.js

function handleAdminSecurity() {
    const userType = sessionStorage.getItem('userType');
    // Ensure user is an admin for any admin page
    if (userType !== 'admin') {
        alert("Access Denied: You are not authorized to view this page.");
        // Use .replace() to prevent the user from clicking "back" to a cached page.
        window.location.replace("login.html");
        return false; // Indicate that execution should stop
    }
    return true; // Indicate that it's safe to proceed
}

// This event listener handles back-button navigation to cached pages.
window.addEventListener('pageshow', function(event) {
    if (event.persisted) {
        handleAdminSecurity();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    // Run security check on initial page load. If it fails, stop script execution.
    if (!handleAdminSecurity()) return;

    // Update Welcome Message
    const welcomeHeader = document.querySelector('h1');
    if (welcomeHeader) {
        welcomeHeader.textContent = 'Welcome Administrator';
    }

    // Remove any Student Dashboard links/buttons
    document.querySelectorAll('a, button').forEach(el => {
        if ((el.href && el.href.includes('student_dashboard.html')) || 
            el.textContent.toLowerCase().includes('student dashboard')) {
            el.remove();
        }
    });

    // Function to fetch and display student data
    function fetchStudents() {
        fetch('/api/admin/students')
            .then(response => response.json())
            .then(data => {
                const studentTable = document.getElementById('studentTable');
                
                // Dynamically fix table headers to match the data columns
                const table = studentTable.closest('table');
                if (table) {
                    let thead = table.querySelector('thead');
                    if (!thead) {
                        thead = document.createElement('thead');
                        table.prepend(thead);
                    }
                    // Ensure headers match: ID, Name, Email, Phone, Room No, Action
                    thead.innerHTML = `
                        <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Room No</th><th>Action</th></tr>
                    `;
                }

                studentTable.innerHTML = '';
                data.forEach(student => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${student.id}</td>
                        <td>${student.name}</td>
                        <td>${student.email}</td>
                        <td>${student.phone}</td>
                        <td>${student.room_number || 'N/A'}</td>
                        <td>
                            <button data-id="${student.id}" class="btn-danger btn-delete-student">Delete</button>
                        </td>
                    `;
                    studentTable.appendChild(row);
                });
            })
            .catch(error => console.error('Error fetching students:', error));
    }

    // Function to delete a student (no longer on window)
    function deleteStudent(studentId) {
        fetch(`/api/students/${studentId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (response.ok) {
                fetchStudents(); // Refresh the student list
            } else {
                console.error('Error deleting student:', response.statusText);
            }
        })
        .catch(error => console.error('Error:', error));
    };

    // Function to delete a complaint (no longer on window)
    function deleteComplaint(complaintId) {
        fetch(`/api/admin/complaints/${complaintId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (response.ok) {
                fetchComplaints(); // Refresh the complaints list
            } else {
                alert('Failed to delete complaint');
            }
        })
        .catch(error => console.error('Error:', error));
    };

    // Function to delete a notice (no longer on window)
    function deleteNotice(id) {
        fetch(`/api/admin/notice/${id}`, { method: 'DELETE' })
        .then(res => {
            if(res.ok) {
                fetchAdminNotices(); // Refresh the list
            } else {
                alert("Failed to delete notice");
            }
        });
    };

    // Centralized event listener for delete buttons
    document.querySelector('main')?.addEventListener('click', function(e) {
        const target = e.target;
        if (target.matches('.btn-delete-student')) {
            const studentId = target.dataset.id;
            if (confirm(`Are you sure you want to delete student #${studentId}?`)) deleteStudent(studentId);
        }
        if (target.matches('.btn-delete-complaint')) {
            const complaintId = target.dataset.id;
            if (confirm(`Are you sure you want to delete complaint #${complaintId}?`)) deleteComplaint(complaintId);
        }
        if (target.matches('.btn-delete-notice')) {
            const noticeId = target.dataset.id;
            if (confirm(`Are you sure you want to delete notice #${noticeId}?`)) deleteNotice(noticeId);
        }
    });

    // Initial fetch of student data
    fetchStudents();

    // Function to setup Admin Profile UI dynamically
    function setupAdminProfile() {
        const header = document.querySelector('header');
        if (!header) return;

        // Remove any existing logout button to avoid duplicates
        const existingLogout = document.getElementById('adminLogout');
        if (existingLogout) existingLogout.remove();

        // Get Admin Details from Session
        const adminProfile = JSON.parse(sessionStorage.getItem('adminProfile') || '{}');
        const adminName = adminProfile.name || 'Administrator';
        const adminEmail = adminProfile.email || 'admin@hostel.com';

        // Create Profile HTML
        const profileContainer = document.createElement('div');
        profileContainer.className = 'profile-container';
        profileContainer.innerHTML = `
            <div class="profile-circle" id="adminProfileIcon">${adminName.charAt(0).toUpperCase()}</div>
            <div class="profile-dropdown" id="adminProfileDropdown">
                <h3>Admin Profile</h3>
                <div id="admin-profile-info">
                    <p><strong>Name:</strong> ${adminName}</p>
                    <p><strong>Email:</strong> ${adminEmail}</p>
                </div>
                <button id="adminLogout" class="logout-btn">Logout</button>
            </div>
        `;
        header.appendChild(profileContainer);

        // Add Event Listeners
        const profileIcon = document.getElementById('adminProfileIcon');
        const profileDropdown = document.getElementById('adminProfileDropdown');
        const logoutBtn = document.getElementById('adminLogout');

        if (profileIcon && profileDropdown) {
            profileIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                profileDropdown.classList.toggle('active');
            });
            document.addEventListener('click', (e) => {
                if (!profileIcon.contains(e.target) && !profileDropdown.contains(e.target)) {
                    profileDropdown.classList.remove('active');
                }
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                sessionStorage.clear();
                window.location.href = 'login.html';
            });
        }
    }

    // Initialize Admin Profile
    setupAdminProfile();

    // Handle Allocate Room Button Toggle
    const allocateBtn = document.getElementById('allocate-room');
    const allocationForm = document.getElementById('allocation-form');
    
    if (allocateBtn && allocationForm) {
        allocateBtn.addEventListener('click', function() {
            // Toggle visibility
            allocationForm.style.display = allocationForm.style.display === 'none' ? 'block' : 'none';
        });
    }

    // Handle Allocation Submission
    const submitAllocationBtn = document.getElementById('submit-allocation');
    if (submitAllocationBtn) {
        submitAllocationBtn.addEventListener('click', function() {
            const studentId = document.getElementById('alloc-student-id').value;
            const roomNumber = document.getElementById('alloc-room-number').value;

            if (!studentId || !roomNumber) {
                alert('Please enter both Student ID and Room Number.');
                return;
            }

            fetch('/api/admin/allocate_room', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ student_id: studentId, room_number: roomNumber })
            })
            .then(response => response.json())
            .then(data => {
                alert(data.message);
                if (data.message.toLowerCase().includes('successful')) {
                    // Clear inputs and hide form
                    document.getElementById('alloc-student-id').value = '';
                    document.getElementById('alloc-room-number').value = '';
                    allocationForm.style.display = 'none';
                    fetchStudents(); // Refresh list
                }
            })
            .catch(error => console.error('Error allocating room:', error));
        });
    }

    // Function to fetch and display complaints
    function fetchComplaints() {
        fetch('/api/admin/complaints')
            .then(response => response.json())
            .then(data => {
                // Check if complaint section exists, if not create it
                let complaintSection = document.getElementById('complaint-section');
                if (!complaintSection) {
                    const main = document.querySelector('main') || document.body;
                    complaintSection = document.createElement('div');
                    complaintSection.id = 'complaint-section';
                    complaintSection.className = 'card'; // Assuming 'card' class exists from css
                    complaintSection.style.marginTop = '20px';
                    complaintSection.innerHTML = `
                        <h3>Student Complaints</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th style="padding: 8px;">Student Name</th>
                                    <th style="padding: 8px;">Room No</th>
                                    <th style="padding: 8px;">Subject</th>
                                    <th style="padding: 8px;">Description</th>
                                    <th style="padding: 8px;">Action</th>
                                </tr>
                            </thead>
                            <tbody id="complaintsTableBody"></tbody>
                        </table>
                    `;
                    main.appendChild(complaintSection);
                }

                const tbody = document.getElementById('complaintsTableBody');
                tbody.innerHTML = '';
                if (data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No complaints found.</td></tr>';
                } else {
                    data.forEach(complaint => {
                        const row = `<tr>
                            <td>${complaint.student_name}</td>
                            <td>${complaint.room_number || 'N/A'}</td>
                            <td>${complaint.subject}</td>
                            <td>${complaint.description}</td>
                            <td>
                                <button data-id="${complaint.id}" class="btn-danger btn-delete-complaint">Delete</button>
                            </td>
                        </tr>`;
                        tbody.innerHTML += row;
                    });
                }
            })
            .catch(error => console.error('Error fetching complaints:', error));
    }

    // Fetch complaints on load
    fetchComplaints();

    // --- Notice Management ---
    function setupNoticeSection() {
        const main = document.querySelector('main') || document.body;
        const noticeSection = document.createElement('div');
        noticeSection.className = 'card';
        noticeSection.innerHTML = `
            <h3>Manage Notices</h3>
            <div class="form-group">
                <textarea id="noticeMessage" class="form-control" placeholder="Enter notice message..." rows="2"></textarea>
                <button id="postNoticeBtn" class="btn-primary" style="margin-top:10px;">Post Notice</button>
            </div>
            <div id="adminNoticeList" style="margin-top: 20px; border-top: 1px solid #eee; padding-top: 15px;">
                <!-- Notices list will be loaded here -->
            </div>
        `;
        main.appendChild(noticeSection);

        const postBtn = document.getElementById('postNoticeBtn');
        if(postBtn) {
            postBtn.addEventListener('click', function() {
                const message = document.getElementById('noticeMessage').value;
                if (!message) return alert("Message cannot be empty");

                fetch('/api/admin/notice', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({message})
                })
                .then(res => res.json())
                .then(data => {
                    alert(data.message);
                    document.getElementById('noticeMessage').value = '';
                    fetchAdminNotices(); // Refresh the list
                });
            });
        }
        fetchAdminNotices();
    }

    function fetchAdminNotices() {
        fetch('/api/notices')
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById('adminNoticeList');
            if(!container) return;
            
            if(data.length === 0) {
                container.innerHTML = '<p>No active notices.</p>';
                return;
            }

            let html = '<ul style="list-style:none; padding:0;">';
            data.forEach(notice => {
                html += `
                    <li style="display:flex; justify-content:space-between; align-items:center; padding: 10px 0; border-bottom: 1px solid #f3f4f6;">
                        <div>
                            <div style="font-weight:500;">${notice.message}</div>
                            <div style="font-size:0.8em; color:#6b7280;">${notice.created_at}</div>
                        </div>
                        <button data-id="${notice.id}" class="btn-danger btn-delete-notice">Delete</button>
                    </li>
                `;
            });
            html += '</ul>';
            container.innerHTML = html;
        });
    }

    setupNoticeSection();
});