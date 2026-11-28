"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { PrivateFileUpload } from "@/components/forms/PrivateFileUpload";
import { TaxonomyLocation } from "@/lib/data/taxonomies";

const brokerSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  avatarPath: z.string().optional().nullable(),
  businessName: z.string().min(2, "Business or agency name is required"),
  businessAddress: z.string().min(8, "Enter complete business address"),
  experienceYears: z.number().int().min(0).max(70),
  propertySpecialization: z.string().min(2, "Select specialization"),
  reraRegistrationNumber: z.string().max(120).optional(),
  identityDocPath: z.string().min(3, "Identity verification document is required"),
  businessDocPath: z.string().min(3, "Business verification document is required"),
  declarationAccepted: z.boolean().refine((v) => v === true, {
    message: "Accept Broker Terms & Compliance Declarations",
  }),
});

type BrokerValues = z.infer<typeof brokerSchema>;

export interface BrokerInitialData {
  email: string;
  fullName: string;
  mobile: string;
  avatarPath: string | null;
  businessName: string;
  businessAddress: string;
  serviceLocationIds: string[];
  experienceYears: number;
  propertySpecialization: string;
  reraRegistrationNumber: string;
  identityDocPath: string;
  businessDocPath: string;
  declarationAccepted: boolean;
  approvalStatus: "pending" | "approved" | "rejected" | "suspended";
}

