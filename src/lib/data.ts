import { getCloudflareEnv } from "./cloudflare";
import {
  NewsPost,
  RosterMember,
  SEED_NEWS,
  SEED_ROSTER,
  SEED_TOURNAMENTS,
  TournamentRecord,
} from "./seed-data";

export async function getNewsPosts(limit = 50): Promise<NewsPost[]> {
  const { db } = await getCloudflareEnv();
  if (!db) {
    return SEED_NEWS.slice(0, limit);
  }
  try {
    const res = await db
      .prepare(
        "SELECT * FROM news_posts WHERE status = 'published' ORDER BY featured DESC, published_at DESC LIMIT ?"
      )
      .bind(limit)
      .all<NewsPost>();
    return res.results.length > 0 ? res.results : SEED_NEWS.slice(0, limit);
  } catch {
    return SEED_NEWS.slice(0, limit);
  }
}

export async function getNewsBySlug(slug: string): Promise<NewsPost | null> {
  const { db } = await getCloudflareEnv();
  if (!db) {
    return SEED_NEWS.find((p) => p.slug === slug) ?? null;
  }
  try {
    const row = await db
      .prepare("SELECT * FROM news_posts WHERE slug = ? AND status = 'published'")
      .bind(slug)
      .first<NewsPost>();
    return row ?? SEED_NEWS.find((p) => p.slug === slug) ?? null;
  } catch {
    return SEED_NEWS.find((p) => p.slug === slug) ?? null;
  }
}

export async function getTournaments(): Promise<TournamentRecord[]> {
  const { db } = await getCloudflareEnv();
  if (!db) {
    return SEED_TOURNAMENTS;
  }
  try {
    const res = await db
      .prepare("SELECT * FROM tournaments ORDER BY is_featured DESC, sort_order ASC, id ASC")
      .all<TournamentRecord>();
    return res.results.length > 0 ? res.results : SEED_TOURNAMENTS;
  } catch {
    return SEED_TOURNAMENTS;
  }
}

export async function getRosterMembers(): Promise<RosterMember[]> {
  const { db } = await getCloudflareEnv();
  if (!db) {
    return SEED_ROSTER;
  }
  try {
    const res = await db
      .prepare("SELECT * FROM roster_members WHERE is_active = 1 ORDER BY sort_order ASC, id ASC")
      .all<RosterMember>();
    return res.results.length > 0 ? res.results : SEED_ROSTER;
  } catch {
    return SEED_ROSTER;
  }
}
