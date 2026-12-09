
from pydantic import BaseModel, Field


class QuestionRequest(BaseModel):
    question: str = Field(min_length=1)
    document_id: str | None = None


class SourceResponse(BaseModel):
    filename: str
    chunk_index: int
    score: float
    content: str


class QuesitonResponse(BaseModel):
    answer: str
    sources: list[SourceResponse] = Field(default_factory=list)
