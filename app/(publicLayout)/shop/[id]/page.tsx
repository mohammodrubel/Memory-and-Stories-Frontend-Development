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

type ProductResponse = {
  data?: {
    id: string;
    name: string;
    description?: string | null;
    price?: number | null;
    image?: string | null;
  };
};

async function fetchProduct(id: string): Promise<ProductResponse["data"] | null> {
  try {
    const res = await fetch(`${API_URL}/product/${id}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ProductResponse;
    return json?.data ?? null;
  } catch {
    return null;
  }
}

// Base64 data URIs blow past OG tag limits and are not crawlable — drop them.
function externalImageOrNull(image?: string | null): string | undefined {
  if (!image) return undefined;
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  return undefined;
}

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProduct(id);

  if (!product) {
    return buildMetadata({
      title: "Shop item | Memory and Story",
      description: "View this photography shop item.",
      path: `/shop/${id}`,
    });
  }

  const title = `${product.name} | Memory and Story`;
  const description =
    product.description?.slice(0, 160) ||
    `Buy ${product.name} from the Memory and Story photography shop.`;

  return buildMetadata({
    title,
    description,
    path: `/shop/${id}`,
    keywords: [product.name, "photography print", "shop", "buy"],
    image: externalImageOrNull(product.image),
    type: "article",
  });
}

export default async function ShopItemRoute({ params }: PageProps) {
  const { id } = await params;
  const product = await fetchProduct(id);
  const url = `${SITE_URL}/shop/${id}`;

  return (
    <>
      <JsonLd
        id="ld-shop-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
          { name: product?.name || "Item", path: `/shop/${id}` },
        ])}
      />
      {product && (
        <JsonLd
          id="ld-shop-product"
          data={productJsonLd({
            name: product.name,
            description: product.description || undefined,
            image: externalImageOrNull(product.image),
            url,
            price: typeof product.price === "number" ? product.price : undefined,
            currency: "BDT",
            sku: product.id,
          })}
        />
      )}
      <PageClient />
    </>
  );
}
