import { TZDate, tz, tzName } from "@date-fns/tz";
import { format } from "date-fns";

export const PROVIDER_TIME_ZONE = "Africa/Lagos";

// Intl (and so tzName) only offers "GMT+1" as the short name for Africa/Lagos in en-US.
// Lagos has no daylight saving, so the abbreviation never changes.
export const PROVIDER_TIME_ZONE_LABEL = "WAT";

export const PROVIDER_TIME_ZONE_NAME = tzName(
  PROVIDER_TIME_ZONE,
  new TZDate(2026, 0, 1, PROVIDER_TIME_ZONE),
);

const inProviderZone = { in: tz(PROVIDER_TIME_ZONE) };

export function providerDateTime(dateKey: string, time = "00:00") {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  return new TZDate(year, month - 1, day, hours, minutes, PROVIDER_TIME_ZONE);
}

export function providerDateTimeISO(dateKey: string, time: string) {
  return providerDateTime(dateKey, time).toISOString();
}

export function toDateKey(date: Date) {
  return format(date, "yyyy-MM-dd", inProviderZone);
}

export function formatDay(date: Date) {
  return format(date, "EEEE, d MMMM yyyy", inProviderZone);
}

export function formatShortDay(date: Date) {
  return format(date, "EEE, d MMM yyyy", inProviderZone);
}

export function formatTime(date: Date) {
  return format(date, "h:mm a", inProviderZone);
}

export function formatTimeRange(start: Date, end: Date) {
  return `${formatTime(start)} – ${formatTime(end)} ${PROVIDER_TIME_ZONE_LABEL}`;
}

export function formatDateTime(date: Date) {
  return `${formatShortDay(date)}, ${formatTime(date)} ${PROVIDER_TIME_ZONE_LABEL}`;
}
