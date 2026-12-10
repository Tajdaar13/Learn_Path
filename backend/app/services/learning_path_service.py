"""
Orders a student's recommended resources into a sequential learning path
(Basics -> Concepts -> Application -> Practice), rather than just a flat
ranked list. Uses type + difficulty as a simple, explainable ordering
heuristic — no extra AI call needed, since the resources are already
scored and explained by the recommendation pipeline.
"""

from typing import Any, Dict, List

# Stage order: earlier stages come first regardless of individual match_score,
# so the path reads as a coherent progression rather than a pure ranking.
TYPE_TO_STAGE = {
    "video": "Basics",
    "article": "Concepts",
    "notes": "Concepts",
    "practice": "Practice",
}

STAGE_ORDER = ["Basics", "Concepts", "Application", "Practice"]


def build_learning_path(resources: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Takes Gemini-ranked resources (each with match_score + explanation)
    and returns them ordered into a stage-based sequence, each annotated
    with a `stage` and 1-indexed `step` number.
    """
    def stage_for(resource: Dict[str, Any]) -> str:
        return TYPE_TO_STAGE.get(resource.get("type"), "Concepts")

    def stage_sort_key(resource: Dict[str, Any]):
        stage = stage_for(resource)
        stage_index = STAGE_ORDER.index(stage) if stage in STAGE_ORDER else len(STAGE_ORDER)
        # Within a stage, keep Gemini's relative ranking (higher match_score first)
        return (stage_index, -resource.get("match_score", 0))

    ordered = sorted(resources, key=stage_sort_key)

    path = []
    for index, resource in enumerate(ordered, start=1):
        path.append({**resource, "stage": stage_for(resource), "step": index})

    return path