import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema, UpdateProfileFormValues } from "../schemas/auth.schema";
import { api, getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { FormError } from "../components/FormError";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import type { User } from "../types/user";

export function Profile() {
  const { user, setUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: user?.name ?? "" },
  });

  async function onSubmit(values: UpdateProfileFormValues) {
    setServerError(null);
    setSuccessMessage(null);
    try {
      const res = await api.put<{ user: User }>("/profile", values);
      setUser(res.data.user);
      setSuccessMessage("Profile updated.");
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-bold tracking-tight text-white">Profile</h1>
      <p className="mt-1 text-muted">Manage your account details.</p>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-muted">
              Name
            </label>
            <Input
              id="name"
              type="text"
              className="mt-2 bg-graphite"
              {...register("name")}
            />
            <FormError message={errors.name?.message} />
          </div>

          <div>
            <label className="block text-sm font-medium text-muted">Email</label>
            <Input
              type="email"
              value={user.email}
              disabled
              className="mt-2 bg-graphite text-muted"
            />
            <p className="mt-1 text-xs text-muted">Email changes aren't supported yet.</p>
          </div>

          <FormError message={serverError ?? undefined} />
          {successMessage && <p className="text-sm text-green-400">{successMessage}</p>}

          <Button
            type="submit"
            disabled={isSubmitting || !isDirty}
          >
            {isSubmitting ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-muted">Account status</p>
          <p className="mt-1 font-medium text-white">{user.isActive ? "Active" : "Inactive"}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-muted">Member since</p>
          <p className="mt-1 font-medium text-white">
            {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
