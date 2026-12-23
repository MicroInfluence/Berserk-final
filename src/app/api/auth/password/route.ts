import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, updateAdminPassword } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const passwordSchema = z.object({
  currentPassword: z.string().min(6).max(200),
  newPassword: z.string().min(10).max(200),
});

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`pw_change:${admin.email}:${ip}`, 5, 15 * 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many password change attempts. Wait before trying again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = passwordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "New password must be at least 10 characters." }, { status: 400 });
  }

  const res = await updateAdminPassword(admin.email, parsed.data.currentPassword, parsed.data.newPassword);
  if (!res.ok) {
    return NextResponse.json({ error: res.error ?? "Failed to update password." }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
