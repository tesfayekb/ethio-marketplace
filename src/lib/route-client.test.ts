// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CALL_DEADLINES_MS, UPLOAD_STALL_MS } from "./call-deadline";
import { onEndedSignIn } from "./ended-sign-in";
import { callRoute, downloadRoute, routeFailure, uploadRoute } from "./route-client";
import { failureDetail, ReaderError } from "./reader-failure";
import { refusalCode } from "./refusal";
import { failureKind, isRetryable, loadFailureReader } from "@/components/shell/failure-reason";

// DEC-261 — the session reaches route calls through the client's door (src/lib/supabase-door.ts).
const { currentSession } = vi.hoisted(() => ({ currentSession: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({ currentSession }));
const fetchMock = vi.fn();
const jsonAnswer = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });

beforeEach(() => {
  currentSession.mockReset().mockResolvedValue({ session: null, failed: false });
  fetchMock.mockReset().mockResolvedValue(jsonAnswer({}));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("browser route client", () => {
  it("RCL-1 required without a session sends nothing", async () => {
    expect(await callRoute("/api/x")).toEqual({ kind: "signedOut" });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(currentSession).toHaveBeenCalledTimes(1);
  });
  it("RCL-2 attaches the exact session bearer once", async () => {
    currentSession.mockResolvedValue({ session: { access_token: "test-token" }, failed: false });
    await callRoute("/api/x");
    const [path, init] = fetchMock.mock.calls[0];
    expect(path).toBe("/api/x");
    expect(init.headers.get("Authorization")).toBe("Bearer test-token");
    expect(init.headers.get("Accept")).toBe("application/json");
    expect(init.headers.has("Content-Type")).toBe(false);
    expect(init.method).toBe("GET");
    expect(init.body).toBeUndefined();
    expect(currentSession).toHaveBeenCalledTimes(1);
  });
  it("RCL-3 optional without a session still sends without a bearer", async () => {
    expect((await callRoute("/api/x", { auth: "optional" })).kind).toBe("answered");
    expect(fetchMock.mock.calls[0][1].headers.has("Authorization")).toBe(false);
  });
  it("RCL-4 none does not read a session", async () => {
    await callRoute("/api/x", { auth: "none" });
    expect(currentSession).not.toHaveBeenCalled();
  });
  it("RCL-5 JSON alone selects POST and preserves its body", async () => {
    await callRoute("/api/x", { auth: "none", json: { mode: "commit" } });
    const init = fetchMock.mock.calls[0][1];
    expect(init.method).toBe("POST");
    expect(init.headers.get("Content-Type")).toBe("application/json");
    expect(init.body).toBe('{"mode":"commit"}');
  });
  it("RCL-6 reads the 409 envelope without phantom success", async () => {
    fetchMock.mockResolvedValue(jsonAnswer({ error: "fileChanged", detail: "x" }, 409));
    expect(await callRoute("/api/x", { auth: "none" })).toEqual({
      kind: "answered",
      status: 409,
      ok: false,
      payload: { error: "fileChanged", detail: "x" },
      error: "fileChanged",
      detail: "x",
      headers: expect.any(Headers),
      bytes: null,
    });
  });
  it("RCL-7 a non-JSON 502 preserves its status", async () => {
    fetchMock.mockResolvedValue(new Response("unavailable", { status: 502 }));
    expect(await callRoute("/api/x", { auth: "none" })).toEqual({
      kind: "answered",
      status: 502,
      ok: false,
      payload: null,
      error: null,
      detail: null,
      headers: expect.any(Headers),
      bytes: null,
    });
  });
  it("RCL-8 a thrown fetch is unreachable network", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await callRoute("/api/x", { auth: "none" })).toEqual({
      kind: "unreachable",
      reason: "network",
    });
  });
  it("RCL-9 deadline and caller abort remain distinct", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_path, init) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
    );
    const deadline = callRoute("/api/x", { auth: "none", timeoutMs: 30 });
    await vi.advanceTimersByTimeAsync(30);
    expect(await deadline).toEqual({ kind: "unreachable", reason: "timeout" });
    const caller = new AbortController();
    const aborted = callRoute("/api/x", { auth: "none", signal: caller.signal });
    caller.abort();
    expect(await aborted).toEqual({ kind: "unreachable", reason: "aborted" });
    expect(vi.getTimerCount()).toBe(0);
  });
  it("RCL-20 a route's deadline is its method's class: a read 15 s, a write 30 s", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_path, init) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
    );
    const read = callRoute("/api/x", { auth: "none" });
    const write = callRoute("/api/x", { auth: "none", json: {} });
    let writeDone = false;
    void write.then(() => (writeDone = true));
    await vi.advanceTimersByTimeAsync(CALL_DEADLINES_MS.read);
    expect(await read).toEqual({ kind: "unreachable", reason: "timeout" });
    expect(writeDone).toBe(false);
    await vi.advanceTimersByTimeAsync(CALL_DEADLINES_MS.write - CALL_DEADLINES_MS.read);
    expect(await write).toEqual({ kind: "unreachable", reason: "timeout" });
    expect(vi.getTimerCount()).toBe(0);
  });
  it("RCL-21 a download's deadline is its own class", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_path, init) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
    );
    const pending = downloadRoute("/api/x", "x.csv", { auth: "none" });
    await vi.advanceTimersByTimeAsync(CALL_DEADLINES_MS.write + 1);
    let done = false;
    void pending.then(() => (done = true));
    await Promise.resolve();
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(CALL_DEADLINES_MS.download);
    expect(await pending).toEqual({ kind: "unreachable", reason: "timeout" });
  });
  const refused = (status: number, error: string | null, detail: string | null = null) =>
    ({
      kind: "answered",
      status,
      ok: false,
      payload: error === null ? null : { error },
      error,
      detail,
      headers: new Headers(),
      bytes: null,
    }) as const;
  it("RCL-22 a route's failure is one typed failure with its status and code", async () => {
    const gone = await routeFailure(refused(404, "listingNotFound"));
    expect(gone).toBeInstanceOf(ReaderError);
    expect(gone).toMatchObject({
      message: "listingNotFound",
      failure: { status: 404 },
    });
    const server = await routeFailure(refused(503, null));
    expect(server).toMatchObject({ failure: { class: "server", status: 503 } });
    expect(await routeFailure({ kind: "signedOut" })).toMatchObject({
      failure: { status: 401 },
    });
  });
  it("RCL-23 an unreachable call is the network kind, whichever way it ran out", async () => {
    for (const reason of ["network", "timeout", "aborted"] as const) {
      expect(await routeFailure({ kind: "unreachable", reason })).toMatchObject({
        failure: { class: "network" },
      });
    }
  });
  it("RCL-24 a refusal's detail rides after its code only when it is a short code", async () => {
    const until = "2026-11-25T10:00:00.000Z";
    expect((await routeFailure(refused(429, "rateLimited", until))).message).toBe(
      `rateLimited:${until}`,
    );
    expect(
      (await routeFailure(refused(400, "badValue", "A long sentence that is not a code, at all!")))
        .message,
    ).toBe("badValue");
  });
  it("RCL-25 the route's detail rides whole beside its code, as data; none when it sent none", async () => {
    const named = "cat: parent → child, other: a → b";
    const failure = await routeFailure(refused(409, "hasRows", named));
    expect(failure.message).toBe("hasRows");
    expect(failureDetail(failure)).toBe(named);
    expect(failureDetail(await routeFailure(refused(409, "hasRows")))).toBeUndefined();
    expect(failureDetail(await routeFailure({ kind: "signedOut" }))).toBeUndefined();
    expect(failureDetail(new Error("hasRows"))).toBeUndefined();
  });
  it("RCL-26 a route's own 400 with a body code is a refusal the accessor reads; a 400 with no code stays malformed (INC-1340)", async () => {
    for (const code of ["badCursor", "badCategory", "badPlace", "badSize"]) {
      const failure = await routeFailure(refused(400, code));
      expect(failure, code).toMatchObject({ failure: { class: "refused", status: 400 } });
      expect(refusalCode(failure), code).toBe(code);
    }
    // Any status below 500 is the route's refusal at that status: the code is read the same way.
    const gone = await routeFailure(refused(404, "unknownPlace"));
    expect(gone).toMatchObject({ failure: { class: "refused", status: 404 } });
    expect(refusalCode(gone)).toBe("unknownPlace");
    // No code: nothing a person's input can answer, so it is malformed and the accessor has none.
    const bare = await routeFailure(refused(400, null));
    expect(bare).toMatchObject({ failure: { class: "malformed", status: 400 } });
    expect(refusalCode(bare)).toBeNull();
    // A body word that is not one code-shaped word is not a refusal's code.
    expect(await routeFailure(refused(400, "bad cursor"))).toMatchObject({
      failure: { class: "malformed" },
    });
    // A server answer carries its code but is not a refusal.
    expect(await routeFailure(refused(503, "unavailable"))).toMatchObject({
      failure: { class: "server", status: 503 },
    });
  });
  it('RCL-27 a route\'s 400 { error: "badShape" } reads as a refusal with its code, and the notice offers it no Retry (INC-1352)', async () => {
    const failure = await routeFailure(refused(400, "badShape"));
    expect(failure).toMatchObject({ failure: { class: "refused", status: 400 } });
    expect(refusalCode(failure)).toBe("badShape");
    await loadFailureReader();
    const reading = failureKind(failure);
    expect(reading.kind).toBe("refused");
    expect(isRetryable(reading.kind)).toBe(false);
    // POSITIVE CONTROL (ruling 1, decision 4): the body the boundary answered before,
    // { error: "bad request" }, reads as malformed — a server-kind reading that offers Retry.
    const sentenceFailure = await routeFailure(refused(400, "bad request"));
    expect(sentenceFailure).toMatchObject({ failure: { class: "malformed", status: 400 } });
    expect(refusalCode(sentenceFailure)).toBeNull();
    const sentence = failureKind(sentenceFailure);
    expect(sentence.kind).toBe("server");
    expect(isRetryable(sentence.kind)).toBe(true);
  });
  it("RCL-10 download saves exact bytes and filename once; refusal saves nothing", async () => {
    const create = vi.fn().mockReturnValue("blob:test");
    const revoke = vi.fn();
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke }));
    const names: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      names.push(this.download);
    });
    fetchMock.mockResolvedValue(new Response("\ufeffkey\r\nvalue\r\n"));
    expect(await downloadRoute("/api/x", "scope-definitions.csv", { auth: "none" })).toMatchObject({
      kind: "answered",
      ok: true,
      payload: null,
      bytes: null,
    });
    expect(names).toEqual(["scope-definitions.csv"]);
    expect(create).toHaveBeenCalledTimes(1);
    expect(Array.from(new Uint8Array(await create.mock.calls[0][0].arrayBuffer()))).toEqual(
      Array.from(new TextEncoder().encode("\ufeffkey\r\nvalue\r\n")),
    );
    expect(revoke).toHaveBeenCalledExactlyOnceWith("blob:test");
    expect(document.querySelector('a[href="blob:test"]')).toBeNull();
    fetchMock.mockResolvedValue(jsonAnswer({ error: "forbidden" }, 403));
    expect(await downloadRoute("/api/x", "no.csv", { auth: "none" })).toMatchObject({
      kind: "answered",
      ok: false,
      status: 403,
      error: "forbidden",
    });
    expect(create).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
  });
  it("RCL-11 a JSON content type with an unparsable body is still answered", async () => {
    fetchMock.mockResolvedValue(
      new Response("not json at all", {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(await callRoute("/api/x", { auth: "none" })).toEqual({
      kind: "answered",
      status: 200,
      ok: true,
      payload: null,
      error: null,
      detail: null,
      headers: expect.any(Headers),
      bytes: null,
    });
    fetchMock.mockResolvedValue(
      new Response("{broken", {
        status: 409,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }),
    );
    expect(await callRoute("/api/x", { auth: "none" })).toEqual({
      kind: "answered",
      status: 409,
      ok: false,
      payload: null,
      error: null,
      detail: null,
      headers: expect.any(Headers),
      bytes: null,
    });
  });
  it("RCL-12 a form body sets no Content-Type and posts by default", async () => {
    const form = new FormData();
    form.set("listingId", "l-1");
    await callRoute("/api/x", { auth: "none", form });
    const init = fetchMock.mock.calls[0][1];
    expect(init.method).toBe("POST");
    expect(init.headers.has("Content-Type")).toBe(false);
    expect(init.headers.get("Accept")).toBe("application/json");
    expect(init.body).toBe(form);
  });
  it("RCL-13 expect bytes keeps an image body and headers; a JSON refusal still parses", async () => {
    const imageBytes = new Uint8Array([137, 80, 78, 71]);
    fetchMock.mockResolvedValue(
      new Response(imageBytes, {
        status: 200,
        headers: { "Content-Type": "image/png", "x-tries-left": "2" },
      }),
    );
    const answer = await callRoute("/api/x", { auth: "none", expect: "bytes" });
    expect(answer.kind).toBe("answered");
    if (answer.kind !== "answered") return;
    expect(answer.headers.get("x-tries-left")).toBe("2");
    expect(answer.payload).toBeNull();
    expect(answer.bytes).not.toBeNull();
    expect(Array.from(new Uint8Array(await answer.bytes!.arrayBuffer()))).toEqual(
      Array.from(imageBytes),
    );
    fetchMock.mockResolvedValue(jsonAnswer({ error: "rateLimited", detail: "60" }, 429));
    const refused = await callRoute("/api/x", { auth: "none", expect: "bytes" });
    expect(refused).toEqual({
      kind: "answered",
      status: 429,
      ok: false,
      payload: { error: "rateLimited", detail: "60" },
      error: "rateLimited",
      detail: "60",
      headers: expect.any(Headers),
      bytes: null,
    });
  });
  it("RCL-14 cache and keepalive reach fetch", async () => {
    await callRoute("/api/x", { auth: "none", cache: "no-cache", keepalive: true });
    const init = fetchMock.mock.calls[0][1];
    expect(init.cache).toBe("no-cache");
    expect(init.keepalive).toBe(true);
    await callRoute("/api/x", { auth: "none" });
    const plain = fetchMock.mock.calls[1][1];
    expect("cache" in plain).toBe(false);
    expect("keepalive" in plain).toBe(false);
  });
});

describe("uploadRoute — the XHR transport", () => {
  type Handler = (() => void) | null;
  class XhrDouble {
    static instances: XhrDouble[] = [];
    upload: { onprogress: ((event: ProgressEvent) => void) | null } = { onprogress: null };
    status = 200;
    responseText = '{"ok":true}';
    responseHeaders = "content-type: application/json\r\n";
    onload: Handler = null;
    onerror: Handler = null;
    ontimeout: Handler = null;
    onabort: Handler = null;
    opened: { method: string; path: string } | null = null;
    headers = new Map<string, string>();
    sent: FormData | null = null;
    aborted = false;
    constructor() {
      XhrDouble.instances.push(this);
    }
    open(method: string, path: string) {
      this.opened = { method, path };
    }
    setRequestHeader(name: string, value: string) {
      this.headers.set(name, value);
    }
    getResponseHeader(name: string) {
      const line = this.responseHeaders
        .split("\r\n")
        .find((row) => row.toLowerCase().startsWith(`${name.toLowerCase()}:`));
      return line ? line.slice(line.indexOf(":") + 1).trim() : null;
    }
    getAllResponseHeaders() {
      return this.responseHeaders;
    }
    abort() {
      this.aborted = true;
    }
    send(form: FormData) {
      this.sent = form;
    }
  }

  beforeEach(() => {
    XhrDouble.instances = [];
    vi.stubGlobal("XMLHttpRequest", XhrDouble);
  });

  const last = () => XhrDouble.instances[XhrDouble.instances.length - 1];

  it("RCL-15 bearer once, progress as (loaded, total), a 200 JSON answer answered", async () => {
    currentSession.mockResolvedValue({ session: { access_token: "test-token" }, failed: false });
    const progress: [number, number][] = [];
    const form = new FormData();
    form.set("photo", new Blob(["x"]), "x.jpg");
    const pending = uploadRoute("/api/upload/photo", form, {
      onProgress: (loaded, total) => progress.push([loaded, total]),
    });
    // The bearer read is async; let it settle so the request is open.
    await new Promise((resolve) => setTimeout(resolve, 0));
    const request = last();
    expect(request.opened).toEqual({ method: "POST", path: "/api/upload/photo" });
    expect(request.headers.get("Authorization")).toBe("Bearer test-token");
    expect(request.headers.get("Accept")).toBe("application/json");
    expect([...request.headers.keys()].filter((k) => k === "Authorization")).toHaveLength(1);
    expect(request.sent).toBe(form);
    request.upload.onprogress?.({
      lengthComputable: true,
      loaded: 50,
      total: 100,
    } as ProgressEvent);
    request.upload.onprogress?.({ lengthComputable: false, loaded: 0, total: 0 } as ProgressEvent);
    request.onload?.();
    expect(progress).toEqual([[50, 100]]);
    const answer = await pending;
    expect(answer).toEqual({
      kind: "answered",
      status: 200,
      ok: true,
      payload: { ok: true },
      error: null,
      detail: null,
      headers: expect.any(Headers),
      bytes: null,
    });
  });
  it("RCL-15b status 0 is unreachable network", async () => {
    const pending = uploadRoute("/api/upload/photo", new FormData(), { auth: "none" });
    const request = last();
    request.status = 0;
    request.onload?.();
    expect(await pending).toEqual({ kind: "unreachable", reason: "network" });
    const failed = uploadRoute("/api/upload/photo", new FormData(), { auth: "none" });
    last().onerror?.();
    expect(await failed).toEqual({ kind: "unreachable", reason: "network" });
  });
  it("RCL-15c timeout and the deadline are unreachable timeout", async () => {
    const timedOut = uploadRoute("/api/upload/photo", new FormData(), { auth: "none" });
    last().ontimeout?.();
    expect(await timedOut).toEqual({ kind: "unreachable", reason: "timeout" });
    vi.useFakeTimers();
    const deadline = uploadRoute("/api/upload/photo", new FormData(), {
      auth: "none",
      timeoutMs: 30,
    });
    await vi.advanceTimersByTimeAsync(30);
    expect(await deadline).toEqual({ kind: "unreachable", reason: "timeout" });
    expect(last().aborted).toBe(true);
  });
  it("RCL-15f an upload that moves is not cut; one that stalls is, as a timeout", async () => {
    vi.useFakeTimers();
    const moving = uploadRoute("/api/upload/photo", new FormData(), { auth: "none" });
    const request = last();
    for (let step = 0; step < 4; step += 1) {
      await vi.advanceTimersByTimeAsync(UPLOAD_STALL_MS - 1);
      request.upload.onprogress?.({
        lengthComputable: true,
        loaded: step,
        total: 9,
      } as ProgressEvent);
    }
    expect(request.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(UPLOAD_STALL_MS);
    expect(await moving).toEqual({ kind: "unreachable", reason: "timeout" });
    expect(request.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });
  it("RCL-15d the caller's abort is unreachable aborted", async () => {
    const caller = new AbortController();
    const pending = uploadRoute("/api/upload/photo", new FormData(), {
      auth: "none",
      signal: caller.signal,
    });
    caller.abort();
    expect(await pending).toEqual({ kind: "unreachable", reason: "aborted" });
    expect(last().aborted).toBe(true);
  });
  it("RCL-15e required without a session is signedOut and nothing opens", async () => {
    expect(await uploadRoute("/api/upload/photo", new FormData())).toEqual({ kind: "signedOut" });
    expect(XhrDouble.instances[0].opened).toBeNull();
    expect(XhrDouble.instances[0].sent).toBeNull();
  });
});

describe("an ended sign-in is reported where the client reads it (INC-1274)", () => {
  const heard: Array<string | null> = [];
  let stop: () => void = () => undefined;
  beforeEach(() => {
    heard.length = 0;
    stop = onEndedSignIn((code) => heard.push(code));
  });
  afterEach(() => stop());

  it("RCL-16 the signed-out answer (no session, nothing sent) is reported once and returned as it was", async () => {
    expect(await callRoute("/api/x")).toEqual({ kind: "signedOut" });
    expect(heard).toEqual(["session_missing"]);
  });
  it("RCL-17 a 401 answer is reported once with the 401 code, and the answer is returned whole", async () => {
    currentSession.mockResolvedValue({ session: { access_token: "t" }, failed: false });
    fetchMock.mockResolvedValue(jsonAnswer({ error: "notSignedIn" }, 401));
    const answer = await callRoute("/api/x");
    expect(answer).toMatchObject({ kind: "answered", status: 401, error: "notSignedIn" });
    expect(heard).toEqual(["401"]);
  });
  it("RCL-18 any other answer (200, 403, 428, 500, unreachable) reports nothing; an optional call with no session is not an ended sign-in", async () => {
    currentSession.mockResolvedValue({ session: { access_token: "t" }, failed: false });
    for (const status of [200, 403, 428, 500]) {
      fetchMock.mockResolvedValue(jsonAnswer({}, status));
      await callRoute("/api/x");
    }
    fetchMock.mockRejectedValue(new TypeError("offline"));
    await callRoute("/api/x");
    currentSession.mockResolvedValue({ session: null, failed: false });
    fetchMock.mockResolvedValue(jsonAnswer({}));
    await callRoute("/api/x", { auth: "optional" });
    expect(heard).toEqual([]);
  });
  it("RCL-19 a download that finds no session, and an upload that finds none, report once each", async () => {
    expect(await downloadRoute("/api/x", "x.csv")).toEqual({ kind: "signedOut" });
    expect(heard).toEqual(["session_missing"]);
    expect(await uploadRoute("/api/upload/photo", new FormData())).toEqual({ kind: "signedOut" });
    expect(heard).toEqual(["session_missing", "session_missing"]);
  });
});
