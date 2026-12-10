"""
Orchestrates the full recommendation pipeline for a student:
  1. Pull curated + live resources for the student's topic.
  2. Score them with the weighted scorer.
  3. Take the top N by score.
  4. Send those to Gemini for contextual reranking + explanations.
  5. Order the result into a stage-based learning path sequence.

This is the single entry point the API route calls — routes should not
call scoring/resource_service/gemini_client/learning_path_service directly.
"""

from typing import Any, Dict, List

from app.core.scoring import rank_resources
from app.services.resource_service import get_resources_for_topic
from app.services.gemini_client import rerank_and_explain
from app.services.learning_path_service import build_learning_path

DEFAULT_TOP_N = 5


def get_recommendations(student: Dict[str, Any], top_n: int = DEFAULT_TOP_N) -> List[Dict[str, Any]]:
    """
    student is expected to have: subject, topic, level, goal,
    preferred_formats (list), study_time.

    Returns a list of resource dicts, each with `match_score`,
    `explanation`, `stage`, and `step` fields, ordered as a learning path.
    """
    topic = student.get("topic", "")
    subject = student.get("subject", "Computer Science")

    candidate_resources = get_resources_for_topic(topic=topic, subject=subject)
    if not candidate_resources:
        return []

    top_scored = rank_resources(candidate_resources, student, top_n=top_n)
    explained = rerank_and_explain(top_scored, student)
    learning_path = build_learning_path(explained)

    return learning_path