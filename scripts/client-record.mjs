/**
 * Cursor bundle C4, E5 (C3b's finding) — THE ONE SPELLING of where the build writes the client's
 * chunk → modules record (scripts/chunk-modules-plugin.mjs, called from vite.config.ts): beside — never
 * under — the served `dist/client`. The budget step (scripts/check-bundle-size.mjs), the closure
 * reader (scripts/bundle-closure.mjs `readChunkModules`) and the build-only audit
 * (scripts/check-build-only.ts) read it from here; BC-REC-1 (scripts/bundle-closure.test.ts) holds
 * the writer's own path to it.
 */
export const CLIENT_RECORD = "dist/.chunk-modules.json";
