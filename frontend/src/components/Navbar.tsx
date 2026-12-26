import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Logo } from "./Logo";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // A 401 already logged us out; anything else leaves the session
      // in place so the user can try again.
      return;
    }
    navigate("/login");
  }

  return (
    <header className="border-b border-border bg-obsidian/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link to="/" aria-label="Home" className="rounded-xl">
          <Logo />
        </Link>

        <nav className="flex items-center gap-4 text-sm sm:gap-6">
          {user ? (
            <>
              <Link to="/dashboard" className="text-muted transition-colors hover:text-white">
                Dashboard
              </Link>
              <Link to="/profile" className="text-muted transition-colors hover:text-white">
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-xl border border-border bg-card/40 px-3 py-1.5 text-white transition-all hover:border-white/20 hover:bg-card/60 active:scale-95"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-muted transition-colors hover:text-white">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-primary to-accent px-3 py-1.5 text-white transition-all hover:opacity-90"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
