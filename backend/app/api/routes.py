from fastapi import APIRouter
from app.schemas.question import QuestionRequest,QuesitonResponse
from app.services.question_service import generate_answer

router = APIRouter()

@router.post("/ask", response_model=QuesitonResponse)
def ask_question(request: QuestionRequest):
    answer = generate_answer(request.question)
    return {
        "answer":answer
    }