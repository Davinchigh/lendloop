import {
  REPLAY_WINDOW_MS,
  SIGNATURE_HEADER,
  TIMESTAMP_HEADER,
} from "./lib/constants";

const encoder = new TextEncoder();

export function canonicalPayload(
  timestamp: string,
  method: string,
  path: string,
  body: string,
): string {
  return `${timestamp}.${method.toUpperCase()}.${path}.${body}`;
}

export async function hmacSha256Hex(
  secret: string,
  message: string,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(message),
  );
  return bytesToHex(new Uint8Array(signature));
}

export function timingSafeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return mismatch === 0;
}

export function normalizeSignature(signature: string): string {
  return signature.startsWith("sha256=")
    ? signature.slice("sha256=".length)
    : signature;
}

export function assertFreshTimestamp(
  timestamp: string,
  nowMs: number = Date.now(),
  windowMs: number = REPLAY_WINDOW_MS,
): void {
  const parsed = Number(timestamp);
  if (!Number.isFinite(parsed)) {
    throw new Error("Invalid timestamp");
  }
  if (Math.abs(nowMs - parsed) > windowMs) {
    throw new Error("Stale timestamp");
  }
}

export async function signRequest(options: {
  secret: string;
  method: string;
  path: string;
  body: string;
  timestamp?: string;
}): Promise<{ timestamp: string; signature: string; payload: string }> {
  const timestamp = options.timestamp ?? String(Date.now());
  const payload = canonicalPayload(
    timestamp,
    options.method,
    options.path,
    options.body,
  );
  const signature = await hmacSha256Hex(options.secret, payload);
  return { timestamp, signature, payload };
}

export async function verifySignedRequest(options: {
  secret: string;
  method: string;
  path: string;
  body: string;
  timestamp: string | null;
  signature: string | null;
  nowMs?: number;
}): Promise<void> {
  if (!options.timestamp || !options.signature) {
    throw new Error("Missing signature headers");
  }

  assertFreshTimestamp(options.timestamp, options.nowMs);
  const expected = await hmacSha256Hex(
    options.secret,
    canonicalPayload(
      options.timestamp,
      options.method,
      options.path,
      options.body,
    ),
  );

  if (!timingSafeEqual(expected, normalizeSignature(options.signature))) {
    throw new Error("Invalid signature");
  }
}

export function readSignatureHeaders(headers: Headers): {
  timestamp: string | null;
  signature: string | null;
} {
  return {
    timestamp: headers.get(TIMESTAMP_HEADER),
    signature: headers.get(SIGNATURE_HEADER),
  };
}

export function requireWebhookSecret(
  secret: string | undefined = process.env.LENDLOOP_WEBHOOK_SECRET,
): string {
  if (!secret) {
    throw new Error("LENDLOOP_WEBHOOK_SECRET is not set");
  }
  return secret;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}
