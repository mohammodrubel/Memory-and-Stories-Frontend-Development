import type { Metadata } from "next";
import { Suspense } from "react";
import PageClient from "./PageClient";
import JsonLd from "@/components/JsonLd";
import {
  buildMetadata,
  breadcrumbJsonLd,
  localBusinessJsonLd,
  SITE_URL,
  SITE_NAME,
} from "@/lib/seo";
import { getSiteSettings } from "@/lib/serverFetch";

export const metadata: Metadata = buildMetadata({
  title: "Contact Memory and Story | Photography Company in Bashabo, Dhaka",
  description:
    "Contact Memory and Story for wedding photography, cinematic photography and event coverage in Bashabo, Dhaka, Bangladesh. Send an inquiry for your booking.",
  path: "/contact",
  keywords: [
    "contact Memory and Story",
    "photography company in Bashabo Dhaka",
    "book wedding photographer Dhaka",
  ],
});

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return (
    <>
      <JsonLd
        id="ld-contact-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <JsonLd
        id="ld-contact-page"
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: `Contact ${SITE_NAME}`,
          url: `${SITE_URL}/contact`,
          about: localBusinessJsonLd(settings),
        }}
      />
      <Suspense fallback={null}>
        <PageClient />
      </Suspense>
    </>
  );
}
