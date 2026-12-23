import { NextResponse } from "next/server";
import { getCloudflareEnv, getEnvVar } from "@/lib/cloudflare";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const orderCode = code.trim().toUpperCase();
  if (!/^BG-[A-F0-9]{6}$/.test(orderCode)) {
    return NextResponse.json({ error: "Invalid order code." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database service unavailable." }, { status: 503 });
  }

  const order = await db
    .prepare(
      `SELECT order_code, status, items_json, subtotal_ngn, shipping_ngn, total_ngn,
              receipt_key, transfer_reference, admin_note, created_at, updated_at
       FROM orders WHERE order_code = ?`
    )
    .bind(orderCode)
    .first<{
      order_code: string;
      status: string;
      items_json: string;
      subtotal_ngn: number;
      shipping_ngn: number;
      total_ngn: number;
      receipt_key: string | null;
      transfer_reference: string | null;
      admin_note: string | null;
      created_at: string;
      updated_at: string;
    }>();

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const bankName = (await getEnvVar("BANK_NAME")) ?? "First Bank";
  const bankAccountNumber = (await getEnvVar("BANK_ACCOUNT_NUMBER")) ?? "3145459595";
  const bankAccountName = (await getEnvVar("BANK_ACCOUNT_NAME")) ?? "Anyanwu Peter";

  return NextResponse.json({
    orderCode: order.order_code,
    status: order.status,
    items: JSON.parse(order.items_json),
    subtotalNgn: order.subtotal_ngn,
    shippingNgn: order.shipping_ngn,
    totalNgn: order.total_ngn,
    hasReceipt: Boolean(order.receipt_key),
    transferReference: order.transfer_reference,
    adminNote: order.admin_note,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    bankDetails:
      order.status === "pending_transfer"
        ? {
            bankName,
            accountNumber: bankAccountNumber,
            accountName: bankAccountName,
          }
        : undefined,
  });
}
