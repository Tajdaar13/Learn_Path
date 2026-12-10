import { useParams, useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";
import { useStudentId } from "../hooks/useStudentId.js";
import { updateProgress } from "../services/api.js";
import ThemeToggle from "../components/common/ThemeToggle.jsx";

const TYPE_LABELS = {
  video: "Video",
  article: "Article",
  notes: "Notes",
  practice: "Practice",
};

export default function ResourceDetail() {
  const { resourceId } = useParams();
  const navigate = useNavigate();
  const { student, recommendations, progressByResourceId, setResourceProgress } = useStudent();
  const studentId = useStudentId();

  const resource = recommendations.find((r) => r.id === resourceId);

  if (!resource) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex flex-col items-center justify-center px-4 text-center">
        <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Resource not found</p>
        <p className="text-gray-500 mb-6">It may have expired, or you haven't generated a path yet.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const status = progressByResourceId[resource.id] || "not_started";
  const relatedResources = recommendations.filter((r) => r.id !== resource.id).slice(0, 3);

  const handleMarkComplete = async () => {
    setResourceProgress(resource.id, "completed");
    try {
      await updateProgress(studentId, resource.id, student.topic, "completed");
    } catch (err) {
      console.error("Failed to save progress:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-10 relative animate-fade-in">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate("/dashboard")}
          className="text-sm text-primary-600 font-medium hover:underline mb-6 inline-block"
        >
          ← Back to Learning Path
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300">
              {TYPE_LABELS[resource.type] || resource.type}
            </span>
            <span className="text-xs text-gray-400">
              {resource.duration_minutes} min · {resource.difficulty || "Any level"}
            </span>
            {status === "completed" && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                ✓ Completed
              </span>
            )}
          </div>

          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">{resource.title}</h1>
          <p className="text-sm text-gray-500 mb-4">{resource.source}</p>

          <p className="text-gray-700 dark:text-gray-300 mb-4">{resource.description}</p>

          <div className="bg-primary-50 dark:bg-gray-900 border border-transparent dark:border-primary-800 rounded-lg p-4 mb-5">
            <p className="text-xs font-semibold text-primary-700 dark:text-primary-300 uppercase tracking-wide mb-1">
              Why this fits you
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-200">{resource.explanation}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Match score: {resource.match_score}%</p>
          </div>

          <div className="flex gap-2">
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition"
            >
              Start Learning →
            </a>
            <button
              onClick={handleMarkComplete}
              disabled={status === "completed"}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              {status === "completed" ? "✓ Completed" : "Mark Complete"}
            </button>
          </div>
        </div>

        {relatedResources.length > 0 && (
          <>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Related Resources</h3>
            <div className="space-y-2">
              {relatedResources.map((related) => (
                <button
                  key={related.id}
                  onClick={() => navigate(`/resource/${related.id}`)}
                  className="w-full text-left bg-white dark:bg-gray-800 rounded-lg px-4 py-3 border border-gray-100 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{related.title}</p>
                      <p className="text-xs text-gray-500">
                        {TYPE_LABELS[related.type] || related.type} · {related.duration_minutes} min
                      </p>
                    </div>
                    <span className="text-primary-600 text-sm">→</span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}