import { ReaderError, readFailed } from "@/lib/reader-failure";
import { describe, expect, it, vi } from "vitest";

import {
  bytes,
  clientError,
  conditional,
  download,
  notModified,
  ok,
  plain,
  redirect,
  readFailure,
  rebuilt,
  reportFailureLater,
  serverError,
  stepUpRequired,
  verdict,
  xml,
} from "@/server/answer";

const reports = vi.hoisted(() => ({ report: vi.fn(() => Promise.resolve(true)) }));
vi.mock("@/server/error-reports", () => ({ reportServerFailure: reports.report }));

describe("the server's one report trigger (DEC-474 Part F)", () => {
  it("ANS-15 serverError answers at once and reports its failure once, as a route 500, by its path", async () => {
    reports.report.mockClear();
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const error = new Error("boom");
    const response = serverError("/api/test", error);
    expect(response.status).toBe(500);
    await vi.waitFor(() => expect(reports.report).toHaveBeenCalledTimes(1));
    expect(reports.report).toHaveBeenCalledWith("route", "/api/test", error);
    logged.mockRestore();
  });

  it("ANS-16 a report that throws is logged once as [error-report] write failed, never thrown", async () => {
    reports.report.mockImplementationOnce(() => {
      throw new Error("loader failed");
    });
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    reportFailureLater("route", "/api/test", new Error("boom"));
    await vi.waitFor(() =>
      expect(
        logged.mock.calls.filter(([first]) => first === "[error-report] write failed"),
      ).toHaveLength(1),
    );
    logged.mockRestore();
  });
});

/**
 * Foundations turn 2 (DEC-237) — the two envelopes (ANS-1…ANS-4);
 * Foundations turn 3 — the binary answer (ANS-5).
 */
