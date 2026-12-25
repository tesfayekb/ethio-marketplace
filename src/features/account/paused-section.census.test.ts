import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("POD-1 Account keeps the pause sentences but fetches its appeal box and call only on opening", () => {
  const page = readFileSync("src/features/account/paused-section.tsx", "utf8");
  expect(page).not.toMatch(/from ["'][^"']*(?:features\/contact|message-composer)["']/);
  expect(page).not.toMatch(/\b(?:minorAppealRefusal|openMinorAppeal|MessageComposer)\b/);
  expect(page).toContain("LazyMinorAppealDialog");
  expect(readFileSync("src/features/account/minor-appeal-dialog-lazy.ts", "utf8")).toContain(
    'import("./minor-appeal-dialog")',
  );
});
