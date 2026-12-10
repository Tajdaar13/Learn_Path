/**
 * Central API client for the Learn Path backend.
 * Every component that needs backend data should import from here
 * rather than calling fetch() directly.
 */

const API_BASE_URL = "http://127.0.0.1:8000";

async function handleResponse(response) {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = errorBody.detail || `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return response.json();
}

export async function fetchRecommendations(student, topN = 5) {
  const response = await fetch(`${API_BASE_URL}/api/recommendations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ student, top_n: topN }),
  });
  return handleResponse(response);
}

export async function updateProgress(studentId, resourceId, topic, status) {
  const response = await fetch(`${API_BASE_URL}/api/progress`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ student_id: studentId, resource_id: resourceId, topic, status }),
  });
  return handleResponse(response);
}

export async function fetchProgress(studentId, topic) {
  const url = topic
    ? `${API_BASE_URL}/api/progress/${studentId}?topic=${encodeURIComponent(topic)}`
    : `${API_BASE_URL}/api/progress/${studentId}`;
  const response = await fetch(url);
  return handleResponse(response);
}