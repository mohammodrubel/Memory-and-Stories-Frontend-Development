import type { Metadata } from "next";
import PageClient from "./PageClient";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Sign in | Memory and Story",
  description: "Sign in to your account.",
  path: "/auth",
  noindex: true,
});

export default function AuthPage() {
  return <PageClient />;
}
