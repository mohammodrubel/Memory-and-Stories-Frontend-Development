import type { Metadata } from "next";
import PageClient from "./PageClient";
import JsonLd from "@/components/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Photography Prints & Frames Shop | Memory and Story",
  description:
    "Buy fine-art prints, framed pieces, and photography merchandise from Memory and Story. Delivery across Bangladesh.",
  path: "/shop",
  keywords: [
    "photography prints",
    "fine art prints",
    "framed prints Bangladesh",
    "photography merchandise",
  ],
});

export default function ShopPage() {
  return (
    <>
      <JsonLd
        id="ld-shop-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
        ])}
      />
      <PageClient />
    </>
  );
}
