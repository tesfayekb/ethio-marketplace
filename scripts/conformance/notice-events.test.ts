import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseManifest } from "../doors/manifest";
import { report, TREE_SCAN_MS } from "./kit";
import { lastDeclarations, lastDeclarationsOf } from "./migration-reader";
import {
  ALLOW_FILE,
  AUDIT_FILE,
  auditActionErrors,
  CLIENT_LIST,
  clientListErrors,
  eventLineErrors,
  EVENTS_FILE,
  noticeWriters,
  pendingEventErrors,
} from "./notice-events";

const read = (path: string) => readFileSync(path, "utf8");
const manifest = parseManifest(read("scripts/doors/manifest.txt"));
const today = new Date().toISOString().slice(0, 10);

describe("one pipeline tells a person or staff about an event (Stage 2 b10, DEC-490)", () => {
  it(
    "CF-NTC-1 no function but notify_emit writes a notice or an outbox row; the events file is well formed",
    () => {
      const writers = noticeWriters(lastDeclarations("."));
      console.log(`[CF-NTC-1] writers outside the emit: ${writers.length}`);
      expect(report(writers)).toBe("");
      expect(report(eventLineErrors(read(EVENTS_FILE)))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-NTC-2 every screening audit action of the manifest has its line, yes or no, with a reason", () => {
    expect(report(auditActionErrors(manifest, read(AUDIT_FILE)))).toBe("");
  });

  it("CF-NTC-3 the census refuses a planted writer, a planted gap and a planted line", () => {
    const planted = lastDeclarationsOf([
      {
        file: "supabase/migrations/20990101000000_planted.sql",
        sql: [
          "CREATE OR REPLACE FUNCTION public.notify_emit(p_event text) RETURNS uuid LANGUAGE plpgsql AS $$",
          "BEGIN INSERT INTO public.notices (event) VALUES (p_event); RETURN NULL; END $$;",
          "CREATE OR REPLACE FUNCTION public.tell_directly(p_user uuid) RETURNS void LANGUAGE plpgsql AS $$",
          "BEGIN INSERT INTO public.notices (event, user_id) VALUES ('x.y', p_user); END $$;",
          "CREATE OR REPLACE FUNCTION public.queue_directly(p_id uuid) RETURNS void LANGUAGE plpgsql AS $$",
          "BEGIN INSERT INTO notice_outbox (notice_id) VALUES (p_id); END $$;",
        ].join("\n"),
      },
    ]);
    expect(report(noticeWriters(planted))).toBe(
      [
        "supabase/migrations/20990101000000_planted.sql:1 queue_directly writes notice_outbox outside notify_emit",
        "supabase/migrations/20990101000000_planted.sql:1 tell_directly writes notices outside notify_emit",
      ].join("\n"),
    );
    const audits = read(AUDIT_FILE);
    const without = audits
      .split("\n")
      .filter((line) => !line.startsWith("screening.stop |"))
      .join("\n");
    expect(report(auditActionErrors(manifest, without))).toBe(
      `${AUDIT_FILE}:1 the manifest's screening.stop has no line`,
    );
    expect(
      auditActionErrors(manifest, `${audits}screening.zz_planted | maybe | \n`).map((f) => f.what),
    ).toEqual([
      "neither yes nor no: screening.zz_planted",
      "no reason: screening.zz_planted",
      "no door of the manifest audits screening.zz_planted",
    ]);
    expect(
      eventLineErrors(
        "b.two | staff | -\na.one | member | screening:view\na.one | nobody | -\n",
      ).map((f) => f.what),
    ).toEqual([
      "a staff event without a permission: b.two",
      "not sorted: a.one",
      "a member event names a permission: a.one",
      "listed twice: a.one",
      "not an audience: nobody",
    ]);
  });

  it("CF-NTC-4 the client's list equals the events file, or its dated allowance stands", () => {
    const events = read(EVENTS_FILE);
    const allow = read(ALLOW_FILE);
    const client = existsSync(CLIENT_LIST) ? read(CLIENT_LIST) : null;
    const plantedAllow = CLIENT_LIST + " | a planted allowance | 2026-12-31\n";
    expect(report(clientListErrors(events, allow, client, today))).toBe("");
    // INC-1675: an event ahead of its lists stands with its reason and date, and only while the file lacks it
    expect(report(pendingEventErrors(events, allow, today))).toBe("");
    const listedEvent = events
      .split("\n")
      .find((line) => /^[a-z]+\./.test(line))
      ?.split(" | ")[0];
    expect(
      pendingEventErrors(
        events,
        `zz.planted | a planted line | 2026-12-31\n${listedEvent} | a planted line | 2099-01-01\n`,
        "2099-01-01",
      ).map((f) => f.what),
    ).toEqual([
      "zz.planted: the allowance ended 2026-12-31",
      `${listedEvent} is in scripts/notices/events.txt: remove its line`,
    ]);
    // planted: an allowance past its date; a list that exists beside its allowance, short one event and long one
    expect(clientListErrors(events, plantedAllow, null, "2099-01-01").map((f) => f.what)).toEqual([
      "the allowance ended 2026-12-31",
    ]);
    expect(clientListErrors(events, "", null, today).map((f) => f.what)).toEqual([
      `${CLIENT_LIST} is absent and has no allowance`,
    ]);
    const short = events
      .split("\n")
      .filter((line) => !line.startsWith("#") && line !== "" && !line.startsWith("appeal.result"))
      .map((line) => `"${line.split(" | ")[0]}",`)
      .join("\n");
    expect(
      clientListErrors(events, plantedAllow, `${short}\n"zz.planted",\n`, today).map((f) => f.what),
    ).toEqual([
      `${CLIENT_LIST} exists: remove its line`,
      "no entry for appeal.result",
      `zz.planted is not in ${EVENTS_FILE}`,
    ]);
  });
});