export function BrokerOnboardingWizard({
  initialData,
  locations,
  dbConnected,
  onSaved,
}: {
  initialData: BrokerInitialData;
  locations: TaxonomyLocation[];
  dbConnected: boolean;
  onSaved: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedLocIds, setSelectedLocIds] = useState<string[]>(
    initialData.serviceLocationIds
  );
  const [cityFilter, setCityFilter] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [avatarPath, setAvatarPath] = useState<string | null>(initialData.avatarPath);
  const [identityDocPath, setIdentityDocPath] = useState(initialData.identityDocPath);
  const [businessDocPath, setBusinessDocPath] = useState(initialData.businessDocPath);

  const {
    register,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BrokerValues>({
    resolver: zodResolver(brokerSchema),
    defaultValues: {
      fullName: initialData.fullName,
      mobile: initialData.mobile,
      avatarPath: initialData.avatarPath,
      businessName: initialData.businessName,
      businessAddress: initialData.businessAddress,
      experienceYears: initialData.experienceYears,
      propertySpecialization:
        initialData.propertySpecialization || "Residential & Commercial",
      reraRegistrationNumber: initialData.reraRegistrationNumber,
      identityDocPath: initialData.identityDocPath,
      businessDocPath: initialData.businessDocPath,
      declarationAccepted: initialData.declarationAccepted,
    },
  });

  const cities = useMemo(
    () => locations.filter((l) => l.level === "city"),
    [locations]
  );

  const localities = useMemo(() => {
    const locs = locations.filter((l) => l.level === "locality");
    if (!cityFilter) return locs;
    return locs.filter((l) => l.parentId === cityFilter);
  }, [locations, cityFilter]);

  function toggleLoc(id: string) {
    setSelectedLocIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function goNext() {
    setErrorMsg(null);
    if (step === 1) {
      const ok = await trigger([
        "fullName",
        "mobile",
        "businessName",
        "businessAddress",
        "experienceYears",
        "propertySpecialization",
      ]);
      if (!ok) return;
      if (selectedLocIds.length === 0) {
        setErrorMsg("Select at least one service locality.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const ok = await trigger(["identityDocPath", "businessDocPath"]);
      if (ok) setStep(3);
    }
  }

  async function onSubmit(data: BrokerValues) {
    setErrorMsg(null);
    setSavedMsg(null);
    if (!dbConnected) {
      setErrorMsg(
        "Local database is not ready yet. Reload the page before submitting broker onboarding."
      );
      return;
    }

    const res = await fetch("/api/onboarding/broker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        serviceLocationIds: selectedLocIds,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || "Unable to save broker onboarding.");
      return;
    }
    setSavedMsg(
      "Broker onboarding dossier saved. An Admin will review your documents and update approval status."
    );
    onSaved();
  }

  return (
    <div className="card-surface p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EDF2F7]">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" />
            Broker Onboarding &amp; KYC
          </span>
          <h2 className="text-xl font-bold text-[#10243E] mt-0.5">
            Agency Credentials, Service Areas &amp; RERA Verification
          </h2>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {[
            { n: 1 as const, label: "Agency & Areas" },
            { n: 2 as const, label: "KYC & RERA" },
            { n: 3 as const, label: "Consent" },
          ].map((item) => (
            <button
              key={item.n}
              type="button"
              onClick={() => setStep(item.n)}
              className={`px-3 py-1.5 rounded-xl border cursor-pointer ${
                step === item.n
                  ? "bg-[#10243E] text-white border-[#10243E]"
                  : "bg-[#F7F9FC] text-[#5B6B82] border-[#E6ECF5]"
              }`}
            >
              {item.n}. {item.label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{errorMsg}</span>
        </div>
      )}

      {savedMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A36A]" />
          <span>{savedMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Full Name
                </label>
                <input
                  {...register("fullName")}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                />
                {errors.fullName && (
                  <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Business / Agency Name
                </label>
                <input
                  {...register("businessName")}
                  placeholder="Registered firm or sole proprietorship"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                />
                {errors.businessName && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.businessName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Mobile Number
                </label>
                <input
                  {...register("mobile")}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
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
                  value={initialData.email}
                  disabled
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-slate-100 text-sm text-[#5B6B82]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  min={0}
                  max={70}
                  {...register("experienceYears", { valueAsNumber: true })}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243E] mb-1">
                  Property Specialization
                </label>
                <select
                  {...register("propertySpecialization")}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                >
                  <option value="Residential & Commercial">Residential &amp; Commercial</option>
                  <option value="Residential Apartments & Villas">Residential Apartments &amp; Villas</option>
                  <option value="Commercial Offices & Retail">Commercial Offices &amp; Retail</option>
                  <option value="Industrial & Warehousing (MIDC)">Industrial &amp; Warehousing (MIDC)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Business Address
              </label>
              <textarea
                {...register("businessAddress")}
                rows={2}
                placeholder="Complete agency office address with PIN code"
                className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none resize-none"
              />
              {errors.businessAddress && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.businessAddress.message}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#10243E] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#2563EB]" />
                  Service Locations ({selectedLocIds.length} selected)
                </label>
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl border border-[#DCE5F2] bg-white text-xs outline-none"
                >
                  <option value="">All Cities / Districts</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="max-h-44 overflow-y-auto p-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] flex flex-wrap gap-2">
                {localities.map((loc) => {
                  const active = selectedLocIds.includes(loc.id);
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => toggleLoc(loc.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        active
                          ? "bg-[#2563EB] text-white border-[#2563EB]"
                          : "bg-white text-[#10243E] border-[#DCE5F2]"
                      }`}
                    >
                      {loc.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                RERA Registration Number (Where Applicable)
              </label>
              <input
                {...register("reraRegistrationNumber")}
                placeholder="e.g., A51700000000 (leave blank if exempt under state rules)"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>

            <PrivateFileUpload
              label="Profile Photograph (Private)"
              helperText="JPG, PNG, or WEBP up to 10 MB."
              bucket="profile-images"
              folder="broker-avatar"
              accept="image/jpeg,image/png,image/webp"
              value={avatarPath}
              onChange={(path) => {
                setAvatarPath(path);
                setValue("avatarPath", path);
              }}
            />

            <PrivateFileUpload
              label="Identity Verification (Aadhaar / PAN / Passport)"
              helperText="Stored in private identity-documents bucket; accessible only to you and Admin."
              bucket="identity-documents"
              folder="broker-id"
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
              label="Business Documents (Shop & Establishment / GST / RERA Certificate)"
              helperText="Stored in private broker-private bucket."
              bucket="broker-private"
              folder="broker-biz"
              value={businessDocPath}
              onChange={(path) => {
                setBusinessDocPath(path);
                setValue("businessDocPath", path, { shouldValidate: true });
              }}
            />
            {errors.businessDocPath && (
              <p className="text-xs text-red-600">{errors.businessDocPath.message}</p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-[#F7F9FC] border border-[#DCE5F2] text-xs sm:text-sm text-[#5B6B82] space-y-2">
              <p className="font-bold text-[#10243E]">
                Broker Conduct &amp; Confidentiality Agreement
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  I understand only administrator-approved brokers receive access to the
                  Broker Dashboard.
                </li>
                <li>
                  I will strictly submit genuine listings and will not attempt
                  unauthorized access or bulk export of owner/tenant records.
                </li>
                <li>
                  Applicable RERA registration and state compliance obligations remain
                  my professional responsibility.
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
                I accept the Broker Terms, Privacy Policy, and certify my business and
                RERA declarations.
              </span>
            </label>
            {errors.declarationAccepted && (
              <p className="text-xs text-red-600">
                {errors.declarationAccepted.message}
              </p>
            )}
          </div>
        )}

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
              onClick={goNext}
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
              <span>
                {isSubmitting ? "Submitting..." : "Submit Broker Application"}
              </span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
