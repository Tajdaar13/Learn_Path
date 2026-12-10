import { useNavigate } from "react-router-dom";
import ThemeToggle from "../components/common/ThemeToggle.jsx";

const FEATURES = [
  {
    title: "Personalized for you",
    description: "Recommendations shaped by your level, goals, and available time.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" />
      </svg>
    ),
  },
  {
    title: "Curated & trusted resources",
    description: "Every resource is checked for quality — no random, low-value links.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    title: "Learn at your own pace",
    description: "A step-by-step path that adapts to how much time you actually have.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 relative overflow-hidden animate-fade-in">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      {/* Soft background accent */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-100 dark:bg-primary-900/20 rounded-full blur-3xl" />
      <div className="absolute top-40 -left-24 w-72 h-72 bg-primary-50 dark:bg-primary-900/10 rounded-full blur-3xl" />

      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center py-20">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-medium mb-6">
          ✦ Learn Smarter with AI
        </span>

        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4 max-w-2xl">
          Find the Right Resources. <span className="text-primary-600">For Your Journey.</span>
        </h1>

        <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-md">
          Personalized learning paths powered by AI, tailored to your goals, level, and learning style.
        </p>

        <button
          onClick={() => navigate("/onboarding")}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition hover:-translate-y-0.5 hover:shadow-lg mb-16"
        >
          Get Started →
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-100 dark:border-gray-700 text-left transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center mb-3">
                {feature.icon}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1 text-sm">{feature.title}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}