import { createPublicClient } from "@/lib/local-db/server";
import { getOrLoadCached } from "@/lib/data/cache";
import { getApprovedProperties } from "@/data/properties";
import { BLOG_POSTS } from "@/data/blogs";
import {
  DEFAULT_PROPERTY_IMAGE,
  filterPropertiesList,
  resolvePublicPropertyImage,
} from "@/lib/data/filters";
import {
  AvailabilityStatus,
  BlogPost,
  FacingDirection,
  FurnishingType,
  PropertySegment,
  PublicProperty,
} from "@/types/marketplace";

export { filterPropertiesList, resolvePublicPropertyImage };

interface PublicPropertyViewRow {
  id: string;
  property_code: string;
  slug: string;
  title: string;
  segment: PropertySegment;
  category_slug: string;
  category_name: string;
  state_slug: string;
  state_name: string;
  city_slug: string;
  city_name: string;
  locality_slug: string;
  locality_name: string;
  display_locality: string;
  landmark: string | null;
  description: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  balcony: number | null;
  kitchen: number | null;
  drawing_room: number | null;
  hall: number | null;
  furnishing: string | null;
  facing: string | null;
  kitchen_length_ft: number | null;
  kitchen_width_ft: number | null;
  carpet_area: number | null;
  built_up_area: number | null;
  area_unit: string | null;
  covered_parking: number | null;
  open_parking: number | null;
  monthly_rent: number;
  security_deposit: number | null;
  maintenance_amount: number | null;
  agreement_duration: string | null;
  available_from: string | null;
  availability_status: string | null;
  is_featured: boolean | null;
  is_brokerage_free_offer: boolean | null;
  offer_badge_text: string | null;
  public_contact_mask: string | null;
  is_fictional_demo: boolean | null;
  listed_at: string;
}

function mapPropertyRow(
  row: PublicPropertyViewRow,
  imagesByProp: Map<string, string[]>,
  amenitiesByProp: Map<string, string[]>
): PublicProperty {
  const listedAt = row.listed_at || new Date().toISOString();
  const ageDays =
    (Date.now() - new Date(listedAt).getTime()) / (1000 * 60 * 60 * 24);
  const images = imagesByProp.get(row.id);

  return {
    id: row.id,
    propertyCode: row.property_code,
    slug: row.slug,
    title: row.title,
    segment: row.segment,
    categorySlug: row.category_slug,
    categoryName: row.category_name,
    stateSlug: row.state_slug,
    stateName: row.state_name,
    citySlug: row.city_slug,
    cityName: row.city_name,
    localitySlug: row.locality_slug,
    localityName: row.locality_name,
    displayLocality: row.display_locality,
    landmark: row.landmark || "",
    description: row.description || "",
    bedrooms: Number(row.bedrooms ?? 0),
    bathrooms: Number(row.bathrooms ?? 0),
    balcony: Number(row.balcony ?? 0),
    kitchen: Number(row.kitchen ?? 0),
    drawingRoom: Number(row.drawing_room ?? 0),
    hall: Number(row.hall ?? 0),
    furnishing: (row.furnishing || "Unfurnished") as FurnishingType,
    facing: (row.facing || "East") as FacingDirection,
    kitchenDimensions: {
      lengthFt: Number(row.kitchen_length_ft ?? 0),
      widthFt: Number(row.kitchen_width_ft ?? 0),
    },
    carpetArea: Number(row.carpet_area ?? 0),
    builtUpArea: Number(row.built_up_area ?? 0),
    areaUnit: (row.area_unit || "sq ft") as "sq ft" | "sq yd" | "sq m",
    coveredParking: Number(row.covered_parking ?? 0),
    openParking: Number(row.open_parking ?? 0),
    monthlyRent: Number(row.monthly_rent ?? 0),
    securityDeposit: Number(row.security_deposit ?? 0),
    maintenanceAmount: Number(row.maintenance_amount ?? 0),
    agreementDuration: row.agreement_duration || "11 months",
    availableFrom: row.available_from || row.availability_status || "Immediate",
    availabilityStatus: (row.availability_status ||
      "Available") as AvailabilityStatus,
    images: images && images.length > 0 ? images : [DEFAULT_PROPERTY_IMAGE],
    amenities: amenitiesByProp.get(row.id) || [],
    status: "approved",
    isFeatured: Boolean(row.is_featured),
    isRecent: ageDays <= 45,
    isBrokerageFreeOffer: Boolean(row.is_brokerage_free_offer),
    offerBadgeText: row.offer_badge_text || undefined,
    maskedContactPhone: row.public_contact_mask || "980XXXXX00",
    isFictionalDemo: Boolean(row.is_fictional_demo),
    listedAt,
  };
}

