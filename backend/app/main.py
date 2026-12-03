from fastapi import FastAPI
from app.api.routes import router

app = FastAPI()


@app.get("/")
def home():
    return {"message":"EvidenceAI is running!"}

@app.get("/health")
def health_check():
    return{
        "status":"healthy",
        "service":"EvidenseAI"
    }

app.include_router(router)