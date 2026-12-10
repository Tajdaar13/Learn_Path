import { createContext, useCallback, useContext, useMemo, useState } from "react";

const StudentContext = createContext(null);

const DEFAULT_STUDENT = {
  subject: "",
  topic: "",
  level: "",
  goal: "",
  preferred_formats: [],
  study_time: "",
};

export function StudentProvider({ children }) {
  const [student, setStudent] = useState(DEFAULT_STUDENT);
  const [recommendations, setRecommendations] = useState([]);
  const [progressByResourceId, setProgressByResourceId] = useState({});

  const updateStudent = useCallback((updates) => {
    setStudent((prev) => ({ ...prev, ...updates }));
  }, []);

  const setResourceProgress = useCallback((resourceId, status) => {
    setProgressByResourceId((prev) => ({ ...prev, [resourceId]: status }));
  }, []);

  const setAllProgress = useCallback((progressList) => {
    const map = {};
    for (const p of progressList) {
      map[p.resource_id] = p.status;
    }
    setProgressByResourceId(map);
  }, []);

  const value = useMemo(
    () => ({
      student,
      updateStudent,
      recommendations,
      setRecommendations,
      progressByResourceId,
      setResourceProgress,
      setAllProgress,
    }),
    [student, updateStudent, recommendations, progressByResourceId, setResourceProgress, setAllProgress]
  );

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}

export function useStudent() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error("useStudent must be used within a StudentProvider");
  }
  return context;
}