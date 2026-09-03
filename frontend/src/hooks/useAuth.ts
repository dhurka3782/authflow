import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// Small wrapper so components import `useAuth()` instead of reaching
// into useContext + AuthContext directly, and get a clear error if
// they forget to wrap the app in <AuthProvider>.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
