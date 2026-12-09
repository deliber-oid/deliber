import { createHash, timingSafeEqual } from "node:crypto";

export function adminKeyConfigured(): boolean {
  const key = process.env.ADMIN_ACCESS_KEY;
  return typeof key === "string" && key.length >= 8;
}

export function adminKeyMatches(provided: string): boolean {
  const expected = process.env.ADMIN_ACCESS_KEY ?? "";
  if (!adminKeyConfigured()) return false;
  const left = createHash("sha256").update(provided).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}
