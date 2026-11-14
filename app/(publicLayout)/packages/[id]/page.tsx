import type { Metadata } from "next";
import PageClient from "./PageClient";
import JsonLd from "@/components/JsonLd";
import {
  buildMetadata,
  breadcrumbJsonLd,
  productJsonLd,
  SITE_URL,
} from "@/lib/seo";
import { API_URL } from "@/lib/apiBase";

type PkgResponse = {
  data?: {
    id: string;
    title: string;
    description?: string | null;
    amount?: number | null;
  };
};

async function fetchPackage(id: string): Promise<PkgResponse["data"] | null> {
  try {
    const res = await fetch(`${API_URL}/package/${id}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as PkgResponse;
    return json?.data ?? null;
  } catch {
    return null;
  }
}

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const pkg = await fetchPackage(id);

  if (!pkg) {
    return buildMetadata({
      title: "Photography Package | Memory and Story",
      description: "View this photography package.",
      path: `/packages/${id}`,
    });
  }

  const title = `${pkg.title} | Memory and Story`;
  const description =
    pkg.description?.slice(0, 160) ||
    `Book the ${pkg.title} photography package from Memory and Story in Dhaka.`;

  return buildMetadata({
    title,
    description,
    path: `/packages/${id}`,
    keywords: [pkg.title, "photography package", "wedding package", "booking"],
    type: "article",
  });
}

export default async function PackageDetailsRoute({ params }: PageProps) {
  const { id } = await params;
  const pkg = await fetchPackage(id);
  const url = `${SITE_URL}/packages/${id}`;

  return (
    <>
      <JsonLd
        id="ld-pkg-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Packages", path: "/packages" },
          { name: pkg?.title || "Package", path: `/packages/${id}` },
        ])}
      />
      {pkg && (
        <JsonLd
          id="ld-pkg-product"
          data={productJsonLd({
            name: pkg.title,
            description: pkg.description || undefined,
            url,
            price: typeof pkg.amount === "number" ? pkg.amount : undefined,
            currency: "BDT",
            sku: pkg.id,
          })}
        />
      )}
      <PageClient />
    </>
  );
}
