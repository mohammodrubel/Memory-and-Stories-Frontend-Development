// Not `@testing-library/jest-dom/vitest` directly: this workspace has two
// `vitest` installs (root hoists an older one for other workspaces, apps/web
// nests its own newer one). That entrypoint's internal `import { expect }
// from 'vitest'` resolves relative to wherever jest-dom itself got hoisted
// to, which can be the *other* vitest instance than the one actually running
// these tests, so `expect.extend` silently patches an `expect` nobody uses.
// Importing `expect` here resolves correctly because this file lives inside
// apps/web, so extend that one directly.
import { expect } from "vitest";
import * as matchers from "@testing-library/jest-dom/matchers";
// The `Assertion`/`AsymmetricMatchersContaining` type augmentation for these
// matchers lives in ./jest-dom.d.ts, not jest-dom's own `/vitest` entrypoint
// — that file's `declare module "vitest"` resolves relative to wherever
// jest-dom itself got hoisted to (the *other* vitest instance, see above),
// so it never actually merges into the `vitest` types these tests import.

expect.extend(matchers);
