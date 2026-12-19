import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Sparkles } from "lucide-react";
import { HeroSection } from "@/components/home/HeroSection";
import { BuilderLogosStrip } from "@/components/home/BuilderLogosStrip";
import {
  CategorySelectorSection,
  LocationSelectorSection,
} from "@/components/home/CategoryLocationSelector";
import {
  BrokerTestimonialsSection,
  CtaSection,
  HowItWorksSection,
  OwnerTestimonialsSection,
  TenantTestimonialsSection,
  WhyChooseUsSection,
} from "@/components/home/TrustAndProcessSections";
import { AdBannerSlot } from "@/components/ads/AdBannerSlot";
import { PropertyCard } from "@/components/property/PropertyCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { loadActiveAdvertisements } from "@/lib/data/advertisements";
import { loadVisibleBuilderLogos } from "@/lib/data/builder-logos";
import { pickHomepageAdForSlot } from "@/lib/data/ad-helpers";
import { getLocationImage } from "@/lib/data/media-maps";
import {
  loadApprovedProperties,
  loadPublishedBlogs,
} from "@/lib/data/marketplace";
import {
  filterCitiesByState,
  loadPlatformTaxonomies,
} from "@/lib/data/taxonomies";
import { formatDateIN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [propData, taxonomies, blogData, activeAds, builderLogos] =
    await Promise.all([
      loadApprovedProperties(),
      loadPlatformTaxonomies(),
      loadPublishedBlogs(),
      loadActiveAdvertisements(),
      loadVisibleBuilderLogos(),
    ]);

  const approved = propData.properties;
  const featured = approved.filter((p) => p.isFeatured).slice(0, 3);
  const recent = [...approved]
    .sort(
      (a, b) => new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime()
    )
    .slice(0, 3);
  const residential = approved
    .filter((p) => p.segment === "residential")
    .slice(0, 3);
  const commercial = approved
    .filter((p) => p.segment === "commercial")
    .slice(0, 3);
  const brokerageFree = approved
    .filter((p) => p.isBrokerageFreeOffer)
    .slice(0, 3);
  const popularCities = filterCitiesByState(taxonomies.locations);
  const latestBlogs = blogData.posts.slice(0, 3);

  return (
    <div>
      {/* 1 & 2: Animated Multi-Image Hero + Property Search Bar */}
      <HeroSection
        locations={taxonomies.locations}
        categories={taxonomies.categories}
      />

      {/* Brand Builder Scrolling Strip (Super Admin Managed) */}
      <BuilderLogosStrip logos={builderLogos} />

      {/* Sponsored Ad Slot 1 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_locations", 0)} />

      {/* 3: Interactive Hierarchical Location Selector */}
      <LocationSelectorSection locations={taxonomies.locations} />

      {/* Sponsored Ad Slot 2 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_categories", 1)} />

      {/* 4: Property Sector Category Selector with Images */}
      <CategorySelectorSection categories={taxonomies.categories} />

      {/* Sponsored Ad Slot 3 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_featured", 2)} />

      {/* 5: Featured Properties */}
      <section className="py-16 bg-white border-y border-[#E6ECF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Featured Collection"
            title="Featured Verified Rental Properties"
            description={
              propData.fromDatabase
                ? "Handpicked residential homes and commercial spaces approved by Flat on Rent for transparent rental coordination."
                : "Handpicked residential homes and commercial spaces approved for transparent rental coordination (sample fallback while database migrations are pending)."
            }
            actionLabel="View All Properties"
            actionHref="/properties"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Sponsored Ad Slot 4 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_recent", 3)} />

      {/* 6: Recently Added Properties */}
      <section className="py-16 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Fresh on Marketplace"
            title="Recently Added Properties"
            description="Newly approved rental opportunities across Boisar, Palghar, Mumbai, Delhi, Faridabad, Goa, and Surat."
            actionLabel="Browse Latest"
            actionHref="/properties?sort=newest"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recent.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Sponsored Ad Slot 5 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_corridors", 0)} />

      {/* 7: Active Corridors / Popular Locations with Location Imagery */}
      <section className="py-16 bg-white border-y border-[#E6ECF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Active Service Corridors"
            title="Popular Rental Locations"
            description="Dedicated operations support across high-demand Indian residential and commercial hubs including Delhi, Faridabad, Mumbai, Palghar, Goa, and Surat."
            actionLabel="All Locations"
            actionHref="/locations"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularCities.map((city) => {
              const count = approved.filter((p) => p.citySlug === city.slug).length;
              return (
                <Link
                  key={city.id}
                  href={`/locations/${city.slug}`}
                  className="card-surface card-surface-hover overflow-hidden flex flex-col justify-between group"
                >
                  <div className="relative h-44 bg-slate-100 overflow-hidden">
                    <img
                      src={getLocationImage(city.slug)}
                      alt={`${city.name} real estate corridor`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10243E]/75 via-[#10243E]/20 to-transparent" />
                    <span className="absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/95 text-[#10243E] shadow-sm">
                      {count} {count === 1 ? "Listing" : "Listings"}
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2 text-white">
                      <MapPin className="w-4 h-4 text-[#FBBF24] shrink-0" />
                      <h3 className="text-lg font-bold drop-shadow">{city.name}</h3>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <p className="text-xs sm:text-sm text-[#5B6B82] leading-relaxed">
                      {city.tagline}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                      <span>View Localities &amp; Homes</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sponsored Ad Slot 6 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_residential", 1)} />

      {/* 8: Residential Properties */}
      <section className="py-16 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Homes & Apartments"
            title="Residential Properties"
            description="From smart 1 RK, Chawl & 1 BHK flats to 3 BHK apartments, independent floors, and coastal villas."
            actionLabel="All Residential"
            actionHref="/properties/residential"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {residential.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Sponsored Ad Slot 7 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_commercial", 2)} />

      {/* 9: Commercial Properties */}
      <section className="py-16 bg-white border-y border-[#E6ECF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Workspaces & Retail"
            title="Commercial Properties"
            description="Offices, high-street showrooms, MIDC warehouses, and turnkey co-working suites."
            actionLabel="All Commercial"
            actionHref="/properties/commercial"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {commercial.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Sponsored Ad Slot 8 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_offers", 3)} />

      {/* 10: Brokerage-Free Offers */}
      <section className="py-16 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D6A84F]">
                <Sparkles className="w-3.5 h-3.5" />
                Promotional Zero-Brokerage Offers
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#10243E]">
                Brokerage-Free Promotional Listings
              </h2>
              <p className="text-sm sm:text-base text-[#5B6B82]">
                Select verified properties featuring promotional zero-brokerage
                offers. Applicable written terms are shared privately with
                verified parties at the appropriate deal stage.
              </p>
            </div>
            <Link
              href="/brokerage-free-offers"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] shrink-0"
            >
              <span>Explore All Offers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {brokerageFree.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Sponsored Ad Slot 9 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_how_it_works", 0)} />

      {/* 11: How Flat on Rent Works */}
      <HowItWorksSection />

      {/* 12: Why Choose Us */}
      <WhyChooseUsSection />

      {/* Sponsored Ad Slot 10 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_testimonials", 1)} />

      {/* 13A: Property Owner Testimonials (Sliding) */}
      <OwnerTestimonialsSection />

      {/* 13B: Tenants Testimonials (Sliding) */}
      <TenantTestimonialsSection />

      {/* 13C: Brokers Testimonials (Sliding) */}
      <BrokerTestimonialsSection />

      {/* Sponsored Ad Slot 11 */}
      <AdBannerSlot ad={pickHomepageAdForSlot(activeAds, "before_blogs", 2)} />

      {/* 14: Latest Blogs */}
      <section className="py-16 bg-white border-t border-[#E6ECF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Rental Knowledge Hub"
            title="Latest Guides & Insights"
            description="Practical resources for Indian tenants and property owners on agreements, locality trends, and home readiness."
            actionLabel="Read All Blogs"
            actionHref="/blogs"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestBlogs.map((post) => (
              <Link
                key={post.id}
                href={`/blogs/${post.slug}`}
                className="card-surface card-surface-hover overflow-hidden flex flex-col group"
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  <img
                    src={post.featuredImage}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#5B6B82]">
                      <span className="font-semibold text-[#2563EB]">{post.category}</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateIN(post.publishedAt)}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#10243E] group-hover:text-[#2563EB] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5B6B82] line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] pt-2">
                    <span>Read Article ({post.readTime})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 15: Call to Action */}
      <CtaSection />
    </div>
  );
}
