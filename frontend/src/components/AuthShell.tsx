import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icon";

// The gradient and card of the sign-in screen, for the password pages.
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center overflow-x-hidden bg-gradient-to-br from-brand-600 to-[#8e2de2] px-6 py-5 min-[601px]:px-10">
      <div className="fade w-full p-1 min-[601px]:max-w-[420px]">
        <div className="rounded-[20px] bg-[#f7f2fa] p-8 text-center shadow-[0_20px_30px_-5px_rgba(0,0,0,0.25)]">
          <Icon name="dash" className="text-[64px] text-brand-600" />
          <h1 className="switch mt-4 text-[28px] font-bold leading-9 text-[#2d3748]">{title}</h1>
          <p className="switch mt-2 text-base leading-6 tracking-wide text-[#757575]">{subtitle}</p>
          {children}
          <Link to="/login" className="mt-6 inline-block text-sm font-bold text-brand-600">
            Back to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
