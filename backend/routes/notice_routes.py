from flask import Blueprint, request, jsonify
from backend.database.db_connection import get_db
from backend.models.notice import Notice

notice_routes = Blueprint('notice_routes', __name__)

@notice_routes.route('/notices', methods=['GET'])
def get_notices():
    db = next(get_db())
    try:
        notices = db.query(Notice).order_by(Notice.created_at.desc()).all()
        return jsonify([n.to_dict() for n in notices]), 200
    finally:
        db.close()

@notice_routes.route('/admin/notice', methods=['POST'])
def create_notice():
    data = request.get_json()
    message = data.get('message')
    
    if not message:
        return jsonify({'message': 'Message content is required'}), 400
        
    db = next(get_db())
    try:
        new_notice = Notice(message=message)
        db.add(new_notice)
        db.commit()
        return jsonify({'message': 'Notice posted successfully', 'notice': new_notice.to_dict()}), 201
    except Exception as e:
        db.rollback()
        return jsonify({'message': str(e)}), 500
    finally:
        db.close()

@notice_routes.route('/admin/notice/<int:notice_id>', methods=['DELETE'])
def delete_notice(notice_id):
    db = next(get_db())
    try:
        notice = db.query(Notice).filter(Notice.id == notice_id).first()
        if not notice:
            return jsonify({'message': 'Notice not found'}), 404
            
        db.delete(notice)
        db.commit()
        return jsonify({'message': 'Notice deleted successfully'}), 200
    finally:
        db.close()