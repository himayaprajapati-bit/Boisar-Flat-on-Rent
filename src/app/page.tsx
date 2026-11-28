import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Sparkles } from "lucide-react";
import { HeroSection } from "@/components/home/HeroSection";
import {
  CategorySelectorSection,
  LocationSelectorSection,
} from "@/components/home/CategoryLocationSelector";
import {
  CtaSection,
  HowItWorksSection,
  SampleTestimonialsSection,
  WhyChooseUsSection,
} from "@/components/home/TrustAndProcessSections";
import { PropertyCard } from "@/components/property/PropertyCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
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
  const [propData, taxonomies, blogData] = await Promise.all([
    loadApprovedProperties(),
    loadPlatformTaxonomies(),
    loadPublishedBlogs(),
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
      {/* 1 & 2: Premium Animated Hero + Property Search Bar */}
      <HeroSection
        locations={taxonomies.locations}
        categories={taxonomies.categories}
      />

      {/* 3: Interactive Hierarchical Location Selector */}
      <LocationSelectorSection locations={taxonomies.locations} />

      {/* 4: Interactive Property Category Selector */}
      <CategorySelectorSection categories={taxonomies.categories} />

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

      {/* 6: Recently Added Properties */}
      <section className="py-16 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Fresh on Marketplace"
            title="Recently Added Properties"
            description="Newly approved rental opportunities across Boisar, Palghar, Mumbai, Goa, Faridabad, and Surat."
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

      {/* 7: Popular Locations */}
      <section className="py-16 bg-white border-y border-[#E6ECF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Active Service Corridors"
            title="Popular Rental Locations"
            description="Dedicated operations support across six high-demand Indian residential and commercial hubs."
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
                  className="card-surface card-surface-hover p-6 flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                        <MapPin className="w-5 h-5" />
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7F9FC] text-[#10243E] border border-[#E6ECF5]">
                        {count} {count === 1 ? "Listing" : "Listings"}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#10243E] group-hover:text-[#2563EB] transition-colors">
                      {city.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5B6B82] leading-relaxed">
                      {city.tagline}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                    <span>View Localities &amp; Homes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8: Residential Properties */}
      <section className="py-16 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Homes & Apartments"
            title="Residential Properties"
            description="From smart 1 RK & 1 BHK flats to 3 BHK apartments, independent floors, and coastal villas."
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

      {/* 11: How Flat on Rent Works */}
      <HowItWorksSection />

      {/* 12: Why Choose Us */}
      <WhyChooseUsSection />

      {/* 13: Sample Illustrative Testimonials */}
      <SampleTestimonialsSection />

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
