import { motion } from "framer-motion";
import type { InteractionState } from "../types/interaction";
import { BearAvatar } from "./BearAvatar";
import { Logo } from "./Logo";

interface VisualPanelProps {
  isLogin: boolean;
  interactionState: InteractionState;
}

export function VisualPanel({ isLogin, interactionState }: VisualPanelProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-obsidian text-white">
      {/* Background layers */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-obsidian" />
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[100px]" />
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 mix-blend-soft-light" />
      </div>

      {/* Bear centered */}
      <div className="absolute left-0 top-0 z-10 flex h-full w-full items-center justify-center">
        <div className="relative">
          {/* Rotating background shape */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
            className="absolute -right-5 top-10 h-[310px] w-[310px] -translate-x-1/2 -translate-y-1/2 rounded-[40%] border border-white/5 bg-white/5 backdrop-blur-3xl"
          />

          {/* Glow behind bear */}
          <div className="absolute inset-0 scale-110 rounded-full bg-card/30 blur-3xl" />

          <motion.div
            key={isLogin ? "dexo" : "domo"}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.8 }}
            className="relative"
          >
            <BearAvatar type={isLogin ? "dexo" : "domo"} state={interactionState} />
            <div className="absolute -bottom-3 left-1/2 -z-10 h-8 w-40 -translate-x-1/2 rounded-[100%] bg-charcoal/60 blur-lg" />
          </motion.div>
        </div>
      </div>

      {/* Text + branding */}
      <div className="pointer-events-none relative z-20 flex h-full flex-col justify-between p-12">
        <Logo />

        <div className="max-w-md">
          <blockquote className="text-2xl font-medium leading-tight text-white/90">
            {isLogin
              ? "\"Welcome back — let’s build something remarkable.\""
              : "\"A fresh start. Let’s create something unforgettable together.\""}
          </blockquote>
          <div className="mt-4">
            <p className="font-semibold text-white">{isLogin ? "Dexo" : "Domo"}</p>
            <p className="text-sm text-muted">D-Bot Assistant</p>
          </div>
        </div>
      </div>
    </div>
  );
}
