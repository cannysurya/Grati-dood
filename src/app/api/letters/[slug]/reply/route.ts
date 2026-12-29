import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { letterPhotos, letters } from "@/db/schema";
import {
  generateSlug,
  getRecipientSession,
  isAdminAuthenticated,
} from "@/lib/auth";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const parent = db.select().from(letters).where(eq(letters.slug, slug)).get();

  if (!parent) {
    return NextResponse.json({ error: "Original letter not found" }, { status: 404 });
  }

  const isAdmin = await isAdminAuthenticated();
  const session = await getRecipientSession();
  const canReply =
    isAdmin ||
    !parent.pinHash ||
    Boolean(session?.unlockedSlugs.includes(slug));

  if (!canReply) {
    return NextResponse.json({ error: "Unlock the letter first" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const message = typeof body.body === "string" ? body.body.trim() : "";
  const senderName =
    typeof body.senderName === "string" && body.senderName.trim()
      ? body.senderName.trim()
      : parent.recipientName;
  const signOff =
    typeof body.signOff === "string" && body.signOff.trim()
      ? body.signOff.trim()
      : "With warmth,";

  if (!title || !message) {
    return NextResponse.json(
      { error: "Title and message are required" },
      { status: 400 }
    );
  }

  const replySlug = generateSlug();
  const now = new Date().toISOString();

  const inserted = db
    .insert(letters)
    .values({
      slug: replySlug,
      type: ["gratitude", "new_year", "festival"].includes(body.type)
        ? body.type
        : parent.type,
      title,
      body: message,
      senderName,
      signOff,
      recipientName: parent.senderName,
      themeId: typeof body.themeId === "string" ? body.themeId : parent.themeId,
      fontId: typeof body.fontId === "string" ? body.fontId : parent.fontId,
      effectId: typeof body.effectId === "string" ? body.effectId : "hearts",
      pinHash: null,
      isReply: true,
      parentLetterId: parent.id,
      createdAt: now,
    })
    .returning()
    .get();

  const photos = Array.isArray(body.photos) ? body.photos : [];
  photos.slice(0, 4).forEach((photo: { url?: string; caption?: string }, idx: number) => {
    if (typeof photo?.url === "string" && photo.url.startsWith("/api/uploads/")) {
      db.insert(letterPhotos)
        .values({
          letterId: inserted.id,
          filePath: photo.url,
          caption: typeof photo.caption === "string" ? photo.caption.trim() : null,
          sortOrder: idx,
        })
        .run();
    }
  });

  const savedPhotos = db
    .select()
    .from(letterPhotos)
    .where(eq(letterPhotos.letterId, inserted.id))
    .all();

  return NextResponse.json(
    {
      reply: {
        ...inserted,
        pinHash: undefined,
        photos: savedPhotos,
      },
    },
    { status: 201 }
  );
}
