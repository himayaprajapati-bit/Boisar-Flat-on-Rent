"use client";

import { useMemo, useState, ChangeEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  ImagePlus,
  Loader2,
  Lock,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  TaxonomyAmenity,
  TaxonomyCategory,
  TaxonomyLocation,
} from "@/lib/data/taxonomies";
import { formatINR } from "@/lib/utils";

interface UploadedMediaItem {
  storagePath: string;
  publicUrl: string;
  imageRole: string;
  exifStripped: boolean;
  watermarked: boolean;
}

const PHOTO_ROLES = [
  "Exterior photographs",
  "Living room",
  "Bedrooms",
  "Kitchen",
  "Bathroom",
  "Balcony",
  "Building entrance",
  "Other relevant photographs",
];

const FACINGS = [
  "North",
  "South",
  "East",
  "West",
  "North-East",
  "North-West",
  "South-East",
  "South-West",
] as const;

export function PropertySubmissionWizard({
  locations,
  categories,
  amenities,
  dbConnected,
  backHref,
}: {
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
  amenities: TaxonomyAmenity[];
  dbConnected: boolean;
  backHref: string;
}) {
  const [step, setStep] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    propertyCode: string;
    status: string;
  } | null>(null);

  // Step 1
  const [title, setTitle] = useState("");
  const [segment, setSegment] = useState<"residential" | "commercial">("residential");
  const [categoryId, setCategoryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [cityId, setCityId] = useState("");
  const [localityId, setLocalityId] = useState("");
  const [landmark, setLandmark] = useState("");
  const [privateAddress, setPrivateAddress] = useState("");
  const [flatOrUnitNumber, setFlatOrUnitNumber] = useState("");
  const [description, setDescription] = useState("");

  // Step 2
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [balcony, setBalcony] = useState(1);
  const [kitchen, setKitchen] = useState(1);
  const [drawingRoom, setDrawingRoom] = useState(0);
  const [hall, setHall] = useState(1);
  const [furnishing, setFurnishing] = useState<
    "Unfurnished" | "Semi-furnished" | "Fully furnished"
  >("Semi-furnished");
  const [facing, setFacing] = useState<(typeof FACINGS)[number]>("East");
  const [kitchenLengthFt, setKitchenLengthFt] = useState("10");
  const [kitchenWidthFt, setKitchenWidthFt] = useState("8");

  // Step 3
  const [carpetArea, setCarpetArea] = useState("550");
  const [builtUpArea, setBuiltUpArea] = useState("700");
  const [areaUnit, setAreaUnit] = useState<"sq ft" | "sq yd" | "sq m">("sq ft");
  const [coveredParking, setCoveredParking] = useState(1);
  const [openParking, setOpenParking] = useState(0);

  // Step 4
  const [monthlyRent, setMonthlyRent] = useState("12000");
  const [securityDeposit, setSecurityDeposit] = useState("35000");
  const [maintenanceAmount, setMaintenanceAmount] = useState("1200");
  const [agreementMode, setAgreementMode] = useState<"11 months" | "36 months" | "Custom">(
    "11 months"
  );
  const [customDuration, setCustomDuration] = useState("");
  const [availableFrom, setAvailableFrom] = useState("");
  const [availabilityStatus, setAvailabilityStatus] = useState<
    "Immediate" | "Within 15 Days" | "Next Month" | "Available"
  >("Immediate");

  // Step 5: Media
  const [selectedRoleTag, setSelectedRoleTag] = useState(PHOTO_ROLES[0]);
  const [images, setImages] = useState<UploadedMediaItem[]>([]);
  const [videoPath, setVideoPath] = useState<string | null>(null);
  const [floorPlanPath, setFloorPlanPath] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Step 6: Amenities
  const [selectedAmenityIds, setSelectedAmenityIds] = useState<string[]>([]);

  // Step 7: Declarations
  const [confirmAccurate, setConfirmAccurate] = useState(false);
  const [confirmAuthorized, setConfirmAuthorized] = useState(false);
  const [confirmImagesAuthentic, setConfirmImagesAuthentic] = useState(false);
  const [confirmTerms, setConfirmTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const states = useMemo(
    () => locations.filter((l) => l.level === "state"),
    [locations]
  );
  const cities = useMemo(
    () => locations.filter((l) => l.level === "city" && (!stateId || l.parentId === stateId)),
    [locations, stateId]
  );
  const localities = useMemo(
    () => locations.filter((l) => l.level === "locality" && (!cityId || l.parentId === cityId)),
    [locations, cityId]
  );
  const filteredCategories = useMemo(
    () => categories.filter((c) => c.segment === segment),
    [categories, segment]
  );

  async function handleMediaUpload(
    e: ChangeEvent<HTMLInputElement>,
    kind: "image" | "video" | "floor_plan"
  ) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    setUploadingMedia(true);

    try {
      for (const file of Array.from(files)) {
        if (kind === "image" && images.length >= 10) break;
        const fd = new FormData();
        fd.append("file", file);
        fd.append("kind", kind);
        fd.append("roleTag", selectedRoleTag);

        const res = await fetch("/api/properties/upload-media", {
          method: "POST",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok) {
          setErrorMsg(json.error || "Failed to upload media.");
          break;
        }

        if (kind === "image") {
          setImages((prev) => [
            ...prev,
            {
              storagePath: json.storagePath,
              publicUrl: json.publicUrl,
              imageRole: selectedRoleTag,
              exifStripped: Boolean(json.exifStripped),
              watermarked: Boolean(json.watermarked),
            },
          ]);
        } else if (kind === "video") {
          setVideoPath(json.storagePath);
        } else {
          setFloorPlanPath(json.storagePath);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload error");
    } finally {
      setUploadingMedia(false);
      e.target.value = "";
    }
  }

  function validateStep(currentStep: number): boolean {
    setErrorMsg(null);
    if (currentStep === 1) {
      if (title.trim().length < 8) {
        setErrorMsg("Enter a descriptive property title (at least 8 characters).");
        return false;
      }
      if (!categoryId || !stateId || !cityId || !localityId) {
        setErrorMsg("Select category, state, city/district, and locality.");
        return false;
      }
      if (landmark.trim().length < 3 || privateAddress.trim().length < 6) {
        setErrorMsg("Provide landmark and complete private address.");
        return false;
      }
      if (description.trim().length < 25) {
        setErrorMsg("Provide at least 25 characters in property description.");
        return false;
      }
    }
    if (currentStep === 3) {
      const c = Number(carpetArea);
      const b = Number(builtUpArea);
      if (!(c > 0) || !(b >= c)) {
        setErrorMsg("Built-up area must be greater than or equal to carpet area.");
        return false;
      }
    }
    if (currentStep === 4) {
      if (!(Number(monthlyRent) > 0)) {
        setErrorMsg("Monthly rent must be greater than ₹0.");
        return false;
      }
      if (agreementMode === "Custom" && customDuration.trim().length < 2) {
        setErrorMsg("Specify custom agreement duration.");
        return false;
      }
    }
    if (currentStep === 5) {
      if (images.length < 1) {
        setErrorMsg(
          "Upload at least 1 property photo (8–10 photos strongly recommended for faster approval)."
        );
        return false;
      }
    }
    if (currentStep === 7) {
      if (
        !confirmAccurate ||
        !confirmAuthorized ||
        !confirmImagesAuthentic ||
        !confirmTerms
      ) {
        setErrorMsg("Confirm all four declarations before proceeding.");
        return false;
      }
    }
    return true;
  }

  async function handleFinalSubmit() {
    if (!validateStep(7)) return;
    if (!dbConnected) {
      setErrorMsg(
        "Local database is not ready yet. Reload the page before submitting listings."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/properties/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          segment,
          categoryId,
          stateId,
          cityId,
          localityId,
          landmark,
          privateAddress,
          flatOrUnitNumber,
          description,
          bedrooms,
          bathrooms,
          balcony,
          kitchen,
          drawingRoom,
          hall,
          furnishing,
          facing,
          kitchenLengthFt: kitchenLengthFt ? Number(kitchenLengthFt) : null,
          kitchenWidthFt: kitchenWidthFt ? Number(kitchenWidthFt) : null,
          carpetArea: Number(carpetArea),
          builtUpArea: Number(builtUpArea),
          areaUnit,
          coveredParking,
          openParking,
          monthlyRent: Number(monthlyRent),
          securityDeposit: Number(securityDeposit || 0),
          maintenanceAmount: Number(maintenanceAmount || 0),
          agreementDuration:
            agreementMode === "Custom" ? customDuration : agreementMode,
          availableFrom: availableFrom || null,
          availabilityStatus,
          images: images.map((img, i) => ({
            storagePath: img.storagePath,
            imageRole: img.imageRole,
            isPrimary: i === 0,
            exifStripped: img.exifStripped,
            watermarked: img.watermarked,
          })),
          videoPath,
          floorPlanPath,
          amenityIds: selectedAmenityIds,
          confirmAccurate: true,
          confirmAuthorized: true,
          confirmImagesAuthentic: true,
          confirmTerms: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Property submission failed.");
        return;
      }
      setSubmittedResult({
        propertyCode: json.propertyCode,
        status: json.status,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedResult) {
    return (
      <div className="card-surface p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#16A36A] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#10243E]">
          Property Submitted for Review
        </h2>
        <p className="text-sm text-[#5B6B82] leading-relaxed">
          Reference Code:{" "}
          <strong className="font-mono text-[#10243E]">
            {submittedResult.propertyCode}
          </strong>{" "}
          · Initial Status:{" "}
          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] font-semibold">
            {submittedResult.status}
          </span>
        </p>
        <p className="text-xs text-[#5B6B82]">
          Only administrator-approved properties appear publicly. Your private flat
          number and address remain hidden from public pages.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={backHref}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8]"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const STEP_TITLES = [
    "Property Info",
    "Configuration",
    "Area & Parking",
    "Rental Terms",
    "Media & Watermark",
    "Amenities",
    "Declarations",
    "Review & Submit",
  ];

  return (
    <div className="card-surface p-6 sm:p-8 space-y-6">
      {/* Progress Bar */}
      <div className="space-y-3 pb-5 border-b border-[#EDF2F7]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Step {step} of 8 — {STEP_TITLES[step - 1]}
            </span>
            <h2 className="text-xl font-bold text-[#10243E] mt-0.5">
              Property Submission Wizard
            </h2>
          </div>
          <Link
            href={backHref}
            className="text-xs font-semibold text-[#5B6B82] hover:text-[#10243E]"
          >
            Cancel &amp; Back
          </Link>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {STEP_TITLES.map((label, idx) => {
            const num = idx + 1;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (num < step) setStep(num);
                }}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold truncate border ${
                  step === num
                    ? "bg-[#10243E] text-white border-[#10243E]"
                    : num < step
                    ? "bg-emerald-50 text-[#16A36A] border-emerald-200 cursor-pointer"
                    : "bg-[#F7F9FC] text-[#5B6B82] border-[#E6ECF5]"
                }`}
              >
                {num}. {label}
              </button>
            );
          })}
        </div>
      </div>

      {!dbConnected && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          Local database is initializing. Refresh the page to persist new property
          submissions.
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1: PROPERTY INFORMATION */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Property Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sunlit 2 BHK Apartment Near Boisar Station"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Segment
              </label>
              <select
                value={segment}
                onChange={(e) => {
                  setSegment(e.target.value as "residential" | "commercial");
                  setCategoryId("");
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Property Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              >
                <option value="">Select category</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                State
              </label>
              <select
                value={stateId}
                onChange={(e) => {
                  setStateId(e.target.value);
                  setCityId("");
                  setLocalityId("");
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              >
                <option value="">Select state</option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                City / District
              </label>
              <select
                value={cityId}
                onChange={(e) => {
                  setCityId(e.target.value);
                  setLocalityId("");
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              >
                <option value="">Select city/district</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Locality
              </label>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              >
                <option value="">Select locality</option>
                {localities.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Public Landmark
              </label>
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g., Near Station Road & Central Park"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#10243E] mb-1 flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#16A36A]" />
                Private Flat / Unit Number (Hidden Publicly)
              </label>
              <input
                value={flatOrUnitNumber}
                onChange={(e) => setFlatOrUnitNumber(e.target.value)}
                placeholder="e.g., B-402 (never shown on public site)"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#10243E] mb-1 flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#16A36A]" />
                Exact Private Street / Building Address
              </label>
              <input
                value={privateAddress}
                onChange={(e) => setPrivateAddress(e.target.value)}
                placeholder="Complete building & street address"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Property Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Highlight natural light, ventilation, proximity to transit, and society highlights..."
                className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: PROPERTY CONFIGURATION */}
      {step === 2 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: "Bedrooms", val: bedrooms, set: setBedrooms },
            { label: "Bathrooms", val: bathrooms, set: setBathrooms },
            { label: "Balcony", val: balcony, set: setBalcony },
            { label: "Kitchen", val: kitchen, set: setKitchen },
            { label: "Drawing Room", val: drawingRoom, set: setDrawingRoom },
            { label: "Hall", val: hall, set: setHall },
          ].map((f) => (
            <div key={f.label}>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                {f.label}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                value={f.val}
                onChange={(e) => f.set(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>
          ))}

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Furnishing
            </label>
            <select
              value={furnishing}
              onChange={(e) =>
                setFurnishing(
                  e.target.value as "Unfurnished" | "Semi-furnished" | "Fully furnished"
                )
              }
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            >
              <option value="Unfurnished">Unfurnished</option>
              <option value="Semi-furnished">Semi-furnished</option>
              <option value="Fully furnished">Fully furnished</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Facing
            </label>
            <select
              value={facing}
              onChange={(e) => setFacing(e.target.value as (typeof FACINGS)[number])}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            >
              {FACINGS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Kitchen Length (ft)
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={kitchenLengthFt}
              onChange={(e) => setKitchenLengthFt(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Kitchen Width (ft)
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={kitchenWidthFt}
              onChange={(e) => setKitchenWidthFt(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>
        </div>
      )}

      {/* STEP 3: AREA AND PARKING */}
      {step === 3 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Carpet Area
            </label>
            <input
              type="number"
              min={1}
              value={carpetArea}
              onChange={(e) => setCarpetArea(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Built-up Area
            </label>
            <input
              type="number"
              min={1}
              value={builtUpArea}
              onChange={(e) => setBuiltUpArea(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Area Unit
            </label>
            <select
              value={areaUnit}
              onChange={(e) =>
                setAreaUnit(e.target.value as "sq ft" | "sq yd" | "sq m")
              }
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            >
              <option value="sq ft">sq ft</option>
              <option value="sq yd">sq yd</option>
              <option value="sq m">sq m</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Covered Parking
            </label>
            <input
              type="number"
              min={0}
              value={coveredParking}
              onChange={(e) => setCoveredParking(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Open Parking
            </label>
            <input
              type="number"
              min={0}
              value={openParking}
              onChange={(e) => setOpenParking(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>
        </div>
      )}

      {/* STEP 4: RENTAL INFORMATION */}
      {step === 4 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Monthly Rent (₹)
            </label>
            <input
              type="number"
              min={500}
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Security Deposit (₹)
            </label>
            <input
              type="number"
              min={0}
              value={securityDeposit}
              onChange={(e) => setSecurityDeposit(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Monthly Maintenance (₹)
            </label>
            <input
              type="number"
              min={0}
              value={maintenanceAmount}
              onChange={(e) => setMaintenanceAmount(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Agreement Duration
            </label>
            <select
              value={agreementMode}
              onChange={(e) =>
                setAgreementMode(
                  e.target.value as "11 months" | "36 months" | "Custom"
                )
              }
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            >
              <option value="11 months">11 months</option>
              <option value="36 months">36 months</option>
              <option value="Custom">Custom duration</option>
            </select>
          </div>

          {agreementMode === "Custom" && (
            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Custom Duration
              </label>
              <input
                value={customDuration}
                onChange={(e) => setCustomDuration(e.target.value)}
                placeholder="e.g., 24 months"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Available From
            </label>
            <input
              type="date"
              value={availableFrom}
              onChange={(e) => setAvailableFrom(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Availability Status
            </label>
            <select
              value={availabilityStatus}
              onChange={(e) =>
                setAvailabilityStatus(
                  e.target.value as
                    | "Immediate"
                    | "Within 15 Days"
                    | "Next Month"
                    | "Available"
                )
              }
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            >
              <option value="Immediate">Immediate</option>
              <option value="Within 15 Days">Within 15 Days</option>
              <option value="Next Month">Next Month</option>
              <option value="Available">Available</option>
            </select>
          </div>
        </div>
      )}

      {/* STEP 5: MEDIA */}
      {step === 5 && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#10243E] space-y-1">
            <div className="font-bold">
              EXIF Stripping &amp; Watermarking Active ({images.length}/10 Photos
              Uploaded)
            </div>
            <p>
              All uploaded photographs are automatically normalized, stripped of EXIF/GPS
              metadata, and stamped with the <strong>FLAT ON RENT</strong> watermark. 8–10
              photographs covering exterior, rooms, kitchen, bathroom, balcony, and
              entrance are recommended.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedRoleTag}
              onChange={(e) => setSelectedRoleTag(e.target.value)}
              className="h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            >
              {PHOTO_ROLES.map((r) => (
                <option key={r} value={r}>
                  Tag: {r}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 px-4 h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold cursor-pointer">
              {uploadingMedia ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ImagePlus className="w-4 h-4" />
              )}
              <span>
                {uploadingMedia ? "Processing & Uploading..." : "Upload Photos (JPG/PNG/WEBP)"}
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleMediaUpload(e, "image")}
                disabled={uploadingMedia || images.length >= 10}
                className="hidden"
              />
            </label>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <div
                  key={img.storagePath}
                  className="rounded-xl border border-[#DCE5F2] overflow-hidden bg-white"
                >
                  <div className="aspect-[4/3] bg-slate-100 relative">
                    <img
                      src={img.publicUrl}
                      alt={img.imageRole}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) =>
                          prev.filter((item) => item.storagePath !== img.storagePath)
                        )
                      }
                      className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-white/90 text-red-600 cursor-pointer"
                      aria-label="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-2 space-y-1 text-[10px]">
                    <div className="font-bold text-[#10243E] truncate">
                      {idx === 0 ? "Primary · " : ""}
                      {img.imageRole}
                    </div>
                    <div className="text-[#16A36A] font-medium">
                      {img.exifStripped ? "EXIF Stripped" : ""} ·{" "}
                      {img.watermarked ? "Watermarked" : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EDF2F7]">
            <div className="p-4 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] space-y-2">
              <div className="text-xs font-bold text-[#10243E]">
                Optional Property Video (MP4, max 25 MB)
              </div>
              <input
                type="file"
                accept="video/mp4"
                onChange={(e) => handleMediaUpload(e, "video")}
                className="text-xs"
              />
              {videoPath && (
                <div className="text-xs text-[#16A36A] font-mono truncate">
                  Uploaded: {videoPath.split("/").pop()}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] space-y-2">
              <div className="text-xs font-bold text-[#10243E]">
                Optional Floor Plan (JPG/PNG/PDF, max 10 MB)
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => handleMediaUpload(e, "floor_plan")}
                className="text-xs"
              />
              {floorPlanPath && (
                <div className="text-xs text-[#16A36A] font-mono truncate">
                  Uploaded: {floorPlanPath.split("/").pop()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 6: AMENITIES */}
      {step === 6 && (
        <div className="space-y-4">
          <p className="text-sm text-[#5B6B82]">
            Select all amenities available in the unit or residential society:
          </p>
          <div className="flex flex-wrap gap-2.5">
            {amenities.map((am) => {
              const active = selectedAmenityIds.includes(am.id);
              return (
                <button
                  key={am.id}
                  type="button"
                  onClick={() =>
                    setSelectedAmenityIds((prev) =>
                      prev.includes(am.id)
                        ? prev.filter((x) => x !== am.id)
                        : [...prev, am.id]
                    )
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer transition-colors ${
                    active
                      ? "bg-[#10243E] text-white border-[#10243E]"
                      : "bg-[#F7F9FC] text-[#10243E] border-[#DCE5F2]"
                  }`}
                >
                  {am.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 7: DECLARATION */}
      {step === 7 && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-3">
            <h3 className="text-sm font-bold text-[#10243E] flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#2563EB]" />
              Mandatory Property Listing Declarations
            </h3>

            {[
              {
                checked: confirmAccurate,
                set: setConfirmAccurate,
                label: "I confirm all property information, dimensions, and rent terms are accurate.",
              },
              {
                checked: confirmAuthorized,
                set: setConfirmAuthorized,
                label: "I am the legal owner or authorized representative permitted to list this property.",
              },
              {
                checked: confirmImagesAuthentic,
                set: setConfirmImagesAuthentic,
                label: "All uploaded images genuinely represent this property.",
              },
              {
                checked: confirmTerms,
                set: setConfirmTerms,
                label: "I agree to Flat on Rent Terms & Conditions, moderation review, and privacy policies.",
              },
            ].map((item) => (
              <label
                key={item.label}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-[#10243E] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.set(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded accent-[#2563EB]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* STEP 8: SUBMISSION REVIEW */}
      {step === 8 && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-3 text-sm">
            <h3 className="font-bold text-[#10243E]">Review Before Submission</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div>
                <span className="text-[#5B6B82]">Title:</span>{" "}
                <strong>{title}</strong>
              </div>
              <div>
                <span className="text-[#5B6B82]">Rent / Deposit:</span>{" "}
                <strong>
                  {formatINR(Number(monthlyRent || 0))}/mo ·{" "}
                  {formatINR(Number(securityDeposit || 0))} deposit
                </strong>
              </div>
              <div>
                <span className="text-[#5B6B82]">Area &amp; Furnishing:</span>{" "}
                <strong>
                  {carpetArea}/{builtUpArea} {areaUnit} · {furnishing}
                </strong>
              </div>
              <div>
                <span className="text-[#5B6B82]">Media:</span>{" "}
                <strong>{images.length} watermarked photo(s)</strong>
              </div>
            </div>
            <p className="text-xs text-[#5B6B82]">
              Initial status will be set to <code>pending_review</code>. Only Admin
              approval publishes a listing to the public marketplace.
            </p>
          </div>
        </div>
      )}

      {/* Footer Nav */}
      <div className="flex items-center justify-between pt-4 border-t border-[#EDF2F7]">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE5F2] text-xs sm:text-sm font-semibold text-[#10243E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
        ) : (
          <div />
        )}

        {step < 8 ? (
          <button
            type="button"
            onClick={() => {
              if (validateStep(step)) {
                setStep((s) => s + 1);
              }
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next Step</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleFinalSubmit}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#16A36A] hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{submitting ? "Submitting..." : "Submit for Admin Review"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
