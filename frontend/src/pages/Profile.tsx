import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema, UpdateProfileFormValues } from "../schemas/auth.schema";
import { api, getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { FormError } from "../components/FormError";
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
      <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
      <p className="mt-1 text-slate-600">Manage your account details.</p>

      <div className="mt-6 rounded-xl2 border border-slate-200 bg-white p-8 shadow-soft">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="name"
              type="text"
              className="mt-1 w-full rounded-xl2 border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500"
              {...register("name")}
            />
            <FormError message={errors.name?.message} />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={user.email}
              disabled
              className="mt-1 w-full cursor-not-allowed rounded-xl2 border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
            <p className="mt-1 text-xs text-slate-400">Email changes aren't supported yet.</p>
          </div>

          <FormError message={serverError ?? undefined} />
          {successMessage && <p className="text-sm text-green-600">{successMessage}</p>}

          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="rounded-xl2 bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl2 border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm text-slate-500">Account status</p>
          <p className="mt-1 font-medium text-slate-900">{user.isActive ? "Active" : "Inactive"}</p>
        </div>
        <div className="rounded-xl2 border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm text-slate-500">Member since</p>
          <p className="mt-1 font-medium text-slate-900">
            {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
