export const PROVIDER_TIME_ZONE = "Africa/Lagos";

// Intl (and so tzName) only offers "GMT+1" as the short name for Africa/Lagos in en-US.
// Lagos has no daylight saving, so the abbreviation never changes.
export const PROVIDER_TIME_ZONE_LABEL = "WAT";
const PROVIDER_UTC_OFFSET = "+01:00";

// The API has no duration field; every slot is 30 minutes.
export const APPOINTMENT_MINUTES = 30;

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

export function providerDateTimeISO(dateKey: string, time: string) {
  return `${dateKey}T${time}:00${PROVIDER_UTC_OFFSET}`;
}

export function providerDateTime(dateKey: string, time = "00:00") {
  return new Date(providerDateTimeISO(dateKey, time));
}

export type CalendarMonth = { year: number; month: number };

export function addMonths({ year, month }: CalendarMonth, count: number): CalendarMonth {
  const index = month - 1 + count;
  return { year: year + Math.floor(index / 12), month: (index % 12) + 1 };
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

export function formatShortDayMonth(date: Date) {
  const { weekday, day, month } = partsOf(shortDateParts, date);
  return `${weekday}, ${day} ${month}`;
}

export function formatTime(date: Date) {
  const { hour, minute, dayPeriod } = partsOf(dateParts, date);
  return `${hour}:${minute} ${dayPeriod}`;
}

export function formatLocalTime(
  date: Date,
  timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
) {
  let localParts: Intl.DateTimeFormat;
  try {
    localParts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    });
  } catch {
    return null;
  }
  const { weekday, day, month, year, hour, minute, dayPeriod, timeZoneName } = partsOf(
    localParts,
    date,
  );
  const localTime = `${hour}:${minute} ${dayPeriod}`;
  if (`${year}-${month}-${day}` !== toDateKey(date)) {
    return `${localTime} ${weekday} ${timeZoneName}`;
  }
  return localTime === formatTime(date) ? null : `${localTime} ${timeZoneName}`;
}

export function formatTimeRange(start: Date, end: Date) {
  const startParts = partsOf(dateParts, start);
  const endTime = formatTime(end);
  if (startParts.dayPeriod !== partsOf(dateParts, end).dayPeriod) {
    return `${formatTime(start)} – ${endTime}`;
  }
  return `${startParts.hour}:${startParts.minute} – ${endTime}`;
}

export function formatDateTime(date: Date) {
  const { weekday, day, month, year } = partsOf(shortDateParts, date);
  return `${weekday}, ${day} ${month} ${year}, ${formatTime(date)} ${PROVIDER_TIME_ZONE_LABEL}`;
}
