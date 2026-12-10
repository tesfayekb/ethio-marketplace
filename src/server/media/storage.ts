import { upstream } from "@/server/upstream";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

/**
 * U6-B1 — THE STORAGE ADAPTER (DEC-075).
 *
 * ONE PARTITION TODAY, A COPY TOMORROW. Every object key begins with its
 * PARTITION segment:
 *
 *     <partition>/<user_id>/<listing_id>/<photo_id>/<variant>.<ext>
 *
 * so moving a partition to another provider is a copy of one prefix and a
 * configuration change, never a migration of the database. The database stores
 * `{ partition, key }` per variant and NEVER a URL (anti-pattern): a URL is a
 * rendering of the target, computed by `publicUrl` at read time.
 *
 * TWO PROVIDERS. `supabase` (today's default, the private `listing-photos`
 * bucket written by the service client) and `r2` (Cloudflare R2 through its S3
 * API, signed in-house with AWS SigV4 — WebCrypto only, no SDK, no dependency).
 * Every environment name is read INSIDE the call, never at module scope and
 * never through `VITE_` (F1).
 *
 * NOTE — the bucket's owner-read policy keys on `(storage.foldername(name))[1]
 * = auth.uid()`, which the partition-first key law no longer satisfies. That is
 * deliberate and harmless: the route writes and deletes as the service role, and
 * public reads are governed by the `exif_stripped AND status = 'active'` policy
 * that matches on the stored path, not on the prefix.
 */

/**
 * C2b (Part A) — a partition is the registry's string (`markets.storage_partition`, read by
 * `market_partition`, src/server/media/market-partition.ts): the shape its column checks, never a
 * closed list in code. The storage adapter is the only code that names one (CF-MARKETS).
 */
export type Partition = string;

/** `markets.storage_partition`'s own check: a lower-case word of 2 to 32 characters. */
export const PARTITION_SHAPE = /^[a-z][a-z0-9-]{1,31}$/;

export function isPartition(value: unknown): value is Partition {
  return typeof value === "string" && PARTITION_SHAPE.test(value);
}

export type MediaProvider = "supabase" | "r2";

export interface StorageTarget {
  provider: MediaProvider;
  bucket: string;
  publicBase: string;
}

export interface ObjectRef {
  partition: Partition;
  key: string;
}

function serverEnv(name: string): string {
  return process.env[name] ?? "";
}

export function storageTargetFor(partition: Partition): StorageTarget {
  if (!isPartition(partition)) throw new Error("storage: a partition outside the registry's shape");
  const provider = serverEnv("MEDIA_PROVIDER").trim() === "r2" ? "r2" : "supabase";
  if (provider === "r2") {
    return {
      provider,
      bucket: serverEnv("R2_BUCKET").trim() || "listing-photos",
      publicBase: serverEnv("R2_PUBLIC_BASE").trim(),
    };
  }
  return {
    provider,
    bucket: serverEnv("MEDIA_BUCKET").trim() || "listing-photos",
    publicBase:
      serverEnv("MEDIA_PUBLIC_BASE").trim() ||
      `${serverEnv("SUPABASE_URL").replace(/\/$/, "")}/storage/v1/object/public/${
        serverEnv("MEDIA_BUCKET").trim() || "listing-photos"
      }`,
  };
  // `partition` is the key's first segment, not a separate target — yet. When a
  // second partition arrives it selects its own env prefix here.
}

export function objectKey(
  partition: Partition,
  userId: string,
  listingId: string,
  photoId: string,
  variant: string,
  ext: string,
): string {
  return `${partition}/${userId}/${listingId}/${photoId}/${variant}.${ext}`;
}

/**
 * Every `{ partition, key }` a photo row's `paths` carries, with its legacy
 * `storage_path`, deduplicated: what deleting the photo must delete. Shared by
 * the photo's own route (Remove) and the upload route (D154 B2: a photo edited
 * in the editor replaces the old one, whose objects then go).
 */
export function objectRefsOf(paths: unknown, storagePath: unknown): ObjectRef[] {
  const refs = new Map<string, ObjectRef>();
  if (paths !== null && typeof paths === "object" && !Array.isArray(paths)) {
    for (const value of Object.values(paths as Record<string, unknown>)) {
      if (value === null || typeof value !== "object") continue;
      const row = value as Record<string, unknown>;
      const key = typeof row["key"] === "string" ? row["key"] : "";
      if (key === "") continue;
      const partition: Partition =
        typeof row["partition"] === "string" ? row["partition"] : "default";
      refs.set(key, { partition, key });
    }
  }
  if (typeof storagePath === "string" && storagePath !== "" && !refs.has(storagePath)) {
    refs.set(storagePath, { partition: "default", key: storagePath });
  }
  return [...refs.values()];
}

