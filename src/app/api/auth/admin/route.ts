import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import {
  clearAdminCookie,
  createAdminToken,
  getAdminPassword,
  isAdminAuthenticated,
  setAdminCookie,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`admin:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const password = typeof body.password === "string" ? body.password : "";
  const expected = getAdminPassword();

  const a = crypto.createHash("sha256").update(password).digest();
  const b = crypto.createHash("sha256").update(expected).digest();

  if (!crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Invalid passphrase" }, { status: 401 });
  }

  const token = await createAdminToken();
  await setAdminCookie(token);
  return NextResponse.json({ authenticated: true });
}

export async function DELETE() {
  await clearAdminCookie();
  return NextResponse.json({ authenticated: false });
}
