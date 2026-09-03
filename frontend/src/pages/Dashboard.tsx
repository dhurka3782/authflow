import { useAuth } from "../hooks/useAuth";

export function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">
        Welcome back{user ? `, ${user.name.split(" ")[0]}` : ""}
      </h1>
      <p className="mt-1 text-slate-600">Here's a quick look at your account.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl2 border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm text-slate-500">Account status</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {user?.isActive ? "Active" : "Inactive"}
          </p>
        </div>
        <div className="rounded-xl2 border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm text-slate-500">Role</p>
          <p className="mt-1 text-lg font-semibold capitalize text-slate-900">{user?.role}</p>
        </div>
        <div className="rounded-xl2 border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm text-slate-500">Last login</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "This is your first login"}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl2 border border-dashed border-slate-300 p-6 text-sm text-slate-500">
        This is a deliberately small dashboard — the point of this project is
        the authentication flow, not the widgets. A real product would put
        actual work here.
      </div>
    </div>
  );
}
