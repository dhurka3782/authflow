import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router-dom";

export function Landing() {
  const { user, isLoading } = useAuth();

  // Already logged in? Skip the marketing page and go straight to work.
  if (!isLoading && user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="mx-auto max-w-2xl py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
        A simple place to manage your account
      </h1>
      <p className="mt-4 text-base text-slate-600">
        AuthFlow is a small demo app: register, log in, and manage a basic
        profile. Built to show how authentication actually works end to
        end — nothing more.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link
          to="/register"
          className="rounded-xl2 bg-brand-600 px-5 py-2.5 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700"
        >
          Create an account
        </Link>
        <Link
          to="/login"
          className="rounded-xl2 border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
