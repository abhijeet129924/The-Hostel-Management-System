from flask import request, jsonify
from backend.models.student import Student
from backend.database.db_connection import get_db

class AdminController:
    @staticmethod
    def get_all_students():
        db = next(get_db())
        try:
            students = db.query(Student).all()
            return jsonify([student.to_dict() for student in students])
        finally:
            db.close()

    @staticmethod
    def allocate_room(student_id, room_number):
        return jsonify(Student.apply_room(student_id, room_number))

    @staticmethod
    def delete_student(student_id):
        db = next(get_db())
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            if student:
                db.delete(student)
                db.commit()
                return jsonify({"message": "Student deleted successfully!"})
            return jsonify({"message": "Student not found"}), 404
        finally:
            db.close()