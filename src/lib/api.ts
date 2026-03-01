import type { Course } from "@/types/course";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Get auth token from localStorage
function getAuthToken(): string | null {
  return localStorage.getItem("auth_token");
}

// Add auth header to requests
function getAuthHeaders(): HeadersInit {
  const token = getAuthToken();
  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (token) {
    headers["x-auth-token"] = token;
  }
  return headers;
}

const normalizeCourse = (raw: any): Course => ({
  id: raw.id || raw._id || crypto.randomUUID(),
  title: raw.title ?? "",
  description: raw.description ?? "",
  overview: raw.overview ?? "",
  learningOutcomes: raw.learningOutcomes ?? [],
  prerequisites: raw.prerequisites ?? [],
  estimatedDuration: raw.estimatedDuration ?? "",
  difficulty: raw.difficulty ?? "beginner",
  modules: raw.modules ?? [],
  createdAt: raw.createdAt ?? new Date().toISOString(),
  progress: raw.progress ?? 0,
});

// Authentication APIs
export async function login(email: string, password: string) {
  const response = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ msg: "Login failed" }));
    throw new Error(errorData.msg || "Login failed");
  }

  return response.json();
}

export async function register(username: string, email: string, password: string) {
  const response = await fetch(`${API}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ msg: "Registration failed" }));
    throw new Error(errorData.msg || "Registration failed");
  }

  return response.json();
}

export async function getCurrentUser() {
  const token = getAuthToken();
  if (!token) return null;

  // For now, we'll decode the token on the client side
  // In production, you might want a /auth/me endpoint
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return { id: payload.user.id };
  } catch {
    return null;
  }
}

// Course APIs
export async function saveCourse(course: Course): Promise<Course> {
  const response = await fetch(`${API}/api/courses`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(course),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Failed to save course");
  }

  const data = await response.json();
  return normalizeCourse(data);
}

export async function generateCourse(input: {
  topic: string;
  skillLevel: "beginner" | "intermediate" | "advanced";
  duration: string;
  language: string;
}): Promise<Course> {
  const response = await fetch(`${API}/api/generate-course`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    let errorMessage = "Failed to generate course";
    try {
      const errorData = await response.json();
      errorMessage = errorData.msg || errorData.error || errorMessage;
    } catch {
      const text = await response.text();
      errorMessage = text || errorMessage;
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  return normalizeCourse(data);
}

export async function getUserCourses(): Promise<Course[]> {
  const response = await fetch(`${API}/api/courses`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ msg: "Failed to fetch courses" }));
    throw new Error(errorData.msg || "Failed to fetch courses");
  }

  const data = await response.json();
  return Array.isArray(data) ? data.map(normalizeCourse) : [];
}

export async function deleteCourse(courseId: string): Promise<void> {
  const response = await fetch(`${API}/api/courses/${courseId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ msg: "Failed to delete course" }));
    throw new Error(errorData.msg || "Failed to delete course");
  }
}

export async function chatWithMentor(message: string, context?: any): Promise<string> {
  const response = await fetch(`${API}/api/chat`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ message, context }),
  });

  if (!response.ok) {
    let errorMessage = "Failed to chat";
    try {
      const errorData = await response.json();
      errorMessage = errorData.msg || errorData.error || errorMessage;
    } catch {
      const text = await response.text();
      errorMessage = text || errorMessage;
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  return data.reply;
}
