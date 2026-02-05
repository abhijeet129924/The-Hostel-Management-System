from sqlalchemy import Column, Integer, Text, DateTime
from sqlalchemy.sql import func
from backend.database.db_connection import Base

class Notice(Base):
    __tablename__ = 'notices'

    id = Column(Integer, primary_key=True)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def to_dict(self):
        return {
            'id': self.id,
            'message': self.message,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }