from flask import request, jsonify
from werkzeug.security import generate_password_hash
from backend.models.student import Student
from backend.models.complaint import Complaint
from backend.database.db_connection import get_db

class StudentController:
    @staticmethod
    def register_student():
        data = request.get_json()
        required_fields = ['name', 'email', 'phone', 'password', 'course', 'year', 'address']
        if not data or not all(field in data for field in required_fields):
            return jsonify({"message": "Missing required fields"}), 400

        db = next(get_db())
        try:
            if db.query(Student).filter(Student.email == data['email']).first():
                return jsonify({"message": "Student with this email already exists"}), 409

            # Validate and convert year to integer
            try:
                year_val = int(data['year'])
            except (ValueError, TypeError):
                return jsonify({"message": "Year must be a valid number."}), 400

            # Note: Passwords should be hashed in a real application.
            hashed_password = generate_password_hash(data['password'])
            
            new_student = Student(
                name=data['name'],
                email=data['email'],
                phone=data['phone'],
                password=hashed_password,
                course=data['course'],
                year=year_val,
                address=data['address']
            )
            db.add(new_student)
            db.commit()
            db.refresh(new_student)
            return jsonify({"message": "Student registered successfully", "student": new_student.to_dict()}), 201
        except Exception as e:
            # Rollback in case of any error during the transaction
            db.rollback()
            print(f"Registration Error: {e}")
            # In a real app, you should log the error `e`
            return jsonify({"message": f"Internal error: {str(e)}"}), 500
        finally:
            db.close()

    @staticmethod
    def apply_for_room():
        data = request.get_json()
        student_id = data.get('student_id')
        room_number = data.get('room_number')
        if not student_id or not room_number:
            return jsonify({"message": "student_id and room_number are required"}), 400
        result = Student.apply_room(student_id, room_number)
        return jsonify(result), 200

    @staticmethod
    def get_student_profile(student_id):
        student_dict = Student.get_by_id(student_id)
        if student_dict:
            return jsonify(student_dict), 200
        return jsonify({"message": "Student not found"}), 404

    @staticmethod
    def get_roommates(student_id):
        db = next(get_db())
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student or not student.room_number:
                return jsonify([]), 200
            
            roommates = db.query(Student).filter(Student.room_number == student.room_number).all()
            # Return list of {name, room_number}
            result = [{"name": s.name, "room_number": s.room_number} for s in roommates]
            return jsonify(result), 200
        finally:
            db.close()

    @staticmethod
    def register_complaint():
        data = request.get_json()
        student_id = data.get('student_id')
        subject = data.get('subject')
        description = data.get('description')

        if not all([student_id, subject, description]):
            return jsonify({'message': 'Missing required fields'}), 400

        db = next(get_db())
        try:
            new_complaint = Complaint(student_id=student_id, subject=subject, description=description)
            db.add(new_complaint)
            db.commit()
            return jsonify({'message': 'Complaint submitted successfully'}), 201
        except Exception as e:
            db.rollback()
            return jsonify({'message': str(e)}), 500
        finally:
            db.close()