import { useAuth } from "../hooks/useAuth";

export function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-white">
        Welcome back{user ? `, ${user.name.split(" ")[0]}` : ""}
      </h1>
      <p className="mt-1 text-muted">Here's a quick look at your account.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-muted">Account status</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {user?.isActive ? "Active" : "Inactive"}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-muted">Role</p>
          <p className="mt-1 text-lg font-semibold capitalize text-white">{user?.role}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-muted">Last login</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "This is your first login"}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-6 text-sm text-muted">
        This is a deliberately small dashboard — the point of this project is
        the authentication flow, not the widgets. A real product would put
        actual work here.
      </div>
    </div>
  );
}
