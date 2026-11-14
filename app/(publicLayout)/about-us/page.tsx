import type { Metadata } from "next";
import PageClient from "./PageClient";
import JsonLd from "@/components/JsonLd";
import { buildMetadata, breadcrumbJsonLd, SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About Memory and Story | Photography Company in Dhaka",
  description:
    "Memory and Story is an experienced photography and cinematic photography company in Bashabo, Dhaka, capturing weddings, events and meaningful moments for 10 years.",
  path: "/about-us",
  keywords: [
    "about Memory and Story",
    "experienced photography company in Dhaka",
    "photography and cinematic photography",
    "photography company Bashabo Dhaka",
  ],
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        id="ld-about-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about-us" },
        ])}
      />
      <JsonLd
        id="ld-about-page"
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: `About ${SITE_NAME}`,
          url: `${SITE_URL}/about-us`,
          primaryImageOfPage: DEFAULT_OG_IMAGE,
          about: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <PageClient />
    </>
  );
}