describe("the route answers (B2)", () => {
  it("ANS-1 ok carries no-store unless a cache is declared", async () => {
    const plain = ok({ a: 1 });
    expect(plain.status).toBe(200);
    expect(plain.headers.get("Cache-Control")).toBe("no-store");
    expect(await plain.json()).toEqual({ a: 1 });
    const cached = ok({ a: 1 }, { cache: "public, max-age=300" });
    expect(cached.headers.get("Cache-Control")).toBe("public, max-age=300");
  });

  it("ANS-6 ok merges headers after its declared cache", async () => {
    const response = ok(
      { a: 1 },
      {
        status: 201,
        cache: "public, max-age=15",
        headers: {
          Vary: "Accept-Encoding",
          "Server-Timing": "db;dur=4",
          "Cache-Control": "private, max-age=5",
        },
      },
    );
    expect(response.status).toBe(201);
    expect(response.headers.get("Vary")).toBe("Accept-Encoding");
    expect(response.headers.get("Server-Timing")).toBe("db;dur=4");
    expect(response.headers.get("Cache-Control")).toBe("private, max-age=5");
    expect(await response.json()).toEqual({ a: 1 });
  });

  it("ANS-7 conditional matches exact and list tags with bodyless 304; misses retain JSON and headers", async () => {
    const etag = '"cat-tree-12"';
    const cache = "public, max-age=15";
    for (const tag of [etag, '"other",  "cat-tree-12" , "third"']) {
      const response = conditional(
        new Request("https://example.test", { headers: { "If-None-Match": tag } }),
        { etag, cache, body: { version: 12 } },
      );
      expect(response.status).toBe(304);
      expect(response.body).toBeNull();
      expect(await response.text()).toBe("");
      expect(response.headers.get("ETag")).toBe(etag);
      expect(response.headers.get("Cache-Control")).toBe(cache);
      expect(response.headers.get("Vary")).toBe("Accept-Encoding");
    }
    for (const tag of ['"other"', 'W/"cat-tree-12"', "*", ""]) {
      const response = conditional(
        new Request("https://example.test", { headers: { "If-None-Match": tag } }),
        { etag, cache, vary: "Accept-Language", body: { version: 12 } },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ version: 12 });
      expect(response.headers.get("ETag")).toBe(etag);
      expect(response.headers.get("Cache-Control")).toBe(cache);
      expect(response.headers.get("Vary")).toBe("Accept-Language");
    }
    const direct = notModified(etag, cache, "Accept-Language");
    expect(direct.status).toBe(304);
    expect(direct.body).toBeNull();
    expect(direct.headers.get("Vary")).toBe("Accept-Language");
  });

  it("ANS-8 redirect carries its safe Location, status, cache and nosniff and refuses open redirects", () => {
    const response = redirect("/photos/one", {});
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("/photos/one");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    const secure = redirect("https://example.test/photo", {
      status: 307,
      cache: "public, max-age=60",
      headers: { Vary: "Accept", Location: "//evil.example" },
    });
    expect(secure.status).toBe(307);
    expect(secure.headers.get("Location")).toBe("https://example.test/photo");
    expect(secure.headers.get("Cache-Control")).toBe("public, max-age=60");
    expect(secure.headers.get("Vary")).toBe("Accept");
    for (const location of [
      "//evil.example",
      "javascript:alert(1)",
      "http://example.test",
      "relative",
      "/\\evil.example",
      "/\n/evil.example",
    ])
      expect(() => redirect(location, {})).toThrow();
  });

  it("ANS-9 plain carries its status, text content type, nosniff and cache", async () => {
    const response = plain("not found", 404);
    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.text()).toBe("not found");
    expect(plain("ok", 200, { cache: "public, max-age=60" }).headers.get("Cache-Control")).toBe(
      "public, max-age=60",
    );
  });

  it("ANS-2 verdict's shape: ok false and the refusals, at 200 by default", async () => {
    const response = verdict([{ field: "listingId", reason: "badShape", detail: "invalid_type" }]);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "listingId", reason: "badShape", detail: "invalid_type" }],
    });
  });

  it("ANS-3 clientError's shape and status", async () => {
    const response = clientError("payloadTooLarge", 413, { ceiling: 1024 });
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "payloadTooLarge", ceiling: 1024 });
  });

  it("ANS-11 stepUpRequired answers the unchanged 428 bytes", async () => {
    const response = stepUpRequired();
    expect(response.status).toBe(428);
    expect(response.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.text()).toBe('{"error":"step-up required","code":"P0009"}');
  });

  it("ANS-14 DEC-465 — stepUpRequired(true) carries the door's no-factor sentence on the same 428 and code", async () => {
    const response = stepUpRequired(true);
    expect(response.status).toBe(428);
    expect(await response.text()).toBe(
      '{"error":"step-up required: no verified factor","code":"P0009"}',
    );
  });

  it("ANS-4 serverError carries an incident id and never the error's message; the log carries the same id", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const response = serverError("/api/test", new Error("secret postgres detail"));
    expect(response.status).toBe(500);
    const body = (await response.json()) as { error: string; incident: string };
    expect(body.error).toBe("server error");
    expect(body.incident).toMatch(/^[0-9a-f-]{36}$/);
    expect(JSON.stringify(body)).not.toContain("secret postgres detail");
    const line = logged.mock.calls.map((call) => call.join(" ")).join("\n");
    expect(line).toContain(body.incident);
    expect(line).toContain("secret postgres detail");
    logged.mockRestore();
  });

  it("ANS-12 serverError writes a database error object's text, a string's, and never [object Object] (INC-1215)", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      for (const [error, text] of [
        [{ message: "relation x does not exist", code: "42P01" }, "relation x does not exist"],
        [{ code: "PGRST301" }, "code PGRST301"],
        ["plain failure text", "plain failure text"],
        [{}, "no message (object)"],
      ] as const) {
        logged.mockClear();
        const response = serverError("/api/test", error);
        const body = (await response.json()) as { incident: string };
        const line = logged.mock.calls.map((call) => call.join(" ")).join("\n");
        expect(line, text).toContain(`[incident ${body.incident}] ${text}`);
        expect(line, text).not.toContain("[object Object]");
        expect(JSON.stringify(body), text).not.toContain(text);
      }
    } finally {
      logged.mockRestore();
    }
  });

  it("ANS-10 readFailure maps typed and raw failures without detail", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      for (const error of [
        new ReaderError({ class: "server", status: 503, message: "database unavailable" }),
        { message: "<!DOCTYPE html>gateway detail", status: 0 },
      ]) {
        const response = readFailure("/api/test", "database read", error);
        expect(response.status).toBe(503);
        expect(await response.json()).toEqual({ error: "upstream unavailable" });
      }
      for (const error of [
        new ReaderError({ class: "server", status: 500, message: "secret detail" }),
        new Error("secret detail"),
      ]) {
        const response = readFailure("/api/test", "database read", error);
        expect(response.status).toBe(500);
        const body = await response.json();
        expect(body).toEqual({
          error: "server error",
          incident: expect.stringMatching(/^[0-9a-f-]{36}$/),
        });
        expect(JSON.stringify(body)).not.toContain("secret detail");
      }
    } finally {
      logged.mockRestore();
    }
  });

  it("ANS-13 F1-7d (INC-1221) — readFailure answers a reader's refusal at its code's status, never 500", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const refusals: Array<[unknown, number, Record<string, string>]> = [
        [{ message: "notSignedIn", code: "P0D01" }, 401, { error: "notSignedIn" }],
        [readFailed({ message: "accountDeactivated" }, 403), 403, { error: "accountDeactivated" }],
        [{ message: "permissionDenied", status: 403 }, 403, { error: "permissionDenied" }],
        [{ message: "rateLimited:60", status: 429 }, 429, { error: "rateLimited", detail: "60" }],
        [{ message: "badValue:field" }, 400, { error: "badValue", detail: "field" }],
        // DEC-429 — a family code the client names nowhere is a refusal by its mark, at its status.
        [{ message: "listingNotFound", code: "P0D01" }, 404, { error: "listingNotFound" }],
        // INC-1287 — a CHANGED code answers 409 (the row is there, its state forbids the action).
        [{ message: "listingChanged", code: "P0D01" }, 409, { error: "listingChanged" }],
        [
          readFailed({ message: "badOption:price", code: "P0D01" }, 400),
          400,
          { error: "badOption", detail: "price" },
        ],
        [
          readFailed({ message: "listingNotFound", code: "P0D01" }),
          404,
          { error: "listingNotFound" },
        ],
      ];
      for (const [error, status, body] of refusals) {
        const response = readFailure("/api/test", "database read", error);
        expect(response.status).toBe(status);
        expect(await response.json()).toEqual(body);
      }
      const stepUp = readFailure("/api/test", "database read", { message: "stepUpRequired" });
      expect(stepUp.status).toBe(428);
      expect(logged).not.toHaveBeenCalled();
      // A code at a status the one table does not give it, a 401 that is no code, and a sentence
      // that only names a code are not refusals: a server error with its incident.
      for (const error of [
        readFailed({ message: "rateLimited" }, 500),
        readFailed({ message: "listingNotFound", code: "P0D01" }, 500),
        { message: "JWT expired", status: 401 },
        { message: "the reader said rateLimited" },
      ]) {
        const response = readFailure("/api/test", "database read", error);
        expect(response.status).toBe(500);
      }
    } finally {
      logged.mockRestore();
    }
  });

  it("ANS-5 bytes carries the body, the content type, no-store, and a given header", async () => {
    const response = bytes(new Uint8Array([1, 2, 3]), "image/png", {
      headers: { "X-Kind": "cutout" },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("X-Kind")).toBe("cutout");
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([1, 2, 3]);
    const cached = bytes(new Uint8Array([9]).buffer, "image/webp", {
      status: 201,
      headers: { "Cache-Control": "public, max-age=60" },
    });
    expect(cached.status).toBe(201);
    expect(cached.headers.get("Cache-Control")).toBe("public, max-age=60");
  });
});

