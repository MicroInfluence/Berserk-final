import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminToken, getSessionCookieConfig, verifyAdminCredentials } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sanitizeEmail } from "@/lib/sanitize";

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(6).max(200),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = await checkRateLimit(`login_ip:${ip}`, 10, 15 * 60);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const email = sanitizeEmail(parsed.data.email);
  if (!email) {
    return NextResponse.json({ error: "Invalid email format." }, { status: 400 });
  }

  const accountLimit = await checkRateLimit(`login_acct:${ip}:${email}`, 5, 15 * 60);
  if (!accountLimit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts for this account. Try again later." },
      { status: 429, headers: { "Retry-After": String(accountLimit.retryAfterSeconds) } }
    );
  }

  const result = await verifyAdminCredentials(email, parsed.data.password);
  if (!result.ok || !result.email) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await createAdminToken(result.email, result.name ?? "Berserk Admin");
  const response = NextResponse.json({
    ok: true,
    user: { email: result.email, name: result.name ?? "Berserk Admin" },
  });
  response.cookies.set(getSessionCookieConfig(token));
  return response;
}
