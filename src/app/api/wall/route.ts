import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { wallPosts } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const publicPosts = db
    .select()
    .from(wallPosts)
    .where(eq(wallPosts.visibility, "public"))
    .orderBy(desc(wallPosts.createdAt))
    .all();

  const privatePosts = db
    .select()
    .from(wallPosts)
    .where(eq(wallPosts.visibility, "private"))
    .orderBy(desc(wallPosts.createdAt))
    .all();

  return NextResponse.json({
    publicPosts,
    privatePosts,
    canPost: true,
    recipientName: null,
    isAdmin: true,
  });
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

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1000) {
    return NextResponse.json(
      { error: "Message is required (max 1000 characters)" },
      { status: 400 }
    );
  }

  const visibility = body.visibility === "private" ? "private" : "public";
  const isAnonymous = Boolean(body.isAnonymous);
  const providedName =
    typeof body.authorName === "string" ? body.authorName.trim() : "";
  const authorName = isAnonymous ? null : providedName || "A Friend";

  const post = db
    .insert(wallPosts)
    .values({
      visibility,
      authorName,
      isAnonymous,
      message,
      themeId: typeof body.themeId === "string" ? body.themeId : "pastel-bloom",
      recipientSlug: "admin",
      approved: true,
      createdAt: new Date().toISOString(),
    })
    .returning()
    .get();

  return NextResponse.json({ post }, { status: 201 });
}
