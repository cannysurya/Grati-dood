import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { letters } from "@/db/schema";
import { grantRecipientAccess, verifyPin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`pin:${slug}:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const letter = db.select().from(letters).where(eq(letters.slug, slug)).get();
  if (!letter) {
    return NextResponse.json({ error: "Letter not found" }, { status: 404 });
  }

  if (letter.pinHash) {
    const body = await req.json().catch(() => ({}));
    const pin = typeof body.pin === "string" ? body.pin.trim() : "";
    if (!pin || !verifyPin(slug, pin, letter.pinHash)) {
      return NextResponse.json({ error: "Incorrect passphrase" }, { status: 401 });
    }
  }

  await grantRecipientAccess(slug, letter.recipientName);

  if (!letter.viewedAt) {
    db.update(letters)
      .set({ viewedAt: new Date().toISOString() })
      .where(eq(letters.id, letter.id))
      .run();
  }

  return NextResponse.json({ unlocked: true });
}
