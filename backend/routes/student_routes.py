from flask import Blueprint
from backend.controllers.student_controller import StudentController

student_routes = Blueprint('student_routes', __name__)

@student_routes.route('/register', methods=['POST'])
def register():
    return StudentController.register_student()

@student_routes.route('/apply_for_room', methods=['POST'])
def apply_for_room():
    return StudentController.apply_for_room()

@student_routes.route('/profile/<int:student_id>', methods=['GET'])
def get_student_profile(student_id):
    return StudentController.get_student_profile(student_id)

@student_routes.route('/roommates/<int:student_id>', methods=['GET'])
def get_roommates(student_id):
    return StudentController.get_roommates(student_id)

@student_routes.route('/complaint', methods=['POST'])
def register_complaint():
    return StudentController.register_complaint()