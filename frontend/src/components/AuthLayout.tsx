import { ReactNode } from "react";
import { motion, MotionConfig } from "framer-motion";
import type { InteractionState } from "../types/interaction";
import { VisualPanel } from "./VisualPanel";

interface AuthLayoutProps {
  // false puts the panel on the right and shows the second avatar.
  isLogin?: boolean;
  interactionState: InteractionState;
  title: string;
  subtitle: string;
  children: ReactNode;
}

// The split screen shared by sign in, sign up and the password pages.
export function AuthLayout({ isLogin = true, interactionState, title, subtitle, children }: AuthLayoutProps) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 120, damping: 20 }}>
      <div
        className={`flex min-h-screen w-full bg-obsidian selection:bg-primary selection:text-white ${
          isLogin ? "flex-col lg:flex-row" : "flex-col lg:flex-row-reverse"
        }`}
      >
        <motion.div layout className="sticky top-0 hidden h-screen w-full lg:flex lg:w-[55%]">
          <VisualPanel isLogin={isLogin} interactionState={interactionState} />
        </motion.div>

        <motion.main layout className="z-10 flex flex-1 flex-col items-center justify-center bg-obsidian p-6">
          <div className="w-full max-w-[420px] px-6">
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 text-center lg:text-left"
            >
              <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
              <p className="mt-2 text-muted">{subtitle}</p>
            </motion.div>
            {children}
          </div>
        </motion.main>
      </div>
    </MotionConfig>
  );
}
