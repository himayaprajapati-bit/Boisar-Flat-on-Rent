"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Calendar, CheckCircle2, Lock, Send } from "lucide-react";

const enquirySchema = z.object({
  fullName: z.string().min(2, "Please enter your full name"),
  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().email("Enter a valid email address"),
  preferredVisitDate: z.string().min(1, "Select a preferred visit date"),
  notes: z.string().max(400).optional(),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

export function PropertyEnquiryForm({
  propertyCode,
  propertyTitle,
}: {
  propertyCode: string;
  propertyTitle: string;
}) {
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [requiresLogin, setRequiresLogin] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
  });

  async function onSubmit(data: EnquiryValues) {
    setErrorMsg(null);
    setRequiresLogin(false);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyCode,
          ...data,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.requiresLogin) {
          setRequiresLogin(true);
        }
        setErrorMsg(json.error || "Could not submit enquiry.");
        return;
      }

      setSubmittedRef(json.enquiryCode);
      reset();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error");
    }
  }

  if (submittedRef) {
    return (
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-[#16A36A] font-bold text-base">
          <CheckCircle2 className="w-5 h-5" />
          <span>Enquiry Created</span>
        </div>
        <p className="text-xs text-[#10243E] leading-relaxed">
          Reference ID: <strong className="font-mono">{submittedRef}</strong> for{" "}
          <strong>{propertyTitle}</strong>. Our Operations Desk will verify your
          request and assign a dedicated Field Agent to schedule your visit.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedRef(null)}
          className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
        >
          Submit another visit request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>{errorMsg}</span>
          </div>
          {requiresLogin && (
            <div className="flex flex-wrap gap-2 pl-6">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white font-semibold"
              >
                Sign In
              </Link>
              <Link
                href="/signup?role=tenant"
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-[#10243E] font-semibold"
              >
                Register as Tenant
              </Link>
            </div>
          )}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#10243E] mb-1">
          Full Name
        </label>
        <input
          {...register("fullName")}
          placeholder="e.g., Aarav Sharma"
          className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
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
          placeholder="10-digit mobile number"
          className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
        />
        {errors.mobile && (
          <p className="text-xs text-red-600 mt-1">{errors.mobile.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#10243E] mb-1">
          Email Address
        </label>
        <input
          {...register("email")}
          type="email"
          placeholder="you@example.com"
          className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
        />
        {errors.email && (
          <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#10243E] mb-1">
          Preferred Site Visit Date
        </label>
        <div className="relative">
          <Calendar className="w-4 h-4 text-[#5B6B82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            {...register("preferredVisitDate")}
            type="date"
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          />
        </div>
        {errors.preferredVisitDate && (
          <p className="text-xs text-red-600 mt-1">
            {errors.preferredVisitDate.message}
          </p>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#10243E] mb-1">
          Requirement Notes (Optional)
        </label>
        <textarea
          {...register("notes")}
          rows={2}
          placeholder="Move-in timeline, family size, parking needs..."
          className="w-full p-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Send className="w-4 h-4" />
        <span>{isSubmitting ? "Submitting..." : "Request Guided Site Visit"}</span>
      </button>

      <p className="text-[11px] text-[#5B6B82] flex items-start gap-1.5 leading-relaxed">
        <Lock className="w-3.5 h-3.5 text-[#16A36A] shrink-0 mt-0.5" />
        <span>
          Owner phone and exact flat number remain protected until our Operations
          team verifies your enquiry.
        </span>
      </p>
    </form>
  );
}
