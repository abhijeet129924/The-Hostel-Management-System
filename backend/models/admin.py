from sqlalchemy import Column, Integer, String
from backend.database.db_connection import Base

class Admin(Base):
    __tablename__ = 'admins'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    # In a real app, this should be a hash.
    password = Column(String(255), nullable=False)

    def to_dict(self):
        """Return a dictionary representation of the model."""
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}