/** Foundations turn 11 (DEC-237) — the one download answer (DLA-1…3). */
describe("rebuilt (cursor bundle C1, fix A)", () => {
  it("ANS-17 sets headers over an immutable answer's own, keeps status and body, leaves a bodiless status bodiless and a stream unread", async () => {
    const redirected = Response.redirect("https://example.test/next", 302);
    expect(() => redirected.headers.set("X-Test", "1")).toThrow();
    const out = rebuilt(redirected, { "X-Test": "1" });
    expect(out.status).toBe(302);
    expect(out.headers.get("location")).toBe("https://example.test/next");
    expect(out.headers.get("x-test")).toBe("1");

    const json = rebuilt(ok({ a: 1 }), { "Cache-Control": "private" });
    expect(json.headers.get("cache-control")).toBe("private");
    expect(await json.json()).toEqual({ a: 1 });

    for (const status of [204, 205, 304]) {
      const empty = rebuilt(new Response(null, { status }), { "X-Test": "1" });
      expect(empty.status).toBe(status);
      expect(empty.body).toBeNull();
    }

    const pull = vi.fn((controller: ReadableStreamDefaultController<Uint8Array>) => {
      controller.enqueue(new TextEncoder().encode("streamed"));
      controller.close();
    });
    const streamed = rebuilt(
      new Response(new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 })),
      {},
    );
    expect(pull).not.toHaveBeenCalled();
    expect(await streamed.text()).toBe("streamed");

    const upgrade = new Response(null);
    Object.defineProperty(upgrade, "status", { value: 101 });
    expect(rebuilt(upgrade, { "X-Test": "1" })).toBe(upgrade);
  });
});

