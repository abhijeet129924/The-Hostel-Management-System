from sqlalchemy import create_engine
from sqlalchemy import text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

try:
    from backend.config import Config
except Exception:
    # fallback if imported directly
    from config import Config

# Create SQLAlchemy engine and session factory
engine = create_engine(Config.SQLALCHEMY_DATABASE_URI, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def init_db():
    """Create all database tables based on SQLAlchemy models."""
    # This function creates tables for all models that inherit from Base.
    # It will not re-create tables if they already exist.
    # For schema changes (like adding a column), a migration tool like Alembic
    # is recommended for production. For development, you may need to drop
    # the old table to have it recreated with the new schema.
    Base.metadata.create_all(bind=engine)

def get_db():
    """Yield a SQLAlchemy database session; callers should close the session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Backwards-compatible helper for code that expects a mysql-connector connection
def get_db_connection():
    """Return a mysql.connector connection parsed from SQLALCHEMY_DATABASE_URI.

    This keeps older controller code that uses raw MySQL cursors working.
    """
    try:
        import mysql.connector
    except ImportError:
        raise

    # Parse the SQLAlchemy URL to extract connection parts
    try:
        from sqlalchemy.engine.url import make_url
        url = make_url(Config.SQLALCHEMY_DATABASE_URI)
        user = url.username or ''
        password = url.password or ''
        host = url.host or 'localhost'
        database = url.database or ''
        port = url.port
    except Exception:
        # Fallback to simple defaults if parsing fails
        user = 'root'
        password = ''
        host = 'localhost'
        database = ''
        port = None

    connect_args = {
        'user': user,
        'password': password,
        'host': host,
    }
    if database:
        connect_args['database'] = database
    if port:
        connect_args['port'] = port

    return mysql.connector.connect(**connect_args)