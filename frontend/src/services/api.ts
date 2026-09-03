import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

export const api = axios.create({
  baseURL: API_URL,
});

// Attach the stored token to every outgoing request, if we have one.
// Simpler and more explicit than a global interceptor reading from
// context — this file has no dependency on React at all.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authflow_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralizes "what does the server actually mean by this error" so
// every page doesn't have to re-parse axios error shapes.
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string } | undefined;
    if (data?.error) return data.error;
    if (err.code === "ERR_NETWORK") return "Can't reach the server. Is the API running?";
  }
  return "Something went wrong. Please try again.";
}
