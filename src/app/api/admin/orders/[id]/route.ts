import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getRuntimeAppUrl, sendTransactionalEmail } from "@/lib/email";
import { cleanText } from "@/lib/sanitize";

const patchOrderSchema = z.object({
  status: z.enum(["pending_transfer", "awaiting_verification", "paid", "shipped", "declined"]),
  adminNote: z.string().max(300).optional(),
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
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = patchOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order update payload." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const existing = await db
    .prepare("SELECT order_code, customer_name, customer_email, total_ngn, status FROM orders WHERE id = ?")
    .bind(orderId)
    .first<{ order_code: string; customer_name: string; customer_email: string; total_ngn: number; status: string }>();

  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const adminNote = cleanText(parsed.data.adminNote ?? "", 300) || null;
  const now = new Date().toISOString();

  await db
    .prepare("UPDATE orders SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?")
    .bind(parsed.data.status, adminNote, now, orderId)
    .run();

  if (parsed.data.status === "paid" && existing.status !== "paid") {
    const appUrl = await getRuntimeAppUrl(request);
    await sendTransactionalEmail({
      to: existing.customer_email,
      subject: `Berserk Generation Order Confirmed: ${existing.order_code}`,
      html: `<p>Hi ${existing.customer_name},</p><p>Your bank transfer of <strong>₦${existing.total_ngn.toLocaleString("en-NG")}</strong> for order <strong>${existing.order_code}</strong> has been confirmed.</p><p>Track your order anytime at <a href="${appUrl}/merch/order/${existing.order_code}">${appUrl}/merch/order/${existing.order_code}</a>.</p>`,
    });
  }

  return NextResponse.json({ ok: true });
}
