import { tzName, tzOffset } from "@date-fns/tz";

export const PROVIDER_TIME_ZONE = "Africa/Lagos";

// Intl (and so tzName) only offers "GMT+1" as the short name for Africa/Lagos in en-US.
// Lagos has no daylight saving, so the abbreviation never changes.
export const PROVIDER_TIME_ZONE_LABEL = "WAT";

export const PROVIDER_TIME_ZONE_NAME = tzName(PROVIDER_TIME_ZONE, new Date(Date.UTC(2026, 0, 1)));

const MS_PER_MINUTE = 60_000;

// Formatting goes through Intl instead of TZDate: every TZDate construction calls
// `new Date()`, which Next rejects during prerendering with Cache Components.
const dateParts = new Intl.DateTimeFormat("en-US", {
  timeZone: PROVIDER_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const shortDateParts = new Intl.DateTimeFormat("en-US", {
  timeZone: PROVIDER_TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const numericDateParts = new Intl.DateTimeFormat("en-US", {
  timeZone: PROVIDER_TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function partsOf(formatter: Intl.DateTimeFormat, date: Date) {
  const parts: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {};
  for (const part of formatter.formatToParts(date)) parts[part.type] = part.value;
  return parts;
}

function formatOffset(offsetMinutes: number) {
  const sign = offsetMinutes < 0 ? "-" : "+";
  const absolute = Math.abs(offsetMinutes);
  const hours = String(Math.floor(absolute / 60)).padStart(2, "0");
  const minutes = String(absolute % 60).padStart(2, "0");
  return `${sign}${hours}:${minutes}`;
}

function resolveProviderTime(dateKey: string, time: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const wallClockAsUtc = Date.UTC(year, month - 1, day, hours, minutes);
  const offsetMinutes = tzOffset(PROVIDER_TIME_ZONE, new Date(wallClockAsUtc));
  return { instant: wallClockAsUtc - offsetMinutes * MS_PER_MINUTE, offsetMinutes };
}

export function providerDateTime(dateKey: string, time = "00:00") {
  return new Date(resolveProviderTime(dateKey, time).instant);
}

export function providerDateTimeISO(dateKey: string, time: string) {
  const { offsetMinutes } = resolveProviderTime(dateKey, time);
  return `${dateKey}T${time}:00${formatOffset(offsetMinutes)}`;
}

export function toDateKey(date: Date) {
  const { year, month, day } = partsOf(numericDateParts, date);
  return `${year}-${month}-${day}`;
}

export function formatDay(date: Date) {
  const { weekday, day, month, year } = partsOf(dateParts, date);
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatDayMonth(date: Date) {
  const { weekday, day, month } = partsOf(dateParts, date);
  return `${weekday}, ${day} ${month}`;
}

export function formatShortDay(date: Date) {
  const { weekday, day, month, year } = partsOf(shortDateParts, date);
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatShortDayMonth(date: Date) {
  const { weekday, day, month } = partsOf(shortDateParts, date);
  return `${weekday}, ${day} ${month}`;
}

export function formatTime(date: Date) {
  const { hour, minute, dayPeriod } = partsOf(dateParts, date);
  return `${hour}:${minute} ${dayPeriod}`;
}

// "10:00 – 10:30 AM", or "11:30 AM – 12:00 PM" when the range crosses noon.
export function formatTimeRange(start: Date, end: Date) {
  const startParts = partsOf(dateParts, start);
  const endTime = formatTime(end);
  if (startParts.dayPeriod !== partsOf(dateParts, end).dayPeriod) {
    return `${formatTime(start)} – ${endTime}`;
  }
  return `${startParts.hour}:${startParts.minute} – ${endTime}`;
}

export function formatDateTime(date: Date) {
  return `${formatShortDay(date)}, ${formatTime(date)} ${PROVIDER_TIME_ZONE_LABEL}`;
}
