import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";
import { useStudentId } from "../hooks/useStudentId.js";
import { fetchProgress } from "../services/api.js";
import ThemeToggle from "../components/common/ThemeToggle.jsx";

export default function Progress() {
  const { student, recommendations, progressByResourceId, setAllProgress } = useStudent();
  const studentId = useStudentId();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!studentId || !student.topic) {
      setLoading(false);
      return;
    }

    let isCancelled = false;
    fetchProgress(studentId, student.topic)
      .then((data) => {
        if (!isCancelled) setAllProgress(data.progress);
      })
      .catch((err) => console.error("Failed to fetch progress:", err))
      .finally(() => {
        if (!isCancelled) setLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [studentId, student.topic, setAllProgress]);

  if (recommendations.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex flex-col items-center justify-center px-4 text-center">
        <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No progress to show yet</p>
        <button
          onClick={() => navigate("/onboarding")}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition"
        >
          Start Onboarding
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <p className="text-gray-500">Loading progress...</p>
      </div>
    );
  }

  const totalResources = recommendations.length;
  const completedCount = recommendations.filter(
    (r) => progressByResourceId[r.id] === "completed"
  ).length;
  const overallPercent = totalResources > 0 ? Math.round((completedCount / totalResources) * 100) : 0;

  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference - (overallPercent / 100) * circumference;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-10 relative animate-fade-in">  
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Your Progress</h1>
          <button
            onClick={() => navigate("/dashboard")}
            className="text-sm text-primary-600 font-medium hover:underline"
          >
            ← Dashboard
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 mb-8 flex items-center gap-8">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="10" className="text-gray-200 dark:text-gray-700" />
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="text-primary-600 -rotate-90 origin-center transition-all duration-500"
            />
            <text x="60" y="66" textAnchor="middle" className="fill-gray-900 dark:fill-white text-xl font-semibold" style={{ fontSize: "22px" }}>
              {overallPercent}%
            </text>
          </svg>
          <div>
            <p className="text-sm text-gray-500 mb-1">Overall Progress</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {completedCount} / {totalResources} resources completed
            </p>
            <p className="text-sm text-gray-500 mt-1">Topic: {student.topic}</p>
          </div>
        </div>

        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Resource Progress</h3>
        <div className="space-y-2">
          {recommendations.map((resource) => {
            const status = progressByResourceId[resource.id] || "not_started";
            return (
              <div
                key={resource.id}
                className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg px-4 py-3 border border-gray-100 dark:border-gray-700 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{resource.title}</p>
                  <p className="text-xs text-gray-500">{resource.stage}</p>
                </div>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full ${
                    status === "completed"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                      : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                  }`}
                >
                  {status === "completed" ? "Completed" : "Not started"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}