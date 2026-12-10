"""
Thin wrapper around the YouTube Data API v3. Returns normalized resource
dicts matching the same schema as curated_resources.json, so downstream
code (scoring, ranking) doesn't need to know where a resource came from.

Fails soft: any network error, timeout, or bad response returns an empty
list rather than raising, so a live API hiccup never breaks the demo.
"""

import re
from typing import Any, Dict, List

import requests

from app.core.config import settings

YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"
YOUTUBE_VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos"
REQUEST_TIMEOUT_SECONDS = 5


def _parse_iso8601_duration_to_minutes(duration: str) -> int:
    """Converts an ISO 8601 duration like 'PT14M32S' into whole minutes (rounded up)."""
    match = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", duration or "")
    if not match:
        return 0
    hours = int(match.group(1) or 0)
    minutes = int(match.group(2) or 0)
    seconds = int(match.group(3) or 0)
    total_minutes = hours * 60 + minutes + (1 if seconds > 0 else 0)
    return total_minutes


def search_youtube_videos(
    query: str, subject: str = "Computer Science", max_results: int = 5
) -> List[Dict[str, Any]]:
    """
    Searches YouTube for `query`, fetches durations for the returned videos,
    and returns them normalized to the shared resource schema.
    Returns [] on any failure (missing key, timeout, quota, bad response).
    """
    if not settings.YOUTUBE_API_KEY:
        return []

    try:
        search_resp = requests.get(
            YOUTUBE_SEARCH_URL,
            params={
                "part": "snippet",
                "type": "video",
                "q": query,
                "maxResults": max_results,
                "key": settings.YOUTUBE_API_KEY,
                "relevanceLanguage": "en",
                "safeSearch": "strict",
            },
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
        search_resp.raise_for_status()
        search_items = search_resp.json().get("items", [])
        video_ids = [item["id"]["videoId"] for item in search_items if "videoId" in item.get("id", {})]

        if not video_ids:
            return []

        details_resp = requests.get(
            YOUTUBE_VIDEOS_URL,
            params={
                "part": "contentDetails",
                "id": ",".join(video_ids),
                "key": settings.YOUTUBE_API_KEY,
            },
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
        details_resp.raise_for_status()
        duration_by_id = {
            item["id"]: _parse_iso8601_duration_to_minutes(item["contentDetails"]["duration"])
            for item in details_resp.json().get("items", [])
        }

        results = []
        for item in search_items:
            video_id = item.get("id", {}).get("videoId")
            if not video_id:
                continue
            snippet = item.get("snippet", {})
            results.append(
                {
                    "id": f"yt_{video_id}",
                    "title": snippet.get("title", "Untitled video"),
                    "topic": query,
                    "subject": subject,
                    "type": "video",
                    "difficulty": None,  # unknown for live results; scoring treats as neutral
                    "duration_minutes": duration_by_id.get(video_id, 0),
                    "source": snippet.get("channelTitle", "YouTube"),
                    "url": f"https://www.youtube.com/watch?v={video_id}",
                    "description": (snippet.get("description") or "")[:300],
                    "quality_score": 70,  # neutral default for unverified live results
                }
            )
        return results

    except (requests.RequestException, KeyError, ValueError) as error:
        print(f"[youtube_client] YouTube search failed for query '{query}': {error!r}")
        return []