import { randomInt, randomUUID } from "node:crypto";

import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asAnonymous, asPerson } from "./helpers/door-callers";
import {
  messagingReap,
  msgNonce,
  msgObjects,
  msgPayload,
  msgScene,
  msgText,
  reapMessaging,
} from "./helpers/messages-scene";
import { freshSeller, scratchMarket, scratchStaffer } from "./helpers/screening-paths";
import { gotoReady, signInViaSession } from "./helpers/ui";
import { adminClient } from "./helpers/users";

/**
 * cursor-stage3-x3 (contracts 15 to 17) — THE HELP PAGE, A CLOSED REQUEST AND THE LINK RULE, ON
 * SCRATCH ROWS (HPB-1, HPB-2, CCB-1, LKB-1). Every topic is a scratch topic of scratch markets, so
 * no real Help page changes.
 */

test.describe("HELP — the page's topics, requests and links (stage 3, x3)", () => {
  const reap = messagingReap();
  const keys: string[] = [];
  const persons: string[] = [];

  test.afterEach(async () => {
    const db = adminClient();
    const people = persons.splice(0);
    if (people.length > 0) {
      const cases = await db.from("staff_cases").delete().in("person_id", people);
      if (cases.error) throw new Error(`[e2e:hpb] the cases: ${cases.error.message}`);
    }
    const made = keys.splice(0);
    if (made.length > 0) {
      for (const table of ["desk_answer_places", "desk_answers", "help_topics"] as const) {
        const gone = await db.from(table).delete().in("key", made);
        if (gone.error) throw new Error(`[e2e:hpb] ${table}: ${gone.error.message}`);
      }
    }
    await reapMessaging(reap);
  });

  async function market() {
    const made = await scratchMarket();
    reap.screening.markets.push(made);
    return made.code;
  }

  async function staff(wanted: ReadonlyArray<readonly [string, string]>) {
    const all = [...wanted, ["admin_panel", "access"] as const];
    return (await scratchStaffer(reap.screening.roles, all)).staff;
  }

  function topicKey(): string {
    const letters = Array.from({ length: 8 }, () => String.fromCharCode(randomInt(97, 123)));
    const key = `e2e_help_${letters.join("")}`;
    keys.push(key);
    return key;
  }

  async function member() {
    const person = await freshSeller();
    persons.push(person.id);
    return person;
  }

  const topic = (key: string, countries: string[]) => ({
    p_key: key,
    p_names: { en: `E2E topic ${key}` },
    p_kind: "help",
    p_sort: 9000,
    p_countries: countries,
    p_on: true,
  });

  async function openCase(
    person: Awaited<ReturnType<typeof member>>,
    words: string,
    more: Record<string, unknown> = {},
  ) {
    const opened = doorAnswer(
      await (
        await asPerson(person)
      ).rpc("case_open", {
        p_kind: "help",
        p_subject: "A scratch request",
        p_text: words,
        p_client: randomUUID(),
        ...more,
      }),
      "opening the request",
    );
    return msgText(opened["case"], "the request");
  }

  async function supportCases(
    caller: Awaited<ReturnType<typeof staff>>,
    more: Record<string, unknown> = {},
  ) {
    const listed = msgPayload(
      await caller.rpc("admin_cases", { p_desk: "support", ...more }),
      "the staff list",
    );
    return msgObjects(listed["rows"], "the staff list").map((row) => row["id"]);
  }

  test("HPB-1 staff make a topic, place an answer in it for one market and switch it off: help_page answers it there alone, then nowhere", async () => {
    const here = await market();
    const there = await market();
    const answers = await staff([["support", "answers"]]);
    const key = topicKey();
    const answerKey = topicKey();
    doorAnswer(await answers.rpc("admin_help_topic_set", topic(key, [here, there])), "the topic");
    const answer = {
      p_key: answerKey,
      p_language: "en",
      p_question: "A scratch question?",
      p_answer: "A scratch answer, in our own words.",
    };
    doorAnswer(await answers.rpc("admin_desk_answer_set", { ...answer, p_on: true }), "the answer");
    doorAnswer(
      await answers.rpc("admin_desk_answer_place", {
        p_key: answerKey,
        p_topic: key,
        p_sort: 1,
        p_step: null,
        p_buttons: {},
        p_countries: [here],
      }),
      "its place",
    );
    const visitor = await asAnonymous();
    const answersIn = async (country: string) => {
      const page = await visitor.rpc("help_page", { p_language: "en", p_country: country });
      expect(page.error, "HPB-1: the Help page").toBeNull();
      const found = msgObjects(page.data, "the topics").find((row) => row["key"] === key);
      expect(found, `HPB-1: the topic in ${country}`).toBeDefined();
      return msgObjects(found?.["answers"], "the answers").map((row) => row["key"]);
    };
    expect(await answersIn(here), "HPB-1: answered there").toEqual([answerKey]);
    expect(await answersIn(there), "HPB-1: not elsewhere").toEqual([]);
    // A page opened before Help had topics reads its answers by the older door until it is reloaded.
    const older = await visitor.rpc("help_answers", { p_language: "en" });
    expect(older.error, "HPB-1: the older read").toBeNull();
    expect(
      msgObjects(older.data, "the older read").map((row) => row["key"]),
      "HPB-1: the older read still holds the answer",
    ).toContain(answerKey);

    doorAnswer(
      await answers.rpc("admin_desk_answer_set", { ...answer, p_on: false }),
      "switching it off",
    );
    expect(await answersIn(here), "HPB-1: then nowhere").toEqual([]);
    expect(await answersIn(there), "HPB-1: then nowhere").toEqual([]);
  });

  test("HPB-2 a letter opened with a topic stands in the staff list under its filter, and a staff member without support:answers is refused each staff door", async () => {
    const here = await market();
    const answers = await staff([["support", "answers"]]);
    const desk = await staff([["support", "view"]]);
    const key = topicKey();
    doorAnswer(await answers.rpc("admin_help_topic_set", topic(key, [here])), "the topic");
    const person = await member();
    const request = await openCase(person, "A scratch letter under a topic.", { p_topic: key });
    expect(await supportCases(desk, { p_topic: key }), "HPB-2: under its topic").toEqual([request]);

    const refusals = [
      await desk.rpc("admin_help_topics"),
      await desk.rpc("admin_help_topic_set", topic(key, [])),
      await desk.rpc("admin_desk_answers"),
      await desk.rpc("admin_desk_answer_set", {
        p_key: key,
        p_language: "en",
        p_question: "A scratch question?",
        p_answer: "A scratch answer.",
        p_on: false,
      }),
      await desk.rpc("admin_desk_answer_place", {
        p_key: key,
        p_topic: key,
        p_sort: 1,
        p_step: null,
        p_buttons: {},
        p_countries: [],
      }),
      await desk.rpc("admin_desk_answer_delete", { p_key: key }),
    ];
    for (const call of refusals) {
      expect(call.data, "HPB-2: no answer").toBeNull();
      expect(call.error, "HPB-2: refused").toContain("permissionDenied");
    }
    const kept = await answers.rpc("admin_help_topics");
    expect(kept.error, "HPB-2: the topics").toBeNull();
    const mine = msgObjects(kept.data, "the topics").find((row) => row["key"] === key);
    expect(mine?.["countries"], "HPB-2: the refused writes changed nothing").toEqual([here]);
  });

  test("CCB-1 staff close a request its person has open: the letter sent from that page opens a new one, and the old one keeps its letters", async ({
    page,
  }) => {
    const desk = await staff([
      ["support", "view"],
      ["support", "work"],
    ]);
    const person = await member();
    const first = `The first letter ${msgNonce()}`;
    const old = await openCase(person, first);
    await signInViaSession(page, person.email, person.password);
    await gotoReady(page, `/account/requests?r=${old}`);
    const view = page.getByTestId("request-view");
    await expect(view.getByTestId("request-letter"), "CCB-1: the first letter").toHaveCount(1);
    await expect(page.getByTestId("message-words"), "CCB-1: the box").toBeVisible();

    doorAnswer(
      await desk.rpc("admin_case_state", {
        p_case: old,
        p_state: "closed",
        p_note: "A scratch note for the test",
      }),
      "CCB-1: closing",
    );
    const again = `Another letter ${msgNonce()}`;
    await page.getByTestId("message-words").fill(again);
    await page.getByTestId("message-send").click();
    await expect(page.getByTestId("request-opened"), "CCB-1: the new request").toBeVisible();
    await expect(view.getByTestId("request-letter"), "CCB-1: its one letter").toHaveCount(1);
    await expect(view.getByTestId("request-letter-text")).toHaveText(again);
    const next = new URL(page.url()).searchParams.get("r") ?? "";
    expect(next, "CCB-1: the page went to it").not.toBe(old);
    expect(await supportCases(desk), "CCB-1: in the staff list").toContain(next);

    await gotoReady(page, `/account/requests?r=${old}`);
    await expect(view, "CCB-1: the old one stays closed").toHaveAttribute("data-state", "closed");
    await expect(view.getByTestId("request-letter-text"), "CCB-1: with its letters").toHaveText(
      first,
    );
    await expect(page.getByTestId("request-closed")).toBeVisible();
    await expect(page.getByTestId("message-words"), "CCB-1: no box").toHaveCount(0);
  });

  test("LKB-1 a signed-in person's direct call of case_open and of listing_question_ask with a link is refused and leaves no row", async () => {
    const scene = await msgScene(reap, 1);
    persons.push(scene.buyer.id);
    const caller = await asPerson(scene.buyer);
    const words = "Please see www.example-site.com for it";
    const letter = await caller.rpc("case_open", {
      p_kind: "help",
      p_subject: "A scratch request",
      p_text: words,
      p_client: randomUUID(),
    });
    expect(letter.error, "LKB-1: the request").toContain("linkNotAllowed");
    const cases = await adminClient()
      .from("staff_cases")
      .select("id", { count: "exact", head: true })
      .eq("person_id", scene.buyer.id);
    expect(cases.error, "LKB-1: reading the requests").toBeNull();
    expect(cases.count, "LKB-1: no request").toBe(0);

    const question = await caller.rpc("listing_question_ask", {
      p_listing: scene.ads[0],
      p_text: words,
    });
    expect(question.error, "LKB-1: the question").toContain("linkNotAllowed");
    const asked = await adminClient()
      .from("listing_questions")
      .select("id", { count: "exact", head: true })
      .eq("asker_id", scene.buyer.id);
    expect(asked.error, "LKB-1: reading the questions").toBeNull();
    expect(asked.count, "LKB-1: no question").toBe(0);
  });
});
