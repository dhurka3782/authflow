import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthField } from "../components/AuthField";
import { LoadingDialog, SuccessDialog } from "../components/AuthDialogs";
import { AuthShell } from "../components/AuthShell";
import { showSnackbar } from "../components/showSnackbar";
import { primaryButton } from "../components/styles";
import { checkNewPassword } from "../schemas/password";
import { api, getErrorMessage, SESSION_EXPIRED_EVENT } from "../services/api";

interface FormValues {
  password: string;
  confirmPassword: string;
}

export function ResetPassword() {
  const navigate = useNavigate();
  const token = new URLSearchParams(useLocation().hash.slice(1)).get("token");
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

  if (!token) {
    return (
      <AuthShell title="Invalid link" subtitle="This reset link is incomplete.">
        <p className="mt-6 text-sm">
          <Link to="/forgot-password" className="font-bold text-brand-600">
            Request a new link
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="New Password" subtitle="Choose a new password">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4 text-left">
        <AuthField
          id="password"
          label="New Password"
          icon="lock"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password", { validate: checkNewPassword })}
        />
        <AuthField
          id="confirmPassword"
          label="Confirm Password"
          icon="lock"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            validate: (v) =>
              !v ? "Please confirm your password" : v === getValues("password") || "Passwords do not match",
          })}
        />
        <button type="submit" disabled={busy} className={primaryButton}>
          Reset Password
        </button>
      </form>
      <p className="mt-4 text-sm">
        <Link to="/forgot-password" className="font-bold text-brand-600">
          Link expired? Get a new one
        </Link>
      </p>
      {busy && <LoadingDialog />}
      {done && (
        <SuccessDialog
          title="Password updated"
          subtitle="Sign in with your new password."
          onContinue={handleContinue}
        />
      )}
    </AuthShell>
  );
}
