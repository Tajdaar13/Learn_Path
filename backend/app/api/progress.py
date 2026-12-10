"""
POST /api/progress          - create/update a single resource's progress
GET  /api/progress/{student_id} - list a student's progress, optionally by topic
"""

from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from app.db.queries import upsert_progress, get_progress_for_student
from app.models.schemas import ProgressUpdate, ProgressOut, ProgressListResponse

router = APIRouter()

VALID_STATUSES = {"not_started", "in_progress", "completed"}


@router.post("/api/progress", response_model=ProgressOut)
def post_progress(payload: ProgressUpdate) -> ProgressOut:
    if payload.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"status must be one of {VALID_STATUSES}")

    try:
        row = upsert_progress(
            student_id=payload.student_id,
            resource_id=payload.resource_id,
            topic=payload.topic,
            status=payload.status,
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Failed to save progress: {error}")

    return ProgressOut(**row)


@router.get("/api/progress/{student_id}", response_model=ProgressListResponse)
def get_progress(student_id: str, topic: Optional[str] = Query(default=None)) -> ProgressListResponse:
    try:
        rows = get_progress_for_student(student_id, topic=topic)
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Failed to fetch progress: {error}")

    return ProgressListResponse(progress=[ProgressOut(**row) for row in rows])