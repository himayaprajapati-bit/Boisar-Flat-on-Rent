"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Building2, Lock, LogIn, Mail } from "lucide-react";
import { getDashboardPathForRole } from "@/lib/auth/roles";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;

const LOCAL_TEST_ACCOUNTS = [
  { label: "Owner", email: "owner@flatonrent.local" },
  { label: "Tenant", email: "tenant@flatonrent.local" },
  { label: "Broker", email: "broker@flatonrent.local" },
  { label: "Field Agent", email: "agent@flatonrent.local" },
  { label: "Operations", email: "ops@flatonrent.local" },
  { label: "Admin", email: "admin@flatonrent.local" },
  { label: "Super Admin", email: "superadmin@flatonrent.local" },
];

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const urlError = searchParams.get("error");
  const [authError, setAuthError] = useState<string | null>(
    urlError === "auth_callback_failed"
      ? "Authentication session could not be verified. Please sign in again."
      : null
  );

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginValues) {
    setAuthError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (!res.ok) {
        setAuthError(json.error || "Invalid email or password.");
        return;
      }

      if (nextPath && nextPath.startsWith("/")) {
        router.push(nextPath);
        router.refresh();
        return;
      }

      router.push(json.redirectTo || getDashboardPathForRole(json.role));
      router.refresh();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
    }
  }

  function fillDemoAccount(email: string) {
    setValue("email", email, { shouldValidate: true });
    setValue("password", "Password@123", { shouldValidate: true });
  }

  return (
    <div className="max-w-md w-full card-surface p-7 sm:p-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#10243E] text-[#D6A84F] flex items-center justify-center mx-auto">
          <Building2 className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#10243E]">Sign In to Flat on Rent</h1>
        <p className="text-sm text-[#5B6B82]">
          Access your Owner, Tenant, Broker, or Operations dashboard
        </p>
      </div>

      {authError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2.5 leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#10243E] mb-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              {...register("email")}
              type="email"
              placeholder="you@example.com"
              className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
          </div>
          {errors.email && (
            <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-[#10243E]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              {...register("password")}
              type="password"
              placeholder="Enter your password"
              className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
          </div>
          {errors.password && (
            <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
        </button>
      </form>

      <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6B82]">
          Localhost Test Accounts (Password: Password@123)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {LOCAL_TEST_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => fillDemoAccount(acc.email)}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#DCE5F2] hover:border-[#2563EB] text-xs font-medium text-[#10243E] hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              {acc.label}
            </button>
          ))}
        </div>
      </div>

      <div className="text-center text-xs text-[#5B6B82] space-y-2 pt-1">
        <p>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-[#2563EB] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#F7F9FC]">
      <Suspense fallback={<div className="text-sm text-[#5B6B82]">Loading sign in...</div>}>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
