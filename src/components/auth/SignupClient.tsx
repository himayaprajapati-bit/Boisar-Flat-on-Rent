"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  Briefcase,
  Building2,
  Check,
  Eye,
  EyeOff,
  Home,
  Info,
  ShieldCheck,
} from "lucide-react";
import {
  PUBLIC_SIGNUP_ROLES,
  PublicSignupRole,
  getDashboardPathForRole,
  sanitizePublicSignupRole,
} from "@/lib/auth/roles";
import { AdvertisementItem } from "@/lib/data/ad-helpers";
import { AuthSplitShell } from "./AuthSplitShell";

const signupSchema = z
  .object({
    role: z.enum(PUBLIC_SIGNUP_ROLES),
    firstName: z.string().min(2, "Enter first name"),
    lastName: z.string().min(1, "Enter last name"),
    email: z.string().email("Enter a valid email address"),
    mobile: z
      .string()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    password: z.string().min(8, "Use at least 8 characters"),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((v) => v === true, {
      message: "You must agree to the Terms & Conditions and Privacy Policy",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupValues = z.infer<typeof signupSchema>;

function SignupFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = sanitizePublicSignupRole(searchParams.get("role"));

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [socialNotice, setSocialNotice] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] =
    useState<PublicSignupRole>(initialRole);
  const [showPass, setShowPass] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");

  const {
    register,
    setValue,
    setFocus,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: initialRole,
      acceptTerms: false,
    },
  });

  const isStrongPassword =
    passwordValue.length >= 8 &&
    /[A-Za-z]/.test(passwordValue) &&
    /[0-9]/.test(passwordValue);

  async function onSubmit(data: SignupValues) {
    setErrorMsg(null);
    setSocialNotice(null);
    const safeRole = sanitizePublicSignupRole(data.role);
    const fullName = `${data.firstName.trim()} ${data.lastName.trim()}`.trim();

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: safeRole,
          fullName,
          email: data.email,
          mobile: data.mobile,
          password: data.password,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorMsg(json.error || "Registration could not be completed.");
        return;
      }

      router.push(json.redirectTo || getDashboardPathForRole(safeRole));
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Registration could not be completed."
      );
    }
  }

  function handleSocialSignup(provider: "Gmail" | "Facebook") {
    setSocialNotice(
      provider === "Gmail"
        ? "Using Gmail address for local signup: enter your Gmail below to register directly on Flat on Rent."
        : "Facebook external OAuth is unavailable on offline localhost. Enter your email below to create your account."
    );
    setFocus("email");
  }

  return (
    <div className="space-y-4 max-w-md mx-auto w-full">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10243E] tracking-tight">
          Create New Account
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6B82]">
          Start your verified rental journey here!
        </p>
      </div>

      {/* Gmail & Facebook Quick Signup Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => handleSocialSignup("Gmail")}
          className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-red-50/70 hover:border-red-200 text-xs font-semibold text-[#10243E] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <span className="font-extrabold text-[#EA4335]">G</span>
          <span>Sign up with Gmail</span>
        </button>
        <button
          type="button"
          onClick={() => handleSocialSignup("Facebook")}
          className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-blue-50/70 hover:border-blue-200 text-xs font-semibold text-[#10243E] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <span className="font-extrabold text-[#1877F2]">f</span>
          <span>Facebook</span>
        </button>
      </div>

      {socialNotice && (
        <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-900 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#2563EB]" />
          <span>{socialNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Role Switcher */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { role: "owner" as const, label: "Owner", icon: Home },
          { role: "tenant" as const, label: "Tenant", icon: Building2 },
          { role: "broker" as const, label: "Broker", icon: Briefcase },
        ].map((item) => {
          const Icon = item.icon;
          const active = selectedRole === item.role;
          return (
            <button
              key={item.role}
              type="button"
              onClick={() => {
                setSelectedRole(item.role);
                setValue("role", item.role);
              }}
              className={`py-2 px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? "bg-blue-50 border-[#2563EB] text-[#2563EB]"
                  : "bg-white border-[#E2E8F0] text-[#5B6B82] hover:border-[#2563EB]/40"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <input type="hidden" {...register("role")} />

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <div className="rounded-xl border border-[#CBD5E1] px-3 py-1.5 focus-within:border-[#2563EB] bg-white">
              <label className="block text-[10px] font-semibold text-[#64748B]">
                First Name
              </label>
              <input
                {...register("firstName")}
                placeholder="Aarav"
                className="w-full text-sm font-medium text-[#10243E] outline-none bg-transparent"
              />
            </div>
            {errors.firstName && (
              <p className="text-[11px] text-red-600 mt-0.5">
                {errors.firstName.message}
              </p>
            )}
          </div>
          <div>
            <div className="rounded-xl border border-[#CBD5E1] px-3 py-1.5 focus-within:border-[#2563EB] bg-white">
              <label className="block text-[10px] font-semibold text-[#64748B]">
                Last Name
              </label>
              <input
                {...register("lastName")}
                placeholder="Patel"
                className="w-full text-sm font-medium text-[#10243E] outline-none bg-transparent"
              />
            </div>
            {errors.lastName && (
              <p className="text-[11px] text-red-600 mt-0.5">
                {errors.lastName.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <div className="rounded-xl border border-[#CBD5E1] px-3 py-1.5 focus-within:border-[#2563EB] bg-white">
              <label className="block text-[10px] font-semibold text-[#64748B]">
                Email (Gmail / Personal)
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="you@gmail.com"
                className="w-full text-sm font-medium text-[#10243E] outline-none bg-transparent"
              />
            </div>
            {errors.email && (
              <p className="text-[11px] text-red-600 mt-0.5">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <div className="rounded-xl border border-[#CBD5E1] px-3 py-1.5 focus-within:border-[#2563EB] bg-white">
              <label className="block text-[10px] font-semibold text-[#64748B]">
                Mobile (10 digits)
              </label>
              <input
                {...register("mobile")}
                placeholder="9876543210"
                className="w-full text-sm font-medium text-[#10243E] outline-none bg-transparent"
              />
            </div>
            {errors.mobile && (
              <p className="text-[11px] text-red-600 mt-0.5">
                {errors.mobile.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="rounded-xl border border-[#CBD5E1] px-3 py-1.5 focus-within:border-[#2563EB] bg-white flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <label className="block text-[10px] font-semibold text-[#64748B]">
                Password
              </label>
              <input
                {...register("password", {
                  onChange: (e) => setPasswordValue(e.target.value),
                })}
                type={showPass ? "text" : "password"}
                placeholder="Minimum 8 characters"
                className="w-full text-sm font-medium text-[#10243E] outline-none bg-transparent"
              />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {passwordValue.length > 0 && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isStrongPassword
                      ? "bg-[#15803D] text-white"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {isStrongPassword && <Check className="w-3 h-3" />}
                  {isStrongPassword ? "Strong" : "Weak"}
                </span>
              )}
              <button
                type="button"
                aria-label={showPass ? "Hide password" : "Show password"}
                onClick={() => setShowPass((v) => !v)}
                className="text-[#2563EB] p-1 cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          {errors.password && (
            <p className="text-[11px] text-red-600 mt-0.5">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <div className="rounded-xl border border-[#CBD5E1] px-3 py-1.5 focus-within:border-[#2563EB] bg-white">
            <label className="block text-[10px] font-semibold text-[#64748B]">
              Confirm Password
            </label>
            <input
              {...register("confirmPassword")}
              type={showPass ? "text" : "password"}
              placeholder="Re-enter password"
              className="w-full text-sm font-medium text-[#10243E] outline-none bg-transparent"
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-[11px] text-red-600 mt-0.5">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="inline-flex items-start gap-2 text-[11px] text-[#5B6B82] cursor-pointer">
            <input
              type="checkbox"
              {...register("acceptTerms")}
              className="w-3.5 h-3.5 mt-0.5 rounded accent-[#E14B32]"
            />
            <span>
              I agree to the{" "}
              <Link
                href="/terms-and-conditions"
                className="text-[#2563EB] font-semibold hover:underline"
              >
                Terms &amp; Conditions
              </Link>
              ,{" "}
              <Link
                href="/privacy-policy"
                className="text-[#2563EB] font-semibold hover:underline"
              >
                Privacy Policy
              </Link>
              , and{" "}
              <Link
                href="/disclaimer"
                className="text-[#2563EB] font-semibold hover:underline"
              >
                Disclaimer
              </Link>
              .
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="text-[11px] text-red-600 mt-0.5">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl bg-[#E14B32] hover:bg-[#C93B23] text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Creating Account..." : "Let's Start Your Journey"}
        </button>
      </form>

      <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] text-[10px] text-[#5B6B82] flex items-start gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A] shrink-0 mt-0.5" />
        <span>
          Privileged staff roles cannot self-register publicly and require
          authorized admin provisioning.
        </span>
      </div>
    </div>
  );
}

export function SignupClient({ posterAd }: { posterAd: AdvertisementItem | null }) {
  return (
    <AuthSplitShell mode="signup" posterAd={posterAd}>
      <Suspense fallback={<div className="text-sm text-[#5B6B82]">Loading registration...</div>}>
        <SignupFormInner />
      </Suspense>
    </AuthSplitShell>
  );
}