export function publicUrl(partition: Partition, key: string): string {
  const target = storageTargetFor(partition);
  return `${target.publicBase.replace(/\/$/, "")}/${key}`;
}

/**
 * INC-588 / D151 — READ LINKS THAT EXPIRE. The `supabase` provider's bucket is
 * private, so a reader gets a link signed by the service client that works for
 * `seconds` and then stops. Callers sign only rows the CALLER could already read
 * (src/server/media/links.ts). R2 has no signer here yet: its links are its
 * public base, and none when that base is not set. A key the provider could not
 * sign is left out, never guessed (F4).
 */
export async function readLinks(
  service: SupabaseClient<Database>,
  partition: Partition,
  keys: string[],
  seconds: number,
): Promise<Map<string, string>> {
  const links = new Map<string, string>();
  if (keys.length === 0) return links;
  const target = storageTargetFor(partition);
  if (target.provider === "r2") {
    if (target.publicBase === "") return links;
    for (const key of keys) links.set(key, publicUrl(partition, key));
    return links;
  }
  const { data, error } = await service.storage.from(target.bucket).createSignedUrls(keys, seconds);
  if (error) throw new Error(`storage sign: ${error.message}`);
  for (const entry of data ?? []) {
    if (entry.error === null && typeof entry.path === "string" && entry.signedUrl) {
      links.set(entry.path, entry.signedUrl);
    }
  }
  return links;
}

/* ------------------------------ AWS SigV4 (R2) ---------------------------- */

const encoder = new TextEncoder();

