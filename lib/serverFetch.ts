import "server-only";
import { API_URL } from "./apiBase";
import type { SiteSettings } from "./seo";

type Envelope<T> = { data?: T };

async function getJson<T>(
  path: string,
  revalidate = 600,
): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Envelope<T>;
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  return getJson<SiteSettings>("/site-settings", 600);
}

export type PortfolioItem = {
  id: string;
  title?: string | null;
  description?: string | null;
  image: string;
  categories?: { id: string; name: string }[];
};

export async function getPortfolios(): Promise<PortfolioItem[]> {
  const list = await getJson<PortfolioItem[]>("/portfolio?limit=200&sortBy=sortOrder&sortOrder=asc", 600);
  return Array.isArray(list) ? list : [];
}

export type ServiceItem = { id: string; title: string; description?: string | null };

export async function getServices(): Promise<ServiceItem[]> {
  const list = await getJson<ServiceItem[]>("/service?limit=50", 600);
  return Array.isArray(list) ? list : [];
}

type BannerItem = {
  youtube?: string | null;
  video?: string | null;
  title?: string;
  description?: string;
};

export async function getBanner(): Promise<BannerItem | null> {
  const list = await getJson<BannerItem[]>("/banner?limit=1", 300);
  return Array.isArray(list) && list.length ? list[0] : null;
}
