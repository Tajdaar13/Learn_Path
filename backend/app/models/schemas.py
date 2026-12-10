"""
Pydantic schemas for request/response validation across API routes.
"""

from typing import List, Optional

from pydantic import BaseModel, Field


class StudentContext(BaseModel):
    subject: str = Field(..., example="Computer Science")
    topic: str = Field(..., example="Python Functions")
    level: str = Field(..., example="Beginner")  # Beginner | Intermediate | Advanced
    goal: str = Field(..., example="Understand concepts")
    preferred_formats: List[str] = Field(default_factory=list, example=["Videos"])
    study_time: str = Field(..., example="30 min")  # 15 min | 30 min | 1 hour | 2+ hours


class RecommendationRequest(BaseModel):
    student: StudentContext
    top_n: Optional[int] = 5


class ResourceOut(BaseModel):
    id: str
    title: str
    topic: str
    subject: str
    type: str
    difficulty: Optional[str] = None
    duration_minutes: int
    source: str
    url: str
    description: str
    quality_score: int
    match_score: float
    explanation: str
    stage: str
    step: int


class RecommendationResponse(BaseModel):
    resources: List[ResourceOut]

class ProgressUpdate(BaseModel):
    student_id: str
    resource_id: str
    topic: str
    status: str  # not_started | in_progress | completed


class ProgressOut(BaseModel):
    student_id: str
    resource_id: str
    topic: str
    status: str


class ProgressListResponse(BaseModel):
    progress: List[ProgressOut]