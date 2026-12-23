import { NextResponse } from "next/server";
import { getCloudflareEnv, getEnvVar } from "@/lib/cloudflare";
import { getRuntimeAppUrl, sendTransactionalEmail } from "@/lib/email";
import { generateMediaKey, validateUploadedFileBytes } from "@/lib/media-validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { cleanText } from "@/lib/sanitize";

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`receipt_upload:${ip}`, 5, 15 * 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many receipt upload attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { code } = await context.params;
  const orderCode = code.trim().toUpperCase();
  if (!/^BG-[A-F0-9]{6}$/.test(orderCode)) {
    return NextResponse.json({ error: "Invalid order code." }, { status: 400 });
  }

  const { db, bucket } = await getCloudflareEnv();
  if (!db || !bucket) {
    return NextResponse.json(
      { error: "Storage or database binding unavailable." },
      { status: 503 }
    );
  }

  const existing = await db
    .prepare("SELECT id, status, total_ngn, customer_name, customer_email FROM orders WHERE order_code = ?")
    .bind(orderCode)
    .first<{ id: number; status: string; total_ngn: number; customer_name: string; customer_email: string }>();

  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (existing.status === "paid" || existing.status === "shipped") {
    return NextResponse.json({ error: "This order has already been verified." }, { status: 409 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("receipt");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Receipt image or PDF is required." }, { status: 400 });
  }

  const transferReference = cleanText(formData.get("transferReference") ?? "", 100) || null;
  const buffer = new Uint8Array(await file.arrayBuffer());
  const validation = validateUploadedFileBytes(buffer, true);

  if (!validation.ok || !validation.ext || !validation.mime) {
    return NextResponse.json({ error: validation.error ?? "Invalid receipt file." }, { status: 400 });
  }

  const key = generateMediaKey("receipts", validation.ext);
  await bucket.put(key, buffer, {
    httpMetadata: {
      contentType: validation.mime,
    },
  });

  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE orders
       SET receipt_key = ?, transfer_reference = ?, status = 'awaiting_verification', updated_at = ?
       WHERE id = ?`
    )
    .bind(key, transferReference, now, existing.id)
    .run();

  const adminEmail = (await getEnvVar("ADMIN_ALERT_EMAIL")) ?? "generationberserk@gmail.com";
  if (adminEmail) {
    const appUrl = await getRuntimeAppUrl(request);
    await sendTransactionalEmail({
      to: adminEmail,
      subject: `Berserk Store: Receipt Uploaded for ${orderCode}`,
      html: `<p>Customer <strong>${existing.customer_name}</strong> uploaded a bank transfer receipt for order <strong>${orderCode}</strong> (₦${existing.total_ngn.toLocaleString("en-NG")}).</p><p><a href="${appUrl}/admin">Review in Admin Dashboard</a></p>`,
    });
  }

  return NextResponse.json({
    ok: true,
    orderCode,
    status: "awaiting_verification",
  });
}
