"""
POST /api/recommendations
Takes a student's context and returns the top-ranked, Gemini-explained
resources for their topic.
"""

from fastapi import APIRouter, HTTPException

from app.models.schemas import RecommendationRequest, RecommendationResponse
from app.services.recommendation_service import get_recommendations

router = APIRouter()


@router.post("/api/recommendations", response_model=RecommendationResponse)
def post_recommendations(payload: RecommendationRequest) -> RecommendationResponse:
    student_dict = payload.student.dict()

    try:
        resources = get_recommendations(student_dict, top_n=payload.top_n or 5)
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Recommendation generation failed: {error}")

    if not resources:
        raise HTTPException(
            status_code=404,
            detail=f"No resources found for topic '{student_dict.get('topic')}'",
        )

    return RecommendationResponse(resources=resources)