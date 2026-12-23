import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getCloudflareEnv, getEnvVar } from "./cloudflare";

const SESSION_COOKIE_NAME = "bg_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSession {
  email: string;
  name: string;
  exp: number;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function signPayload(payloadB64: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64));
  return toBase64Url(new Uint8Array(signature));
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createAdminToken(email: string, name: string): Promise<string> {
  const secret = await getEnvVar("SESSION_SECRET");
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET is not configured.");
  }
  const payload: AdminSession = {
    email,
    name,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export async function verifyAdminToken(token: string): Promise<AdminSession | null> {
  const secret = await getEnvVar("SESSION_SECRET");
  if (!secret || secret.length < 16) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = await signPayload(payloadB64, secret);
  if (!timingSafeEqualStr(sig, expectedSig)) return null;

  try {
    const json = new TextDecoder().decode(fromBase64Url(payloadB64));
    const parsed = JSON.parse(json) as AdminSession;
    if (!parsed.email || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifyAdminToken(raw);
}

export async function requireAdmin(): Promise<AdminSession | null> {
  return getAdminSession();
}

export function getSessionCookieConfig(token: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function getClearSessionCookieConfig() {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{ ok: boolean; name?: string; email?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const { db } = await getCloudflareEnv();

  if (db) {
    const user = await db
      .prepare("SELECT email, password_hash, name FROM admin_users WHERE lower(email) = ?")
      .bind(normalizedEmail)
      .first<{ email: string; password_hash: string; name: string }>();

    if (user) {
      const valid = await bcrypt.compare(password, user.password_hash);
      return valid ? { ok: true, email: user.email, name: user.name } : { ok: false };
    }
  }

  const envEmail = (await getEnvVar("ADMIN_EMAIL"))?.trim().toLowerCase();
  const envHash = await getEnvVar("ADMIN_PASSWORD_HASH");

  if (!envEmail || !envHash) {
    return { ok: false };
  }

  if (normalizedEmail !== envEmail) {
    return { ok: false };
  }

  const matches = await bcrypt.compare(password, envHash);
  if (!matches) return { ok: false };

  return { ok: true, email: envEmail, name: "Berserk Admin" };
}

export async function updateAdminPassword(
  email: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const verified = await verifyAdminCredentials(email, currentPassword);
  if (!verified.ok) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return { ok: false, error: "Database binding unavailable. Update ADMIN_PASSWORD_HASH secret in Cloudflare." };
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  const now = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO admin_users (email, password_hash, name, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, updated_at = excluded.updated_at`
    )
    .bind(email.trim().toLowerCase(), newHash, verified.name ?? "Berserk Admin", now, now)
    .run();

  return { ok: true };
}
