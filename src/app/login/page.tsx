import { loadActiveAdvertisements } from "@/lib/data/advertisements";
import { pickAuthPosterAd } from "@/lib/data/ad-helpers";
import { LoginClient } from "@/components/auth/LoginClient";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const ads = await loadActiveAdvertisements();
  const posterAd = pickAuthPosterAd(ads, "login");
  return <LoginClient posterAd={posterAd} />;
}
