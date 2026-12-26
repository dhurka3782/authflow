export function Logo() {
  return (
    <span className="flex items-center gap-3">
      <span className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-border bg-obsidian shadow-2xl">
        <span className="absolute inset-0 bg-gradient-to-tr from-primary to-accent opacity-20" />
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="relative h-6 w-6"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <defs>
            <linearGradient id="logoGradient" x1="0" y1="0" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          {/* A gradient does not paint on a straight line, so this one is solid. */}
          <path d="M7 4v16" stroke="#6366f1" />
          <path d="M10 4h3c4 0 7 3 7 8s-3 8-7 8h-3" stroke="white" />
          <path d="M14 8l2 -2" stroke="white" strokeWidth="2" strokeOpacity="0.5" />
        </svg>
      </span>
      <span className="text-xl font-bold tracking-tight text-white">AuthFlow</span>
    </span>
  );
}
