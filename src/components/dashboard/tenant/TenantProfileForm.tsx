"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Save } from "lucide-react";
import { PrivateFileUpload } from "@/components/forms/PrivateFileUpload";

const schema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile"),
  preferredContactMethod: z.enum(["phone", "whatsapp", "email"]),
  avatarPath: z.string().optional().nullable(),
  occupation: z.string().min(2, "Occupation is required"),
  companyOrBusiness: z.string().min(2, "Company or business name is required"),
  familyComposition: z.string().min(2, "Select family composition"),
  adultsCount: z.number().int().min(1).max(20),
  childrenCount: z.number().int().min(0).max(20),
});

type Values = z.infer<typeof schema>;

export interface TenantProfileInitialData {
  email: string;
  fullName: string;
  mobile: string;
  preferredContactMethod: "phone" | "whatsapp" | "email";
  avatarPath: string | null;
  occupation: string;
  companyOrBusiness: string;
  familyComposition: string;
  adultsCount: number;
  childrenCount: number;
}

export function TenantProfileForm({
  initialData,
  onSaved,
}: {
  initialData: TenantProfileInitialData;
  onSaved: () => void;
}) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [avatarPath, setAvatarPath] = useState<string | null>(initialData.avatarPath);

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: initialData.fullName,
      mobile: initialData.mobile,
      preferredContactMethod: initialData.preferredContactMethod,
      avatarPath: initialData.avatarPath,
      occupation: initialData.occupation,
      companyOrBusiness: initialData.companyOrBusiness,
      familyComposition: initialData.familyComposition || "Working Professionals",
      adultsCount: initialData.adultsCount || 1,
      childrenCount: initialData.childrenCount || 0,
    },
  });

  async function onSubmit(data: Values) {
    setErrorMsg(null);
    setSavedMsg(null);
    const res = await fetch("/api/onboarding/tenant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || "Could not update tenant profile.");
      return;
    }
    setSavedMsg("Tenant profile saved securely.");
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card-surface p-6 sm:p-8 space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          Tenant Registration Profile
        </span>
        <h2 className="text-xl font-bold text-[#10243E] mt-0.5">
          Household, Occupation &amp; Contact Preferences
        </h2>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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

        <div>
          <label className="block text-xs font-semibold text-[#10243E] mb-1">
            Occupation
          </label>
          <input
            {...register("occupation")}
            placeholder="e.g., Process Engineer, Business Owner"
            className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          />
          {errors.occupation && (
            <p className="text-xs text-red-600 mt-1">{errors.occupation.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#10243E] mb-1">
            Company / Business
          </label>
          <input
            {...register("companyOrBusiness")}
            placeholder="Organization or firm name"
            className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          />
          {errors.companyOrBusiness && (
            <p className="text-xs text-red-600 mt-1">
              {errors.companyOrBusiness.message}
            </p>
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

        <div>
          <label className="block text-xs font-semibold text-[#10243E] mb-1">
            Family Composition
          </label>
          <select
            {...register("familyComposition")}
            className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          >
            <option value="Single / Solo">Single / Solo</option>
            <option value="Working Professionals">Working Professionals</option>
            <option value="Married Couple">Married Couple</option>
            <option value="Nuclear Family">Nuclear Family</option>
            <option value="Joint Family">Joint Family</option>
            <option value="Corporate / Commercial Team">Corporate / Commercial Team</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#10243E] mb-1">
            Number of Adults
          </label>
          <input
            type="number"
            min={1}
            max={20}
            {...register("adultsCount", { valueAsNumber: true })}
            className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#10243E] mb-1">
            Number of Children
          </label>
          <input
            type="number"
            min={0}
            max={20}
            {...register("childrenCount", { valueAsNumber: true })}
            className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          />
        </div>
      </div>

      <PrivateFileUpload
        label="Profile Photo (Private)"
        helperText="JPG, PNG, or WEBP up to 10 MB."
        bucket="profile-images"
        folder="tenant-avatar"
        accept="image/jpeg,image/png,image/webp"
        value={avatarPath}
        onChange={(path) => {
          setAvatarPath(path);
          setValue("avatarPath", path);
        }}
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{isSubmitting ? "Saving..." : "Save Tenant Profile"}</span>
        </button>
      </div>
    </form>
  );
}
