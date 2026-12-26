import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Github } from "lucide-react";
import { useForm } from "react-hook-form";
import { FcGoogle } from "react-icons/fc";
import { IoLogoApple } from "react-icons/io5";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { SuccessDialog } from "../components/AuthDialogs";
import { AuthField } from "../components/AuthField";
import { AuthLayout } from "../components/AuthLayout";
import { showSnackbar } from "../components/showSnackbar";
import { Spinner } from "../components/Spinner";
import { SubmitButton } from "../components/SubmitButton";
import { useAuth } from "../hooks/useAuth";
import { checkNewPassword, EMAIL_PATTERN } from "../schemas/password";
import { api, getErrorMessage } from "../services/api";
import type { InteractionState } from "../types/interaction";
import type { AuthResponse, User } from "../types/user";

interface FormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const socials = [
  { label: "Google", Icon: FcGoogle },
  { label: "Apple", Icon: IoLogoApple },
  { label: "Github", Icon: Github },
];

// Height animation for the fields that only sign-up has. Overflow is opened
// up afterwards so focus rings aren't clipped.
const reveal = {
  initial: { opacity: 0, height: 0, overflow: "hidden" },
  animate: { opacity: 1, height: "auto", transitionEnd: { overflow: "visible" } },
  exit: { opacity: 0, height: 0, overflow: "hidden" },
};

// Sign in and sign up on one screen; /login and /register only pick the mode.
export function Auth() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLogin = location.pathname !== "/register";
  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  const [interaction, setInteraction] = useState<InteractionState>("idle");
  const [busy, setBusy] = useState(false);
  // Set once the server has accepted the form, until Continue is pressed.
  const [success, setSuccess] = useState<{ user: User | null } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({ reValidateMode: "onSubmit" });

  if (isLoading) return <Spinner label="Checking your session" />;
  if (user) return <Navigate to={redirectTo} replace />;

  // Clear the form here, not in an effect: a reset() with no render after it
  // leaves the inputs unregistered, and what is typed next gets ignored.
  const toggleMode = () => {
    reset();
    navigate(isLogin ? "/register" : "/login", { replace: true, state: location.state });
  };

  async function onSubmit({ name, email, password }: FormValues) {
    setBusy(true);
    try {
      const address = email.trim();
      if (isLogin) {
        const res = await api.post<AuthResponse>("/auth/login", { email: address, password });
        setSuccess({ user: res.data.user });
      } else {
        await api.post("/auth/register", { name: name.trim(), email: address, password });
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
    <AuthLayout
      isLogin={isLogin}
      interactionState={interaction}
      title={isLogin ? "Welcome back" : "Create an account"}
      subtitle={isLogin ? "Enter your details." : "Join the adventure."}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <AnimatePresence initial={false}>
          {!isLogin && (
            <motion.div key="name" {...reveal}>
              <AuthField
                id="name"
                label="Full Name"
                placeholder="Dhurka Manchukan"
                autoComplete="name"
                onInteractionChange={setInteraction}
                error={errors.name?.message}
                {...register("name", {
                  shouldUnregister: true,
                  validate: (v) =>
                    v.trim().length < 2
                      ? "Name must be at least 2 characters"
                      : v.trim().length <= 80 || "Name is too long",
                })}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AuthField
          id="email"
          label="Email Address"
          type="email"
          placeholder="user@123.com"
          autoComplete="email"
          onInteractionChange={setInteraction}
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
          type="password"
          placeholder="••••••••"
          autoComplete={isLogin ? "current-password" : "new-password"}
          onInteractionChange={setInteraction}
          action={
            isLogin && (
              <Link to="/forgot-password" className="text-xs text-primary hover:text-accent">
                Forgot?
              </Link>
            )
          }
          error={errors.password?.message}
          {...register("password", {
            // Strength rules apply to new passwords only, so existing
            // accounts can always sign in.
            validate: (v) => (isLogin ? Boolean(v) || "Please enter your password" : checkNewPassword(v)),
          })}
        />

        <AnimatePresence initial={false}>
          {!isLogin && (
            <motion.div key="confirm" {...reveal}>
              <AuthField
                id="confirmPassword"
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                onInteractionChange={setInteraction}
                error={errors.confirmPassword?.message}
                {...register("confirmPassword", {
                  shouldUnregister: true,
                  validate: (v) =>
                    !v ? "Please confirm your password" : v === getValues("password") || "Passwords do not match",
                })}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <SubmitButton busy={busy} label={isLogin ? "Sign In" : "Sign Up"} />
      </form>

      <div className="mt-8">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-obsidian px-2 text-muted">Or continue with</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          {socials.map(({ label, Icon }) => (
            <button
              key={label}
              type="button"
              // No OAuth provider is configured, so say so instead of faking it.
              onClick={() => showSnackbar(`${label} sign-in isn't set up yet.`)}
              className="flex h-11 items-center justify-center rounded-xl border border-border bg-card/40 px-3 text-sm font-medium text-white transition-all hover:border-white/20 hover:bg-card/60 active:scale-95"
            >
              <Icon className="mr-2 h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={toggleMode}
            className="font-medium text-primary transition-colors hover:text-accent hover:underline"
          >
            {isLogin ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>

      {success && (
        <SuccessDialog
          title={success.user ? "Welcome back!" : "Account created"}
          subtitle={success.user ? "You have signed in successfully." : "Your account is ready to go."}
          onContinue={handleContinue}
        />
      )}
    </AuthLayout>
  );
}
