import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { API_URL } from "@/lib/apiBase";

// Revalidate the sitemap on the server so newly-created items appear without a rebuild.
export const revalidate = 3600; // 1h

type Item = { id?: string; updatedAt?: string; image?: string };

async function fetchIds(path: string): Promise<Item[]> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Item[] };
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

const staticRoutes: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1.0 },
  { url: `${SITE_URL}/packages`, changeFrequency: "weekly", priority: 0.9 },
  { url: `${SITE_URL}/portfolio`, changeFrequency: "weekly", priority: 0.9 },
  { url: `${SITE_URL}/services`, changeFrequency: "monthly", priority: 0.8 },
  { url: `${SITE_URL}/about-us`, changeFrequency: "monthly", priority: 0.7 },
  { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.7 },
  { url: `${SITE_URL}/shop`, changeFrequency: "weekly", priority: 0.8 },
  { url: `${SITE_URL}/terms-and-conditions`, changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [packages, products, portfolio] = await Promise.all([
    fetchIds("/package?limit=1000"),
    fetchIds("/product?limit=1000"),
    fetchIds("/portfolio?limit=500"),
  ]);

  // Image sitemap: expose portfolio photographs on /portfolio for Google Images.
  const portfolioImages = portfolio
    .map((p) => p.image)
    .filter((u): u is string => !!u && /^https?:\/\//.test(u))
    .slice(0, 1000);
  const routes = staticRoutes.map((r) =>
    r.url === `${SITE_URL}/portfolio` && portfolioImages.length ? { ...r, images: portfolioImages } : r,
  );

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...packages
      .filter((p) => p.id)
      .map((p) => ({
        url: `${SITE_URL}/packages/${p.id}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ...products
      .filter((p) => p.id)
      .map((p) => ({
        url: `${SITE_URL}/shop/${p.id}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
  ];

  return [...routes, ...dynamicRoutes];
}
