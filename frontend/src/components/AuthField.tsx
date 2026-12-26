import { forwardRef, InputHTMLAttributes, ReactNode, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { InteractionState } from "../types/interaction";
import { FormError } from "./FormError";
import { Input } from "./ui/input";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  // Shown opposite the label, e.g. the "Forgot?" link.
  action?: ReactNode;
  onInteractionChange: (state: InteractionState) => void;
}

export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField(
  { id, label, error, action, onInteractionChange, type = "text", onBlur, ...input },
  ref
) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="ml-1 text-xs font-medium text-muted">
          {label}
        </label>
        {action}
      </div>
      <div className="relative">
        <Input
          {...input}
          ref={ref}
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`bg-graphite ${isPassword ? "pr-10" : ""} ${error ? "border-red-500/70" : ""}`}
          onFocus={() => onInteractionChange(isPassword ? "password" : "text")}
          onBlur={(e) => {
            onBlur?.(e);
            onInteractionChange("idle");
          }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      <FormError id={`${id}-error`} message={error} />
    </div>
  );
});
