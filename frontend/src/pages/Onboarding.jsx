import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext.jsx";
import ThemeToggle from "../components/common/ThemeToggle.jsx";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const GOALS = ["Prepare for exam", "Understand concepts", "Revise", "Explore the topic"];
const FORMATS = ["Videos", "Articles", "Notes", "Practice"];
const STUDY_TIMES = ["15 min", "30 min", "1 hour", "2+ hours"];

export default function Onboarding() {
  const navigate = useNavigate();
  const { updateStudent } = useStudent();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    subject: "",
    topic: "",
    level: "",
    goal: "",
    preferred_formats: [],
    study_time: "",
  });

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const toggleFormat = (format) => {
    setForm((prev) => ({
      ...prev,
      preferred_formats: prev.preferred_formats.includes(format)
        ? prev.preferred_formats.filter((f) => f !== format)
        : [...prev.preferred_formats, format],
    }));
  };

  const isStep1Valid = form.subject.trim() && form.topic.trim() && form.level;
  const isStep2Valid = form.goal && form.preferred_formats.length > 0 && form.study_time;

  const handleGenerate = () => {
    updateStudent(form);
    navigate("/ai-processing");
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center px-4 relative animate-fade-in">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-6">
          <div className="h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-600 transition-all"
              style={{ width: step === 1 ? "50%" : "100%" }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">Step {step} of 2</p>
        </div>

        {step === 1 && (
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
              Let's personalize your learning
            </h1>
            <p className="text-gray-500 mb-6">Tell us a bit about your academic context.</p>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              What are you studying?
            </label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setField("subject", e.target.value)}
              placeholder="e.g. Computer Science"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg mb-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              What topic are you interested in?
            </label>
            <input
              type="text"
              value={form.topic}
              onChange={(e) => setField("topic", e.target.value)}
              placeholder="e.g. Python Functions"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg mb-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Your current level
            </label>
            <div className="grid grid-cols-3 gap-2 mb-6">
              {LEVELS.map((level) => (
                <button
                  key={level}
                  onClick={() => setField("level", level)}
                  className={`px-3 py-2 rounded-lg border text-sm ${
                    form.level === level
                      ? "bg-primary-600 text-white border-primary-600"
                      : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <button
              disabled={!isStep1Valid}
              onClick={() => setStep(2)}
              className="w-full py-3 bg-primary-600 text-white rounded-lg font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary-700 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              Next →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Goals & Preferences
            </h1>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              What do you want to achieve?
            </label>
            <div className="grid grid-cols-2 gap-2 mb-6">
              {GOALS.map((goal) => (
                <button
                  key={goal}
                  onClick={() => setField("goal", goal)}
                  className={`px-3 py-2 rounded-lg border text-sm text-left ${
                    form.goal === goal
                      ? "bg-primary-600 text-white border-primary-600"
                      : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              How do you prefer learning? (select any)
            </label>
            <div className="grid grid-cols-4 gap-2 mb-6">
              {FORMATS.map((format) => (
                <button
                  key={format}
                  onClick={() => toggleFormat(format)}
                  className={`px-2 py-2 rounded-lg border text-sm ${
                    form.preferred_formats.includes(format)
                      ? "bg-primary-600 text-white border-primary-600"
                      : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {format}
                </button>
              ))}
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              How much time do you have?
            </label>
            <div className="grid grid-cols-4 gap-2 mb-6">
              {STUDY_TIMES.map((time) => (
                <button
                  key={time}
                  onClick={() => setField("study_time", time)}
                  className={`px-2 py-2 rounded-lg border text-sm ${
                    form.study_time === time
                      ? "bg-primary-600 text-white border-primary-600"
                      : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300"
              >
                ← Back
              </button>
              <button
                disabled={!isStep2Valid}
                onClick={handleGenerate}
                className="flex-1 py-3 bg-primary-600 text-white rounded-lg font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary-700 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                Generate My Learning Path
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}