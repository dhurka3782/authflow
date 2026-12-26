import { motion } from "framer-motion";
import type { InteractionState } from "../types/interaction";

interface BearAvatarProps {
  type: "dexo" | "domo";
  state: InteractionState;
}

// Where each paw is, and the arm reaching to it, for every state. The arm
// paths share one shape (M … Q …) so they can be animated into each other.
const leftArm = {
  idle: { d: "M 64 188 Q 42 196 38 234" },
  text: { d: "M 64 188 Q 36 196 40 224" },
  password: { d: "M 64 188 Q 10 164 68 100" },
};
const rightArm = {
  idle: { d: "M 136 188 Q 158 196 162 234" },
  text: { d: "M 136 188 Q 164 196 160 224" },
  password: { d: "M 136 188 Q 190 164 132 100" },
};
const leftPaw = { idle: { x: 0, y: 0 }, text: { x: 2, y: -10 }, password: { x: 30, y: -134 } };
const rightPaw = { idle: { x: 0, y: 0 }, text: { x: -2, y: -10 }, password: { x: -30, y: -134 } };

const spring = { type: "spring", stiffness: 120, damping: 15 } as const;

export function BearAvatar({ type, state }: BearAvatarProps) {
  const isBubu = type === "dexo";

  const colors = {
    skin: isBubu ? "#ffffff" : "#d4a373",
    stroke: isBubu ? "#e4e4e7" : "#a97142",
    ears: isBubu ? "#ffffff" : "#8b5e3c",
    inner: isBubu ? "#52525b" : "#5c3d26",
    belly: isBubu ? "#f4f4f5" : "#e8c9a4",
    cheeks: "#f472b6",
  };

  const eyeBlink = {
    scaleY: [1, 0.1, 1],
    transition: { duration: 0.4, repeat: Infinity, repeatDelay: state === "text" ? 0.5 : 3 },
  };

  const outline = { fill: colors.skin, stroke: colors.stroke, strokeWidth: 3 };

  return (
    <div className="relative h-[390px] max-h-[50vh] w-64">
      <motion.svg viewBox="0 0 200 305" className="h-full w-full drop-shadow-2xl" initial="idle" animate={state}>
        {/* Legs, tucked under the body */}
        {[78, 122].map((x) => (
          <g key={x} strokeLinecap="round">
            <path d={`M ${x} 232 V 280`} stroke={colors.stroke} strokeWidth="36" />
            <path d={`M ${x} 232 V 280`} stroke={colors.skin} strokeWidth="30" />
          </g>
        ))}

        {/* Body */}
        <ellipse cx="100" cy="204" rx="48" ry="50" {...outline} />
        <ellipse cx="100" cy="209" rx="28" ry="32" fill={colors.belly} />

        {/* Feet */}
        {[73, 127].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="286" rx="25" ry="15" {...outline} />
            {[-10, 0, 10].map((toe) => (
              <circle key={toe} cx={x + toe} cy={toe === 0 ? 281 : 283} r="3.5" fill={colors.inner} opacity="0.35" />
            ))}
          </g>
        ))}

        {/* Ears */}
        <circle cx="40" cy="50" r="25" fill={colors.ears} />
        <circle cx="160" cy="50" r="25" fill={colors.ears} />
        <circle cx="40" cy="50" r="12" fill={colors.inner} opacity="0.6" />
        <circle cx="160" cy="50" r="12" fill={colors.inner} opacity="0.6" />

        {/* Head */}
        <motion.g variants={{ idle: { y: 0 }, text: { y: 2 }, password: { y: 0 } }}>
          <ellipse cx="100" cy="110" rx="80" ry="70" {...outline} />
          <ellipse cx="45" cy="115" rx="12" ry="8" fill={colors.cheeks} opacity="0.6" />
          <ellipse cx="155" cy="115" rx="12" ry="8" fill={colors.cheeks} opacity="0.6" />

          {state !== "password" && (
            <g>
              <motion.ellipse cx="70" cy="95" rx="8" ry="10" fill="#18181b" animate={eyeBlink} />
              <circle cx="73" cy="92" r="3" fill="white" />
              <motion.ellipse cx="130" cy="95" rx="8" ry="10" fill="#18181b" animate={eyeBlink} />
              <circle cx="133" cy="92" r="3" fill="white" />
            </g>
          )}

          <ellipse cx="100" cy="115" rx="20" ry="14" fill="#fff" opacity={isBubu ? 0 : 0.4} />
          <ellipse cx="100" cy="110" rx="8" ry="5" fill="#18181b" />
          <path d="M 92 120 Q 100 128 108 120" fill="transparent" stroke="#18181b" strokeWidth="3" strokeLinecap="round" />
        </motion.g>

        {/* Arms: a wide outline with the fur colour drawn over it */}
        {[leftArm, rightArm].map((arm, i) => (
          <g key={i} fill="none" strokeLinecap="round">
            <motion.path d={arm.idle.d} variants={arm} transition={spring} stroke={colors.stroke} strokeWidth="30" />
            <motion.path d={arm.idle.d} variants={arm} transition={spring} stroke={colors.skin} strokeWidth="24" />
          </g>
        ))}

        {/* Paws; they cover the eyes while a password is typed */}
        <motion.g variants={leftPaw} transition={spring}>
          <ellipse cx="38" cy="234" rx="19" ry="18" {...outline} />
          <ellipse cx="38" cy="236" rx="9" ry="7" fill={colors.inner} opacity="0.2" />
        </motion.g>
        <motion.g variants={rightPaw} transition={spring}>
          <ellipse cx="162" cy="234" rx="19" ry="18" {...outline} />
          <ellipse cx="162" cy="236" rx="9" ry="7" fill={colors.inner} opacity="0.2" />
        </motion.g>
      </motion.svg>
    </div>
  );
}
