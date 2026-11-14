import type { Metadata } from "next";
import PageClient from "./PageClient";
import JsonLd from "@/components/JsonLd";
import { getServices } from "@/lib/serverFetch";
import {
  buildMetadata,
  breadcrumbJsonLd,
  serviceJsonLd,
  SITE_URL,
} from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Photography & Cinematic Services | Memory and Story",
  description:
    "Photography services in Dhaka by Memory and Story: wedding photography, cinematic wedding films, event and portrait photography, backed by 10 years of experience.",
  path: "/services",
  keywords: [
    "photography services in Dhaka",
    "wedding photography services",
    "cinematic photography services",
    "wedding cinematography Dhaka",
    "event photography Dhaka",
  ],
});

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <JsonLd
        id="ld-services-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <JsonLd
        id="ld-services-service"
        data={serviceJsonLd({
          name: "Photography & Cinematic Services",
          description:
            "Wedding photography, cinematic films, event coverage and portrait photography by Memory and Story in Dhaka, Bangladesh.",
          url: `${SITE_URL}/services`,
          areaServed: "Dhaka, Bangladesh",
        })}
      />
      {services.map((sv) => (
        <JsonLd
          key={sv.id}
          id={`ld-service-${sv.id}`}
          data={serviceJsonLd({
            name: sv.title,
            description: sv.description || undefined,
            url: `${SITE_URL}/services`,
            areaServed: "Dhaka, Bangladesh",
          })}
        />
      ))}
      <PageClient />
    </>
  );
}
