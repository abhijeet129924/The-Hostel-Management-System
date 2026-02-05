from flask import Flask
import os
import sys

# Ensure package imports work whether running as module (`python -m backend.app`)
# or as a script (`python backend\app.py`). When run as a script, Python
# sets __package__ to None and the script's directory (backend/) is on
# sys.path; we need the project root on sys.path so `import backend` works.
if __package__ is None:
    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if project_root not in sys.path:
        sys.path.insert(0, project_root)

from backend.routes import student_routes, admin_routes, user_routes
from backend.routes.notice_routes import notice_routes
from backend.database.db_connection import init_db
from backend.config import Config

project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
frontend_folder = os.path.abspath(os.path.join(project_root, 'frontend'))

app = Flask(__name__, static_folder=frontend_folder, static_url_path='')

# Load configuration from config.py
app.config.from_object(Config)

# Initialize the database inside the app context
with app.app_context():
    init_db()

# Register routes
app.register_blueprint(student_routes, url_prefix='/api/student')
app.register_blueprint(admin_routes, url_prefix='/api/admin')
app.register_blueprint(user_routes, url_prefix='/api')
app.register_blueprint(notice_routes, url_prefix='/api')


@app.route('/')
def index():
    return app.send_static_file('index.html')

if __name__ == '__main__':
    app.run(debug=True)