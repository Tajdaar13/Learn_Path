import { BrowserRouter, Routes, Route } from "react-router-dom";
import { StudentProvider } from "./context/StudentContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import Landing from "./pages/Landing.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import AIProcessing from "./pages/AIProcessing.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LearningPath from "./pages/LearningPath.jsx";
import Progress from "./pages/Progress.jsx";
import ResourceDetail from "./pages/ResourceDetail.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <StudentProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/ai-processing" element={<AIProcessing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/learning-path" element={<LearningPath />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/resource/:resourceId" element={<ResourceDetail />} />
          </Routes>
        </StudentProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}