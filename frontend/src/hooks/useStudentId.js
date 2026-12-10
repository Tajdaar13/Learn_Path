import { useEffect, useState } from "react";

const STORAGE_KEY = "learnpath_student_id";

function generateId() {
  return `anon_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function useStudentId() {
  const [studentId, setStudentId] = useState(null);

  useEffect(() => {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = generateId();
      localStorage.setItem(STORAGE_KEY, id);
    }
    setStudentId(id);
  }, []);

  return studentId;
}