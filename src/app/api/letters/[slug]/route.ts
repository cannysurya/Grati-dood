import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { letterPhotos, letters } from "@/db/schema";
import {
  getRecipientSession,
  grantRecipientAccess,
  isAdminAuthenticated,
} from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const letter = db.select().from(letters).where(eq(letters.slug, slug)).get();

  if (!letter) {
    return NextResponse.json({ error: "Letter not found" }, { status: 404 });
  }

  const isAdmin = await isAdminAuthenticated();
  const session = await getRecipientSession();
  const isUnlocked =
    isAdmin ||
    !letter.pinHash ||
    Boolean(session?.unlockedSlugs.includes(slug));

  if (!isUnlocked) {
    return NextResponse.json({
      locked: true,
      slug: letter.slug,
      type: letter.type,
      recipientName: letter.recipientName,
      senderName: letter.senderName,
      themeId: letter.themeId,
    });
  }

  // If no PIN was required and recipient isn't in session yet, grant session automatically
  if (!isAdmin && !letter.pinHash && !session?.unlockedSlugs.includes(slug)) {
    await grantRecipientAccess(slug, letter.recipientName);
  }

  if (!isAdmin && !letter.viewedAt) {
    db.update(letters)
      .set({ viewedAt: new Date().toISOString() })
      .where(eq(letters.id, letter.id))
      .run();
  }

  const photos = db
    .select()
    .from(letterPhotos)
    .where(asc(letterPhotos.sortOrder) && eq(letterPhotos.letterId, letter.id))
    .all()
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const replies = db
    .select()
    .from(letters)
    .where(eq(letters.parentLetterId, letter.id))
    .all()
    .map((r) => ({
      ...r,
      pinHash: undefined,
      photos: db
        .select()
        .from(letterPhotos)
        .where(eq(letterPhotos.letterId, r.id))
        .all()
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));

  return NextResponse.json({
    locked: false,
    letter: {
      ...letter,
      pinHash: undefined,
      hasPin: Boolean(letter.pinHash),
      photos,
    },
    replies,
  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const existing = db.select().from(letters).where(eq(letters.slug, slug)).get();
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  db.delete(letters).where(eq(letters.id, existing.id)).run();
  return NextResponse.json({ deleted: true });
}
