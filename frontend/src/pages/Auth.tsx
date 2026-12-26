import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthField } from "../components/AuthField";
import { primaryButton } from "../components/styles";
import { LoadingDialog, SuccessDialog } from "../components/AuthDialogs";
import { Icon } from "../components/Icon";
import { showSnackbar } from "../components/showSnackbar";
import { Spinner } from "../components/Spinner";
import { useAuth } from "../hooks/useAuth";
import { checkNewPassword, EMAIL_PATTERN } from "../schemas/password";
import { api, getErrorMessage } from "../services/api";
import type { AuthResponse, User } from "../types/user";

interface FormValues {
  email: string;
  password: string;
  confirmPassword: string;
}

const socials = [
  { label: "Google", icon: "google", color: "text-[#db4437]" },
  { label: "Apple", icon: "apple", color: "text-black" },
  { label: "Facebook", icon: "facebook", color: "text-[#4267b2]" },
] as const;

// Sign in and sign up on one card; /login and /register only pick the mode.
export function Auth() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLogin = location.pathname !== "/register";
  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  const [busy, setBusy] = useState(false);
  // Set once the server has accepted the form, until Continue is pressed.
  const [success, setSuccess] = useState<{ user: User | null } | null>(null);
  const card = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({ reValidateMode: "onSubmit" });

  // Same entrance as the original: fade once, slide up on every mode change.
  const animate = (frames: Keyframe[], duration: number, easing: string) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    card.current?.animate(frames, { duration, easing });
  };
  useLayoutEffect(() => {
    if (!isLoading) animate([{ opacity: 0 }, { opacity: 1 }], 800, "cubic-bezier(0.42,0,0.58,1)");
  }, [isLoading]);
  useLayoutEffect(() => {
    if (!isLoading) {
      animate([{ translate: "0 30%" }, { translate: "0 0" }], 600, "cubic-bezier(0.215,0.61,0.355,1)");
    }
  }, [isLoading, isLogin]);
  useEffect(() => reset(), [isLogin, reset]);

  if (isLoading) return <Spinner label="Checking your session" />;
  if (user) return <Navigate to={redirectTo} replace />;

  const toggleMode = () =>
    navigate(isLogin ? "/register" : "/login", { replace: true, state: location.state });

  async function onSubmit({ email, password }: FormValues) {
    setBusy(true);
    try {
      const address = email.trim();
      if (isLogin) {
        const res = await api.post<AuthResponse>("/auth/login", { email: address, password });
        setSuccess({ user: res.data.user });
      } else {
        // The form has no name field, so start with the part before "@".
        // It can be changed on the Profile page.
        const local = address.split("@")[0];
        const name = (local.length >= 2 ? local : address).slice(0, 80);
        await api.post("/auth/register", { name, email: address, password });
        // Sign-up starts a session; end it so the user signs in next.
        await api.post("/auth/logout");
        setSuccess({ user: null });
      }
    } catch (err) {
      showSnackbar(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function handleContinue() {
    const signedIn = success?.user;
    setSuccess(null);
    if (signedIn) {
      showSnackbar("Signed in.");
      login(signedIn);
    } else {
      showSnackbar("Signed up. Try signing in!");
      toggleMode();
    }
  }

  return (
    <main className="grid min-h-screen place-items-center overflow-x-hidden bg-gradient-to-br from-brand-600 to-[#8e2de2] px-6 py-5 min-[601px]:px-10">
      <div
        ref={card}
        className="w-full p-1 min-[601px]:max-w-[420px]"
      >
        <div className="rounded-[20px] bg-[#f7f2fa] p-8 text-center shadow-[0_20px_30px_-5px_rgba(0,0,0,0.25)]">
          <Icon name="dash" className="text-[64px] text-brand-600" />
          <h1 key={`title-${isLogin}`} className="switch mt-4 text-[28px] font-bold leading-9 text-[#2d3748]">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>
          <p key={`sub-${isLogin}`} className="switch mt-2 text-base leading-6 tracking-wide text-[#757575]">
            {isLogin ? "Sign in to your account" : "Sign up to get started"}
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4 text-left">
            <AuthField
              id="email"
              label="Email"
              icon="email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email", {
                validate: (v) =>
                  !v.trim() ? "Please enter your email" : EMAIL_PATTERN.test(v.trim()) || "Please enter a valid email",
              })}
            />
            <AuthField
              key={`password-${isLogin}`}
              id="password"
              label="Password"
              icon="lock"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              error={errors.password?.message}
              {...register("password", {
                // Strength rules apply to new passwords only, so existing
                // accounts can always sign in.
                validate: (v) => (isLogin ? Boolean(v) || "Please enter your password" : checkNewPassword(v)),
              })}
            />
            {isLogin && (
              <div className="!mt-2 text-right">
                <Link to="/forgot-password" className="text-sm font-bold text-brand-600">
                  Forgot Password?
                </Link>
              </div>
            )}
            {!isLogin && (
              <div className="fade">
                <AuthField
                  id="confirmPassword"
                  label="Confirm Password"
                  icon="lock"
                  type="password"
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  {...register("confirmPassword", {
                    shouldUnregister: true,
                    validate: (v) =>
                      !v ? "Please confirm your password" : v === getValues("password") || "Passwords do not match",
                  })}
                />
              </div>
            )}
            <button
              type="submit"
              disabled={busy}
              className={primaryButton}
            >
              {isLogin ? "Sign In" : "Sign Up"}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-4 text-sm leading-5 tracking-wide text-[#757575]">
            <span className="h-px flex-1 bg-[#e0e0e0]" />
            Or continue with
            <span className="h-px flex-1 bg-[#e0e0e0]" />
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4">
            {socials.map((s) => (
              <button
                key={s.label}
                type="button"
                aria-label={`Continue with ${s.label}`}
                // No OAuth provider is configured, so say so instead of faking it.
                onClick={() => showSnackbar(`${s.label} sign-in isn't set up yet.`)}
                className="grid h-[50px] place-items-center rounded-xl border border-[#e0e0e0] bg-white transition-transform duration-[90ms] active:scale-[0.97]"
              >
                <Icon name={s.icon} className={`text-2xl ${s.color}`} />
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm leading-5 tracking-wide text-[#757575]">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button type="button" onClick={toggleMode} className="font-bold text-brand-600">
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>

      {busy && <LoadingDialog />}
      {success && (
        <SuccessDialog
          title={success.user ? "Welcome back!" : "Account created"}
          subtitle={success.user ? "You have signed in successfully." : "Your account is ready to go."}
          onContinue={handleContinue}
        />
      )}
    </main>
  );
}
