import { afterAll, beforeEach, expect, it, vi } from "vitest";
const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: door.rpc } }));
import { listAudit } from "./audit-service";

const previousZone = process.env["TZ"];
process.env["TZ"] = "America/New_York";
afterAll(() => {
  if (previousZone === undefined) delete process.env["TZ"];
  else process.env["TZ"] = previousZone;
});
beforeEach(() => door.rpc.mockReset().mockResolvedValue({ data: [], error: null }));

it("audit bounds include the entire picked local day, including its final millisecond", async () => {
  await listAudit({ from: "2026-03-08", to: "2026-03-08" });
  expect(door.rpc).toHaveBeenCalledWith("admin_list_audit", {
    p_search: "",
    p_action: "all",
    p_entity_type: "all",
    p_limit: 25,
    p_offset: 0,
    p_from: "2026-03-08T05:00:00.000Z",
    p_to: "2026-03-09T03:59:59.999Z",
  });
});
it("empty bounds omit both instant arguments", async () => {
  await listAudit({ from: "", to: "" });
  expect(door.rpc).toHaveBeenCalledWith("admin_list_audit", {
    p_search: "",
    p_action: "all",
    p_entity_type: "all",
    p_limit: 25,
    p_offset: 0,
  });
});
