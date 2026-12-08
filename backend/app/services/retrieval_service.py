
import json
import numpy as np

from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.services.embedding_service import embed_query


def search_similar_chunks(
    question: str,
    db: Session,
    top_k: int = 3,
    min_similarity: float = 0.50
):
    # 1. Kullanıcı sorusunu embedding'e dönüştür
    query_embedding = embed_query(question)

    # 2. Chunk ve belge bilgilerini birlikte getir
    chunks = (
        db.query(DocumentChunk, Document.filename)
        .join(
            Document,
            DocumentChunk.document_id == Document.id
        )
        .filter(DocumentChunk.embedding.isnot(None))
        .all()
    )

    results = []

    # 3. Her chunk için benzerlik hesapla
    for chunk, filename in chunks:

        stored_embedding = np.array(
            json.loads(chunk.embedding)
        )

        similarity = np.dot(
            query_embedding,
            stored_embedding
        )

        # 4. Minimum benzerlik kontrolü
        if similarity < min_similarity:
            continue

        results.append({
            "chunk_id": chunk.id,
            "document_id": chunk.document_id,
            "filename": filename,
            "chunk_index": chunk.chunk_index,
            "content": chunk.content,
            "score": float(similarity)
        })

    # 5. Benzerlik puanına göre sırala
    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    # 6. En iyi sonuçları döndür
    return results[:top_k]
