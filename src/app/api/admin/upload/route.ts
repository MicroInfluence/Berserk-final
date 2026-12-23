import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { generateMediaKey, validateUploadedFileBytes } from "@/lib/media-validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`admin_upload:${admin.email}:${ip}`, 20, 15 * 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit reached. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { bucket } = await getCloudflareEnv();
  if (!bucket) {
    return NextResponse.json({ error: "R2 storage binding unavailable." }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart payload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validation = validateUploadedFileBytes(bytes, false);
  if (!validation.ok || !validation.ext || !validation.mime) {
    return NextResponse.json({ error: validation.error ?? "Invalid image file." }, { status: 400 });
  }

  const key = generateMediaKey("uploads", validation.ext);
  await bucket.put(key, bytes, {
    httpMetadata: {
      contentType: validation.mime,
    },
  });

  return NextResponse.json({ ok: true, url: `/api/media/${key}` }, { status: 201 });
}
