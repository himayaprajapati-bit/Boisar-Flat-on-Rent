import { requireRole } from "@/lib/auth/session";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";
import { PropertySubmissionWizard } from "@/components/property/PropertySubmissionWizard";

export default async function BrokerNewPropertyPage() {
  await requireRole(["broker"], { requireApprovedBroker: true });
  const taxonomies = await loadPlatformTaxonomies();

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <PropertySubmissionWizard
          locations={taxonomies.locations}
          categories={taxonomies.categories}
          amenities={taxonomies.amenities}
          dbConnected={taxonomies.fromDatabase}
          backHref="/dashboard/broker"
        />
      </div>
    </div>
  );
}
