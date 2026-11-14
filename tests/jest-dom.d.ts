// Ambient augmentation for @testing-library/jest-dom's matchers, anchored
// here (inside apps/web) so module resolution picks this workspace's local
// vitest install — the one that actually runs these tests — rather than the
// older copy hoisted to the monorepo root (see tests/setup.ts). Augmenting
// `@vitest/expect` rather than `vitest` itself because vitest 3+ re-exports
// `Assertion` from `@vitest/expect` instead of declaring it locally, and
// `declare module` merging doesn't follow through a re-export.
import type { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers";

declare module "@vitest/expect" {
  interface Assertion<T = any> extends TestingLibraryMatchers<any, T> {}
  interface AsymmetricMatchersContaining
    extends TestingLibraryMatchers<any, any> {}
}
