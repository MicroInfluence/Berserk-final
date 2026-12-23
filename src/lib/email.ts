import { getEnvVar } from "./cloudflare";

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export async function getRuntimeAppUrl(request?: Request): Promise<string> {
  const configured = await getEnvVar("APP_URL");
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (request) {
    try {
      const u = new URL(request.url);
      return `${u.protocol}//${u.host}`;
    } catch {
      // fall through
    }
  }
  return "https://www.berserkgeneration.com";
}

export async function sendTransactionalEmail(payload: EmailPayload): Promise<boolean> {
  const apiKey = await getEnvVar("RESEND_API_KEY");
  if (!apiKey) {
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Berserk Generation <orders@berserkgeneration.com>",
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
      }),
      signal: AbortSignal.timeout(8000),
    });

    return res.ok;
  } catch {
    return false;
  }
}
