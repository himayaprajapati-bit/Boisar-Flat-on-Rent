"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Sparkles,
} from "lucide-react";
import {
  TaxonomyAmenity,
  TaxonomyCategory,
  TaxonomyLocation,
} from "@/lib/data/taxonomies";

export interface SavedRequirementItem {
  id: string;
  segment: "residential" | "commercial";
  categoryId: string | null;
  categoryName: string;
  minRent: number;
  maxRent: number;
  locationIds: string[];
  locationNames: string[];
  minBedrooms: number;
  minBathrooms: number;
  furnishingPreference: "Unfurnished" | "Semi-furnished" | "Fully furnished" | null;
  minArea: number | null;
  balconyRequired: boolean;
  kitchenRequired: boolean;
  facingPreference: string | null;
  parkingRequired: boolean;
  agreementDuration: string;
  preferredMoveIn: string | null;
  requiredAmenityIds: string[];
  additionalNotes: string;
  waitlistOptIn: boolean;
}

const FACING_OPTIONS = [
  "North",
  "South",
  "East",
  "West",
  "North-East",
  "North-West",
  "South-East",
  "South-West",
];

export function TenantRequirementWizard({
  locations,
  categories,
  amenities,
  dbConnected,
  editingItem,
  onSaved,
  onCancelEdit,
}: {
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
  amenities: TaxonomyAmenity[];
  dbConnected: boolean;
  editingItem?: SavedRequirementItem | null;
  onSaved: () => void;
  onCancelEdit?: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [segment, setSegment] = useState<"residential" | "commercial">(
    editingItem?.segment || "residential"
  );
  const [categoryId, setCategoryId] = useState<string>(editingItem?.categoryId || "");
  const [minRent, setMinRent] = useState<string>(
    editingItem ? String(editingItem.minRent) : "5000"
  );
  const [maxRent, setMaxRent] = useState<string>(
    editingItem ? String(editingItem.maxRent) : "18000"
  );
  const [selectedCityId, setSelectedCityId] = useState<string>("");
  const [selectedLocationIds, setSelectedLocationIds] = useState<string[]>(
    editingItem?.locationIds || []
  );

  const [minBedrooms, setMinBedrooms] = useState<number>(
    editingItem?.minBedrooms ?? 1
  );
  const [minBathrooms, setMinBathrooms] = useState<number>(
    editingItem?.minBathrooms ?? 1
  );
  const [furnishing, setFurnishing] = useState<string>(
    editingItem?.furnishingPreference || ""
  );
  const [minArea, setMinArea] = useState<string>(
    editingItem?.minArea ? String(editingItem.minArea) : ""
  );
  const [balconyRequired, setBalconyRequired] = useState<boolean>(
    editingItem?.balconyRequired ?? false
  );
  const [kitchenRequired, setKitchenRequired] = useState<boolean>(
    editingItem?.kitchenRequired ?? true
  );
  const [facingPreference, setFacingPreference] = useState<string>(
    editingItem?.facingPreference || ""
  );
  const [parkingRequired, setParkingRequired] = useState<boolean>(
    editingItem?.parkingRequired ?? false
  );

  const [agreementDuration, setAgreementDuration] = useState<string>(
    editingItem?.agreementDuration || "11 months"
  );
  const [preferredMoveIn, setPreferredMoveIn] = useState<string>(
    editingItem?.preferredMoveIn || ""
  );
  const [selectedAmenityIds, setSelectedAmenityIds] = useState<string[]>(
    editingItem?.requiredAmenityIds || []
  );
  const [additionalNotes, setAdditionalNotes] = useState<string>(
    editingItem?.additionalNotes || ""
  );
  const [waitlistOptIn, setWaitlistOptIn] = useState<boolean>(
    editingItem?.waitlistOptIn ?? true
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.segment === segment),
    [categories, segment]
  );

  const cities = useMemo(
    () => locations.filter((l) => l.level === "city"),
    [locations]
  );

  const localities = useMemo(() => {
    const allLocs = locations.filter((l) => l.level === "locality");
    if (!selectedCityId) return allLocs;
    return allLocs.filter((l) => l.parentId === selectedCityId);
  }, [locations, selectedCityId]);

  function toggleLocation(id: string) {
    setSelectedLocationIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleAmenity(id: string) {
    setSelectedAmenityIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSave() {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!dbConnected) {
      setErrorMsg(
        "Local database is not ready yet. Reload the page before saving requirements."
      );
      return;
    }

    if (selectedLocationIds.length === 0) {
      setErrorMsg("Select at least one preferred locality.");
      setStep(1);
      return;
    }

    const minR = Number(minRent || 0);
    const maxR = Number(maxRent || 0);
    if (maxR <= 0 || maxR < minR) {
      setErrorMsg("Enter a valid monthly rent budget (Max >= Min).");
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/tenant/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingItem?.id,
          segment,
          categoryId: categoryId || null,
          minRent: minR,
          maxRent: maxR,
          locationIds: selectedLocationIds,
          minBedrooms,
          minBathrooms,
          furnishingPreference: furnishing || null,
          minArea: minArea ? Number(minArea) : null,
          balconyRequired,
          kitchenRequired,
          facingPreference: facingPreference || null,
          parkingRequired,
          agreementDuration,
          preferredMoveIn: preferredMoveIn || null,
          requiredAmenityIds: selectedAmenityIds,
          additionalNotes,
          waitlistOptIn,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not save tenant requirement.");
        return;
      }
      setSuccessMsg("Rental requirement saved and waitlist alerts configured.");
      onSaved();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card-surface p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EDF2F7]">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Tenant Requirement Wizard
          </span>
          <h2 className="text-xl font-bold text-[#10243E] mt-0.5">
            {editingItem ? "Update Rental Requirement" : "Register New Rental Requirement"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          {[
            { num: 1 as const, label: "Budget & Locations" },
            { num: 2 as const, label: "Specs & Facing" },
            { num: 3 as const, label: "Lease & Amenities" },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => setStep(item.num)}
              className={`px-3 py-1.5 rounded-xl border cursor-pointer ${
                step === item.num
                  ? "bg-[#10243E] text-white border-[#10243E]"
                  : "bg-[#F7F9FC] text-[#5B6B82] border-[#E6ECF5]"
              }`}
            >
              {item.num}. {item.label}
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

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A36A]" />
          <span>{successMsg}</span>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Property Segment
              </label>
              <select
                value={segment}
                onChange={(e) => {
                  setSegment(e.target.value as "residential" | "commercial");
                  setCategoryId("");
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none focus:border-[#2563EB] focus:bg-white"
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
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none focus:border-[#2563EB] focus:bg-white"
              >
                <option value="">Any {segment} category</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Minimum Rent (₹/mo)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={minRent}
                onChange={(e) => setMinRent(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Maximum Rent (₹/mo)
              </label>
              <input
                type="number"
                min={500}
                step={500}
                value={maxRent}
                onChange={(e) => setMaxRent(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="text-xs font-bold text-[#10243E] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#2563EB]" />
                Multiple Preferred Locations ({selectedLocationIds.length} selected)
              </label>
              <select
                value={selectedCityId}
                onChange={(e) => setSelectedCityId(e.target.value)}
                className="h-9 px-3 rounded-xl border border-[#DCE5F2] bg-white text-xs font-medium outline-none"
              >
                <option value="">Filter localities by City/District</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-52 overflow-y-auto p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] flex flex-wrap gap-2">
              {localities.map((loc) => {
                const selected = selectedLocationIds.includes(loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => toggleLocation(loc.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#2563EB] text-white border-[#2563EB]"
                        : "bg-white text-[#10243E] border-[#DCE5F2] hover:border-[#2563EB]"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Min Bedrooms
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={minBedrooms}
                onChange={(e) => setMinBedrooms(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Min Bathrooms
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={minBathrooms}
                onChange={(e) => setMinBathrooms(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Furnishing
              </label>
              <select
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              >
                <option value="">Any Furnishing</option>
                <option value="Unfurnished">Unfurnished</option>
                <option value="Semi-furnished">Semi-furnished</option>
                <option value="Fully furnished">Fully furnished</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Minimum Area (sq ft)
              </label>
              <input
                type="number"
                min={0}
                value={minArea}
                onChange={(e) => setMinArea(e.target.value)}
                placeholder="e.g., 550"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Facing Preference
              </label>
              <select
                value={facingPreference}
                onChange={(e) => setFacingPreference(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              >
                <option value="">No Preference</option>
                {FACING_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#10243E] cursor-pointer">
              <input
                type="checkbox"
                checked={balconyRequired}
                onChange={(e) => setBalconyRequired(e.target.checked)}
                className="w-4 h-4 rounded accent-[#2563EB]"
              />
              <span>Balcony Required</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#10243E] cursor-pointer">
              <input
                type="checkbox"
                checked={kitchenRequired}
                onChange={(e) => setKitchenRequired(e.target.checked)}
                className="w-4 h-4 rounded accent-[#2563EB]"
              />
              <span>Dedicated Kitchen Required</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#10243E] cursor-pointer">
              <input
                type="checkbox"
                checked={parkingRequired}
                onChange={(e) => setParkingRequired(e.target.checked)}
                className="w-4 h-4 rounded accent-[#2563EB]"
              />
              <span>Parking Required</span>
            </label>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Agreement Duration
              </label>
              <select
                value={agreementDuration}
                onChange={(e) => setAgreementDuration(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              >
                <option value="11 months">11 months</option>
                <option value="36 months">36 months</option>
                <option value="Custom">Custom duration</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243E] mb-1">
                Preferred Move-In Date
              </label>
              <input
                type="date"
                value={preferredMoveIn}
                onChange={(e) => setPreferredMoveIn(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#10243E]">
              Desired Amenities
            </label>
            <div className="flex flex-wrap gap-2">
              {amenities.map((am) => {
                const active = selectedAmenityIds.includes(am.id);
                return (
                  <button
                    key={am.id}
                    type="button"
                    onClick={() => toggleAmenity(am.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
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

          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Additional Requirements
            </label>
            <textarea
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              rows={3}
              placeholder="Proximity to school/station, floor preference, pet policy, etc."
              className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none resize-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#10243E] cursor-pointer">
            <input
              type="checkbox"
              checked={waitlistOptIn}
              onChange={(e) => setWaitlistOptIn(e.target.checked)}
              className="w-4 h-4 rounded accent-[#2563EB]"
            />
            <span>
              Notify me automatically via waitlist when matching approved properties go
              live
            </span>
          </label>
        </div>
      )}

      {/* Footer Nav */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EDF2F7]">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE5F2] text-xs sm:text-sm font-semibold text-[#10243E] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          )}
          {onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#5B6B82] hover:text-[#10243E] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next Step</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#16A36A] hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {submitting
                ? "Saving..."
                : editingItem
                ? "Update Requirement"
                : "Save Requirement"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
