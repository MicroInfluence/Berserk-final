import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { loadMediaFile } from "@/lib/media-storage";
import { getServeMimeFromKey, isValidServingKey } from "@/lib/media-validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key: segments } = await context.params;
  const fullKey = segments.join("/");

  if (!isValidServingKey(fullKey)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const mime = getServeMimeFromKey(fullKey);
  if (!mime) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const isPrivateReceipt = fullKey.startsWith("receipts/");
  if (isPrivateReceipt) {
    const admin = await requireAdmin();
    if (!admin) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return new NextResponse("Storage unavailable", { status: 503 });
  }

  const bytes = await loadMediaFile(db, fullKey);
  if (!bytes) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const headers = new Headers();
  headers.set("Content-Type", mime);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "no-referrer");

  if (isPrivateReceipt) {
    headers.set("Cache-Control", "private, no-store");
    headers.set("X-Robots-Tag", "noindex, nofollow");
  } else {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  }

  return new NextResponse(new Blob([bytes.buffer as ArrayBuffer], { type: mime }), {
    status: 200,
    headers,
  });
}
