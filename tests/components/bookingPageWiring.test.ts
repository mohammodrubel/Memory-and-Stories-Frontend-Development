import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Regression guard: bookings FK to the `Service` model. The backend route
// `/api/package` is wired to `Service`; `/api/service` is wired to `Service2`
// and its IDs will cause a Prisma foreign-key error if used as `serviceId`.
// The booking page must therefore read from `packageApi`, not `serviceApi`.
describe("booking page selects bookable units from packageApi", () => {
  const src = readFileSync(
    join(__dirname, "..", "..", "app/(publicLayout)/booking/page.tsx"),
    "utf8",
  );

  it("uses useGetAllPackageQuery (the route mapped to Service)", () => {
    expect(src).toMatch(/useGetAllPackageQuery/);
  });

  it("does not import the marketing-only service2 endpoints", () => {
    expect(src).not.toMatch(/useGetAllServiceQuery/);
  });
});
