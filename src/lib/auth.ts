import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "@/db";

const ADMIN_COOKIE = "gl_admin_session";
const RECIPIENT_COOKIE = "gl_recipient_session";

function getJwtSecret(): Uint8Array {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return new TextEncoder().encode(process.env.AUTH_SECRET);
  }
  const secretFile = path.join(DATA_DIR, ".auth_secret");
  if (fs.existsSync(secretFile)) {
    const saved = fs.readFileSync(secretFile, "utf8").trim();
    if (saved.length >= 16) {
      return new TextEncoder().encode(saved);
    }
  }
  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(secretFile, generated, { mode: 0o600 });
  return new TextEncoder().encode(generated);
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "gratitude-admin";
}

export function hashPin(slug: string, pin: string): string {
  return crypto
    .createHash("sha256")
    .update(`${slug}:${pin.trim()}`)
    .digest("hex");
}

export function verifyPin(slug: string, pin: string, pinHash: string): boolean {
  const computed = hashPin(slug, pin);
  return crypto.timingSafeEqual(
    Buffer.from(computed, "hex"),
    Buffer.from(pinHash, "hex")
  );
}

export function generateSlug(): string {
  return crypto.randomBytes(9).toString("base64url");
}

export interface RecipientSession {
  unlockedSlugs: string[];
  recipientName: string;
  activeSlug: string;
}

export async function createAdminToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    if (!token) return false;
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function setAdminCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearAdminCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

export async function getRecipientSession(): Promise<RecipientSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(RECIPIENT_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      payload.role !== "recipient" ||
      !Array.isArray(payload.unlockedSlugs) ||
      typeof payload.recipientName !== "string" ||
      typeof payload.activeSlug !== "string"
    ) {
      return null;
    }
    return {
      unlockedSlugs: payload.unlockedSlugs as string[],
      recipientName: payload.recipientName,
      activeSlug: payload.activeSlug,
    };
  } catch {
    return null;
  }
}

export async function grantRecipientAccess(slug: string, recipientName: string) {
  const existing = await getRecipientSession();
  const unlockedSlugs = Array.from(
    new Set([...(existing?.unlockedSlugs ?? []), slug])
  );
  const token = await new SignJWT({
    role: "recipient",
    unlockedSlugs,
    recipientName,
    activeSlug: slug,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("60d")
    .sign(getJwtSecret());

  const cookieStore = await cookies();
  cookieStore.set(RECIPIENT_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
}
