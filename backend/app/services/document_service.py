
import uuid
from pathlib import Path
import json
from app.services.embedding_service import embed_passages
from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session
from pypdf import PdfReader
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.services.chunking_service import split_text


STORAGE_DIR = Path("backend/storage/documents")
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
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="PDF file could not be saved."
        )

    try:
        # 7. PDF dosyasını oku
        reader = PdfReader(str(file_path))

        # Şifreli PDF kontrolü
        if reader.is_encrypted:
            raise HTTPException(
                status_code=400,
                detail="Encrypted PDF files are not supported."
            )

        # 8. Sayfaların metinlerini çıkar
        pages = []

        for page in reader.pages:
            page_text = page.extract_text() or ""
            pages.append(page_text)

        full_text = "\n".join(pages)

        # 9. Metin çıkarılıp çıkarılmadığını kontrol et
        if not full_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No extractable text found in PDF."
            )

        # 10. PDF metnini parçalara ayır
        chunks = split_text(full_text)
        # Her chunk için embedding oluştur
        embeddings = embed_passages(chunks)

        # 11. Ana belge kaydını oluştur
        document = Document(
            id=document_id,
            filename=file.filename,
            page_count=len(reader.pages),
            character_count=len(full_text),
            file_path=str(file_path),
            extracted_text=full_text
        )

        # 12. Her metin parçası için kayıt oluştur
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
     

        # 13. Belgeyi ve parçalarını veritabanına ekle
        db.add(document)
        db.add_all(chunk_records)

        # İki kayıt grubunu birlikte kaydet
        db.commit()
        db.refresh(document)

        # 14. API yanıtını oluştur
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

    except Exception:
        db.rollback()
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Document and its chunks could not be saved."
        )
