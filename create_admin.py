import sys
import os

# Add the current directory to Python path so we can import backend modules
sys.path.append(os.getcwd())
from werkzeug.security import generate_password_hash

from backend.database.db_connection import get_db, init_db
from backend.models.admin import Admin

def create_admin():
    # Initialize DB (ensure tables exist)
    init_db()
    
    db = next(get_db())
    try:
        email = "abhi@admin.com" # <--- Change this to your desired email
        password = "AdminAbhi@7" # <--- Change this to your desired password
        
        hashed_password = generate_password_hash(password)
        
        # Check if admin already exists
        existing = db.query(Admin).filter_by(email=email).first()
        if existing:
            print(f"Admin user '{email}' already exists. Updating password...")
            existing.password = hashed_password
            db.commit()
            return

        new_admin = Admin(name="Administrator", email=email, password=hashed_password)
        db.add(new_admin)
        db.commit()
        print(f"Admin created successfully.\nEmail: {email}\nPassword: {password}")
    except Exception as e:
        print(f"Error creating admin: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_admin()