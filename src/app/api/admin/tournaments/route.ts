import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { cleanText, sanitizeSafeUrl } from "@/lib/sanitize";
import { SEED_TOURNAMENTS } from "@/lib/seed-data";

const tournamentSchema = z.object({
  name: z.string().min(2).max(140),
  game: z.string().min(2).max(60),
  placement: z.string().min(2).max(60),
  tier: z.enum(["gold", "silver", "bronze", "finalist"]),
  year: z.string().min(4).max(10),
  prize: z.string().max(60).optional(),
  proofUrl: z.string().max(500).optional(),
  imageUrl: z.string().max(500).optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().min(1).max(999).optional(),
  notes: z.string().max(400).optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ tournaments: SEED_TOURNAMENTS });
  }

  const res = await db
    .prepare("SELECT * FROM tournaments ORDER BY is_featured DESC, sort_order ASC, id ASC")
    .all();

  return NextResponse.json({ tournaments: res.results });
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

  const parsed = tournamentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid tournament fields." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO tournaments (name, game, placement, tier, year, prize, proof_url, image_url, is_featured, sort_order, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      cleanText(parsed.data.name, 140),
      cleanText(parsed.data.game, 60),
      cleanText(parsed.data.placement, 60),
      parsed.data.tier,
      cleanText(parsed.data.year, 10),
      cleanText(parsed.data.prize ?? "", 60) || null,
      parsed.data.proofUrl ? sanitizeSafeUrl(parsed.data.proofUrl) : null,
      parsed.data.imageUrl ? sanitizeSafeUrl(parsed.data.imageUrl) : null,
      parsed.data.isFeatured ? 1 : 0,
      parsed.data.sortOrder ?? 100,
      cleanText(parsed.data.notes ?? "", 400) || null,
      now,
      now
    )
    .run();

  return NextResponse.json({ ok: true }, { status: 201 });
}
