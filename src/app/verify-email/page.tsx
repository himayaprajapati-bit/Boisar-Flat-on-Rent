"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, MailCheck } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  return (
    <div className="max-w-md w-full card-surface p-7 sm:p-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#10243E] text-[#D6A84F] flex items-center justify-center mx-auto">
          <MailCheck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#10243E]">Local Account Ready</h1>
        <p className="text-sm text-[#5B6B82]">
          Localhost accounts are verified automatically without external email OTP delivery.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5 leading-relaxed">
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A36A]" />
        <span>
          {initialEmail
            ? `${initialEmail} is active on localhost. Proceed to your dashboard or sign in.`
            : "Your localhost account is verified and ready to use."}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <Link
          href="/dashboard"
          className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center transition-colors"
        >
          Go to Dashboard
        </Link>
        <Link
          href="/login"
          className="w-full h-11 rounded-xl border border-[#DCE5F2] text-sm font-semibold text-[#10243E] inline-flex items-center justify-center gap-1.5 hover:border-[#2563EB]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Sign In</span>
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#F7F9FC]">
      <Suspense fallback={<div className="text-sm text-[#5B6B82]">Loading verification...</div>}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
