const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' });

/** Formats an ISO timestamp as a date in the customer's time zone. */
export function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? timestamp : formatter.format(date);
}

/**
 * Formats a YYYY-MM-DD date. `new Date('2026-01-31')` means midnight UTC, which
 * is the day before in some time zones, so this builds a local date instead.
 */
export function formatCalendarDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  return formatter.format(new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

/** A date as YYYY-MM-DD in the customer's time zone. */
export function toCalendarDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
