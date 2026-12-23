import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { cleanMultilineText, cleanText, sanitizeSafeUrl, slugify } from "@/lib/sanitize";
import { SEED_NEWS } from "@/lib/seed-data";

const createNewsSchema = z.object({
  title: z.string().min(3).max(160),
  slug: z.string().max(120).optional(),
  excerpt: z.string().min(10).max(320),
  content: z.string().min(10).max(12000),
  category: z.string().min(2).max(40),
  coverImage: z.string().max(500).optional(),
  author: z.string().min(2).max(80),
  featured: z.boolean().optional(),
  status: z.enum(["published", "draft"]).optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ posts: SEED_NEWS });
  }

  const res = await db
    .prepare("SELECT * FROM news_posts ORDER BY published_at DESC, id DESC")
    .all();

  return NextResponse.json({ posts: res.results });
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

  const parsed = createNewsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check all news article fields and try again." }, { status: 400 });
  }

  const title = cleanText(parsed.data.title, 160);
  const slug = slugify(parsed.data.slug && parsed.data.slug.trim() ? parsed.data.slug : title);
  const excerpt = cleanText(parsed.data.excerpt, 320);
  const content = cleanMultilineText(parsed.data.content, 12000);
  const category = cleanText(parsed.data.category, 40);
  const author = cleanText(parsed.data.author, 80);
  const coverImage = parsed.data.coverImage ? sanitizeSafeUrl(parsed.data.coverImage) : null;
  const featured = parsed.data.featured ? 1 : 0;
  const status = parsed.data.status ?? "published";

  if (!slug) {
    return NextResponse.json({ error: "Could not derive a valid article slug." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database binding unavailable." }, { status: 503 });
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO news_posts (slug, title, excerpt, content, category, cover_image, author, featured, status, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(slug, title, excerpt, content, category, coverImage, author, featured, status, now, now, now)
    .run();

  return NextResponse.json({ ok: true, slug }, { status: 201 });
}
