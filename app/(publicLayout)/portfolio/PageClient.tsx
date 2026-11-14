"use client";

import PageHero from "@/components/PageHero";
import PortfolioGallery from "@/components/PortfolioGallery";

export default function PortfolioPage() {
  return (
    <div className="pt-28 pb-24">
      <PageHero
        eyebrow="Our Work"
        title="Memory and Story Portfolio"
        subtitle="A selection of wedding, event and cinematic photography from Memory and Story, Dhaka."
        bullets={["10 years of experience", "Wedding & event photography", "Cinematic storytelling"]}
      />
      <div className="mx-auto max-w-6xl px-6">
        <PortfolioGallery />
      </div>
    </div>
  );
}
