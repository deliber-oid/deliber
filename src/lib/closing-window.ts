export const CLOSING_NOTICE_DAYS = 7;

export function madridCalendarDate(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function calendarDaysUntil(endsOn: string, today = madridCalendarDate()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endsOn) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return null;
  const end = Date.parse(`${endsOn}T00:00:00Z`);
  const start = Date.parse(`${today}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

export function isClosingSoon(daysLeft: number): boolean {
  return daysLeft >= 0 && daysLeft < CLOSING_NOTICE_DAYS;
}

export function closingNoticeLabel(daysLeft: number): string {
  if (daysLeft === 0) return "Cierra hoy";
  if (daysLeft === 1) return "Cierra mañana";
  return `Cierra en ${daysLeft} días`;
}
