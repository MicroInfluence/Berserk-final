import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface CloudflareBindings {
  DB?: D1Database;
  MEDIA_BUCKET?: R2Bucket;
  APP_URL?: string;
  SESSION_SECRET?: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD_HASH?: string;
  BANK_NAME?: string;
  BANK_ACCOUNT_NUMBER?: string;
  BANK_ACCOUNT_NAME?: string;
  RESEND_API_KEY?: string;
  ADMIN_ALERT_EMAIL?: string;
}

export interface CloudflareRuntime {
  db?: D1Database;
  bucket?: R2Bucket;
  env: CloudflareBindings;
}

export async function getCloudflareEnv(): Promise<CloudflareRuntime> {
  try {
    // Reading the context synchronously checks the Worker global symbol without
    // spawning Wrangler/Miniflare when running outside workerd (e.g. Node server).
    const ctx = getCloudflareContext({ async: false });
    const env = (ctx?.env ?? {}) as CloudflareBindings;
    return {
      db: env.DB,
      bucket: env.MEDIA_BUCKET,
      env,
    };
  } catch {
    return { env: {} };
  }
}

export async function getEnvVar(
  key: keyof Omit<CloudflareBindings, "DB" | "MEDIA_BUCKET">
): Promise<string | undefined> {
  const { env } = await getCloudflareEnv();
  const cfVal = env[key];
  if (typeof cfVal === "string" && cfVal.length > 0) {
    return cfVal;
  }
  const nodeVal = process.env[key];
  return typeof nodeVal === "string" && nodeVal.length > 0 ? nodeVal : undefined;
}
