
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.schemas.question import QuestionRequest, QuesitonResponse
from app.services.question_service import generate_answer
from app.services.document_service import process_pdf, delete_document


router = APIRouter()


# Soru-cevap endpoint'i
@router.post("/ask", response_model=QuesitonResponse)
def ask_question(
    request: QuestionRequest,
    db: Session = Depends(get_db)
):
    return generate_answer(
        question=request.question,
        db=db,
        document_id=request.document_id
    )


# PDF yükleme endpoint'i
@router.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    result = await process_pdf(file, db)
    return result


# Belgeleri listeleme
@router.get("/documents")
def list_documents(db: Session = Depends(get_db)):
    documents = (
        db.query(Document)
        .order_by(Document.created_at.desc())
        .all()
    )

    return [
        {
            "id": document.id,
            "filename": document.filename,
            "page_count": document.page_count,
            "character_count": document.character_count,
            "created_at": document.created_at
        }
        for document in documents
    ]


# Belge detaylarını getirme
@router.get("/documents/{document_id}")
def get_document(
    document_id: str,
    db: Session = Depends(get_db)
):
    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    return {
        "id": document.id,
        "filename": document.filename,
        "page_count": document.page_count,
        "character_count": document.character_count,
        "extracted_text": document.extracted_text,
        "created_at": document.created_at
    }


# Belge silme
@router.delete("/documents/{document_id}")
def remove_document(
    document_id: str,
    db: Session = Depends(get_db)
):
    return delete_document(document_id, db)


# Knowledge Base istatistikleri
@router.get("/knowledge-base/stats")
def get_knowledge_base_stats(db: Session = Depends(get_db)):

    total_documents = db.query(Document).count()
    total_chunks = db.query(DocumentChunk).count()

    total_embeddings = (
        db.query(DocumentChunk)
        .filter(DocumentChunk.embedding.isnot(None))
        .count()
    )

    document_stats = (
        db.query(
            Document.filename,
            func.count(DocumentChunk.id).label("chunk_count"),
            func.count(DocumentChunk.embedding).label("embedding_count")
        )
        .outerjoin(
            DocumentChunk,
            Document.id == DocumentChunk.document_id
        )
        .group_by(Document.id, Document.filename)
        .all()
    )

    return {
        "total_documents": total_documents,
        "total_chunks": total_chunks,
        "total_embeddings": total_embeddings,
        "documents": [
            {
                "filename": item.filename,
                "chunk_count": item.chunk_count,
                "embedding_count": item.embedding_count
            }
            for item in document_stats
        ]
    }


# Seçilen belgenin chunk içeriklerini getirme
@router.get("/knowledge-base/documents/{document_id}/chunks")
def get_document_chunks(
    document_id: str,
    db: Session = Depends(get_db)
):
    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    chunks = (
        db.query(DocumentChunk)
        .filter(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index.asc())
        .all()
    )

    return {
        "document_id": document.id,
        "filename": document.filename,
        "total_chunks": len(chunks),
        "chunks": [
            {
                "id": chunk.id,
                "chunk_index": chunk.chunk_index,
                "content": chunk.content,
                "has_embedding": chunk.embedding is not None
            }
            for chunk in chunks
        ]
    }
