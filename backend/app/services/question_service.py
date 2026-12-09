
import logging
import requests

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.services.retrieval_service import search_similar_chunks


import os

OLLAMA_URL = os.getenv(
    "OLLAMA_URL",
    "http://localhost:11434/api/chat"
)

MODEL_NAME = os.getenv(
    "OLLAMA_MODEL",
    "qwen2.5:3b"
)

logger = logging.getLogger(__name__)

FALLBACK_ANSWER = (
    "Bulunan belge parçaları soruyu cevaplamak için "
    "yeterli bilgi içermiyor."
)


def _ask_ollama(prompt: str) -> str:
    """Ollama üzerinden yerel dil modeline istek gönderir."""

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "messages": [
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "stream": False,
                "options": {
                    "temperature": 0
                }
            },
            timeout=120
        )

        response.raise_for_status()

        result = response.json()
        return result["message"]["content"].strip()

    except requests.exceptions.RequestException as error:
        logger.exception("Ollama connection error")

        raise HTTPException(
            status_code=503,
            detail="Ollama servisine bağlanılamadı."
        ) from error

    except (KeyError, ValueError) as error:
        logger.exception("Invalid Ollama response")

        raise HTTPException(
            status_code=502,
            detail="Ollama geçersiz cevap döndürdü."
        ) from error


def generate_answer(
    question: str,
    db: Session,
    document_id: str | None = None
):
    """Belge parçalarını bulur ve soruyu yalnızca bu içeriklerle cevaplar."""

    # 1. Soruyla en alakalı belge parçalarını bul.
    relevant_chunks = search_similar_chunks(
        question=question,
        db=db,
        document_id=document_id,
        top_k=3,
        min_similarity=0.50
    )

    # 2. İlgili parça bulunamazsa model çağrısı yapma.
    if not relevant_chunks:
        return {
            "answer": FALLBACK_ANSWER,
            "sources": []
        }

    logger.info(
        "Retrieved chunks: %s",
        [
            {
                "filename": chunk["filename"],
                "score": round(chunk["score"], 4)
            }
            for chunk in relevant_chunks
        ]
    )

    # 3. Bulunan parçaları bağlam haline getir.
    context = "\n\n".join(
        [
            f"""
Belge: {chunk["filename"]}
Parça: {chunk["chunk_index"]}

İçerik:
{chunk["content"]}
"""
            for chunk in relevant_chunks
        ]
    )

    # 4. Cevap üretme talimatını hazırla.
    prompt = f"""
Sen, yüklenen belgelerin içeriğine dayanarak soruları yanıtlayan bir belge analiz asistanısın.

Görevin, kullanıcının sorusunu SADECE verilen belge
içeriklerine dayanarak cevaplamaktır.

KURALLAR:
- Cevabını Türkçe ver.
- Sorunun cevabını belgede bulabiliyorsan doğrudan cevapla.
- İsim, eğitim, deneyim ve yetkinlik gibi bilgileri
  belgede açıkça geçiyorsa kullan.
- Sorudaki kelimelerin belgede birebir geçmesi gerekmez.
  Anlam ilişkisini dikkate al.
- Belge dışında hiçbir bilgi kullanma.
- Bilgi uydurma veya tahmin etme.
- Cevabı açık ve anlaşılır tut.
- Cevap belgede bulunmuyorsa yalnızca şu ifadeyi yaz:
  YETERSIZ_BILGI

BELGE İÇERİĞİ:
{context}

KULLANICININ SORUSU:
{question}

CEVAP:
"""

    # 5. Modelden cevap al.
    answer = _ask_ollama(prompt)

    # 6. Model yeterli bilgi bulamazsa kaynak döndürme.
    if "YETERSIZ_BILGI" in answer.upper():
        return {
            "answer": FALLBACK_ANSWER,
            "sources": []
        }

    # 7. Kullanılan kaynakları hazırla.
    sources = [
        {
            "filename": chunk["filename"],
            "chunk_index": chunk["chunk_index"],
            "score": chunk["score"],
            "content": chunk["content"]
        }
        for chunk in relevant_chunks
    ]

    # 8. Cevabı ve kaynakları döndür.
    return {
        "answer": answer,
        "sources": sources
    }
