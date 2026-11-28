import { expect, test } from "./fixtures";
import { chooseFilter } from "./helpers/filters";
import { en } from "../src/i18n/locales/en";
import { gotoReady, signInJobSuperAdmin } from "./helpers/ui";
import { inBrowserClient } from "./helpers/browser-client";
import { isCardTwin } from "./helpers/layout";

/** The call history passes cardUntil="lg": below 1024 px each row is a card. */
const TWIN_BOUNDARY = 1024;

/** A2 read-only consumer proof: no real row changes and no scratch visibility bypass. */
test("ACR-E1 staff history filters through the real door and renders its exact page", async ({
  page,
}) => {
  await signInJobSuperAdmin(page);
  await gotoReady(page, "/admin/ai");
  const section = page.getByTestId("ai-calls");
  await expect(section).toBeVisible();
  const answer = await inBrowserClient(page, (client) =>
    client.rpc<{ rows: { id: string; feature: string }[]; next: unknown }>("admin_list_ai_calls", {
      p_limit: 50,
    }),
  );
  expect(answer.error).toBeNull();
  if (!answer.data) throw new Error("ACR-E1 missing real door page");
  // The cards twin names a row `<rowTestId>-card` (DataTable's contract); the table row is `<rowTestId>`.
  const cards = isCardTwin(page, TWIN_BOUNDARY);
  const surface = cards ? section.getByTestId("data-table-cards") : section.getByRole("table");
  const rowId = (id: string) => (cards ? `ai-call-${id}-card` : `ai-call-${id}`);
  for (const row of answer.data.rows)
    await expect(surface.getByTestId(rowId(row.id))).toBeVisible();
  if (answer.data.rows.length === 0)
    await expect(section.getByTestId("data-table-empty")).toBeVisible();
  // INC-987 — the choices live in the Filters panel (T2b).
  await chooseFilter(page, "ai-calls-filters", "ai-calls-feature", "name_check");
  await chooseFilter(page, "ai-calls-filters", "ai-calls-outcome", "timeout");
  await expect(section.getByTestId("ai-calls-chips-chip-outcome")).toBeVisible();
  const filtered = await inBrowserClient(page, (client) =>
    client.rpc<{ rows: { id: string; feature: string; outcome: string }[] }>(
      "admin_list_ai_calls",
      { p_feature: "name_check", p_outcome: "timeout", p_limit: 50 },
    ),
  );
  expect(filtered.error).toBeNull();
  if (!filtered.data) throw new Error("ACR-E1 missing filtered page");
  for (const row of filtered.data.rows) {
    expect(row.feature).toBe("name_check");
    expect(row.outcome).toBe("timeout");
    await expect(surface.getByTestId(rowId(row.id))).toBeVisible();
  }
  if (filtered.data.rows.length === 0)
    await expect(section.getByTestId("data-table-empty")).toBeVisible();
  await expect(section.getByRole("button", { name: en["prim.table.previous"] })).toBeDisabled();
});