async function fetchMediaAndAmenitiesForIds(
  propertyIds: string[]
): Promise<{
  imagesByProp: Map<string, string[]>;
  amenitiesByProp: Map<string, string[]>;
}> {
  const imagesByProp = new Map<string, string[]>();
  const amenitiesByProp = new Map<string, string[]>();
  const supabase = createPublicClient();
  if (!supabase || propertyIds.length === 0) {
    return { imagesByProp, amenitiesByProp };
  }

  const [imgRes, amenRes] = await Promise.all([
    supabase
      .from("property_images")
      .select("property_id, storage_path, is_primary, sort_order")
      .in("property_id", propertyIds)
      .order("is_primary", { ascending: false })
      .order("sort_order", { ascending: true }),
    supabase
      .from("property_amenities")
      .select("property_id, amenities(name)")
      .in("property_id", propertyIds),
  ]);

  if (!imgRes.error && imgRes.data) {
    for (const img of imgRes.data as Array<{
      property_id: string;
      storage_path: string;
    }>) {
      const list = imagesByProp.get(img.property_id) || [];
      list.push(resolvePublicPropertyImage(img.storage_path));
      imagesByProp.set(img.property_id, list);
    }
  }

  if (!amenRes.error && amenRes.data) {
    for (const row of amenRes.data as Array<{
      property_id: string;
      amenities: { name: string } | Array<{ name: string }> | null;
    }>) {
      const amenName = Array.isArray(row.amenities)
        ? row.amenities[0]?.name
        : row.amenities?.name;
      if (!amenName) continue;
      const list = amenitiesByProp.get(row.property_id) || [];
      if (!list.includes(amenName)) {
        list.push(amenName);
      }
      amenitiesByProp.set(row.property_id, list);
    }
  }

  return { imagesByProp, amenitiesByProp };
}

export async function loadApprovedProperties(): Promise<{
  properties: PublicProperty[];
  fromDatabase: boolean;
}> {
  return getOrLoadCached(
    "approved_properties",
    fetchApprovedPropertiesFromSource
  );
}

async function fetchApprovedPropertiesFromSource(): Promise<{
  properties: PublicProperty[];
  fromDatabase: boolean;
}> {
  try {
    const supabase = createPublicClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("public_properties_view")
        .select("*")
        .order("is_featured", { ascending: false })
        .order("listed_at", { ascending: false });

      if (!error && data) {
        const rows = data as PublicPropertyViewRow[];
        const ids = rows.map((r) => r.id);
        const { imagesByProp, amenitiesByProp } =
          await fetchMediaAndAmenitiesForIds(ids);

        return {
          properties: rows.map((row) =>
            mapPropertyRow(row, imagesByProp, amenitiesByProp)
          ),
          fromDatabase: true,
        };
      }
    }
  } catch {
    // Fallback below when Supabase schema is not migrated yet
  }

  return {
    properties: getApprovedProperties(),
    fromDatabase: false,
  };
}

export async function loadPropertyByCodeOrSlug(codeOrSlug: string): Promise<{
  property: PublicProperty | null;
  fromDatabase: boolean;
}> {
  const normalized = codeOrSlug.trim().toLowerCase();
  if (!normalized) return { property: null, fromDatabase: false };

  const { properties, fromDatabase } = await loadApprovedProperties();
  const found =
    properties.find(
      (p) =>
        p.slug.toLowerCase() === normalized ||
        p.propertyCode.toLowerCase() === normalized
    ) || null;

  return {
    property: found,
    fromDatabase,
  };
}

interface BlogPostRow {
  id: string;
  slug: string;
  title: string;
  seo_title: string | null;
  meta_description: string | null;
  excerpt: string;
  category: string;
  featured_image_url: string | null;
  author_name: string | null;
  author_role: string | null;
  content_sections: unknown;
  tags: string[] | null;
  published_at: string | null;
  created_at: string;
}

function mapBlogRow(row: BlogPostRow): BlogPost {
  const sections: BlogPost["sections"] = Array.isArray(row.content_sections)
    ? (row.content_sections as BlogPost["sections"])
    : [];
  const words = [
    row.excerpt,
    ...sections.flatMap((s) => [
      s.heading || "",
      ...(s.paragraphs || []),
      ...(s.bullets || []),
    ]),
  ]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(3, Math.ceil(words / 200));

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    seoTitle: row.seo_title || `${row.title} | Flat on Rent`,
    metaDescription: row.meta_description || row.excerpt,
    excerpt: row.excerpt,
    category: row.category,
    author: {
      name: row.author_name || "Flat on Rent Editorial Team",
      role: row.author_role || "Rental Advisory Desk",
    },
    publishedAt: row.published_at || row.created_at,
    readTime: `${minutes} min read`,
    featuredImage: row.featured_image_url || DEFAULT_PROPERTY_IMAGE,
    tags: Array.isArray(row.tags) ? row.tags : [],
    sections,
  };
}

export async function loadPublishedBlogs(): Promise<{
  posts: BlogPost[];
  fromDatabase: boolean;
}> {
  return getOrLoadCached("published_blogs", fetchPublishedBlogsFromSource);
}

async function fetchPublishedBlogsFromSource(): Promise<{
  posts: BlogPost[];
  fromDatabase: boolean;
}> {
  try {
    const supabase = createPublicClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("blog_posts")
        .select(
          "id, slug, title, seo_title, meta_description, excerpt, category, featured_image_url, author_name, author_role, content_sections, tags, published_at, created_at"
        )
        .eq("is_published", true)
        .is("deleted_at", null)
        .order("published_at", { ascending: false });

      if (!error && data) {
        return {
          posts: (data as BlogPostRow[]).map(mapBlogRow),
          fromDatabase: true,
        };
      }
    }
  } catch {
    // Fallback below when Supabase schema is not migrated yet
  }

  return {
    posts: BLOG_POSTS,
    fromDatabase: false,
  };
}

export async function loadBlogBySlug(slug: string): Promise<{
  post: BlogPost | null;
  fromDatabase: boolean;
}> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return { post: null, fromDatabase: false };

  const { posts, fromDatabase } = await loadPublishedBlogs();
  const found =
    posts.find((p) => p.slug.toLowerCase() === cleanSlug) || null;

  return {
    post: found,
    fromDatabase,
  };
}
