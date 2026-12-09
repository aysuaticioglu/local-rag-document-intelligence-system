
import json
import logging

import numpy as np
from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.services.embedding_service import embed_query


logger = logging.getLogger(__name__)


def search_similar_chunks(
    question: str,
    db: Session,
    document_id: str | None = None,
    top_k: int = 3,
    min_similarity: float = 0.50
):
    # Kullanıcı sorusunu vektöre dönüştür.
    query_embedding = np.asarray(
        embed_query(question),
        dtype=np.float32
    )

    # Embedding'i bulunan chunk'ları getir.
    query = (
        db.query(DocumentChunk, Document.filename)
        .join(
            Document,
            DocumentChunk.document_id == Document.id
        )
        .filter(DocumentChunk.embedding.isnot(None))
    )

    # Kullanıcı belirli bir PDF seçtiyse yalnızca onu ara.
    if document_id is not None:
        query = query.filter(
            DocumentChunk.document_id == document_id
        )

    chunks = query.all()
    results = []

    for chunk, filename in chunks:
        try:
            stored_embedding = np.asarray(
                json.loads(chunk.embedding),
                dtype=np.float32
            )

            # Bozuk veya uyumsuz embedding'leri atla.
            if (
                stored_embedding.shape != query_embedding.shape
                or not np.all(np.isfinite(stored_embedding))
            ):
                logger.warning(
                    "Invalid embedding skipped: chunk_id=%s",
                    chunk.id
                )
                continue

            # Embedding'ler normalize edildiği için dot product
            # cosine similarity ile eşdeğerdir.
            similarity = float(
                np.dot(query_embedding, stored_embedding)
            )

            # Minimum benzerlik eşiğinin altındaki sonuçları ele.
            if similarity < min_similarity:
                continue

            results.append({
                "chunk_id": chunk.id,
                "document_id": chunk.document_id,
                "filename": filename,
                "chunk_index": chunk.chunk_index,
                "content": chunk.content,
                "score": similarity
            })

        except (ValueError, TypeError, json.JSONDecodeError) as error:
            logger.warning(
                "Could not read embedding for chunk %s: %s",
                chunk.id,
                error
            )
            continue

    # En alakalı sonuçları en üste getir.
    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    logger.info(
        "Retrieval completed: question=%r, candidates=%d, returned=%d",
        question[:100],
        len(chunks),
        min(len(results), top_k)
    )

    return results[:top_k]
