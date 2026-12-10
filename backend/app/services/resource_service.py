"""
Merges the curated (pre-seeded) resource backbone with live YouTube results.
Curated resources are always available; live results are additive and are
silently dropped if the API call fails, so the demo never breaks on network
issues or quota limits.
"""

import json
from pathlib import Path
from typing import Any, Dict, List

from app.services.youtube_client import search_youtube_videos

CURATED_DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "curated_resources.json"


def _load_curated_resources() -> List[Dict[str, Any]]:
    with open(CURATED_DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def get_resources_for_topic(
    topic: str, subject: str = "Computer Science", include_live: bool = True, live_max_results: int = 5
) -> List[Dict[str, Any]]:
    """
    Returns curated resources for `topic` plus (optionally) live YouTube
    results for the same topic, deduplicated by URL. Curated resources
    are listed first so they win in case of a duplicate.
    """
    curated = _load_curated_resources()
    topic_lower = topic.strip().lower()
    curated_matches = [
        r for r in curated if topic_lower in r.get("topic", "").lower() or r.get("topic", "").lower() in topic_lower
    ]

    live_matches: List[Dict[str, Any]] = []
    if include_live:
        live_matches = search_youtube_videos(query=topic, subject=subject, max_results=live_max_results)

    seen_urls = {r["url"] for r in curated_matches}
    merged = curated_matches + [r for r in live_matches if r["url"] not in seen_urls]

    return merged