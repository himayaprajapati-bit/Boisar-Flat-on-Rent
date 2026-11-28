"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Lock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { PrivateFileUpload } from "@/components/forms/PrivateFileUpload";

const ownerWizardSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  preferredContactMethod: z.enum(["phone", "whatsapp", "email"]),
  avatarPath: z.string().optional().nullable(),
  residentialAddress: z.string().min(10, "Enter your complete residential address"),
  identityDocPath: z.string().min(3, "Identity document upload is required"),
  ownershipProofPath: z.string().min(3, "Ownership proof upload is required"),
  declarationAccepted: z.boolean().refine((v) => v === true, {
    message: "Please accept the Owner Listing Declaration & Terms",
  }),
});

type OwnerWizardValues = z.infer<typeof ownerWizardSchema>;

export interface OwnerInitialData {
  email: string;
  emailVerified: boolean;
  mobileVerified: boolean;
  fullName: string;
  mobile: string;
  preferredContactMethod: "phone" | "whatsapp" | "email";
  avatarPath: string | null;
  residentialAddress: string;
  identityDocPath: string;
  ownershipProofPath: string;
  declarationAccepted: boolean;
}

export function OwnerOnboardingWizard({
  initialData,
  smsConfigured,
  onCompleted,
}: {
  initialData: OwnerInitialData;
  smsConfigured: boolean;
  onCompleted: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [serverError, setServerError] = useState<string | null>(null);
  const [savedOk, setSavedOk] = useState(false);
  const [avatarPath, setAvatarPath] = useState<string | null>(initialData.avatarPath);
  const [identityDocPath, setIdentityDocPath] = useState(initialData.identityDocPath);
  const [ownershipProofPath, setOwnershipProofPath] = useState(
    initialData.ownershipProofPath
  );

  const {
    register,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OwnerWizardValues>({
    resolver: zodResolver(ownerWizardSchema),
    defaultValues: {
      fullName: initialData.fullName,
      mobile: initialData.mobile,
      preferredContactMethod: initialData.preferredContactMethod,
      avatarPath: initialData.avatarPath,
      residentialAddress: initialData.residentialAddress,
      identityDocPath: initialData.identityDocPath,
      ownershipProofPath: initialData.ownershipProofPath,
      declarationAccepted: initialData.declarationAccepted,
    },
  });

  async function nextStep() {
    setServerError(null);
    if (step === 1) {
      const ok = await trigger(["fullName", "mobile", "preferredContactMethod"]);
      if (ok) setStep(2);
    } else if (step === 2) {
      const ok = await trigger([
        "residentialAddress",
        "identityDocPath",
        "ownershipProofPath",
      ]);
      if (ok) setStep(3);
    }
  }

  async function onSubmit(data: OwnerWizardValues) {
    setServerError(null);
    setSavedOk(false);
    try {
      const res = await fetch("/api/onboarding/owner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error || "Could not save owner profile.");
        return;
      }
      setSavedOk(true);
      onCompleted();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Network error");
    }
  }

  return (
    <div className="card-surface p-6 sm:p-8 space-y-6">
      {/* Stepper Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EDF2F7]">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Multi-Step Owner Registration
          </span>
          <h2 className="text-xl font-bold text-[#10243E] mt-0.5">
            Complete Your Property Owner KYC &amp; Profile
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          {[
            { num: 1 as const, label: "Contact & OTP" },
            { num: 2 as const, label: "Private KYC" },
            { num: 3 as const, label: "Declarations" },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => setStep(item.num)}
              className={`px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                step === item.num
                  ? "bg-[#10243E] text-white border-[#10243E]"
                  : step > item.num
                  ? "bg-emerald-50 text-[#16A36A] border-emerald-200"
                  : "bg-[#F7F9FC] text-[#5B6B82] border-[#E6ECF5]"
              }`}
            >
              {item.num}. {item.label}
            </button>
          ))}
        </div>
      </div>

      {serverError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{serverError}</span>
        </div>
      )}

      {savedOk && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A36A]" />
          <span>Owner profile and private KYC documents saved securely.</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Full Name
                </label>
                <input
                  {...register("fullName")}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
                />
                {errors.fullName && (
                  <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Email Address ({initialData.emailVerified ? "Verified" : "Pending"})
                </label>
                <input
                  value={initialData.email}
                  disabled
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-slate-100 text-sm text-[#5B6B82]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Mobile Number
                </label>
                <input
                  {...register("mobile")}
                  placeholder="10-digit Indian mobile"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
                />
                {errors.mobile && (
                  <p className="text-xs text-red-600 mt-1">{errors.mobile.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Preferred Contact Method
                </label>
                <select
                  {...register("preferredContactMethod")}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
                >
                  <option value="phone">Phone Call</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                </select>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-amber-700" />
                Mobile OTP Verification Status:{" "}
                {initialData.mobileVerified
                  ? "Verified"
                  : smsConfigured
                  ? "Ready for SMS OTP"
                  : "SMS Provider Not Configured"}
              </div>
              {!smsConfigured && (
                <p>
                  Configure <code>SMS_PROVIDER</code> and <code>SMS_API_KEY</code> in{" "}
                  <code>.env.local</code> to activate live mobile OTP verification. Per
                  platform security rules, OTP verification is never simulated.
                </p>
              )}
            </div>

            <PrivateFileUpload
              label="Profile Photo (Private)"
              helperText="JPG, PNG, or WEBP up to 10 MB. Stored in private profile-images bucket."
              bucket="profile-images"
              folder="owner-avatar"
              accept="image/jpeg,image/png,image/webp"
              value={avatarPath}
              onChange={(path) => {
                setAvatarPath(path);
                setValue("avatarPath", path, { shouldValidate: true });
              }}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#10243E] flex items-start gap-2">
              <Lock className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <span>
                Your residential address, identity document, and ownership proof are stored
                in private buckets protected by Row Level Security and never exposed on
                public listings.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Permanent / Current Residential Address
              </label>
              <textarea
                {...register("residentialAddress")}
                rows={3}
                placeholder="Complete residential address with PIN code..."
                className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none resize-none"
              />
              {errors.residentialAddress && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.residentialAddress.message}
                </p>
              )}
            </div>

            <PrivateFileUpload
              label="Identity Document (Aadhaar / PAN / Passport)"
              helperText="Stored strictly in private identity-documents bucket. Access requires signed URL."
              bucket="identity-documents"
              folder="owner-id"
              value={identityDocPath}
              onChange={(path) => {
                setIdentityDocPath(path);
                setValue("identityDocPath", path, { shouldValidate: true });
              }}
            />
            {errors.identityDocPath && (
              <p className="text-xs text-red-600">{errors.identityDocPath.message}</p>
            )}

            <PrivateFileUpload
              label="Property Ownership Proof (Index II / Sale Deed / Tax Receipt)"
              helperText="Stored strictly in private ownership-documents bucket for Admin verification."
              bucket="ownership-documents"
              folder="owner-deed"
              value={ownershipProofPath}
              onChange={(path) => {
                setOwnershipProofPath(path);
                setValue("ownershipProofPath", path, { shouldValidate: true });
              }}
            />
            {errors.ownershipProofPath && (
              <p className="text-xs text-red-600">
                {errors.ownershipProofPath.message}
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-3 text-xs sm:text-sm text-[#5B6B82]">
              <h3 className="font-bold text-[#10243E] flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#2563EB]" />
                Owner Declarations &amp; Consent
              </h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  I confirm all profile, identity, and ownership details submitted are
                  accurate and genuine.
                </li>
                <li>
                  I authorize Flat on Rent operations staff to verify my ownership documents
                  and coordinate screened site visits.
                </li>
                <li>
                  I acknowledge that applicable owner terms, agreements, and official
                  receipts will be documented transparently in writing.
                </li>
              </ul>
            </div>

            <label className="inline-flex items-start gap-2.5 text-xs sm:text-sm text-[#10243E] cursor-pointer">
              <input
                type="checkbox"
                {...register("declarationAccepted")}
                className="w-4 h-4 mt-0.5 rounded accent-[#2563EB]"
              />
              <span>
                I accept the Owner Listing Agreement, Privacy Policy, and certify the
                authenticity of my uploaded documents.
              </span>
            </label>
            {errors.declarationAccepted && (
              <p className="text-xs text-red-600">
                {errors.declarationAccepted.message}
              </p>
            )}
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-[#EDF2F7]">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE5F2] text-xs sm:text-sm font-semibold text-[#10243E] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#16A36A] hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? "Saving..." : "Complete Owner Onboarding"}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
