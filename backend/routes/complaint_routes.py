from flask import Blueprint, request, jsonify
from backend.database.db_connection import get_db
from backend.models.complaint import Complaint

complaint_bp = Blueprint('complaint_bp', __name__)

@complaint_bp.route('/api/student/complaint', methods=['POST'])
def register_complaint():
    data = request.get_json()
    student_id = data.get('student_id')
    subject = data.get('subject')
    description = data.get('description')

    if not all([student_id, subject, description]):
        return jsonify({'message': 'Missing required fields'}), 400

    db = next(get_db())
    try:
        new_complaint = Complaint(
            student_id=student_id,
            subject=subject,
            description=description
        )
        db.add(new_complaint)
        db.commit()
        return jsonify({'message': 'Complaint submitted successfully'}), 201
    except Exception as e:
        db.rollback()
        return jsonify({'message': str(e)}), 500
    finally:
        db.close()

@complaint_bp.route('/api/admin/complaints', methods=['GET'])
def get_complaints():
    db = next(get_db())
    try:
        complaints = db.query(Complaint).all()
        # Return list of complaints
        return jsonify([c.to_dict() for c in complaints]), 200
    finally:
        db.close()