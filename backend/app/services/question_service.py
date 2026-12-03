from fastapi import HTTPException

def generate_answer(question: str):
    if question.lower()=="error":
        raise HTTPException(
            status_code=503,
            detail="AI service is temporarily unavailable."
        )
    answer = f"Your question is:{question}"
    return answer