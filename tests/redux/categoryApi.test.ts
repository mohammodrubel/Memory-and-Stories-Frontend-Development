import { describe, it, expect } from "vitest";
import * as mod from "@/app/redux/fetchers/category/categoryApi";

describe("categoryApi", () => {
  it("exposes CRUD endpoints", () => {
    const endpoints = mod.categoryApi.endpoints as Record<string, unknown>;
    expect(endpoints.createCategory).toBeDefined();
    expect(endpoints.getAllCategories).toBeDefined();
  });

  it("exposes the hook factories", () => {
    expect(typeof mod.useCreateCategoryMutation).toBe("function");
    expect(typeof mod.useGetAllCategoriesQuery).toBe("function");
  });
});
