import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { cleanText, sanitizeSafeUrl } from "@/lib/sanitize";

const patchRosterSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  ign: z.string().min(2).max(60).optional(),
  category: z.enum(["player", "coach", "creator", "player_coach"]).optional(),
  game: z.string().min(2).max(60).optional(),
  role: z.string().min(2).max(80).optional(),
  quote: z.string().max(240).nullable().optional(),
  imageUrl: z.string().max(500).nullable().optional(),
  socialUrl: z.string().max(500).nullable().optional(),
  sortOrder: z.number().int().min(1).max(999).optional(),
  isActive: z.boolean().optional(),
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
  const memberId = Number(id);
  if (!Number.isInteger(memberId) || memberId <= 0) {
    return NextResponse.json({ error: "Invalid member ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = patchRosterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid roster update payload." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const existing = await db
    .prepare("SELECT * FROM roster_members WHERE id = ?")
    .bind(memberId)
    .first<Record<string, unknown>>();

  if (!existing) {
    return NextResponse.json({ error: "Roster member not found." }, { status: 404 });
  }

  await db
    .prepare(
      `UPDATE roster_members
       SET name = ?, ign = ?, category = ?, game = ?, role = ?, quote = ?, image_url = ?, social_url = ?, sort_order = ?, is_active = ?
       WHERE id = ?`
    )
    .bind(
      parsed.data.name ? cleanText(parsed.data.name, 120) : existing.name,
      parsed.data.ign ? cleanText(parsed.data.ign, 60) : existing.ign,
      parsed.data.category ?? existing.category,
      parsed.data.game ? cleanText(parsed.data.game, 60) : existing.game,
      parsed.data.role ? cleanText(parsed.data.role, 80) : existing.role,
      parsed.data.quote !== undefined ? (parsed.data.quote ? cleanText(parsed.data.quote, 240) : null) : existing.quote,
      parsed.data.imageUrl !== undefined
        ? parsed.data.imageUrl
          ? sanitizeSafeUrl(parsed.data.imageUrl)
          : "/images/logo.png"
        : existing.image_url,
      parsed.data.socialUrl !== undefined
        ? parsed.data.socialUrl
          ? sanitizeSafeUrl(parsed.data.socialUrl)
          : null
        : existing.social_url,
      parsed.data.sortOrder ?? existing.sort_order,
      parsed.data.isActive !== undefined ? (parsed.data.isActive ? 1 : 0) : existing.is_active,
      memberId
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
  const memberId = Number(id);
  if (!Number.isInteger(memberId) || memberId <= 0) {
    return NextResponse.json({ error: "Invalid member ID." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  await db.prepare("DELETE FROM roster_members WHERE id = ?").bind(memberId).run();
  return NextResponse.json({ ok: true });
}
