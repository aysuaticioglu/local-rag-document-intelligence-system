
import uuid
import json
from pathlib import Path

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session
from pypdf import PdfReader

from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.services.chunking_service import split_text
from app.services.embedding_service import embed_passages
import os

STORAGE_DIR = Path(
    os.getenv(
        "STORAGE_DIR",
        "backend/storage/documents"
    )
)
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


async def process_pdf(file: UploadFile, db: Session):
    # 1. Dosya uzantısını kontrol et
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    # 2. Dosyanın boş olup olmadığını kontrol et
    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    # 3. Dosya boyutunu kontrol et
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File size cannot exceed 10 MB."
        )

    # 4. Depolama klasörünü oluştur
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)

    # 5. Benzersiz belge ID'si oluştur
    document_id = str(uuid.uuid4())

    # 6. PDF dosyasını kaydet
    file_path = STORAGE_DIR / f"{document_id}.pdf"

    try:
        file_path.write_bytes(contents)
    except OSError as error:
        raise HTTPException(
            status_code=500,
            detail="PDF file could not be saved."
        ) from error

    try:
        # 7. PDF dosyasını oku
        try:
            reader = PdfReader(str(file_path))
        except Exception as error:
            raise HTTPException(
                status_code=400,
                detail="Invalid or corrupted PDF file."
            ) from error

        # 8. Şifreli PDF kontrolü
        if reader.is_encrypted:
            raise HTTPException(
                status_code=400,
                detail="Encrypted PDF files are not supported."
            )

        # 9. Sayfaların metinlerini çıkar
        pages = []

        for page in reader.pages:
            page_text = page.extract_text() or ""
            pages.append(page_text)

        full_text = "\n".join(pages)

        # 10. Metin çıkarılıp çıkarılmadığını kontrol et
        if not full_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No extractable text found in PDF."
            )

        # 11. PDF metnini parçalara ayır
        chunks = split_text(full_text)

        # 12. Her chunk için embedding oluştur
        embeddings = embed_passages(chunks)

        # 13. Ana belge kaydını oluştur
        document = Document(
            id=document_id,
            filename=file.filename,
            page_count=len(reader.pages),
            character_count=len(full_text),
            file_path=str(file_path),
            extracted_text=full_text
        )

        # 14. Her metin parçası için kayıt oluştur
        chunk_records = []

        for index, chunk_content in enumerate(chunks):
            chunk_record = DocumentChunk(
                id=str(uuid.uuid4()),
                document_id=document_id,
                chunk_index=index,
                content=chunk_content,
                embedding=json.dumps(
                    embeddings[index].tolist()
                )
            )

            chunk_records.append(chunk_record)

        # 15. Belgeyi ve parçalarını veritabanına ekle
        db.add(document)
        db.add_all(chunk_records)

        # İki kayıt grubunu birlikte kaydet
        db.commit()
        db.refresh(document)

        # 16. API yanıtını oluştur
        return {
            "document_id": document.id,
            "filename": document.filename,
            "page_count": document.page_count,
            "character_count": document.character_count,
            "preview": full_text[:500],
            "pages": pages
        }

    except HTTPException:
        db.rollback()
        file_path.unlink(missing_ok=True)
        raise

    except Exception as error:
        db.rollback()
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Document and its chunks could not be saved."
        ) from error


def delete_document(document_id: str, db: Session):
    # 1. Silinecek belgeyi bul
    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    # 2. Belge bulunamazsa 404 hatası döndür
    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    # 3. PDF dosyasının fiziksel yolunu sakla
    file_path = Path(document.file_path)

    try:
        # 4. Belgeye bağlı metin parçalarını sil
        db.query(DocumentChunk).filter(
            DocumentChunk.document_id == document_id
        ).delete(synchronize_session=False)

        # 5. Ana belge kaydını sil
        db.delete(document)

        # 6. Veritabanı değişikliklerini kaydet
        db.commit()

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Document could not be deleted."
        ) from error

    # 7. Fiziksel PDF dosyasını sil
    try:
        file_path.unlink(missing_ok=True)
    except OSError as error:
        raise HTTPException(
            status_code=500,
            detail=(
                "Document was deleted from database, "
                "but PDF file could not be removed."
            )
        ) from error

    return {
        "message": "Document deleted successfully.",
        "document_id": document_id
    }
