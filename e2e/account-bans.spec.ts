import { randomInt, randomUUID } from "node:crypto";
import { expect, test } from "./fixtures";
import {
  authCall,
  clearStops,
  createAt,
  openCasesOf,
  removeAccounts,
  scratchMailbox,
} from "./helpers/account-stops";
import { doorAnswer, doorRefusal } from "./helpers/door-answer";
import { asBearer, asPerson } from "./helpers/door-callers";
import {
  listingRow,
  reapScreening,
  scratchFreshSeller,
  scratchStaffer,
  screeningReap,
  seedAd,
  withPlace,
  type Staffer,
} from "./helpers/screening-paths";
import { passwordGrant } from "./helpers/session";
import { adminClient, createUser } from "./helpers/users";

/**
 * Cursor s2f1, contracts 16 to 18 — a banned person cannot come back by their details (S2F1-B1 and
 * S2F1-B2). Scratch rows only: the accounts banned are the test's own, on a mail domain of its own or
 * with a telephone number made for the run.
 */

const REASON = "e2e scratch reason of a ban";
const STAFF_BANS = [
  ["profiles", "update"],
  ["profiles", "view"],
  ["standing", "decide"],
] as const;

test.describe("A BANNED PERSON", () => {
  const reap = screeningReap();
  const stopped: string[] = [];
  const accounts: string[] = [];
  const mailboxes: { remove: () => Promise<void> }[] = [];

  test.afterEach(async () => {
    await clearStops(stopped.splice(0));
    await reapScreening(reap);
    await removeAccounts(accounts.splice(0));
    for (const mailbox of mailboxes.splice(0)) await mailbox.remove();
  });

  async function act(staffer: Staffer, person: string, action: "ban" | "lift") {
    return doorAnswer(
      await staffer.staff.rpc("admin_account_action", {
        p_person: person,
        p_action: action,
        p_reason: REASON,
      }),
      "admin_account_action",
    );
  }

  test("S2F1-B1 a banned person cannot sign in or refresh, their old token is refused, and their address in another spelling neither signs up nor becomes another account's", async () => {
    const mailbox = await scratchMailbox();
    mailboxes.push(mailbox);
    const person = await createAt(`e2e.ban.${mailbox.tag}@${mailbox.domain}`);
    accounts.push(person.id);
    stopped.push(person.id);
    const ad = await seedAd(reap, await withPlace(reap, person), "active");
    const session = await passwordGrant(person.email, person.password, { fresh: true });
    const staffer = await scratchStaffer(reap.roles, STAFF_BANS);

    await act(staffer, person.id, "ban");
    expect((await listingRow(ad)).status).toBe("removed");

    await expect(passwordGrant(person.email, person.password, { fresh: true })).rejects.toThrow(
      /banned/i,
    );
    const refreshed = await authCall("POST", "token?grant_type=refresh_token", {
      refresh_token: session.refresh_token,
    });
    expect(refreshed.ok, refreshed.body).toBe(false);
    const old = await asBearer(session.access_token).rpc("mark_sold", {
      p_listing_id: randomUUID(),
    });
    expect(old.error).toContain("accountDeactivated");

    const variant = `e2eban${mailbox.tag}@${mailbox.domain}`;
    const signup = await authCall("POST", "signup", {
      email: variant,
      password: `Pw-${randomUUID()}`,
    });
    expect([signup.ok, signup.body.includes("signupRefused")], signup.body).toEqual([false, true]);

    // the Auth service's own road to a changed address, which writes what the person's does and mails nothing
    const other = await createUser({ confirmed: true });
    const changed = await adminClient().auth.admin.updateUserById(other.id, { email: variant });
    expect(changed.error, "a banned address on another account").not.toBeNull();
    const kept = await adminClient().auth.admin.getUserById(other.id);
    expect(kept.error, "the account's read").toBeNull();
    expect(kept.data.user?.email).toBe(other.email);

    await act(staffer, person.id, "lift");
    await passwordGrant(person.email, person.password, { fresh: true });
    expect((await listingRow(ad)).status, "a lifted ban brings no ad back").toBe("removed");
  });

  test("S2F1-B2 an ad with a banned contact is refused and a case stands, until staff allow it", async () => {
    const phone = `+2519${String(randomInt(0, 100_000_000)).padStart(8, "0")}`;
    const contact = { messages: true, phone: { show: true, value: phone } };
    const banned = await scratchFreshSeller(reap);
    stopped.push(banned.id);
    await seedAd(reap, banned, "active", { contact_pref: contact });
    const staffer = await scratchStaffer(reap.roles, STAFF_BANS);
    await act(staffer, banned.id, "ban");

    const seller = await scratchFreshSeller(reap);
    stopped.push(seller.id);
    const draft = await seedAd(reap, seller, "draft", { contact_pref: contact });
    const me = await asPerson(seller);
    const publish = () => me.rpc("publish_listing", { p_listing_id: draft });
    /** The day's count of refused contacts, as staff read it. */
    const contactHits = async () => {
      const hits = doorAnswer(await staffer.staff.rpc("admin_ban_hits", { p_days: 1 }), "hits");
      const rows = Array.isArray(hits["rows"]) ? hits["rows"] : [];
      return rows.reduce<number>(
        (total, row: { kind?: unknown; count?: unknown }) =>
          row.kind === "contact" ? total + Number(row.count) : total,
        0,
      );
    };
    const hitsBefore = await contactHits();

    for (let sent = 1; sent <= 2; sent += 1) {
      doorRefusal(await publish(), "contactNotAccepted", "publish_listing");
      expect((await listingRow(draft)).status).toBe("draft");
      expect((await openCasesOf(seller.id, "ban_return")).length, "one case a person").toBe(1);
    }
    expect((await contactHits()) - hitsBefore).toBeGreaterThanOrEqual(2);

    const [open] = await openCasesOf(seller.id, "ban_return");
    doorAnswer(
      await staffer.staff.rpc("admin_standing_decide", {
        p_case: open?.id,
        p_decision: "allow",
        p_reason: REASON,
      }),
      "admin_standing_decide",
    );
    expect(doorAnswer(await publish(), "publish_listing")["status"]).toBe("screening");
  });
});
