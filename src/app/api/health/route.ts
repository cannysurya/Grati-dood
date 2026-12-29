import { NextResponse } from "next/server";
import { db } from "@/db";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    db.get(sql`SELECT 1`);
    return NextResponse.json({ ok: true, status: "healthy" });
  } catch {
    return NextResponse.json({ ok: false, status: "unhealthy" }, { status: 500 });
  }
}
