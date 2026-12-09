const SCRIPT_BLOCK = /<script\b[^>]*>[\s\S]*?<\/script>/gi;
const STYLE_BLOCK = /<style\b[^>]*>[\s\S]*?<\/style>/gi;
const TAG = /<[^>]*>/g;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Deja la frase como texto plano. Quita marcas, scripts y espacios sobrantes. */
export function sanitizeCivicText(value: string): string {
  return value
    .replace(CONTROL, "")
    .replace(SCRIPT_BLOCK, "")
    .replace(STYLE_BLOCK, "")
    .replace(TAG, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
