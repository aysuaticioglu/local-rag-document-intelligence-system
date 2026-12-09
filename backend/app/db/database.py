
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# SQLite veritabanı dosyasının konumu
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./backend/documind.db"
)

# Veritabanı motoru
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# Veritabanı oturumlarını oluşturacak yapı
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Modellerimizin temel sınıfı
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
