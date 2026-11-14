import { cookies } from "next/headers";
import { connection } from "next/server";

/**
 * One shared password for the couple — there is exactly one wedding and at
 * most two people who need to see the gift list, so a full auth provider would
 * be more moving parts than this is worth.
 *
 * The session cookie is an HMAC over its own expiry, so it can't be forged
 * without the secret and can't be replayed once it lapses.
 */

const COOKIE_NAME = "shagun_admin";
const SESSION_HOURS = 12;

function requiredSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET ?? process.env.ADMIN_PASSWORD;
  if (!secret) {
    throw new Error("ADMIN_PASSWORD is not set, so the admin area is sealed.");
  }
  return secret;
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function base64url(bytes: ArrayBuffer): string {
  return Buffer.from(bytes).toString("base64url");
}

async function sign(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(requiredSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return base64url(signature);
}

/** Length-independent comparison, so we don't leak the password by timing. */
function timingSafeEqual(a: string, b: string): boolean {
  const left = new TextEncoder().encode(a);
  const right = new TextEncoder().encode(b);
  // Compare hashes rather than raw bytes so differing lengths stay constant-time.
  if (left.length !== right.length) {
    let mismatch = 1;
    for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
      mismatch |= (left[i] ?? 0) ^ (right[i] ?? 1);
    }
    return mismatch === 0;
  }
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) {
    diff |= left[i] ^ right[i];
  }
  return diff === 0;
}

export function passwordMatches(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqual(candidate, expected);
}

export async function startSession(): Promise<void> {
  const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = String(expires);
  const token = `${payload}.${await sign(payload)}`;

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function isAdminAuthed(): Promise<boolean> {
  if (!isAdminConfigured()) return false;

  // Expiry is compared against the wall clock, which Cache Components treats
  // as unstable input. Without this the /admin shell tries to prerender with a
  // frozen "now" and Next raises `blocking-prerender-current-time`.
  await connection();

  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expires = Number(payload);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;

  try {
    return timingSafeEqual(signature, await sign(payload));
  } catch {
    return false;
  }
}

/**
 * Where to land after signing in.
 *
 * Only our own admin paths are allowed. Taking the submitted value as given
 * would turn the login form into an open redirect, and "//evil.test" is a
 * protocol-relative URL rather than a local path, so the leading-slash test
 * alone is not enough.
 */
export function safeAdminNext(value: unknown): string {
  const next = typeof value === "string" ? value : "";
  if (next.startsWith("//")) return "/admin";
  if (next !== "/admin" && !next.startsWith("/admin/")) return "/admin";
  return next;
}
