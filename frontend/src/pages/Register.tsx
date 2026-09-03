import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { registerSchema, RegisterFormValues } from "../schemas/auth.schema";
import { api, getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { FormError } from "../components/FormError";
import type { AuthResponse } from "../types/user";

export function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      const res = await api.post<AuthResponse>("/auth/register", values);
      login(res.data.token, res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <div className="rounded-xl2 border border-slate-200 bg-white p-8 shadow-soft">
        <h1 className="text-xl font-semibold text-slate-900">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500">It takes less than a minute.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              className="mt-1 w-full rounded-xl2 border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500"
              {...register("name")}
            />
            <FormError message={errors.name?.message} />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="mt-1 w-full rounded-xl2 border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500"
              {...register("email")}
            />
            <FormError message={errors.email?.message} />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className="mt-1 w-full rounded-xl2 border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500"
              {...register("password")}
            />
            <FormError message={errors.password?.message} />
          </div>

          <FormError message={serverError ?? undefined} />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl2 bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
