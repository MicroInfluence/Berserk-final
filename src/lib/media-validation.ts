export type VerifiedMediaType = "image/jpeg" | "image/png" | "image/webp" | "image/avif" | "application/pdf";

export interface MediaValidationResult {
  ok: boolean;
  mime?: VerifiedMediaType;
  ext?: "jpg" | "png" | "webp" | "avif" | "pdf";
  error?: string;
}

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const SERVE_KEY_RE = /^(receipts|uploads)\/[a-f0-9]{24,32}\.(jpg|png|webp|avif|pdf)$/;

const POLYGLOT_HTML_PATTERNS = [
  /<script/i,
  /<svg/i,
  /<html/i,
  /<iframe/i,
  /<!doctype\s+html/i,
];

const ACTIVE_PDF_TOKENS = [
  "/JavaScript",
  "/JS",
  "/OpenAction",
  "/Launch",
  "/EmbeddedFile",
  "/RichMedia",
  "/XFA",
  "/SubmitForm",
  "/ImportData",
  "/AA",
  "javascript:",
];

function detectMagicType(bytes: Uint8Array): { mime: VerifiedMediaType; ext: "jpg" | "png" | "webp" | "avif" | "pdf" } | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  // AVIF: ....ftyp(avif|avis|mif1|msf1)
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === "avif" || brand === "avis" || brand === "mif1" || brand === "msf1") {
      return { mime: "image/avif", ext: "avif" };
    }
  }

  // PDF: %PDF-
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) {
    return { mime: "application/pdf", ext: "pdf" };
  }

  return null;
}

export function validateUploadedFileBytes(bytes: Uint8Array, allowPdf: boolean): MediaValidationResult {
  if (bytes.byteLength === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "File exceeds maximum 3 MB upload limit." };
  }

  const detected = detectMagicType(bytes);
  if (!detected) {
    return {
      ok: false,
      error: allowPdf
        ? "Unsupported file format. Upload a valid JPG, PNG, WebP, AVIF, or PDF."
        : "Unsupported image format. Upload a valid JPG, PNG, WebP, or AVIF.",
    };
  }

  if (detected.ext === "pdf" && !allowPdf) {
    return { ok: false, error: "PDF files are not allowed for this upload." };
  }

  const headerSlice = new TextDecoder("latin1").decode(bytes.subarray(0, Math.min(bytes.byteLength, 8192)));
  for (const pattern of POLYGLOT_HTML_PATTERNS) {
    if (pattern.test(headerSlice)) {
      return { ok: false, error: "File rejected by security inspection." };
    }
  }

  if (detected.ext === "pdf") {
    const fullLatin = new TextDecoder("latin1").decode(bytes);
    for (const token of ACTIVE_PDF_TOKENS) {
      if (fullLatin.includes(token)) {
        return { ok: false, error: "PDF contains active scripting or embedded actions and was rejected." };
      }
    }
  }

  return { ok: true, mime: detected.mime, ext: detected.ext };
}

export function generateMediaKey(folder: "receipts" | "uploads", ext: "jpg" | "png" | "webp" | "avif" | "pdf"): string {
  const random = new Uint8Array(16);
  crypto.getRandomValues(random);
  const hex = Array.from(random, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${folder}/${hex}.${ext}`;
}

export function isValidServingKey(key: string): boolean {
  return SERVE_KEY_RE.test(key);
}

export function getServeMimeFromKey(key: string): VerifiedMediaType | null {
  if (!isValidServingKey(key)) return null;
  if (key.endsWith(".jpg")) return "image/jpeg";
  if (key.endsWith(".png")) return "image/png";
  if (key.endsWith(".webp")) return "image/webp";
  if (key.endsWith(".avif")) return "image/avif";
  if (key.endsWith(".pdf")) return "application/pdf";
  return null;
}
