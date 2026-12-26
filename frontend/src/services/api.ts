import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

// The session lives in an httpOnly cookie that scripts can't read;
// withCredentials makes the browser send it to the API.
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// If the server rejects the session (expired, logged out elsewhere, or
// deactivated), tell the app so the UI stops looking logged in.
export const SESSION_EXPIRED_EVENT = "authflow:session-expired";

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && error.config?.url !== "/auth/login") {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
  return Promise.reject(error);
});

// Centralizes "what does the server actually mean by this error" so
// every page doesn't have to re-parse axios error shapes.
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; details?: { message: string }[] } | undefined;
    // Validation errors say what is wrong in "details".
    const message = data?.details?.[0]?.message ?? data?.error;
    if (message) return message;
    if (err.code === "ERR_NETWORK") return "Can't reach the server. Is the API running?";
  }
  return "Something went wrong. Please try again.";
}
