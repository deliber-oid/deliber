import { isoToWallTime } from "@/lib/official-calendar";

const longDate = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeZone: "Europe/Madrid",
});

const dateTime = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

const exactDateTime = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "full",
  timeStyle: "medium",
  timeZone: "Europe/Madrid",
});

const calendarDate = {
  es: new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "UTC" }),
  en: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }),
};

export function formatOfficialInstant(iso: string | null): string {
  if (!iso) return "No consta";
  const wall = isoToWallTime(iso);
  if (!wall) return "No consta";
  return `${formatCalendarDate(wall.slice(0, 10))} a las ${wall.slice(11, 16)}`;
}

/** Fecha AAAA-MM-DD en largo: «8 de diciembre de 2026» o, en inglés, «8 December 2026». */
export function formatCalendarDate(isoDate: string | null, lang: "es" | "en" = "es"): string {
  if (!isoDate) return "No consta";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return "No consta";
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (Number.isNaN(date.getTime())) return "No consta";
  return calendarDate[lang].format(date);
}

export function formatLongDate(iso: string | null): string {
  if (!iso) return "No consta";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "No consta";
  return longDate.format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "No consta";
  return dateTime.format(date);
}

export function formatExactDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "No consta";
  return `${exactDateTime.format(date)} (${date.toISOString()})`;
}
