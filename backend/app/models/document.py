
from datetime import datetime

from sqlalchemy import Column, String, Integer, DateTime, Text

from app.db.database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(String, primary_key=True, index=True)

    filename = Column(String, nullable=False)

    page_count = Column(Integer, nullable=False)

    character_count = Column(Integer, nullable=False)

    file_path = Column(String, nullable=False)

    extracted_text = Column(Text, nullable=False, default="")

    created_at = Column(DateTime, default=datetime.utcnow)
