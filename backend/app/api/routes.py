
from fastapi import APIRouter, UploadFile, File
from app.models.document import Document
from app.schemas.question import QuestionRequest, QuesitonResponse
from app.services.question_service import generate_answer
from app.services.document_service import process_pdf
from fastapi import Depends
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.db.database import get_db

router = APIRouter()


# Mevcut soru-cevap endpoint'i
@router.post("/ask", response_model=QuesitonResponse)
def ask_question(
    request: QuestionRequest,
    db: Session = Depends(get_db)
):
    answer = generate_answer(request.question, db)
    return {"answer": answer}

# Yeni PDF yükleme endpoint'i
@router.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    result = await process_pdf(file, db)
    return result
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