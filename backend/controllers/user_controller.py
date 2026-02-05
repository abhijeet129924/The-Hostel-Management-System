from flask import request, jsonify
from werkzeug.security import check_password_hash
from backend.models.student import Student
from backend.models.admin import Admin
from backend.database.db_connection import get_db

class UserController:
    @staticmethod
    def login():
        data = request.get_json()
        
        if not data or not data.get('email') or not data.get('password'):
            return jsonify({"message": "Email and password are required"}), 400

        email = data['email']
        password = data['password']

        db = next(get_db())
        try:
            # Check if the user is a student
            # Note: Passwords should be verified using a hashing library (e.g., werkzeug, passlib)
            student = db.query(Student).filter_by(email=email).first()
            if student and check_password_hash(student.password, password):
                return jsonify({"message": "Login successful", "user_type": "student", "user": student.to_dict()}), 200

            # Check if the user is an admin
            admin = db.query(Admin).filter_by(email=email).first()
            if admin and check_password_hash(admin.password, password):
                return jsonify({"message": "Login successful", "user_type": "admin", "user": admin.to_dict()}), 200
        finally:
            db.close()

        return jsonify({"message": "Invalid credentials"}), 401