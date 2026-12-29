import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const letters = sqliteTable("letters", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  type: text("type").notNull().default("gratitude"), // 'gratitude' | 'new_year' | 'festival'
  title: text("title").notNull(),
  body: text("body").notNull(),
  senderName: text("sender_name").notNull(),
  signOff: text("sign_off").notNull().default("With warmth,"),
  recipientName: text("recipient_name").notNull(),
  themeId: text("theme_id").notNull().default("aurora-pop"),
  fontId: text("font_id").notNull().default("sans"),
  effectId: text("effect_id").notNull().default("confetti"),
  pinHash: text("pin_hash"), // Optional 4-digit PIN (hashed)
  isReply: integer("is_reply", { mode: "boolean" }).notNull().default(false),
  parentLetterId: integer("parent_letter_id"),
  viewedAt: text("viewed_at"),
  createdAt: text("created_at").notNull(),
});

export const letterPhotos = sqliteTable("letter_photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  letterId: integer("letter_id")
    .notNull()
    .references(() => letters.id, { onDelete: "cascade" }),
  filePath: text("file_path").notNull(),
  caption: text("caption"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const wallPosts = sqliteTable("wall_posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  visibility: text("visibility").notNull().default("public"), // 'public' | 'private'
  authorName: text("author_name"),
  isAnonymous: integer("is_anonymous", { mode: "boolean" }).notNull().default(false),
  message: text("message").notNull(),
  themeId: text("theme_id").notNull().default("pastel-bloom"),
  recipientSlug: text("recipient_slug"), // Tracks which authenticated recipient posted
  approved: integer("approved", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
});

export type Letter = typeof letters.$inferSelect;
export type NewLetter = typeof letters.$inferInsert;
export type LetterPhoto = typeof letterPhotos.$inferSelect;
export type WallPost = typeof wallPosts.$inferSelect;
