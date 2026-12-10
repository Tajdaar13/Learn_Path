import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";
import { fetchRecommendations } from "../services/api.js";

const PROCESSING_STEPS = [
  "Understanding your goals",
  "Finding relevant resources",
  "Matching to your level",
  "Building your learning path",
];

export default function AIProcessing() {
  const { student, setRecommendations } = useStudent();
  const navigate = useNavigate();
  const [completedSteps, setCompletedSteps] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isCancelled = false;

    // Animate through the step labels while the real request is in flight,
    // so the loading screen reflects actual progress rather than a fixed timer.
    const stepInterval = setInterval(() => {
      setCompletedSteps((prev) => Math.min(prev + 1, PROCESSING_STEPS.length - 1));
    }, 900);

    async function loadRecommendations() {
      try {
        const data = await fetchRecommendations(student, 5);
        if (isCancelled) return;

        setCompletedSteps(PROCESSING_STEPS.length);
        setRecommendations(data.resources);
        setTimeout(() => {
          if (!isCancelled) navigate("/dashboard");
        }, 500);
      } catch (err) {
        if (!isCancelled) setError(err.message);
      }
    }

    loadRecommendations();

    return () => {
      isCancelled = true;
      clearInterval(stepInterval);
    };
  }, [student, setRecommendations, navigate]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white px-4">
        <p className="text-lg font-semibold mb-2">Something went wrong generating your path</p>
        <p className="text-sm text-gray-400 mb-6">{error}</p>
        <button
          onClick={() => navigate("/onboarding")}
          className="px-4 py-2 bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          Back to onboarding
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white px-4">
      <h1 className="text-2xl font-semibold mb-8">Creating your personalized learning path...</h1>
      <ul className="space-y-3">
        {PROCESSING_STEPS.map((step, index) => (
          <li key={step} className="flex items-center gap-3">
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                index < completedSteps
                  ? "bg-primary-500"
                  : index === completedSteps
                  ? "bg-primary-700 animate-pulse"
                  : "bg-gray-700"
              }`}
            >
              {index < completedSteps ? "✓" : ""}
            </span>
            <span className={index <= completedSteps ? "text-white" : "text-gray-500"}>{step}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}