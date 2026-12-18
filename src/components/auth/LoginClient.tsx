"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info } from "lucide-react";
import { getDashboardPathForRole } from "@/lib/auth/roles";
import { AdvertisementItem } from "@/lib/data/ad-helpers";
import { AuthSplitShell } from "./AuthSplitShell";

const loginSchema = z.object({
  email: z.string().trim().min(2, "Enter your email address or account ID"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;

const LOCAL_TEST_ACCOUNTS = [
  { label: "Owner", email: "owner@flatonrent.local" },
  { label: "Tenant", email: "tenant@flatonrent.local" },
  { label: "Broker", email: "broker@flatonrent.local" },
  { label: "Field Agent", email: "agent@flatonrent.local" },
  { label: "Operations Admin", email: "ops@flatonrent.local" },
  { label: "Regional (Palghar)", email: "regional.palghar@flatonrent.local" },
  { label: "Regional (Surat)", email: "regional.surat@flatonrent.local" },
  { label: "Admin", email: "admin@flatonrent.local" },
  { label: "Super Admin", email: "superadmin@flatonrent.local" },
];

function LoginFormInner() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const urlError = searchParams.get("error");
  const [authError, setAuthError] = useState<string | null>(
    urlError === "auth_callback_failed"
      ? "Authentication session could not be verified. Please sign in again."
      : null
  );
  const [socialNotice, setSocialNotice] = useState<string | null>(null);
  const [filledHint, setFilledHint] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    setValue,
    setFocus,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginValues) {
    setAuthError(null);
    setSocialNotice(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email.trim(),
          password: data.password,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setAuthError(json.error || "Invalid email/ID or password.");
        return;
      }

      const target =
        nextPath && nextPath.startsWith("/")
          ? nextPath
          : json.redirectTo || getDashboardPathForRole(json.role);

      // Full page navigation guarantees freshly set session cookie is sent immediately
      // without Next App Router RSC prefetch cancellation or blank transitional states.
      window.location.assign(target);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
    }
  }

  function fillDemoAccount(label: string, email: string) {
    setAuthError(null);
    setSocialNotice(null);
    setValue("email", email, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue("password", "Password@123", {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    setFilledHint(`Selected ${label} (${email}). Click Log In to continue.`);
  }

  function handleSocialShortcut(provider: "Gmail" | "Facebook") {
    setSocialNotice(
      `Localhost mode signs in with your registered email & password (external ${provider} OAuth is offline). Enter your ${provider === "Gmail" ? "@gmail.com ID" : "account email"} below or pick a test account.`
    );
    setFocus("email");
  }

  return (
    <div className="space-y-5 max-w-md mx-auto w-full">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10243E] tracking-tight">
          Welcome back
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6B82]">
          Rentals made simple, transparent, and verified across India.
        </p>
      </div>

      {/* Circular Social Icons Row matching Reference Login Design */}
      <div className="space-y-3">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            title="Use Facebook email ID"
            onClick={() => handleSocialShortcut("Facebook")}
            className="w-10 h-10 rounded-full bg-[#F1F5F9] hover:bg-blue-50 border border-[#E2E8F0] flex items-center justify-center text-[#1877F2] font-extrabold text-base cursor-pointer transition-colors"
          >
            f
          </button>
          <button
            type="button"
            title="Use Gmail email ID"
            onClick={() => handleSocialShortcut("Gmail")}
            className="w-10 h-10 rounded-full bg-[#F1F5F9] hover:bg-red-50 border border-[#E2E8F0] flex items-center justify-center font-extrabold text-base text-[#EA4335] cursor-pointer transition-colors"
          >
            G
          </button>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-[#E2E8F0] w-full" />
          <span className="bg-white px-3 text-[11px] font-medium text-[#64748B]">
            Or
          </span>
        </div>
      </div>

      {socialNotice && (
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2 leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB]" />
          <span>{socialNotice}</span>
        </div>
      )}

      {filledHint && !authError && (
        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#16A36A]" />
          <span>{filledHint}</span>
        </div>
      )}

      {authError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2 leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div className="rounded-xl border border-[#CBD5E1] px-3.5 py-2 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/10 bg-white">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            ID / Email Address
          </label>
          <input
            {...register("email")}
            type="text"
            autoComplete="username"
            placeholder="owner@flatonrent.local or owner"
            className="w-full pt-0.5 text-sm font-medium text-[#10243E] outline-none bg-transparent"
          />
        </div>
        {errors.email && (
          <p className="text-xs text-red-600 -mt-2">{errors.email.message}</p>
        )}

        <div className="rounded-xl border border-[#CBD5E1] px-3.5 py-2 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/10 bg-white flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Password
            </label>
            <input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="w-full pt-0.5 text-sm font-medium text-[#10243E] outline-none bg-transparent"
            />
          </div>
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((v) => !v)}
            className="text-[#2563EB] hover:text-[#1D4ED8] p-1 cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-red-600 -mt-2">{errors.password.message}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl bg-[#E14B32] hover:bg-[#C93B23] text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Logging In..." : "Log In"}
        </button>

        <div className="text-center">
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Forgot Log In or Password?
          </Link>
        </div>
      </form>

      {/* Localhost Quick Test Accounts */}
      <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5B6B82]">
          Quick Localhost Test Accounts (Password: Password@123)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {LOCAL_TEST_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              title={`${acc.email} / Password@123`}
              onClick={() => fillDemoAccount(acc.label, acc.email)}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#DCE5F2] hover:border-[#2563EB] text-[11px] font-semibold text-[#10243E] hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              {acc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LoginClient({ posterAd }: { posterAd: AdvertisementItem | null }) {
  return (
    <AuthSplitShell mode="login" posterAd={posterAd}>
      <Suspense fallback={<div className="text-sm text-[#5B6B82]">Loading sign in...</div>}>
        <LoginFormInner />
      </Suspense>
    </AuthSplitShell>
  );
}
