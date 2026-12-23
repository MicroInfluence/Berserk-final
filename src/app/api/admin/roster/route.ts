import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { cleanText, sanitizeSafeUrl } from "@/lib/sanitize";
import { SEED_ROSTER } from "@/lib/seed-data";

const rosterSchema = z.object({
  name: z.string().min(2).max(120),
  ign: z.string().min(2).max(60),
  category: z.enum(["player", "coach", "creator", "player_coach"]),
  game: z.string().min(2).max(60),
  role: z.string().min(2).max(80),
  quote: z.string().max(240).optional(),
  imageUrl: z.string().max(500).optional(),
  socialUrl: z.string().max(500).optional(),
  sortOrder: z.number().int().min(1).max(999).optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ members: SEED_ROSTER });
  }

  const res = await db
    .prepare("SELECT * FROM roster_members ORDER BY category ASC, sort_order ASC, id ASC")
    .all();

  return NextResponse.json({ members: res.results });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = rosterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid roster member fields." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO roster_members (name, ign, category, game, role, quote, image_url, social_url, sort_order, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    )
    .bind(
      cleanText(parsed.data.name, 120),
      cleanText(parsed.data.ign, 60),
      parsed.data.category,
      cleanText(parsed.data.game, 60),
      cleanText(parsed.data.role, 80),
      cleanText(parsed.data.quote ?? "", 240) || null,
      parsed.data.imageUrl ? sanitizeSafeUrl(parsed.data.imageUrl) : "/images/logo.png",
      parsed.data.socialUrl ? sanitizeSafeUrl(parsed.data.socialUrl) : null,
      parsed.data.sortOrder ?? 100,
      now
    )
    .run();

  return NextResponse.json({ ok: true }, { status: 201 });
}
