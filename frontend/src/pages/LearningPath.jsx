import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";
import ThemeToggle from "../components/common/ThemeToggle.jsx";

const TYPE_LABELS = {
  video: "Video",
  article: "Article",
  notes: "Notes",
  practice: "Practice",
};

const STAGE_COLORS = {
  Basics: "bg-blue-500",
  Concepts: "bg-primary-500",
  Application: "bg-amber-500",
  Practice: "bg-emerald-500",
};

export default function LearningPath() {
  const { student, recommendations } = useStudent();
  const navigate = useNavigate();

  if (recommendations.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex flex-col items-center justify-center px-4 text-center">
        <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No learning path yet
        </p>
        <button
          onClick={() => navigate("/onboarding")}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition"
        >
          Start Onboarding
        </button>
      </div>
    );
  }

  const totalSteps = recommendations.length;


return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-10 relative animate-fade-in">
    <div className="absolute top-4 right-4">
      <ThemeToggle />
    </div>
    <div className="max-w-2xl mx-auto">
<div className="flex items-center justify-between mb-1">
  <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
    {student.topic || "Your"} learning path
  </h1>
  <button
    onClick={() => navigate("/dashboard")}
    className="text-sm text-primary-600 font-medium hover:underline"
  >
    ← Dashboard
  </button>
</div>
        <p className="text-gray-500 mb-8">Your personalized learning journey, step by step.</p>

        <ol className="relative">
          {recommendations.map((resource, index) => {
            const isFirst = index === 0;
            const isLast = index === totalSteps - 1;
            const stageColor = STAGE_COLORS[resource.stage] || "bg-gray-400";

            return (
              <li key={resource.id} className="relative pl-12 pb-8">
                {/* Connecting line */}
                {!isLast && (
                  <span className="absolute left-4 top-8 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />
                )}

                {/* Step circle */}
                <span
                  className={`absolute left-0 top-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold ${
                    isFirst ? stageColor : "bg-gray-300 dark:bg-gray-600"
                  }`}
                >
                  {resource.step}
                </span>

                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-100 dark:border-gray-700 transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300">
                      {resource.stage}
                    </span>
                    <span className="text-xs text-gray-400">
                      {TYPE_LABELS[resource.type] || resource.type} · {resource.duration_minutes} min
                    </span>
                  </div>
                  <h3 className="font-medium text-gray-900 dark:text-white mb-1">{resource.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{resource.explanation}</p>
                 <button
  onClick={() => navigate(`/resource/${resource.id}`)}
  className="text-sm text-primary-600 font-medium hover:underline"
>
  View details →
</button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}