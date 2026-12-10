"""
Weighted scoring logic for ranking curated + live resources against a
student's context. This produces the initial numeric score that narrows
the resource pool before Gemini does contextual reranking + explanation.

Weights (per product blueprint):
    Topic match        - 40%
    Knowledge level     - 20%
    Preferred format     - 15%
    Goal match           - 15%
    Duration / time fit  - 10%
"""

from typing import Any, Dict, List

# ---- Weights -----------------------------------------------------------

WEIGHT_TOPIC = 0.40
WEIGHT_LEVEL = 0.20
WEIGHT_FORMAT = 0.15
WEIGHT_GOAL = 0.15
WEIGHT_DURATION = 0.10

# ---- Reference maps ------------------------------------------------------

LEVEL_ORDER = ["Beginner", "Intermediate", "Advanced"]

# Onboarding format labels -> resource "type" field values
FORMAT_TO_TYPE = {
    "Videos": "video",
    "Articles": "article",
    "Notes": "notes",
    "Practice": "practice",
}

# Which resource types best serve each stated learning goal.
# Value = {resource_type: affinity_score 0-1}
GOAL_TYPE_AFFINITY = {
    "Prepare for exam": {"practice": 1.0, "notes": 0.9, "article": 0.5, "video": 0.4},
    "Understand concepts": {"video": 1.0, "article": 0.9, "notes": 0.5, "practice": 0.3},
    "Revise": {"notes": 1.0, "article": 0.8, "practice": 0.6, "video": 0.4},
    "Explore the topic": {"video": 0.9, "article": 1.0, "notes": 0.5, "practice": 0.3},
}

# Onboarding time labels -> minutes available
TIME_TO_MINUTES = {
    "15 min": 15,
    "30 min": 30,
    "1 hour": 60,
    "2+ hours": 999,
}


def score_topic_match(resource: Dict[str, Any], student: Dict[str, Any]) -> float:
    """Case-insensitive substring match between student topic and resource topic."""
    student_topic = (student.get("topic") or "").strip().lower()
    resource_topic = (resource.get("topic") or "").strip().lower()

    if not student_topic or not resource_topic:
        return 0.0
    if student_topic == resource_topic:
        return 1.0
    if student_topic in resource_topic or resource_topic in student_topic:
        return 0.75
    return 0.0


def score_level_match(resource: Dict[str, Any], student: Dict[str, Any]) -> float:
    """Exact level match scores highest; one step away scores partial; two steps away scores low."""
    student_level = student.get("level")
    resource_level = resource.get("difficulty")

    if student_level not in LEVEL_ORDER or resource_level not in LEVEL_ORDER:
        return 0.5  # unknown -> neutral, don't punish

    distance = abs(LEVEL_ORDER.index(student_level) - LEVEL_ORDER.index(resource_level))
    if distance == 0:
        return 1.0
    if distance == 1:
        return 0.5
    return 0.15


def score_format_match(resource: Dict[str, Any], student: Dict[str, Any]) -> float:
    """Direct match against the student's preferred format(s)."""
    preferred_formats = student.get("preferred_formats") or []
    preferred_types = {FORMAT_TO_TYPE.get(f) for f in preferred_formats}
    preferred_types.discard(None)

    if not preferred_types:
        return 0.5  # no preference stated -> neutral

    return 1.0 if resource.get("type") in preferred_types else 0.2


def score_goal_match(resource: Dict[str, Any], student: Dict[str, Any]) -> float:
    """How well the resource's type serves the student's stated goal."""
    goal = student.get("goal")
    resource_type = resource.get("type")

    affinity_map = GOAL_TYPE_AFFINITY.get(goal)
    if not affinity_map:
        return 0.5  # unknown goal -> neutral

    return affinity_map.get(resource_type, 0.3)


def score_duration_match(resource: Dict[str, Any], student: Dict[str, Any]) -> float:
    """Resources at or under the available time score highest; longer resources taper off."""
    available_minutes = TIME_TO_MINUTES.get(student.get("study_time"), 30)
    duration = resource.get("duration_minutes", 0)

    if duration <= 0:
        return 0.5
    if duration <= available_minutes:
        return 1.0

    overage_ratio = duration / available_minutes
    if overage_ratio <= 1.5:
        return 0.6
    if overage_ratio <= 3:
        return 0.3
    return 0.1


def score_resource(resource: Dict[str, Any], student: Dict[str, Any]) -> float:
    """
    Weighted composite score (0-100) for a single resource against a student's context.
    """
    topic_score = score_topic_match(resource, student)
    level_score = score_level_match(resource, student)
    format_score = score_format_match(resource, student)
    goal_score = score_goal_match(resource, student)
    duration_score = score_duration_match(resource, student)

    composite = (
        topic_score * WEIGHT_TOPIC
        + level_score * WEIGHT_LEVEL
        + format_score * WEIGHT_FORMAT
        + goal_score * WEIGHT_GOAL
        + duration_score * WEIGHT_DURATION
    )

    return round(composite * 100, 2)


def rank_resources(
    resources: List[Dict[str, Any]], student: Dict[str, Any], top_n: int = 5
) -> List[Dict[str, Any]]:
    """
    Scores every resource against the student context and returns the top_n,
    each annotated with a `match_score` field, highest first.
    """
    scored = []
    for resource in resources:
        match_score = score_resource(resource, student)
        scored.append({**resource, "match_score": match_score})

    scored.sort(key=lambda r: r["match_score"], reverse=True)
    return scored[:top_n]