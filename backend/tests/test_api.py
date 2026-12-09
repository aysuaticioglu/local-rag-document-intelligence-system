import pytest
import asyncio
import io
import numpy as np
from unittest.mock import patch
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from unittest.mock import patch, MagicMock
from fastapi import UploadFile, HTTPException
from fastapi.testclient import TestClient

from app.main import app
from app.services import document_service
client = TestClient(app)


def test_home():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Local RAG Document Intelligence is running!"
    }


def test_health():
    response = client.get("/health")

    assert response.status_code == 200


def test_ask_success():
    with patch(
        "app.services.question_service.search_similar_chunks",
        return_value=[
            {
                "filename": "test.pdf",
                "chunk_index": 0,
                "content": "Kubernetes bir container orchestration platformudur.",
                "score": 0.85
            }
        ]
    ), patch(
        "app.services.question_service._ask_ollama",
        return_value="Kubernetes bir container orchestration platformudur."
    ):
        response = client.post(
            "/ask",
            json={"question": "Kubernetes nedir?"}
        )

    assert response.status_code == 200
    assert "answer" in response.json()
    assert len(response.json()["sources"]) > 0


def test_ask_empty_question():
    response = client.post(
        "/ask",
        json={"question": ""}
    )

    assert response.status_code == 422


def test_ask_service_unavailable():
    with patch(
        "app.services.question_service.search_similar_chunks",
        return_value=[
            {
                "filename": "test.pdf",
                "chunk_index": 0,
                "content": "Test içeriği",
                "score": 0.85
            }
        ]
    ), patch(
        "app.services.question_service._ask_ollama",
        side_effect=HTTPException(
            status_code=503,
            detail="Ollama servisine bağlanılamadı."
        )
    ):
        response = client.post(
            "/ask",
            json={"question": "Test sorusu"}
        )

    assert response.status_code == 503
    assert response.json() == {
        "detail": "Ollama servisine bağlanılamadı."
    }

def test_upload_rejects_non_pdf():
    file = UploadFile(
        filename="document.txt",
        file=io.BytesIO(b"Test content")
    )

    with pytest.raises(HTTPException) as error:
        asyncio.run(
            document_service.process_pdf(file, MagicMock())
        )

    assert error.value.status_code == 400
    assert error.value.detail == "Only PDF files are allowed."


def test_upload_rejects_empty_file():
    file = UploadFile(
        filename="empty.pdf",
        file=io.BytesIO(b"")
    )

    with pytest.raises(HTTPException) as error:
        asyncio.run(
            document_service.process_pdf(file, MagicMock())
        )

    assert error.value.status_code == 400
    assert error.value.detail == "Uploaded file is empty."


def test_upload_rejects_large_file():
    file = UploadFile(
        filename="large.pdf",
        file=io.BytesIO(b"x" * (10 * 1024 * 1024 + 1))
    )

    with pytest.raises(HTTPException) as error:
        asyncio.run(
            document_service.process_pdf(file, MagicMock())
        )

    assert error.value.status_code == 400
    assert error.value.detail == "File size cannot exceed 10 MB."


def test_upload_rejects_corrupted_pdf(monkeypatch, tmp_path):
    monkeypatch.setattr(
        document_service,
        "STORAGE_DIR",
        tmp_path
    )

    file = UploadFile(
        filename="broken.pdf",
        file=io.BytesIO(b"This is not a valid PDF file.")
    )

    with pytest.raises(HTTPException) as error:
        asyncio.run(
            document_service.process_pdf(file, MagicMock())
        )

    assert error.value.status_code == 400
    assert error.value.detail == "Invalid or corrupted PDF file."


def test_upload_valid_pdf(client, db_session, monkeypatch, tmp_path):
    from app.services import document_service

    # PDF okuyucusunu test için taklit ediyoruz
    class FakePage:
        def extract_text(self):
            return "Document Intelligence test document content."

    class FakeReader:
        is_encrypted = False
        pages = [FakePage()]

        def __init__(self, path):
            pass

    monkeypatch.setattr(
        document_service,
        "PdfReader",
        FakeReader
    )

    monkeypatch.setattr(
        document_service,
        "STORAGE_DIR",
        tmp_path
    )

    monkeypatch.setattr(
        document_service,
        "embed_passages",
        lambda chunks: [
            np.zeros(384) for _ in chunks
        ]
    )

    response = client.post(
        "/documents/upload",
        files={
            "file": (
                "test.pdf",
                b"%PDF-1.4 fake test PDF",
                "application/pdf"
            )
        }
    )

    assert response.status_code == 200

    data = response.json()

    document_id = data["document_id"]

    assert data["filename"] == "test.pdf"
    assert data["page_count"] == 1
    assert data["character_count"] > 0

    document = db_session.query(Document).filter(
        Document.id == document_id
    ).first()

    assert document is not None

    chunks = db_session.query(DocumentChunk).filter(

            DocumentChunk.document_id == document_id
    ).all()

    assert len(chunks) > 0

    assert (tmp_path / f"{document_id}.pdf").exists()


def test_delete_document_not_found(client):
    response = client.delete("/documents/non-existing-id")

    assert response.status_code == 404


def test_delete_document_success(client, db_session, tmp_path, monkeypatch):
    from app.services import document_service

    monkeypatch.setattr(
        document_service,
        "STORAGE_DIR",
        tmp_path
    )

    file_path = tmp_path / "test-document.pdf"
    file_path.write_bytes(b"test PDF")

    document = Document(
        id="test-document-id",
        filename="test.pdf",
        page_count=1,
        character_count=20,
        file_path=str(file_path),
        extracted_text="Test document content"
    )

    chunk = DocumentChunk(
        id="test-chunk-id",
        document_id="test-document-id",
        chunk_index=0,
        content="Test document content",
        embedding="[]"
    )

    db_session.add(document)
    db_session.add(chunk)
    db_session.commit()

    response = client.delete(
        "/documents/test-document-id"
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Document deleted successfully."

    assert db_session.query(Document).filter(
        Document.id == "test-document-id"
    ).first() is None

    assert db_session.query(DocumentChunk).filter(
        DocumentChunk.document_id == "test-document-id"
    ).count() == 0

    assert not file_path.exists()
