import { describe, it, expect } from "vitest";
import * as mod from "@/app/redux/fetchers/upload/uploadApi";

describe("uploadApi", () => {
  it("exposes the three upload endpoints", () => {
    const endpoints = mod.uploadApi.endpoints as Record<string, unknown>;
    expect(endpoints.uploadImage).toBeDefined();
    expect(endpoints.uploadImages).toBeDefined();
    expect(endpoints.deleteUploadedFile).toBeDefined();
  });

  it("exposes hook factories", () => {
    expect(typeof mod.useUploadImageMutation).toBe("function");
    expect(typeof mod.useUploadImagesMutation).toBe("function");
    expect(typeof mod.useDeleteUploadedFileMutation).toBe("function");
  });
});
