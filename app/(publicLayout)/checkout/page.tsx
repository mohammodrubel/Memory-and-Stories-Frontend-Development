import type { Metadata } from "next";
import PageClient from "./PageClient";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Checkout | Memory and Story",
  description: "Complete your order securely.",
  path: "/checkout",
  noindex: true,
});

export default function CheckoutPage() {
  return <PageClient />;
}
