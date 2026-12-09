export const SESSION_COOKIE = "agora_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const DEV_SECRET = "agora-dev-session-secret-not-for-production";

export function getSessionSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET debe tener al menos 32 caracteres.");
  }
  return new TextEncoder().encode(DEV_SECRET);
}

export function createSessionId(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function hmacKey(secret: Uint8Array, usage: "sign" | "verify"): Promise<CryptoKey> {
  const raw = secret.buffer.slice(secret.byteOffset, secret.byteOffset + secret.byteLength) as ArrayBuffer;
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, [usage]);
}

async function signHs256(data: string, secret: Uint8Array): Promise<Uint8Array> {
  const key = await hmacKey(secret, "sign");
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return new Uint8Array(signature);
}

async function verifyHs256(data: string, signature: Uint8Array, secret: Uint8Array): Promise<boolean> {
  const key = await hmacKey(secret, "verify");
  const raw = signature.buffer.slice(
    signature.byteOffset,
    signature.byteOffset + signature.byteLength
  ) as ArrayBuffer;
  return crypto.subtle.verify("HMAC", key, raw, new TextEncoder().encode(data));
}

export async function signSessionToken(sessionId: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return signPayload({ sid: sessionId, iat: now, exp: now + SESSION_MAX_AGE_SECONDS });
}

export async function readSessionIdFromToken(token: string): Promise<string | null> {
  const json = await readPayload(token);
  if (!json || typeof json.sid !== "string" || json.sid.length < 32) return null;
  return json.sid;
}

export function readingAckCookie(topicId: string): string {
  return `agora_read_${topicId}`;
}

export async function signReadingAck(sessionId: string, topicId: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return signPayload({
    ack: true,
    sid: sessionId,
    tid: topicId,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  });
}

export async function hasReadingAck(token: string, sessionId: string, topicId: string): Promise<boolean> {
  const json = await readPayload(token);
  return json?.ack === true && json.sid === sessionId && json.tid === topicId;
}

export const ADMIN_COOKIE = "agora_admin";
const ADMIN_MAX_AGE_SECONDS = 60 * 60 * 8;

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_MAX_AGE_SECONDS,
  };
}

export async function signAdminToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return signPayload({ adm: true, iat: now, exp: now + ADMIN_MAX_AGE_SECONDS });
}

export async function isAdminToken(token: string): Promise<boolean> {
  const json = await readPayload(token);
  return json?.adm === true;
}

async function signPayload(payload: Record<string, unknown>): Promise<string> {
  const header = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const body = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const data = `${header}.${body}`;
  const signature = await signHs256(data, getSessionSecretKey());
  return `${data}.${bytesToBase64Url(signature)}`;
}

async function readPayload(token: string): Promise<Record<string, unknown> | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  try {
    const valid = await verifyHs256(`${header}.${payload}`, base64UrlToBytes(signature), getSessionSecretKey());
    if (!valid) return null;
    const json = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as Record<string, unknown>;
    if (typeof json.exp !== "number" || json.exp * 1000 < Date.now()) return null;
    return json;
  } catch {
    return null;
  }
}
