"""
Wraps calls to Gemini for two jobs:
1. Contextual reranking of the top-scored resources.
2. Generating a short "why this fits you" explanation per resource.

Fails soft: if the Gemini call errors out (bad key, quota, timeout, bad
JSON), we fall back to the scorer's original order and a generic
explanation. Results are cached in-memory per unique (student context +
resource set) so repeated identical requests during testing don't burn
API quota.
"""

import hashlib
import json
from typing import Any, Dict, List

from google import genai
from google.genai import types

from app.core.config import settings

MODEL_NAME = "gemini-3.6-flash"
REQUEST_TIMEOUT_MS = 15000

_client = None
if settings.GEMINI_API_KEY:
    _client = genai.Client(api_key=settings.GEMINI_API_KEY)

# Simple in-memory cache: {cache_key: ordered_resources_with_explanations}.
# Resets when the server restarts. Purely to avoid burning the very tight
# free-tier daily quota on repeated identical dev/testing requests.
_response_cache: Dict[str, List[Dict[str, Any]]] = {}


def _build_cache_key(resources: List[Dict[str, Any]], student: Dict[str, Any]) -> str:
    resource_ids = sorted(r["id"] for r in resources)
    key_payload = json.dumps({"resource_ids": resource_ids, "student": student}, sort_keys=True)
    return hashlib.sha256(key_payload.encode("utf-8")).hexdigest()


def _build_rerank_prompt(resources: List[Dict[str, Any]], student: Dict[str, Any]) -> str:
    resource_summaries = [
        {
            "id": r["id"],
            "title": r["title"],
            "type": r["type"],
            "difficulty": r.get("difficulty"),
            "duration_minutes": r.get("duration_minutes"),
            "match_score": r.get("match_score"),
        }
        for r in resources
    ]

    return f"""You are ranking learning resources for a student and explaining why each fits them.

Student context:
- Subject: {student.get("subject")}
- Topic: {student.get("topic")}
- Level: {student.get("level")}
- Goal: {student.get("goal")}
- Preferred formats: {student.get("preferred_formats")}
- Available study time: {student.get("study_time")}

Candidate resources (already numerically pre-scored, id, title, type, difficulty, duration, match_score):
{json.dumps(resource_summaries, indent=2)}

Task:
1. Reorder these resources by how well they truly fit this student's context and stated goal.
2. For each resource, write ONE short sentence (max 25 words) explaining why it fits this student specifically.

Respond ONLY with valid JSON, no markdown fences, no preamble, in this exact shape:
[
  {{"id": "resource_id", "explanation": "short sentence here"}},
  ...
]
Include every resource id exactly once, ordered best-fit first."""


def rerank_and_explain(
    resources: List[Dict[str, Any]], student: Dict[str, Any]
) -> List[Dict[str, Any]]:
    """
    Takes scored resources, asks Gemini to reorder + explain them, and
    returns the resources in Gemini's order with an `explanation` field
    added. Falls back to the original score order with a generic
    explanation if Gemini is unavailable or errors. Caches successful
    results in-memory to avoid repeat quota usage on identical requests.
    """
    if not resources:
        return []

    cache_key = _build_cache_key(resources, student)
    if cache_key in _response_cache:
        print("[gemini_client] Cache hit — reusing previous Gemini response.")
        return _response_cache[cache_key]

    if not _client:
        print("[gemini_client] No GEMINI_API_KEY configured — using fallback explanations.")
        return _fallback(resources, student)

    try:
        prompt = _build_rerank_prompt(resources, student)
        response = _client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.3,
                http_options=types.HttpOptions(timeout=REQUEST_TIMEOUT_MS),
            ),
        )
        raw_text = (response.text or "").strip()
        raw_text = raw_text.removeprefix("```json").removeprefix("```").removesuffix("```").strip()

        gemini_order = json.loads(raw_text)
        explanation_by_id = {item["id"]: item.get("explanation", "") for item in gemini_order}

        resource_by_id = {r["id"]: r for r in resources}
        ordered = []
        for item in gemini_order:
            resource = resource_by_id.get(item["id"])
            if resource:
                ordered.append({**resource, "explanation": explanation_by_id.get(item["id"], "")})

        included_ids = {r["id"] for r in ordered}
        for r in resources:
            if r["id"] not in included_ids:
                ordered.append({**r, "explanation": _generic_explanation(r, student)})

        _response_cache[cache_key] = ordered
        return ordered

    except Exception as error:  # noqa: BLE001 - intentionally broad, this is the fail-soft boundary
        print(f"[gemini_client] Gemini call failed, using fallback: {error!r}")
        return _fallback(resources, student)


def _generic_explanation(resource: Dict[str, Any], student: Dict[str, Any]) -> str:
    return (
        f"Matches your {student.get('level', 'current')} level and "
        f"{student.get('goal', 'learning')} goal for {student.get('topic', 'this topic')}."
    )


def _fallback(resources: List[Dict[str, Any]], student: Dict[str, Any] = None) -> List[Dict[str, Any]]:
    student = student or {}
    return [{**r, "explanation": _generic_explanation(r, student)} for r in resources]