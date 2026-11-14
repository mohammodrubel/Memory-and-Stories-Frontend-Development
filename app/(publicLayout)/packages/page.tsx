import type { Metadata } from "next";
import PageClient from "./PageClient";
import JsonLd from "@/components/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Wedding & Event Photography Packages | Memory and Story",
  description:
    "Explore Memory and Story photography and cinematic packages for weddings and events in Dhaka, Bangladesh. View what each package includes and book online.",
  path: "/packages",
  keywords: [
    "photography packages",
    "wedding photography pricing",
    "cinematic wedding package",
    "portrait photography package",
    "brand shoot pricing",
  ],
});

export default function PackagesPage() {
  return (
    <>
      <JsonLd
        id="ld-packages-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Packages", path: "/packages" },
        ])}
      />
      <PageClient />
    </>
  );
}
