import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import JsonLd from "@/components/JsonLd";
import {
  buildMetadata,
  breadcrumbJsonLd,
  videoJsonLd,
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
} from "@/lib/seo";
import { getBanner } from "@/lib/serverFetch";

const HOME_TITLE =
  "Memory and Story | Photography & Cinematic Photography in Dhaka";
const HOME_DESCRIPTION =
  "Memory and Story: 10 years of professional wedding photography, cinematic films and event coverage in Bashabo, Dhaka. Creative storytelling and high-quality visual memories.";
const HOME_KEYWORDS = [
  "Photography in Dhaka",
  "Wedding Photographer in Dhaka",
  "Wedding Cinematography in Dhaka",
  "Cinematic Photography in Dhaka",
  "Professional Photography Bangladesh",
  "Event Photography Dhaka",
  "Wedding Photographer Bashabo",
];

export const metadata: Metadata = {
  // buildMetadata() fills canonical/openGraph/twitter/robots consistently with
  // every other route; title and keywords are overridden below for this page only.
  ...buildMetadata({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
    keywords: HOME_KEYWORDS,
  }),
  // Homepage uses its own focused keyword set instead of DEFAULT_KEYWORDS.
  keywords: HOME_KEYWORDS,
};

function youtubeIdFrom(url?: string | null): string | null {
  if (!url) return null;
  if (url.includes("youtu.be/")) return url.split("youtu.be/")[1]?.split(/[?&#]/)[0] || null;
  if (url.includes("watch?v=")) return url.split("v=")[1]?.split(/[&#]/)[0] || null;
  return null;
}

export default async function HomePage() {
  const banner = await getBanner();
  const ytId = youtubeIdFrom(banner?.youtube);

  const video = banner?.video
    ? videoJsonLd({
        name: banner.title || `${SITE_NAME} showreel`,
        description: banner.description || "Memory and Story cinematic photography showreel.",
        thumbnailUrl: DEFAULT_OG_IMAGE,
        contentUrl: banner.video,
        uploadDate: new Date().toISOString(),
      })
    : ytId
    ? videoJsonLd({
        name: banner?.title || `${SITE_NAME} showreel`,
        description: banner?.description || "Memory and Story cinematic photography showreel.",
        thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
        embedUrl: `https://www.youtube.com/embed/${ytId}`,
        uploadDate: new Date().toISOString(),
      })
    : null;

  return (
    <>
      <JsonLd
        id="ld-home-breadcrumb"
        data={breadcrumbJsonLd([{ name: "Home", path: "/" }])}
      />
      <JsonLd
        id="ld-home-webpage"
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: `${SITE_NAME} — Photography & Cinematic Photography in Dhaka`,
          url: SITE_URL,
          inLanguage: "en",
          isPartOf: { "@type": "WebSite", url: SITE_URL, name: SITE_NAME },
          primaryImageOfPage: DEFAULT_OG_IMAGE,
          about: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      {video && <JsonLd id="ld-home-video" data={video} />}
      <HomeClient />
    </>
  );
}
