from sqlalchemy import Column, String, Integer, Text, ForeignKey
from app.db.database import Base


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(String, primary_key=True, index=True)

    document_id = Column(
        String,
        ForeignKey("documents.id"),
        nullable=False
    )

    chunk_index = Column(Integer, nullable=False)

    content = Column(Text, nullable=False)
    embedding = Column(Text, nullable=True)