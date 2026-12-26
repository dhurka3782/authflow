import { Outlet } from "react-router-dom";
import { Navbar } from "../components/Navbar";

export function MainLayout() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-obsidian selection:bg-primary selection:text-white">
      {/* The same glow and grain as the sign-in panel. */}
      <div className="pointer-events-none absolute left-1/2 top-64 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[100px]" />
      <div className="pointer-events-none absolute inset-0 bg-[url('/noise.svg')] opacity-20 mix-blend-soft-light" />
      <div className="relative">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
