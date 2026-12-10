import { useNavigate } from "react-router-dom";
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

export default function Dashboard() {
  const {
    student,
    recommendations,
    progressByResourceId,
    setResourceProgress,
  } = useStudent();

  const studentId = useStudentId();
  const navigate = useNavigate();

  const handleMarkComplete = async (resourceId) => {
    setResourceProgress(resourceId, "completed");

    try {
      await updateProgress(
        studentId,
        resourceId,
        student.topic,
        "completed"
      );
    } catch (err) {
      console.error("Failed to save progress:", err);
    }
  };

  if (recommendations.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex flex-col items-center justify-center px-4 text-center">
        <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No learning path yet
        </p>

        <p className="text-gray-500 mb-6">
          Start onboarding to generate your personalized recommendations.
        </p>

        <button
          onClick={() => navigate("/onboarding")}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          Start Onboarding
        </button>
      </div>
    );
  }

  const topPick = recommendations[0];
  const rest = recommendations.slice(1);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-10 relative animate-fade-in">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex gap-4">
          <button onClick={() => navigate("/learning-path")} className="text-sm text-primary-600 font-medium hover:underline">
            View full path →
          </button>
          <button onClick={() => navigate("/progress")} className="text-sm text-primary-600 font-medium hover:underline">
            View progress →
          </button>
        </div>

        <p className="text-gray-500 mb-8">
          Personalized for a {student.level || "your"} level learner aiming to{" "}
          {(student.goal || "learn").toLowerCase()}.
        </p>

        {/* Continue Learning — top pick */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mb-8 border border-gray-100 dark:border-gray-700">
          <p className="text-xs uppercase tracking-wide text-primary-600 font-semibold mb-2">
            Continue Learning
          </p>

          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {topPick.title}
          </h2>

          <p className="text-sm text-gray-500 mb-3">
            {TYPE_LABELS[topPick.type] || topPick.type} ·{" "}
            {topPick.duration_minutes} min · {topPick.source}
          </p>

          <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
            {topPick.explanation}
          </p>

          <div className="flex gap-2">
            <a
              href={topPick.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              Start Learning →
            </a>

            <button
              onClick={() => handleMarkComplete(topPick.id)}
              disabled={progressByResourceId[topPick.id] === "completed"}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              {progressByResourceId[topPick.id] === "completed"
                ? "✓ Completed"
                : "Mark Complete"}
            </button>
          </div>
        </div>

        {/* Recommended grid — remaining resources */}
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
          Recommended for you
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rest.map((resource) => (
            <div
              key={resource.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-100 dark:border-gray-700 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium px-2 py-0.5 rounded bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300">
                  {TYPE_LABELS[resource.type] || resource.type}
                </span>

                <span className="text-xs text-gray-400">
                  {resource.duration_minutes} min
                </span>
              </div>

              <h4 className="font-medium text-gray-900 dark:text-white mb-1 line-clamp-2">
                {resource.title}
              </h4>

              <p className="text-xs text-gray-500 mb-2">
                {resource.source}
              </p>

              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                {resource.explanation}
              </p>

              <button
                onClick={() => navigate(`/resource/${resource.id}`)}
                className="text-sm text-primary-600 font-medium hover:underline"
              >
                View details →
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}