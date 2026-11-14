import type { Metadata } from "next";

export const SITE_NAME = "Memory and Story";
export const SITE_TAGLINE = "Photography & Cinematic Photography in Dhaka";
export const SITE_FULL_NAME = `${SITE_NAME} — ${SITE_TAGLINE}`;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://memoryandstories.com"
).replace(/\/$/, "");

/** Verified business facts. Phone/email come from admin Site Settings, never hardcoded. */
export const BUSINESS = {
  name: SITE_NAME,
  experienceYears: 10,
  location: "Bashabo, Dhaka, Bangladesh",
  locality: "Bashabo",
  city: "Dhaka",
  country: "BD",
} as const;

export const DEFAULT_DESCRIPTION =
  "Memory and Story is a professional photography and cinematic photography company in Bashabo, Dhaka, with 10 years of experience capturing weddings, events and meaningful moments.";

export const DEFAULT_KEYWORDS = [
  "Memory and Story",
  "photography in Dhaka",
  "wedding photographer in Dhaka",
  "cinematic photography in Dhaka",
  "professional photography Bangladesh",
];

export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.jpg`;

type BuildMetadataArgs = {
  title: string; // used verbatim (absolute) — include the brand name yourself
  description?: string;
  path: string; // e.g. "/packages" — leading slash, no domain
  keywords?: string[];
  image?: string;
  noindex?: boolean;
  type?: "website" | "article" | "profile";
};

export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  keywords,
  image = DEFAULT_OG_IMAGE,
  noindex = false,
  type = "website",
}: BuildMetadataArgs): Metadata {
  const canonical = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const kw = keywords?.length ? [...DEFAULT_KEYWORDS, ...keywords] : DEFAULT_KEYWORDS;

  return {
    title: { absolute: title },
    description,
    keywords: kw,
    alternates: { canonical },
    openGraph: {
      type,
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      images: image ? [{ url: image, width: 1200, height: 630, alt: title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
    robots: noindex
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
  };
}

/**
 * Build accessible + SEO-friendly alt text.
 * Always includes site name + provided context.
 */
export function buildAlt(context?: string | null): string {
  const base = SITE_FULL_NAME;
  if (!context) return base;
  const cleaned = String(context).trim().replace(/\s+/g, " ");
  if (!cleaned) return base;
  return `${cleaned} — ${base}`;
}

// ---------- JSON-LD builders ----------

export type SiteSettings = {
  email?: string;
  phone?: string;
  whatsapp?: string;
  instagram?: string;
  facebook?: string;
  location?: string;
  heroProjects?: string;
  heroAwards?: string;
  heroYears?: string;
};

export function organizationJsonLd(s?: SiteSettings | null) {
  const sameAs = [s?.instagram, s?.facebook].filter((v): v is string => !!v);

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService", "PhotographyBusiness"],
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    image: DEFAULT_OG_IMAGE,
    description: DEFAULT_DESCRIPTION,
    email: s?.email || undefined,
    telephone: s?.phone || undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: `${BUSINESS.locality}, ${BUSINESS.city}`,
      addressRegion: BUSINESS.city,
      addressCountry: BUSINESS.country,
    },
    areaServed: [
      { "@type": "City", name: "Dhaka" },
      { "@type": "Country", name: "Bangladesh" },
    ],
    knowsAbout: [
      "Wedding photography",
      "Wedding cinematography",
      "Cinematic photography",
      "Event photography",
      "Portrait photography",
    ],
    sameAs,
  };
}

export function localBusinessJsonLd(s?: SiteSettings | null) {
  return {
    ...organizationJsonLd(s),
    "@type": ["LocalBusiness", "PhotographyBusiness"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Photography Packages",
      url: `${SITE_URL}/packages`,
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/shop?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}

type ProductLd = {
  name: string;
  description?: string;
  image?: string | string[];
  price?: number;
  currency?: string;
  url: string;
  sku?: string;
  brand?: string;
};

export function productJsonLd(p: ProductLd) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.image,
    sku: p.sku,
    brand: { "@type": "Brand", name: p.brand || SITE_NAME },
    offers: p.price
      ? {
          "@type": "Offer",
          url: p.url,
          priceCurrency: p.currency || "BDT",
          price: p.price,
          availability: "https://schema.org/InStock",
        }
      : undefined,
  };
}

type ServiceLd = {
  name: string;
  description?: string;
  url: string;
  areaServed?: string;
  price?: number;
  currency?: string;
};

export function serviceJsonLd(s: ServiceLd) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.description,
    url: s.url,
    provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    areaServed: s.areaServed,
    offers: s.price
      ? {
          "@type": "Offer",
          priceCurrency: s.currency || "BDT",
          price: s.price,
        }
      : undefined,
  };
}

type FaqItem = { question: string; answer: string };

export function faqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.question,
      acceptedAnswer: { "@type": "Answer", text: it.answer },
    })),
  };
}

export function imageGalleryJsonLd(name: string, images: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name,
    url: SITE_URL,
    image: images,
  };
}

type PhotoLd = {
  url: string;
  contentUrl: string;
  name: string;
  description?: string;
  keywords?: string;
  category?: string;
};

/**
 * Photograph schema — Google Images consumes this for rich results
 * on creative work. Use per portfolio item.
 */
export function photographJsonLd(p: PhotoLd) {
  return {
    "@context": "https://schema.org",
    "@type": "Photograph",
    name: p.name,
    description: p.description,
    contentUrl: p.contentUrl,
    thumbnailUrl: p.contentUrl,
    url: p.url,
    keywords: p.keywords,
    genre: p.category,
    creator: { "@id": `${SITE_URL}/#organization` },
    copyrightHolder: { "@id": `${SITE_URL}/#organization` },
    creditText: SITE_NAME,
  };
}

/**
 * ItemList wrapper around Photograph items for a gallery page.
 * Recommended over raw ImageGallery for portfolio pages.
 */
export function photographItemListJsonLd(
  name: string,
  items: PhotoLd[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: photographJsonLd(p),
    })),
  };
}

export type VideoLd = {
  name: string;
  description: string;
  thumbnailUrl: string;
  contentUrl?: string;
  embedUrl?: string;
  uploadDate?: string;
  duration?: string; // ISO 8601 e.g. "PT1M30S"
};

export function videoJsonLd(v: VideoLd) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.name,
    description: v.description,
    thumbnailUrl: v.thumbnailUrl,
    contentUrl: v.contentUrl,
    embedUrl: v.embedUrl,
    uploadDate: v.uploadDate,
    duration: v.duration,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}
