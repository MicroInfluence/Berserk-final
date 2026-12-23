import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { cleanText, sanitizeSafeUrl } from "@/lib/sanitize";

const patchTournamentSchema = z.object({
  name: z.string().min(2).max(140).optional(),
  game: z.string().min(2).max(60).optional(),
  placement: z.string().min(2).max(60).optional(),
  tier: z.enum(["gold", "silver", "bronze", "finalist"]).optional(),
  year: z.string().min(4).max(10).optional(),
  prize: z.string().max(60).nullable().optional(),
  proofUrl: z.string().max(500).nullable().optional(),
  imageUrl: z.string().max(500).nullable().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().min(1).max(999).optional(),
  notes: z.string().max(400).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const tid = Number(id);
  if (!Number.isInteger(tid) || tid <= 0) {
    return NextResponse.json({ error: "Invalid tournament ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = patchTournamentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update fields." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const existing = await db
    .prepare("SELECT * FROM tournaments WHERE id = ?")
    .bind(tid)
    .first<Record<string, unknown>>();

  if (!existing) {
    return NextResponse.json({ error: "Tournament not found." }, { status: 404 });
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE tournaments
       SET name = ?, game = ?, placement = ?, tier = ?, year = ?, prize = ?, proof_url = ?, image_url = ?, is_featured = ?, sort_order = ?, notes = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      parsed.data.name ? cleanText(parsed.data.name, 140) : existing.name,
      parsed.data.game ? cleanText(parsed.data.game, 60) : existing.game,
      parsed.data.placement ? cleanText(parsed.data.placement, 60) : existing.placement,
      parsed.data.tier ?? existing.tier,
      parsed.data.year ? cleanText(parsed.data.year, 10) : existing.year,
      parsed.data.prize !== undefined ? (parsed.data.prize ? cleanText(parsed.data.prize, 60) : null) : existing.prize,
      parsed.data.proofUrl !== undefined
        ? parsed.data.proofUrl
          ? sanitizeSafeUrl(parsed.data.proofUrl)
          : null
        : existing.proof_url,
      parsed.data.imageUrl !== undefined
        ? parsed.data.imageUrl
          ? sanitizeSafeUrl(parsed.data.imageUrl)
          : null
        : existing.image_url,
      parsed.data.isFeatured !== undefined ? (parsed.data.isFeatured ? 1 : 0) : existing.is_featured,
      parsed.data.sortOrder ?? existing.sort_order,
      parsed.data.notes !== undefined ? (parsed.data.notes ? cleanText(parsed.data.notes, 400) : null) : existing.notes,
      now,
      tid
    )
    .run();

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const tid = Number(id);
  if (!Number.isInteger(tid) || tid <= 0) {
    return NextResponse.json({ error: "Invalid tournament ID." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  await db.prepare("DELETE FROM tournaments WHERE id = ?").bind(tid).run();
  return NextResponse.json({ ok: true });
}
