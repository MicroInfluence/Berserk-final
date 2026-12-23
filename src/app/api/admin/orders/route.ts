import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ orders: [] });
  }

  const res = await db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 100")
    .all();

  return NextResponse.json({ orders: res.results });
}
