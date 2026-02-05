from flask import Blueprint
from backend.controllers.user_controller import UserController

user_routes = Blueprint('user_routes', __name__)

@user_routes.route('/login', methods=['POST'])
def login():
    return UserController.login()