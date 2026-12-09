
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.db.database import Base, engine
from app.models.document import Document
from app.models.document_chunk import DocumentChunk


app = FastAPI()

# Frontend erişim izinleri
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Veritabanı tablolarını oluştur
@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {"message": "Local RAG Document Intelligence is running!"}


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Local RAG Document Intelligence"
    }


app.include_router(router)
