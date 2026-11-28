import { BlogPost } from "@/types/marketplace";

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    slug: "how-to-find-the-perfect-rental-flat-in-india",
    title: "How to Find the Perfect Rental Flat in India",
    seoTitle: "How to Find the Perfect Rental Flat in India | Flat on Rent",
    metaDescription:
      "A practical step-by-step guide for Indian tenants on budgeting, shortlisting localities, inspecting flats, and verifying rental terms safely.",
    excerpt:
      "From defining commute priorities and monthly rent budgets to checking water supply, society rules, and written lease clauses before paying a token.",
    category: "Tenant Guide",
    author: {
      name: "Flat on Rent Editorial Team",
      role: "Rental Advisory Desk",
    },
    publishedAt: "2026-11-12",
    readTime: "6 min read",
    featuredImage: "/images/prop-2bhk-family.jpg",
    tags: ["Tenant Tips", "House Hunting", "India Rentals"],
    sections: [
      {
        heading: "1. Set a Realistic Total Monthly Budget",
        paragraphs: [
          "Monthly rent is only part of your housing cost. Before shortlisting apartments, factor in monthly society maintenance charges, electricity and water billing structures, and parking fees.",
          "Most tenants in Indian metros and growth corridors also plan ahead for a refundable security deposit, which commonly ranges from two to six months of rent depending on city norms and furnishing level.",
        ],
      },
      {
        heading: "2. Prioritize Commute, Transit, and Daily Essentials",
        paragraphs: [
          "Evaluate peak-hour travel time to your workplace, railway station, or metro corridor rather than relying solely on map distance. In hubs like Mumbai, Palghar, Faridabad, and Surat, proximity to trunk roads and local stations dramatically impacts daily life.",
        ],
        bullets: [
          "Check mobile network coverage and broadband fiber availability inside the flat.",
          "Confirm 24/7 water supply schedules and power backup for lifts and common areas.",
          "Inspect kitchen dimensions, cross-ventilation, and natural daylight during daytime visits.",
        ],
      },
      {
        heading: "3. Insist on Verified Listings and Written Terms",
        paragraphs: [
          "Avoid transferring booking tokens to unverified contacts. Use a managed platform like Flat on Rent where listings undergo verification, visits are coordinated by trained field agents, and all financial receipts and written agreement terms remain transparent.",
        ],
      },
    ],
  },
  {
    id: "blog-2",
    slug: "complete-property-owner-guide-to-renting-out-a-home",
    title: "Complete Property Owner Guide to Renting Out a Home",
    seoTitle: "Complete Property Owner Guide to Renting Out a Home | Flat on Rent",
    metaDescription:
      "Learn how landlords in India can prepare their property, price rent competitively, screen tenants, and document handover cleanly.",
    excerpt:
      "How homeowners can reduce vacancy days, protect property condition, coordinate verified visits without sharing personal phone numbers publicly, and ensure clean documentation.",
    category: "Owner Advisory",
    author: {
      name: "Flat on Rent Editorial Team",
      role: "Owner Operations Desk",
    },
    publishedAt: "2026-11-08",
    readTime: "7 min read",
    featuredImage: "/images/prop-3bhk-luxury.jpg",
    tags: ["Property Owners", "Landlord Guide", "Verification"],
    sections: [
      {
        heading: "1. Prepare Your Property for High-Confidence Tenants",
        paragraphs: [
          "A freshly painted apartment with working electrical fixtures, clean plumbing, and serviced ceiling fans attracts quality tenants faster and reduces early maintenance disputes.",
          "High-resolution, honest photographs of every room — including the kitchen, bathrooms, balcony, and building entrance — set clear expectations before a site visit even happens.",
        ],
      },
      {
        heading: "2. Protect Your Privacy During Discovery",
        paragraphs: [
          "Publishing your direct personal phone number and exact flat number across open classifieds invites spam calls and unsolicited visits. On Flat on Rent, public pages mask contact numbers and withhold exact flat numbers until an enquiry is verified and coordinated through our operations desk.",
        ],
      },
      {
        heading: "3. Standardize Inventory & Handover Checklists",
        paragraphs: [
          "Before handing over keys, document meter readings, number of key sets, and an itemized list of fixtures or furniture inside the rental agreement annexure.",
        ],
        bullets: [
          "Record electricity and gas meter readings on move-in day.",
          "Verify tenant KYC documents and execute police verification where required by local authorities.",
          "Issue transparent written terms for deposit, notice period, and annual rent escalation.",
        ],
      },
    ],
  },
  {
    id: "blog-3",
    slug: "11-month-vs-36-month-rental-agreement",
    title: "11-Month vs 36-Month Rental Agreement",
    seoTitle: "11-Month vs 36-Month Rental Agreement in India | Flat on Rent",
    metaDescription:
      "Compare 11-month Leave & License agreements with 36-month registered leases in India, covering lock-in periods, stamp duty, and flexibility.",
    excerpt:
      "Understand the practical, legal, and financial differences between standard 11-month rental agreements and multi-year 36-month registered leases.",
    category: "Legal & Compliance",
    author: {
      name: "Flat on Rent Legal Research",
      role: "Compliance & Documentation",
    },
    publishedAt: "2026-11-02",
    readTime: "5 min read",
    featuredImage: "/images/hero-luxury-flat.jpg",
    tags: ["Rental Agreement", "Stamp Duty", "Lease Terms"],
    sections: [
      {
        heading: "Why 11-Month Agreements Are Common",
        paragraphs: [
          "Across Maharashtra, Haryana, Gujarat, and Goa, 11-month residential Leave and License agreements remain popular because they offer flexibility for both landlords and tenants who anticipate job moves or annual renewals.",
          "Notice periods are typically one to two months, and rent escalation can be reviewed cleanly at renewal.",
        ],
      },
      {
        heading: "When a 36-Month Lease Makes Better Sense",
        paragraphs: [
          "Long-term corporate tenants, families with school-going children, and commercial tenants investing in office or showroom interiors often prefer 36-month agreements with clearly defined lock-in periods and pre-agreed annual escalations (commonly 5% to 8%).",
        ],
        bullets: [
          "Longer-term leases generally require formal registration and applicable state stamp duty.",
          "Clear lock-in and early-exit clauses protect both investment and stability.",
          "Always consult a qualified legal professional regarding applicable state Rent Control Acts and registration rules.",
        ],
      },
    ],
  },
  {
    id: "blog-4",
    slug: "rental-homes-in-boisar-and-palghar-a-locality-guide",
    title: "Rental Homes in Boisar and Palghar: A Locality Guide",
    seoTitle: "Rental Homes in Boisar and Palghar: A Locality Guide | Flat on Rent",
    metaDescription:
      "Explore rental micro-markets across Boisar, Palghar, Tarapur, Virar, and Vasai — rents, connectivity, and lifestyle options.",
    excerpt:
      "A ground-level look at residential and industrial-corridor rentals across Boisar, Palghar, Tarapur, and the wider Palghar district.",
    category: "Locality Spotlight",
    author: {
      name: "Flat on Rent Local Insights",
      role: "Palghar & MMR Desk",
    },
    publishedAt: "2026-10-25",
    readTime: "6 min read",
    featuredImage: "/images/prop-1bhk-modern.jpg",
    tags: ["Boisar", "Palghar", "Locality Guide"],
    sections: [
      {
        heading: "Why Boisar and Palghar Attract Working Professionals & Families",
        paragraphs: [
          "Anchored by the Tarapur MIDC industrial estate and direct Western Railway connectivity, Boisar and Palghar offer modern gated societies at significantly more accessible monthly rents than central Mumbai.",
          "From compact 1 RK and 1 BHK apartments near Boisar East to spacious 2 BHK family homes in Palghar West, tenants enjoy newer residential townships, schools, and growing retail corridors.",
        ],
      },
      {
        heading: "Micro-Markets to Explore in Palghar District",
        paragraphs: [
          "Depending on your workplace and lifestyle, each locality across the district serves a distinct need:",
        ],
        bullets: [
          "Boisar & Tarapur: Ideal for industrial executives, engineers, and plant teams seeking short commutes.",
          "Palghar: District headquarters offering balanced family housing, hospitals, and railway access.",
          "Vasai & Virar: High-density commuter hubs connecting swiftly into Western Mumbai.",
          "Kelwa, Dahanu & Saphale: Quieter coastal and suburban belts for peaceful living.",
        ],
      },
    ],
  },
  {
    id: "blog-5",
    slug: "furnished-vs-semi-furnished-vs-unfurnished-homes",
    title: "Furnished vs Semi-Furnished vs Unfurnished Homes",
    seoTitle: "Furnished vs Semi-Furnished vs Unfurnished Homes | Flat on Rent",
    metaDescription:
      "Compare rent, deposit, move-in convenience, and maintenance across furnished, semi-furnished, and unfurnished rental homes in India.",
    excerpt:
      "Deciding which furnishing tier matches your stay duration, relocation budget, and household setup — with a practical checklist.",
    category: "Smart Renting",
    author: {
      name: "Flat on Rent Editorial Team",
      role: "Tenant Advisory Desk",
    },
    publishedAt: "2026-10-18",
    readTime: "5 min read",
    featuredImage: "/images/prop-studio-rk.jpg",
    tags: ["Furnishing", "Budgeting", "Relocation"],
    sections: [
      {
        heading: "Unfurnished: Maximum Freedom, Lower Monthly Rent",
        paragraphs: [
          "Unfurnished homes usually include basic lighting, fans, and standard sanitary fittings, leaving appliances and furniture up to the tenant. They carry the lowest monthly rent and suit families staying 2+ years who already own furniture.",
        ],
      },
      {
        heading: "Semi-Furnished: India's Most Balanced Choice",
        paragraphs: [
          "Semi-furnished apartments typically provide wardrobes, modular kitchen cabinets, geysers, curtains, and sometimes air conditioners. You avoid heavy carpentry expenses while still personalizing your sofa, beds, and dining setup.",
        ],
      },
      {
        heading: "Fully Furnished: Zero-Hassle Immediate Move-In",
        paragraphs: [
          "Equipped with beds, sofa set, refrigerator, washing machine, AC, and kitchenware, fully furnished flats work best for corporate relocations, project consultants, and 11-month stays. Always review the itemized furniture condition sheet at handover.",
        ],
      },
    ],
  },
];

export function getBlogBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
