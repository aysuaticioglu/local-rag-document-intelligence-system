
from sentence_transformers import SentenceTransformer


# Kullanacağımız model
MODEL_NAME = "intfloat/multilingual-e5-small"


# Modeli yükle
model = SentenceTransformer(MODEL_NAME)


def embed_passages(texts: list[str]):
    """
    PDF metin parçalarını embedding vektörlerine dönüştürür.
    """

    prepared_texts = [
        f"passage: {text}" for text in texts
    ]

    embeddings = model.encode(
        prepared_texts,
        normalize_embeddings=True
    )

    return embeddings


def embed_query(question: str):
    """
    Kullanıcının sorusunu embedding vektörüne dönüştürür.
    """

    prepared_question = f"query: {question}"

    embedding = model.encode(
        prepared_question,
        normalize_embeddings=True
    )

    return embedding
