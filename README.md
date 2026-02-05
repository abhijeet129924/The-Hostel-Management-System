# Hostel Management System

## Overview
The Hostel Management System is a web application designed to facilitate the management of hostel operations for both administrators and students. The system allows students to register, log in, apply for rooms, and view their application status, while administrators can manage student records and allocate rooms.

## Project Structure
```
hostel-management-system
├── backend
│   ├── app.py
│   ├── config.py
│   ├── requirements.txt
│   ├── models
│   │   ├── __init__.py
│   │   ├── student.py
│   │   └── admin.py
│   ├── routes
│   │   ├── __init__.py
│   │   ├── student_routes.py
│   │   └── admin_routes.py
│   ├── controllers
│   │   ├── __init__.py
│   │   ├── student_controller.py
│   │   └── admin_controller.py
│   └── database
│       ├── __init__.py
│       └── db_connection.py
├── frontend
│   ├── index.html
│   ├── css
│   │   ├── style.css
│   │   └── responsive.css
│   ├── js
│   │   ├── app.js
│   │   ├── student.js
│   │   └── admin.js
│   ├── pages
│   │   ├── student_dashboard.html
│   │   ├── admin_dashboard.html
│   │   ├── login.html
│   │   └── register.html
│   └── assets
├── README.md
└── .gitignore
```

## Features
- **Student Functionality:**
  - Registration and login
  - Room application submission
  - Dashboard to view profile and application status

- **Admin Functionality:**
  - Manage student records
  - Allocate rooms to students
  - View and manage room availability

## Technologies Used
- **Backend:** Python with Flask
- **Database:** MySQL
- **Frontend:** HTML, CSS, JavaScript

## Setup Instructions
1. Clone the repository:
   ```
   git clone <repository-url>
   cd hostel-management-system
   ```

2. Navigate to the backend directory and install the required packages:
   ```
   cd backend
   pip install -r requirements.txt
   ```

3. Set up the MySQL database and update the database connection details in `config.py`.

4. Run the Flask application:
   ```
   python app.py
   ```

5. Open your browser and navigate to `http://localhost:5000` to access the application.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License.