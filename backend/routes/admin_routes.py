from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash
from backend.controllers.admin_controller import AdminController
from backend.database.db_connection import get_db
from backend.models.complaint import Complaint
from backend.models.student import Student
from backend.models.admin import Admin

admin_routes = Blueprint('admin_routes', __name__)

@admin_routes.route('/students', methods=['GET'])
def get_all_students():
    return AdminController.get_all_students()

@admin_routes.route('/students/<int:student_id>', methods=['DELETE'])
def delete_student(student_id):
    return AdminController.delete_student(student_id)

@admin_routes.route('/allocate_room', methods=['POST'])
def allocate_room():
    data = request.get_json()
    return AdminController.allocate_room(data.get('student_id'), data.get('room_number'))

@admin_routes.route('/complaints', methods=['GET'])
def get_complaints():
    db = next(get_db())
    try:
        # Join Complaint and Student to get name and room number
        results = db.query(Complaint, Student).join(Student, Complaint.student_id == Student.id).all()
        
        complaints_data = []
        for complaint, student in results:
            c_dict = complaint.to_dict()
            c_dict['student_name'] = student.name
            c_dict['room_number'] = student.room_number
            complaints_data.append(c_dict)
            
        return jsonify(complaints_data), 200
    finally:
        db.close()

@admin_routes.route('/complaints/<int:complaint_id>', methods=['DELETE'])
def delete_complaint(complaint_id):
    db = next(get_db())
    try:
        complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
        if not complaint:
            return jsonify({'message': 'Complaint not found'}), 404
        
        db.delete(complaint)
        db.commit()
        return jsonify({'message': 'Complaint deleted successfully'}), 200
    finally:
        db.close()

@admin_routes.route('/create_admin', methods=['POST'])
def create_admin():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not all([name, email, password]):
        return jsonify({'message': 'Missing required fields'}), 400

    db = next(get_db())
    try:
        # Enforce Max 3 Admins Limit
        admin_count = db.query(Admin).count()
        if admin_count >= 3:
            return jsonify({'message': 'Admin limit reached. Maximum 3 admins allowed.'}), 403

        if db.query(Admin).filter(Admin.email == email).first():
            return jsonify({'message': 'Admin with this email already exists'}), 409

        hashed_password = generate_password_hash(password)
        new_admin = Admin(name=name, email=email, password=hashed_password)
        db.add(new_admin)
        db.commit()
        return jsonify({'message': 'Admin created successfully'}), 201
    except Exception as e:
        db.rollback()
        return jsonify({'message': str(e)}), 500
    finally:
        db.close()