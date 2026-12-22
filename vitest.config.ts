import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * INC-1713 — the plain tests that need a document and do not say so in their first line, because their folders
 * (sign-in, permissions, the routes) are another executor's: they run with the component tests until each carries its line.
 */
const DRAWN = [
  "src/features/auth/auth-client.test.ts",
  "src/features/auth/deactivated.test.ts",
  "src/features/auth/mfa/use-mfa.test.ts",
  "src/features/auth/mfa/use-step-up.test.ts",
  "src/features/auth/session-end.test.ts",
  "src/features/permissions/use-may-call.test.ts",
  "src/routes/api/publish.test.ts",
];

/**
 * DEC-026 — COMPONENT TESTS.
 *
 * A deliberately SMALL runtime: React + jsdom + Testing Library, no TanStack
 * Start plugin, no nitro, no router codegen. Component tests exercise
 * PRESENTATION only; every data seam is mocked at its `*-service.ts` boundary,
 * so nothing here reaches Supabase, the network, or the build pipeline.
 *
 * The e2e suite keeps its own runner (Playwright): `include` therefore covers
 * `src/**` alone and `e2e/**` is excluded outright, so `bun run test:unit`
 * can never pick up a Playwright spec.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    // INC-1713 — two projects. A component test (`*.test.tsx`) runs in jsdom. A plain test (`*.test.ts`,
    // scripts/** among them, DEC-115) runs in node, unless its first line asks for jsdom.
    projects: [
      {
        extends: true,
        test: {
          name: "components",
          environment: "jsdom",
          setupFiles: ["./src/test/setup.ts"],
          include: ["src/**/*.test.tsx", ...DRAWN],
        },
      },
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          setupFiles: ["./src/test/setup-unit.ts"],
          include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
          exclude: DRAWN,
        },
      },
    ],
    globals: true,
    exclude: ["e2e/**", "node_modules/**", "dist/**", ".output/**"],
    restoreMocks: true,
  },
});
