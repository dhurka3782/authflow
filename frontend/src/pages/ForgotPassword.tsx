import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthField } from "../components/AuthField";
import { LoadingDialog } from "../components/AuthDialogs";
import { AuthShell } from "../components/AuthShell";
import { showSnackbar } from "../components/showSnackbar";
import { primaryButton } from "../components/styles";
import { EMAIL_PATTERN } from "../schemas/password";
import { api, getErrorMessage } from "../services/api";

export function ForgotPassword() {
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>({ reValidateMode: "onSubmit" });

  async function onSubmit({ email }: { email: string }) {
    setBusy(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setSentTo(email.trim());
    } catch (err) {
      showSnackbar(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <AuthShell title="Check your email" subtitle="The link expires in 30 minutes.">
        <p className="mt-6 break-words text-sm text-[#49454f]">
          If {sentTo} has an account, we've sent it a link to choose a new password.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Forgot Password" subtitle="We'll email you a reset link">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 text-left">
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
        <button type="submit" disabled={busy} className={primaryButton}>
          Send Reset Link
        </button>
      </form>
      {busy && <LoadingDialog />}
    </AuthShell>
  );
}
