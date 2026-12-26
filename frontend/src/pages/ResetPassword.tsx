import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SuccessDialog } from "../components/AuthDialogs";
import { AuthField } from "../components/AuthField";
import { AuthLayout } from "../components/AuthLayout";
import { RobotAvatar } from "../components/avatars/RobotAvatar";
import { BackToSignIn } from "../components/BackToSignIn";
import { showSnackbar } from "../components/showSnackbar";
import { SubmitButton } from "../components/SubmitButton";
import { checkNewPassword } from "../schemas/password";
import { api, getErrorMessage, SESSION_EXPIRED_EVENT } from "../services/api";
import type { InteractionState } from "../types/interaction";

interface FormValues {
  password: string;
  confirmPassword: string;
}

export function ResetPassword() {
  const navigate = useNavigate();
  const token = new URLSearchParams(useLocation().hash.slice(1)).get("token");
  const [interaction, setInteraction] = useState<InteractionState>("idle");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({ reValidateMode: "onSubmit" });

  async function onSubmit({ password }: FormValues) {
    setBusy(true);
    try {
      await api.post("/auth/reset-password", { token, password });
      setDone(true);
    } catch (err) {
      showSnackbar(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function handleContinue() {
    // The reset ended every session, including one open in this browser.
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    navigate("/login", { replace: true });
  }

  const forgotLink = "font-medium text-primary transition-colors hover:text-accent hover:underline";

  if (!token) {
    return (
      <AuthLayout interactionState="idle" title="Invalid link" subtitle="This reset link is incomplete.">
        <div className="flex justify-center">
          <RobotAvatar />
        </div>
        <p className="mt-4 text-center text-sm">
          <Link to="/forgot-password" className={forgotLink}>
            Request a new link
          </Link>
        </p>
        <BackToSignIn />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout interactionState={interaction} title="New password" subtitle="Choose a new password.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <AuthField
          id="password"
          label="New Password"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          onInteractionChange={setInteraction}
          error={errors.password?.message}
          {...register("password", { validate: checkNewPassword })}
        />
        <AuthField
          id="confirmPassword"
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          onInteractionChange={setInteraction}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            validate: (v) =>
              !v ? "Please confirm your password" : v === getValues("password") || "Passwords do not match",
          })}
        />
        <SubmitButton busy={busy} label="Reset Password" />
      </form>
      <p className="mt-4 text-center text-sm">
        <Link to="/forgot-password" className={forgotLink}>
          Link expired? Get a new one
        </Link>
      </p>
      <BackToSignIn />
      {done && (
        <SuccessDialog
          title="Password updated"
          subtitle="Sign in with your new password."
          onContinue={handleContinue}
        />
      )}
    </AuthLayout>
  );
}
