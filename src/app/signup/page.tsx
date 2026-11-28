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
  Home,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import {
  PUBLIC_SIGNUP_ROLES,
  PublicSignupRole,
  getDashboardPathForRole,
  sanitizePublicSignupRole,
} from "@/lib/auth/roles";

const signupSchema = z
  .object({
    role: z.enum(PUBLIC_SIGNUP_ROLES),
    fullName: z.string().min(2, "Enter your full name"),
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

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = sanitizePublicSignupRole(searchParams.get("role"));

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<PublicSignupRole>(initialRole);

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: initialRole,
      acceptTerms: false,
    },
  });

  async function onSubmit(data: SignupValues) {
    setErrorMsg(null);
    const safeRole = sanitizePublicSignupRole(data.role);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: safeRole,
          fullName: data.fullName,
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
        err instanceof Error ? err.message : "Registration could not be completed."
      );
    }
  }

  return (
    <div className="max-w-xl w-full card-surface p-7 sm:p-9 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#10243E] text-[#D6A84F] flex items-center justify-center mx-auto">
          <UserPlus className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#10243E]">
          Create Your Flat on Rent Account
        </h1>
        <p className="text-sm text-[#5B6B82]">
          Public registration is available for Property Owners, Tenants, and Brokers.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2.5 leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Select Account Role
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: "tenant" as const, label: "Tenant", icon: Home },
              { id: "owner" as const, label: "Owner", icon: Building2 },
              { id: "broker" as const, label: "Broker", icon: Briefcase },
            ].map((item) => {
              const Icon = item.icon;
              const active = selectedRole === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedRole(item.id);
                    setValue("role", item.id);
                  }}
                  className={`p-3 rounded-xl border text-center space-y-1 transition-all cursor-pointer ${
                    active
                      ? "border-[#2563EB] bg-blue-50 text-[#2563EB] shadow-sm"
                      : "border-[#DCE5F2] bg-[#F7F9FC] text-[#10243E] hover:bg-white"
                  }`}
                >
                  <Icon className="w-5 h-5 mx-auto" />
                  <span className="block text-xs font-bold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Full Name
            </label>
            <input
              {...register("fullName")}
              placeholder="Your full name"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
            {errors.fullName && (
              <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Mobile Number
            </label>
            <input
              {...register("mobile")}
              placeholder="10-digit mobile"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
            {errors.mobile && (
              <p className="text-xs text-red-600 mt-1">{errors.mobile.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#10243E] mb-1">
            Email Address
          </label>
          <input
            {...register("email")}
            type="email"
            placeholder="you@example.com"
            className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          />
          {errors.email && (
            <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Password
            </label>
            <input
              {...register("password")}
              type="password"
              placeholder="Minimum 8 characters"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Confirm Password
            </label>
            <input
              {...register("confirmPassword")}
              type="password"
              placeholder="Re-enter password"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-600 mt-1">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="inline-flex items-start gap-2.5 text-xs text-[#5B6B82] cursor-pointer">
            <input
              type="checkbox"
              {...register("acceptTerms")}
              className="w-4 h-4 mt-0.5 rounded accent-[#2563EB]"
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
            <p className="text-xs text-red-600 mt-1">{errors.acceptTerms.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] text-[11px] text-[#5B6B82] flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
        <span>
          Privileged staff roles (Field Agent, Operations Admin, Admin, Super Admin)
          cannot self-register publicly and are invited strictly by authorized
          administrators.
        </span>
      </div>

      <p className="text-center text-xs text-[#5B6B82]">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
          Sign in here
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#F7F9FC]">
      <Suspense fallback={<div className="text-sm text-[#5B6B82]">Loading registration...</div>}>
        <SignupFormContent />
      </Suspense>
    </div>
  );
}
