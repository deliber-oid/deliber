const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateValeCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const chars = Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]);
  return `${chars.slice(0, 4).join("")}-${chars.slice(4).join("")}`;
}

export function normalizeValeCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
