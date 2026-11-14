import type { Metadata } from "next";
import PageClient from "./PageClient";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Cart | Memory and Story",
  description: "Review the items in your cart before checkout.",
  path: "/cart",
  noindex: true,
});

export default function CartPage() {
  return <PageClient />;
}
