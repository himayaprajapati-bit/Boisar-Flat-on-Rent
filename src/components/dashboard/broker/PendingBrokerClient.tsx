"use client";

import { useRouter } from "next/navigation";
import {
  BrokerInitialData,
  BrokerOnboardingWizard,
} from "./BrokerOnboardingWizard";
import { TaxonomyLocation } from "@/lib/data/taxonomies";

export function PendingBrokerClient({
  initialData,
  locations,
  dbConnected,
}: {
  initialData: BrokerInitialData;
  locations: TaxonomyLocation[];
  dbConnected: boolean;
}) {
  const router = useRouter();
  return (
    <BrokerOnboardingWizard
      initialData={initialData}
      locations={locations}
      dbConnected={dbConnected}
      onSaved={() => router.refresh()}
    />
  );
}
