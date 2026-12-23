import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareEnv, getEnvVar } from "@/lib/cloudflare";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { cleanText, normalizePhone, sanitizeEmail } from "@/lib/sanitize";
import { PRODUCT_BY_ID, SHIPPING_FLAT_NGN } from "@/lib/store-catalog";

const orderItemSchema = z.object({
  productId: z.string().min(1).max(60),
  quantity: z.number().int().min(1).max(50),
  size: z.string().max(12).optional(),
});

const createOrderSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email().max(254),
  customerPhone: z.string().min(10).max(30),
  deliveryAddress: z.string().min(6).max(300),
  deliveryState: z.string().min(2).max(60),
  items: z.array(orderItemSchema).min(1).max(10),
});

function generateOrderCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()
    .slice(0, 6);
  return `BG-${hex}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`order_create:${ip}`, 5, 15 * 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please complete all delivery and cart fields cleanly." }, { status: 400 });
  }

  const customerName = cleanText(parsed.data.customerName, 120);
  const customerEmail = sanitizeEmail(parsed.data.customerEmail);
  const customerPhone = normalizePhone(parsed.data.customerPhone);
  const deliveryAddress = cleanText(parsed.data.deliveryAddress, 300);
  const deliveryState = cleanText(parsed.data.deliveryState, 60);

  if (!customerName || !customerEmail || !customerPhone || !deliveryAddress || !deliveryState) {
    return NextResponse.json({ error: "Valid name, email, Nigerian/international phone, and delivery address are required." }, { status: 400 });
  }

  const normalizedItems: Array<{
    productId: string;
    name: string;
    quantity: number;
    size: string | null;
    unitPriceNgn: number;
    lineTotalNgn: number;
    sleevesTotal?: number;
  }> = [];

  let subtotalNgn = 0;

  for (const item of parsed.data.items) {
    const product = PRODUCT_BY_ID.get(item.productId);
    if (!product) {
      return NextResponse.json({ error: `Unknown product: ${item.productId}` }, { status: 400 });
    }
    if (item.quantity < product.minQty) {
      return NextResponse.json({ error: `Minimum quantity for ${product.name} is ${product.minQty}.` }, { status: 400 });
    }

    let size: string | null = null;
    if (product.sizes.length > 0) {
      const requestedSize = cleanText(item.size ?? "", 10).toUpperCase();
      if (!product.sizes.includes(requestedSize)) {
        return NextResponse.json({ error: `Select a valid size (${product.sizes.join(", ")}) for ${product.shortName}.` }, { status: 400 });
      }
      size = requestedSize;
    }

    const lineTotalNgn = product.priceNgn * item.quantity;
    subtotalNgn += lineTotalNgn;

    normalizedItems.push({
      productId: product.id,
      name: product.name,
      quantity: item.quantity,
      size,
      unitPriceNgn: product.priceNgn,
      lineTotalNgn,
      sleevesTotal: product.sleevesPerPack ? product.sleevesPerPack * item.quantity : undefined,
    });
  }

  const shippingNgn = SHIPPING_FLAT_NGN;
  const totalNgn = subtotalNgn + shippingNgn;
  const orderCode = generateOrderCode();
  const now = new Date().toISOString();

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json(
      { error: "Database service unavailable. Configure Cloudflare D1 binding to save orders." },
      { status: 503 }
    );
  }

  await db
    .prepare(
      `INSERT INTO orders (
        order_code, customer_name, customer_email, customer_phone,
        delivery_address, delivery_state, items_json,
        subtotal_ngn, shipping_ngn, total_ngn,
        status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_transfer', ?, ?)`
    )
    .bind(
      orderCode,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      deliveryState,
      JSON.stringify(normalizedItems),
      subtotalNgn,
      shippingNgn,
      totalNgn,
      now,
      now
    )
    .run();

  const bankName = (await getEnvVar("BANK_NAME")) ?? "First Bank";
  const bankAccountNumber = (await getEnvVar("BANK_ACCOUNT_NUMBER")) ?? "3145459595";
  const bankAccountName = (await getEnvVar("BANK_ACCOUNT_NAME")) ?? "Anyanwu Peter";

  return NextResponse.json(
    {
      orderCode,
      status: "pending_transfer",
      items: normalizedItems,
      subtotalNgn,
      shippingNgn,
      totalNgn,
      bankDetails: {
        bankName,
        accountNumber: bankAccountNumber,
        accountName: bankAccountName,
      },
    },
    { status: 201 }
  );
}
