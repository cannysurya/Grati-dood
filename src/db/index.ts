import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, "app.db");

const globalForDb = globalThis as unknown as {
  sqlite?: Database.Database;
};

const sqlite = globalForDb.sqlite ?? new Database(DB_PATH);
if (!globalForDb.sqlite) {
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS letters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL DEFAULT 'gratitude',
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sign_off TEXT NOT NULL DEFAULT 'With warmth,',
      recipient_name TEXT NOT NULL,
      theme_id TEXT NOT NULL DEFAULT 'aurora-pop',
      font_id TEXT NOT NULL DEFAULT 'sans',
      effect_id TEXT NOT NULL DEFAULT 'confetti',
      pin_hash TEXT,
      is_reply INTEGER NOT NULL DEFAULT 0,
      parent_letter_id INTEGER,
      viewed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS letter_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      letter_id INTEGER NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
      file_path TEXT NOT NULL,
      caption TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS wall_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visibility TEXT NOT NULL DEFAULT 'public',
      author_name TEXT,
      is_anonymous INTEGER NOT NULL DEFAULT 0,
      message TEXT NOT NULL,
      theme_id TEXT NOT NULL DEFAULT 'pastel-bloom',
      recipient_slug TEXT,
      approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  const cols = sqlite.prepare("PRAGMA table_info(letters)").all() as { name: string }[];
  if (!cols.some((c) => c.name === "sign_off")) {
    sqlite.exec("ALTER TABLE letters ADD COLUMN sign_off TEXT NOT NULL DEFAULT 'With warmth,'");
  }

  globalForDb.sqlite = sqlite;
}

export const db = drizzle(sqlite, { schema });
export { DATA_DIR };
