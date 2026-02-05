from sqlalchemy import Column, Integer, String
from backend.database.db_connection import Base, get_db

class Student(Base):
    __tablename__ = 'students'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    phone = Column(String(20))
    # In a real app, this should be a hash.
    password = Column(String(255), nullable=False)
    course = Column(String(100))
    year = Column(Integer)
    address = Column(String(255))
    room_number = Column(String(20), nullable=True)

    def to_dict(self):
        """Return a dictionary representation of the model."""
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}

    @staticmethod
    def get_by_id(student_id):
        db = next(get_db())
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            return student.to_dict() if student else None
        finally:
            db.close()

    @staticmethod
    def apply_room(student_id, room_number):
        db = next(get_db())
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                return {"message": "Student not found"}
            
            # Check if the room is full (Max 4 students)
            if student.room_number != room_number:
                count = db.query(Student).filter(Student.room_number == room_number).count()
                if count >= 4:
                    return {"message": "Room is full (Max 4 students allowed)"}

            student.room_number = room_number
            db.commit()
            return {"message": "Room application successful"}
        finally:
            db.close()