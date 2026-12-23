import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { cleanMultilineText, cleanText, sanitizeSafeUrl } from "@/lib/sanitize";

const updateNewsSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  excerpt: z.string().min(10).max(320).optional(),
  content: z.string().min(10).max(12000).optional(),
  category: z.string().min(2).max(40).optional(),
  coverImage: z.string().max(500).nullable().optional(),
  author: z.string().min(2).max(80).optional(),
  featured: z.boolean().optional(),
  status: z.enum(["published", "draft"]).optional(),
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
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateNewsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid news update payload." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const existing = await db
    .prepare("SELECT * FROM news_posts WHERE id = ?")
    .bind(postId)
    .first<Record<string, unknown>>();

  if (!existing) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE news_posts
       SET title = ?, excerpt = ?, content = ?, category = ?, cover_image = ?, author = ?, featured = ?, status = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      parsed.data.title ? cleanText(parsed.data.title, 160) : existing.title,
      parsed.data.excerpt ? cleanText(parsed.data.excerpt, 320) : existing.excerpt,
      parsed.data.content ? cleanMultilineText(parsed.data.content, 12000) : existing.content,
      parsed.data.category ? cleanText(parsed.data.category, 40) : existing.category,
      parsed.data.coverImage !== undefined
        ? parsed.data.coverImage
          ? sanitizeSafeUrl(parsed.data.coverImage)
          : null
        : existing.cover_image,
      parsed.data.author ? cleanText(parsed.data.author, 80) : existing.author,
      parsed.data.featured !== undefined ? (parsed.data.featured ? 1 : 0) : existing.featured,
      parsed.data.status ?? existing.status,
      now,
      postId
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
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  await db.prepare("DELETE FROM news_posts WHERE id = ?").bind(postId).run();
  return NextResponse.json({ ok: true });
}
