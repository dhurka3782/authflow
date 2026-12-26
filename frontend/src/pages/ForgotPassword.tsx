import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthField } from "../components/AuthField";
import { AuthLayout } from "../components/AuthLayout";
import { BackToSignIn } from "../components/BackToSignIn";
import { showSnackbar } from "../components/showSnackbar";
import { SubmitButton } from "../components/SubmitButton";
import { EMAIL_PATTERN } from "../schemas/password";
import { api, getErrorMessage } from "../services/api";
import type { InteractionState } from "../types/interaction";

export function ForgotPassword() {
  const [interaction, setInteraction] = useState<InteractionState>("idle");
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
      <AuthLayout interactionState="idle" title="Check your email" subtitle="The link expires in 30 minutes.">
        <p className="break-words text-center text-sm text-muted lg:text-left">
          If {sentTo} has an account, we've sent it a link to choose a new password.
        </p>
        <BackToSignIn />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout interactionState={interaction} title="Forgot password" subtitle="We'll email you a reset link.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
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
        <SubmitButton busy={busy} label="Send Reset Link" />
      </form>
      <BackToSignIn />
    </AuthLayout>
  );
}
