import { randomBytes } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { errorName } from "@/lib/error-text";
import { READ_DEADLINE_MS, readObject, type StorageDownload } from "./storage";

/**
 * Cursor stage 2 B6 (DEC-611) — THE ONE SERVER READ OF A STORED OBJECT'S BYTES (`readObject`). Both
 * providers read; a declared length over the ceiling refuses before the body is kept; a body over the
 * ceiling refuses; a passed deadline or a failed call is a typed failure; a key outside the partition
 * shape is refused before any call.
 */
function supabaseWith(answer: { data: Blob | null; error: { message: string } | null }): {
  service: StorageDownload;
  asked: string[];
} {
  const asked: string[] = [];
  return {
    asked,
    service: {
      storage: {
        from: () => ({
          download: async (key: string) => {
            asked.push(key);
            return answer;
          },
        }),
      },
    },
  };
}

// The R2 credentials are made at run time (rule 50): no secret-shaped literal stands in the file.
const R2_ENV = {
  MEDIA_PROVIDER: "r2",
  R2_ACCOUNT_ID: "acct",
  R2_ACCESS_KEY_ID: randomBytes(16).toString("hex"),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString("hex"),
  R2_BUCKET: "listing-photos",
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("readObject (DEC-611)", () => {
  it("SOR-1 reads an object's bytes from both providers", async () => {
    const { service, asked } = supabaseWith({
      data: new Blob([new Uint8Array([1, 2, 3])], { type: "image/webp" }),
      error: null,
    });
    const fromSupabase = await readObject(service, "default", "default/u/l/p/card.webp", 10);
    expect(fromSupabase).toEqual({
      ok: true,
      bytes: new Uint8Array([1, 2, 3]),
      contentType: "image/webp",
    });
    expect(asked).toEqual(["default/u/l/p/card.webp"]);

    for (const [name, value] of Object.entries(R2_ENV)) vi.stubEnv(name, value);
    const fetched: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      fetched.push(url);
      return new Response(new Uint8Array([4, 5]), {
        status: 200,
        headers: { "content-length": "2", "content-type": "image/webp" },
      });
    });
    const fromR2 = await readObject(service, "default", "default/u/l/p/card.webp", 10);
    expect(fromR2).toEqual({ ok: true, bytes: new Uint8Array([4, 5]), contentType: "image/webp" });
    expect(fetched).toHaveLength(1);
  });

  it("SOR-2 a declared length over the ceiling refuses before the body is kept", async () => {
    for (const [name, value] of Object.entries(R2_ENV)) vi.stubEnv(name, value);
    vi.stubGlobal(
      "fetch",
      async () =>
        new Response(new Uint8Array([1]), { status: 200, headers: { "content-length": "99" } }),
    );
    const { service } = supabaseWith({ data: null, error: null });
    expect(await readObject(service, "default", "default/k", 10)).toEqual({
      ok: false,
      reason: "tooLarge",
    });
  });

  it("SOR-3 a body over the ceiling refuses", async () => {
    const { service } = supabaseWith({ data: new Blob([new Uint8Array(11)]), error: null });
    expect(await readObject(service, "default", "default/k", 10)).toEqual({
      ok: false,
      reason: "tooLarge",
    });
  });

  it("SOR-4 a passed deadline, a failed call and an object R2 does not hold are typed failures, never bytes", async () => {
    vi.useFakeTimers();
    try {
      const hanging: StorageDownload = {
        storage: { from: () => ({ download: () => new Promise(() => undefined) }) },
      };
      const late = readObject(hanging, "default", "default/k", 10);
      await vi.advanceTimersByTimeAsync(READ_DEADLINE_MS);
      expect(await late).toEqual({ ok: false, reason: "unavailable" });
    } finally {
      vi.useRealTimers();
    }
    const failed = supabaseWith({ data: null, error: { message: "TypeError: Failed to fetch" } });
    expect(await readObject(failed.service, "default", "default/k", 10)).toEqual({
      ok: false,
      reason: "unavailable",
    });
    for (const [name, value] of Object.entries(R2_ENV)) vi.stubEnv(name, value);
    vi.stubGlobal("fetch", async () => new Response(null, { status: 404 }));
    expect(await readObject(failed.service, "default", "default/k", 10)).toEqual({
      ok: false,
      reason: "missing",
    });
  });

  it("SOR-6 a thrown read is unavailable with the error's NAME alone: never its message, and a name that is no word reads as Error (INC-1565)", async () => {
    const throwing = (error: unknown): StorageDownload => ({
      storage: {
        from: () => ({
          download: async () => {
            throw error;
          },
        }),
      },
    });
    const signed = "https://bucket.example/default/k?X-Amz-Signature=abc";
    expect(
      await readObject(
        throwing(new TypeError(`fetch failed ${signed}`)),
        "default",
        "default/k",
        10,
      ),
    ).toEqual({ ok: false, reason: "unavailable", detail: "TypeError" });
    const odd = new Error("x");
    odd.name = `Bad ${signed}`;
    expect(await readObject(throwing(odd), "default", "default/k", 10)).toEqual({
      ok: false,
      reason: "unavailable",
      detail: "Error",
    });
    expect(await readObject(throwing("a text"), "default", "default/k", 10)).toEqual({
      ok: false,
      reason: "unavailable",
      detail: "Error",
    });
    expect(errorName(new DOMException("late", "TimeoutError"))).toBe("TimeoutError");
  });

  it("SOR-5 a key outside the partition shape is refused before any call", async () => {
    const { service, asked } = supabaseWith({ data: new Blob([new Uint8Array(1)]), error: null });
    expect(await readObject(service, "Bad Partition", "k", 10)).toEqual({
      ok: false,
      reason: "missing",
    });
    expect(await readObject(service, "default", "", 10)).toEqual({ ok: false, reason: "missing" });
    expect(asked).toEqual([]);
  });
});