describe("download", () => {
  it("DLA-1 an attachment in UTF-8 bytes, nosniff, never cached", async () => {
    const answer = download("\ufeffa\r\n", {
      filename: "ethio-categories-2026-10-24.csv",
      contentType: "text/csv; charset=utf-8",
    });
    expect(answer.status).toBe(200);
    expect(answer.headers.get("Content-Type")).toBe("text/csv; charset=utf-8");
    expect(answer.headers.get("Content-Disposition")).toBe(
      `attachment; filename="ethio-categories-2026-10-24.csv"; filename*=UTF-8''ethio-categories-2026-10-24.csv`,
    );
    expect(answer.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(answer.headers.get("Cache-Control")).toBe("no-store");
    expect([...new Uint8Array(await answer.arrayBuffer())]).toEqual([
      0xef, 0xbb, 0xbf, 0x61, 0x0d, 0x0a,
    ]);
  });

  it("DLA-2 a non-ASCII name is RFC 5987 encoded, its ASCII fallback replaced", () => {
    const answer = download("x", { filename: "ethio-መኪና-1.csv", contentType: "text/csv" });
    expect(answer.headers.get("Content-Disposition")).toBe(
      `attachment; filename="ethio-___-1.csv"; filename*=UTF-8''ethio-%E1%88%98%E1%8A%AA%E1%8A%93-1.csv`,
    );
  });

  it("DLA-3 a quote, backslash, slash or control character in the name throws", () => {
    for (const name of ['a".csv', "a\\b.csv", "a/b.csv", "a\r\nX: y.csv", ""]) {
      expect(() => download("x", { filename: name, contentType: "text/csv" })).toThrow(
        "invalid download filename",
      );
    }
  });
});

describe("xml (cursor bundle C1, fix F)", () => {
  it("ANS-18 answers a document as application/xml with its tag, cache and nosniff, and a matching tag as the one 304", async () => {
    const init = { etag: '"x-1"', body: "<a/>", cache: "public, max-age=60" };
    const out = xml(new Request("https://example.test/x.xml"), init);
    expect(out.status).toBe(200);
    expect(out.headers.get("content-type")).toBe("application/xml; charset=utf-8");
    expect(out.headers.get("x-content-type-options")).toBe("nosniff");
    expect(out.headers.get("cache-control")).toBe("public, max-age=60");
    expect(out.headers.get("etag")).toBe('"x-1"');
    expect(out.headers.get("vary")).toBe("Accept-Encoding");
    expect(await out.text()).toBe("<a/>");
    // a list of tags is read tag by tag, as conditional does
    const held = xml(
      new Request("https://example.test/x.xml", { headers: { "If-None-Match": '"y", "x-1"' } }),
      init,
    );
    expect(held.status).toBe(304);
    expect(held.body).toBeNull();
    expect(held.headers.get("etag")).toBe('"x-1"');
  });
});