async function sha256Hex(bytes: Uint8Array | string): Promise<string> {
  const data = typeof bytes === "string" ? encoder.encode(bytes) : bytes;
  const digest = await crypto.subtle.digest("SHA-256", data as unknown as ArrayBuffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hmac(key: Uint8Array, message: string): Promise<Uint8Array> {
  const imported = await crypto.subtle.importKey(
    "raw",
    key as unknown as ArrayBuffer,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    imported,
    encoder.encode(message) as unknown as ArrayBuffer,
  );
  return new Uint8Array(signature);
}

function hex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** One signed S3 request against R2. `auto` is R2's only region. */
async function r2Request(
  method: "PUT" | "DELETE" | "GET",
  key: string,
  body: Uint8Array | null,
  contentType: string | null,
): Promise<Response> {
  const account = serverEnv("R2_ACCOUNT_ID").trim();
  const accessKey = serverEnv("R2_ACCESS_KEY_ID").trim();
  const secret = serverEnv("R2_SECRET_ACCESS_KEY").trim();
  const bucket = serverEnv("R2_BUCKET").trim() || "listing-photos";
  if (account === "" || accessKey === "" || secret === "") {
    throw new Error("r2 storage env missing");
  }

  const host = `${account}.r2.cloudflarestorage.com`;
  const path = `/${bucket}/${key.split("/").map(encodeURIComponent).join("/")}`;
  const now = new Date();
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const day = stamp.slice(0, 8);
  const payloadHash = await sha256Hex(body ?? "");

  const headers: Record<string, string> = {
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": stamp,
  };
  if (contentType !== null) headers["content-type"] = contentType;

  const signedNames = Object.keys(headers).sort();
  const canonicalHeaders = signedNames.map((name) => `${name}:${headers[name]}\n`).join("");
  const signedHeaders = signedNames.join(";");
  const canonicalRequest = [method, path, "", canonicalHeaders, signedHeaders, payloadHash].join(
    "\n",
  );

  const scope = `${day}/auto/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", stamp, scope, await sha256Hex(canonicalRequest)].join(
    "\n",
  );

  let signingKey = await hmac(encoder.encode(`AWS4${secret}`), day);
  signingKey = await hmac(signingKey, "auto");
  signingKey = await hmac(signingKey, "s3");
  signingKey = await hmac(signingKey, "aws4_request");
  const signature = hex(await hmac(signingKey, stringToSign));

  // Foundations turn 4 — a deadline; the label names the method, never the key or URL.
  return await upstream(
    `https://${host}${path}`,
    {
      method,
      headers: {
        ...headers,
        Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
      },
      ...(body === null ? {} : { body: body as unknown as BodyInit }),
    },
    { timeoutMs: 15_000, label: `r2 ${method}` },
  );
}

/* -------------------------------- operations ------------------------------ */

type ServiceClient = SupabaseClient<Database>;

export async function putObject(
  service: ServiceClient,
  partition: Partition,
  key: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<void> {
  const target = storageTargetFor(partition);
  if (target.provider === "r2") {
    const response = await r2Request("PUT", key, bytes, contentType);
    if (!response.ok) throw new Error(`r2 put ${key}: ${response.status}`);
    return;
  }
  const { error } = await service.storage
    .from(target.bucket)
    .upload(key, bytes as unknown as ArrayBuffer, { contentType, upsert: true });
  if (error) throw new Error(`storage put ${key}: ${error.message}`);
}

export async function deleteObject(
  service: ServiceClient,
  partition: Partition,
  key: string,
): Promise<void> {
  const target = storageTargetFor(partition);
  if (target.provider === "r2") {
    const response = await r2Request("DELETE", key, null, null);
    // 404 is success for a delete: the object is not there either way.
    if (!response.ok && response.status !== 404) {
      throw new Error(`r2 delete ${key}: ${response.status}`);
    }
    return;
  }
  const { error } = await service.storage.from(target.bucket).remove([key]);
  if (error) throw new Error(`storage delete ${key}: ${error.message}`);
}

/**
 * Cursor stage 2 B6 (DEC-611) — THE ONE SERVER READ OF A STORED OBJECT'S BYTES. The second judge reads a
 * doubted photo's card variant through it; nothing else in src/ reads stored bytes (the census
 * scripts/conformance/storage-reads.test.ts). The ceiling is checked on the declared length before the
 * body is kept and again on the bytes; the call has a deadline; every failure is typed, never a stand-in.
 */
export type ObjectRead =
  | { ok: true; bytes: Uint8Array; contentType: string }
  | { ok: false; reason: "missing" | "tooLarge" | "unavailable"; detail?: string };

/**
 * INC-1565 — the NAME of a thrown error, for a log line: a network failure (`TypeError`), a deadline
 * (`AbortError`, `TimeoutError`) and a signing failure read apart. The name alone and only in letters:
 * never the error's message, which can hold a signed address or a key.
 */
export function thrownName(error: unknown): string {
  const name: unknown =
    typeof error === "object" && error !== null && "name" in error ? error.name : "";
  return typeof name === "string" && /^[A-Za-z]{1,40}$/.test(name) ? name : "Error";
}

/** The deadline of one read, the same as an R2 request's. */
export const READ_DEADLINE_MS = 15_000;

function withinCeiling(declared: string | null, maxBytes: number): boolean {
  if (declared === null) return true;
  const size = Number(declared);
  return Number.isFinite(size) && size <= maxBytes;
}

/** What `readObject` needs of the service client: one download (a test's fake satisfies it with no cast). */
export interface StorageDownload {
  storage: {
    from(bucket: string): {
      download(key: string): Promise<{ data: Blob | null; error: { message: string } | null }>;
    };
  };
}

export async function readObject(
  service: StorageDownload,
  partition: Partition,
  key: string,
  maxBytes: number,
): Promise<ObjectRead> {
  if (!isPartition(partition) || key === "") return { ok: false, reason: "missing" };
  const target = storageTargetFor(partition);
  try {
    if (target.provider === "r2") {
      const response = await r2Request("GET", key, null, null);
      if (response.status === 404) return { ok: false, reason: "missing" };
      if (!response.ok) return { ok: false, reason: "unavailable" };
      if (!withinCeiling(response.headers.get("content-length"), maxBytes)) {
        return { ok: false, reason: "tooLarge" };
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength > maxBytes) return { ok: false, reason: "tooLarge" };
      return { ok: true, bytes, contentType: response.headers.get("content-type") ?? "" };
    }
    let handle: ReturnType<typeof setTimeout> | undefined;
    const timer = new Promise<"late">((resolve) => {
      handle = setTimeout(() => resolve("late"), READ_DEADLINE_MS);
    });
    const answer = await Promise.race([
      service.storage.from(target.bucket).download(key),
      timer,
    ]).finally(() => clearTimeout(handle));
    if (answer === "late") return { ok: false, reason: "unavailable" };
    // A failed call is unavailable, never read by its words (CF-REFUSAL-1); the job tries again.
    if (answer.error !== null || answer.data === null) return { ok: false, reason: "unavailable" };
    if (answer.data.size > maxBytes) return { ok: false, reason: "tooLarge" };
    const bytes = new Uint8Array(await answer.data.arrayBuffer());
    if (bytes.byteLength > maxBytes) return { ok: false, reason: "tooLarge" };
    return { ok: true, bytes, contentType: answer.data.type };
  } catch (error) {
    return { ok: false, reason: "unavailable", detail: thrownName(error) };
  }
}
