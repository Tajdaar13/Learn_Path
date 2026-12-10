"""
Progress table queries. Keeps raw Supabase calls out of the API routes.
"""

from typing import Any, Dict, List

from app.db.supabase_client import get_supabase_client

TABLE_NAME = "progress"


def upsert_progress(student_id: str, resource_id: str, topic: str, status: str) -> Dict[str, Any]:
    """
    Inserts a new progress row, or updates the existing one for this
    (student_id, resource_id) pair if it already exists.
    """
    client = get_supabase_client()
    result = (
        client.table(TABLE_NAME)
        .upsert(
            {
                "student_id": student_id,
                "resource_id": resource_id,
                "topic": topic,
                "status": status,
            },
            on_conflict="student_id,resource_id",
        )
        .execute()
    )
    return result.data[0] if result.data else {}


def get_progress_for_student(student_id: str, topic: str = None) -> List[Dict[str, Any]]:
    """
    Returns all progress rows for a student, optionally filtered to one topic.
    """
    client = get_supabase_client()
    query = client.table(TABLE_NAME).select("*").eq("student_id", student_id)
    if topic:
        query = query.eq("topic", topic)
    result = query.execute()
    return result.data or []