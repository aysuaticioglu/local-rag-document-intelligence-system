
import requests
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.services.retrieval_service import search_similar_chunks


OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "qwen2.5:3b"


def generate_answer(question: str, db: Session):

    # 1. PDF belgelerinde soruyla ilgili metinleri bul
    relevant_chunks = search_similar_chunks(
        question=question,
        db=db,
        top_k=3
    )

    # 2. İlgili metin bulunamazsa cevap üretme
    if not relevant_chunks:
        return "Yüklenen belgelerde bu soruyla ilgili yeterli bilgi bulunamadı."

    # 3. Bulunan metinleri tek bir bağlamda birleştir
    context = "\n\n".join(
        [
            f"Kaynak: {chunk['filename']}\n"
            f"Metin: {chunk['content']}"
            for chunk in relevant_chunks
        ]
    )

    # 4. Modele gönderilecek talimatı hazırla
    prompt = f"""
Sen open -e backend/app/services/question_service.py adlı belge analiz asistanısın.

Görevin, aşağıda verilen belge içeriklerini kullanarak
kullanıcının sorusunu cevaplamaktır.

Kurallar:
- Yalnızca verilen belge içeriklerinden yararlan.
- Belgede bulunmayan bilgileri uydurma.
- Cevabı Türkçe ver.
- Bilgi yetersizse bunu açıkça belirt.

BELGE İÇERİKLERİ:
{context}

KULLANICININ SORUSU:
{question}
"""

    # 5. Ollama üzerinden yerel LLM'e isteği gönder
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
                "stream": False
            },
            timeout=120
        )

        response.raise_for_status()

        result = response.json()

        answer = result["message"]["content"]

        return answer

    except requests.exceptions.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Local AI service is unavailable."
        )
