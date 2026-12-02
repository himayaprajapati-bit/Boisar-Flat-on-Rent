import { loadActiveAdvertisements } from "@/lib/data/advertisements";
import { pickAuthPosterAd } from "@/lib/data/ad-helpers";
import { SignupClient } from "@/components/auth/SignupClient";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const ads = await loadActiveAdvertisements();
  const posterAd = pickAuthPosterAd(ads, "signup");
  return <SignupClient posterAd={posterAd} />;
}
