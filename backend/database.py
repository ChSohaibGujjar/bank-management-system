from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# MySQL Database Configuration
DATABASE_URL = "mysql+pymysql://root:@localhost/bank_management_system"

# Create Database Engine
engine = create_engine(
    DATABASE_URL,
    echo=True
)

# Database Session
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base Model
Base = declarative_base()


# Database Connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
