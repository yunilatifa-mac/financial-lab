const TEACHER_KEY = "cf-live-teacher-token";
const STUDENT_KEY = "cf-live-student-token";

export const liveTokens = {
  getTeacher: () => typeof window === "undefined" ? "" : window.localStorage.getItem(TEACHER_KEY) ?? "",
  setTeacher: (token: string) => window.localStorage.setItem(TEACHER_KEY, token),
  clearTeacher: () => window.localStorage.removeItem(TEACHER_KEY),
  getStudent: () => typeof window === "undefined" ? "" : window.localStorage.getItem(STUDENT_KEY) ?? "",
  setStudent: (token: string) => window.localStorage.setItem(STUDENT_KEY, token),
  clearStudent: () => window.localStorage.removeItem(STUDENT_KEY),
};

export function contentText(content: Record<string, import("./live-class.schemas").LiveValue>) {
  return Object.entries(content).map(([key, value]) => `${key}: ${String(value ?? "")}`).join(" • ");
}
