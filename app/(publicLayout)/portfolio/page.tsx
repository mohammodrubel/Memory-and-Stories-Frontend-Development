import type { Metadata } from "next";
import PageClient from "./PageClient";
import JsonLd from "@/components/JsonLd";
import {
  buildMetadata,
  breadcrumbJsonLd,
  photographItemListJsonLd,
  SITE_URL,
} from "@/lib/seo";
import { getPortfolios } from "@/lib/serverFetch";

export const metadata: Metadata = buildMetadata({
  title: "Memory and Story Portfolio | Photography Portfolio Dhaka",
  description:
    "Browse the Memory and Story photography portfolio: wedding photography, holud, engagement, reception and cinematic photography from Dhaka, Bangladesh.",
  path: "/portfolio",
  keywords: [
    "photography portfolio Dhaka",
    "wedding photography portfolio",
    "cinematic photography portfolio",
    "wedding photographer Dhaka",
  ],
});

export default async function PortfolioPage() {
  const items = await getPortfolios();
  const url = `${SITE_URL}/portfolio`;

  const photos = items
    .filter((it) => it.image && (it.image.startsWith("http") || it.image.startsWith("//")))
    .slice(0, 50)
    .map((it) => ({
      url,
      contentUrl: it.image,
      name: it.title || "Memory and Story portfolio photograph",
      description: it.description || undefined,
      keywords: [it.title, ...(it.categories || []).map((c) => c.name), "photography", "cinematic"]
        .filter(Boolean)
        .join(", "),
      category: it.categories?.[0]?.name,
    }));

  return (
    <>
      <JsonLd
        id="ld-portfolio-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Portfolio", path: "/portfolio" },
        ])}
      />
      {photos.length > 0 && (
        <JsonLd
          id="ld-portfolio-items"
          data={photographItemListJsonLd("Portfolio", photos)}
        />
      )}
      <PageClient />
    </>
  );
}
