import { forwardRef, InputHTMLAttributes, useState } from "react";
import { Icon } from "./Icon";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon: "email" | "lock";
  error?: string;
}

// Material 3 outlined field with a floating label and, for passwords, a
// show/hide button.
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField(
  { id, label, icon, error, type = "text", ...input },
  ref
) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <div className="relative">
        <Icon name={icon} className="pointer-events-none absolute left-2 top-3 z-10 text-2xl text-brand-600" />
        <input
          {...input}
          ref={ref}
          id={id}
          type={isPassword && visible ? "text" : type}
          placeholder=" "
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`peer h-12 w-full rounded-xl border bg-[#fafafa] pl-10 text-base tracking-[0.03em] text-[#1d1b20] outline-none hover:bg-[#f0f0f0] focus:border-2 ${
            isPassword ? "pr-11" : "pr-3"
          } ${error ? "border-2 border-[#f44336] focus:border-[#b3261e]" : "border-[#79747e] focus:border-brand-600"}`}
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-2 top-0 -translate-y-1/2 bg-gradient-to-b from-[#f7f2fa] from-50% to-[#fafafa] to-50% px-1 text-xs leading-4 transition-all duration-150 peer-placeholder-shown:left-9 peer-placeholder-shown:top-1/2 peer-placeholder-shown:bg-none peer-placeholder-shown:text-base peer-focus:left-2 peer-focus:top-0 peer-focus:bg-gradient-to-b peer-focus:text-xs ${
            error ? "text-[#b3261e]" : "text-[#49454f] peer-focus:text-brand-600"
          }`}
        >
          {label}
        </label>
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full text-[#757575] hover:bg-black/5"
          >
            <Icon name={visible ? "visibility" : "visibilityOff"} className="text-2xl" />
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="px-3 pt-1 text-xs tracking-wide text-[#b3261e]">
          {error}
        </p>
      )}
    </div>
  );
});
