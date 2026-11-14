import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const repoRoot = join(__dirname, "..", "..");

const sectionsThatMustBeDynamic = [
  "components/HeroSection.tsx",
  "components/PortfolioSection.tsx",
  "components/ServicesSection.tsx",
  "components/PackagesSection.tsx",
  "components/ShopPreviewSection.tsx",
  "app/(publicLayout)/shop/[id]/page.tsx",
  "app/(publicLayout)/shop/page.tsx",
  "app/(publicLayout)/portfolio/page.tsx",
  "app/(publicLayout)/packages/page.tsx",
];

describe("home & public sections never use demoData", () => {
  it.each(sectionsThatMustBeDynamic)("%s does not import demoData", (relPath) => {
    const src = readFileSync(join(repoRoot, relPath), "utf8");
    expect(src.includes("demoData")).toBe(false);
  });

  it("the demoData module has been removed", () => {
    const demoPath = join(repoRoot, "components/ui/demoData/demoData.ts");
    expect(existsSync(demoPath)).toBe(false);
  });
});
