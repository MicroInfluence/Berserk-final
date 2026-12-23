const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

export function cleanText(input: unknown, maxLen: number): string {
  if (typeof input !== "string") return "";
  // Strip NUL bytes and unsafe C0/DEL control characters while keeping newlines/tabs when allowed
  const stripped = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  return stripped.slice(0, maxLen);
}

export function cleanMultilineText(input: unknown, maxLen: number): string {
  if (typeof input !== "string") return "";
  const stripped = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  return stripped.slice(0, maxLen);
}

export function sanitizeEmail(input: unknown): string | null {
  const cleaned = cleanText(input, 254).toLowerCase();
  if (!cleaned || cleaned.length > 254 || !EMAIL_RE.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function normalizePhone(input: unknown): string | null {
  const raw = cleanText(input, 30);
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  if (digits.startsWith("234") && digits.length === 13) {
    return `+${digits}`;
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return `+234${digits.slice(1)}`;
  }
  return `+${digits}`;
}

export function sanitizeSafeUrl(input: unknown): string | null {
  const cleaned = cleanText(input, 500);
  if (!cleaned) return null;
  if (cleaned.startsWith("/images/") || cleaned.startsWith("/api/media/") || cleaned.startsWith("/documents/")) {
    if (cleaned.includes("..")) return null;
    return cleaned;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function slugify(input: string): string {
  return cleanText(input, 120)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}
