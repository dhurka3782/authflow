import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Spinner } from "./Spinner";

// Wraps any route that requires a logged-in user. While we're still
// checking localStorage/the /auth/me endpoint, show a spinner instead
// of redirecting — otherwise a refresh would always bounce a logged-in
// user to /login for a split second.
export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Spinner label="Checking your session" />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
