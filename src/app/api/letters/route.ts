import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { letterPhotos, letters } from "@/db/schema";
import { generateSlug, hashPin, isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allLetters = db
    .select()
    .from(letters)
    .orderBy(desc(letters.createdAt))
    .all();

  const allPhotos = db.select().from(letterPhotos).all();
  const photosByLetter = new Map<number, typeof allPhotos>();
  for (const p of allPhotos) {
    const arr = photosByLetter.get(p.letterId) ?? [];
    arr.push(p);
    photosByLetter.set(p.letterId, arr);
  }

  const result = allLetters.map((l) => ({
    ...l,
    hasPin: Boolean(l.pinHash),
    pinHash: undefined,
    photos: (photosByLetter.get(l.id) ?? []).sort(
      (a, b) => a.sortOrder - b.sortOrder
    ),
  }));

  return NextResponse.json({ letters: result });
}

export async function POST(req: NextRequest) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      : process.env.DEFAULT_SENDER_NAME || "Surya";
  const signOff =
    typeof body.signOff === "string" && body.signOff.trim()
      ? body.signOff.trim()
      : "With warmth,";
  const recipientName =
    typeof body.recipientName === "string" ? body.recipientName.trim() : "";

  if (!title || !message || !recipientName) {
    return NextResponse.json(
      { error: "Title, recipient name, and message are required" },
      { status: 400 }
    );
  }

  const slug = generateSlug();
  const pin = typeof body.pin === "string" ? body.pin.trim() : "";
  const pinHash = pin ? hashPin(slug, pin) : null;
  const now = new Date().toISOString();

  const inserted = db
    .insert(letters)
    .values({
      slug,
      type: ["gratitude", "new_year", "festival"].includes(body.type)
        ? body.type
        : "gratitude",
      title,
      body: message,
      senderName,
      signOff,
      recipientName,
      themeId: typeof body.themeId === "string" ? body.themeId : "aurora-pop",
      fontId: typeof body.fontId === "string" ? body.fontId : "sans",
      effectId: typeof body.effectId === "string" ? body.effectId : "confetti",
      pinHash,
      isReply: false,
      createdAt: now,
    })
    .returning()
    .get();

  const photos = Array.isArray(body.photos) ? body.photos : [];
  photos.slice(0, 6).forEach((photo: { url?: string; caption?: string }, idx: number) => {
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
      letter: {
        ...inserted,
        hasPin: Boolean(inserted.pinHash),
        pinHash: undefined,
        photos: savedPhotos,
      },
    },
    { status: 201 }
  );
}
