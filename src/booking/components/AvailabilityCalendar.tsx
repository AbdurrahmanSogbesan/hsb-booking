"use client";

import { CalendarX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { type ClassNames, DayPicker, type Labels, labelDayButton } from "react-day-picker";
import { buttonStyles } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { Skeleton } from "@/shared/components/Skeleton";
import { Spinner } from "@/shared/components/Spinner";
import { PROVIDER_TIME_ZONE, providerDateTime, toDateKey } from "@/shared/utils/datetime";
import { isRetryingAfterError } from "@/shared/utils/queryClient";
import { NEXT_AVAILABLE_MONTHS_AHEAD, useCalendar, useNextAvailableDate } from "../hooks/booking";
import type { CalendarDayStatus } from "../services/booking";

type CalendarMonth = { year: number; month: number };

const navButton =
  "grid size-10 place-items-center rounded-full text-ink hover:bg-blush aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent";

// No default stylesheet: every part of the calendar is styled here.
const classNames: Partial<ClassNames> = {
  root: "relative w-full",
  months: "relative",
  month: "space-y-2",
  month_caption: "flex h-10 items-center px-1",
  caption_label: "text-base font-semibold",
  nav: "absolute top-0 right-0 z-10 flex h-10 items-center gap-1",
  button_previous: navButton,
  button_next: navButton,
  chevron: "size-5 fill-current",
  month_grid: "w-full border-collapse",
  weekday: "pb-2 text-xs font-medium text-ink-muted",
  day: "group py-0.5 text-center",
  // 36px buttons below 375px keep seven columns inside a 320px screen's card.
  day_button: [
    "pressable mx-auto grid size-9 place-items-center rounded-full text-sm min-[375px]:size-11",
    "enabled:group-not-data-selected:hover:bg-blush disabled:cursor-not-allowed",
    "group-data-today:ring-1 group-data-today:ring-line-strong",
    "group-data-selected:bg-wine group-data-selected:text-white group-data-selected:hover:bg-wine-strong",
  ].join(" "),
  hidden: "invisible",
};

const modifiersClassNames = {
  available: "font-semibold text-ink",
  fully_booked: "text-ink-muted line-through",
  closed: "text-ink-muted/50",
};

// Disabled days are still announced, so their reason is added to the label.
const labels: Partial<Labels> = {
  labelDayButton: (date, modifiers, options, dateLib) => {
    const label = labelDayButton(date, modifiers, options, dateLib);
    if (modifiers.fully_booked) return `${label}, fully booked`;
    if (modifiers.closed) return `${label}, closed`;
    return label;
  },
};

function monthOf(dateKey: string): CalendarMonth {
  const [year, month] = dateKey.split("-").map(Number);
  return { year, month };
}

function addMonths({ year, month }: CalendarMonth, count: number): CalendarMonth {
  const index = month - 1 + count;
  return { year: year + Math.floor(index / 12), month: (index % 12) + 1 };
}

function firstDayOf({ year, month }: CalendarMonth) {
  return providerDateTime(`${year}-${String(month).padStart(2, "0")}-01`);
}

type AvailabilityCalendarProps = {
  providerId: string;
  serviceId: string;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
};

export function AvailabilityCalendar({
  providerId,
  serviceId,
  selectedDate,
  onSelectDate,
}: AvailabilityCalendarProps) {
  const [todayKey] = useState(() => toDateKey(new Date()));
  const [shownMonth, setShownMonth] = useState<CalendarMonth | null>(null);
  const nextAvailable = useNextAvailableDate(providerId, serviceId);

  const currentMonth = monthOf(todayKey);
  const openingDate = selectedDate ?? nextAvailable.data;
  const month = shownMonth ?? (openingDate ? monthOf(openingDate) : currentMonth);
  const calendar = useCalendar(providerId, serviceId, month.month, month.year);
  // The current month shows as soon as it loads. If it has nothing open, the calendar moves to
  // the month the search finds, unless the customer has already changed month.
  const isFindingOpeningMonth = !selectedDate && !shownMonth && nextAvailable.isPending;
  const isRetryingNextAvailable = isRetryingAfterError(nextAvailable);
  const isRetryingCalendar = isRetryingAfterError(calendar);

  if (!selectedDate) {
    if (nextAvailable.isError || isRetryingNextAvailable) {
      return (
        <ErrorState
          layout="inline"
          title="Available dates didn't load."
          onRetry={() => nextAvailable.refetch()}
          isRetrying={isRetryingNextAvailable}
        />
      );
    }

    if (isFindingOpeningMonth && calendar.isPending) return <AvailabilityCalendarSkeleton />;

    if (nextAvailable.data === null) {
      return (
        <EmptyState
          icon={<CalendarX className="size-6" />}
          title="No open dates in the next two months"
          description="This provider is fully booked for now. Check back soon, or choose another service."
          action={
            <Link href="/" className={buttonStyles({ variant: "secondary" })}>
              Browse services
            </Link>
          }
        />
      );
    }
  }

  const statusByDate = new Map(calendar.data?.map((day) => [day.date, day.status]));
  const hasStatus = (status: CalendarDayStatus) => (day: Date) =>
    statusByDate.get(toDateKey(day)) === status;
  const hasOpenDays = calendar.data?.some((day) => day.status === "available");

  return (
    <div className="space-y-3">
      <div
        aria-busy={calendar.isFetching}
        className="rounded-card border border-line bg-white p-3 sm:p-4"
      >
        <DayPicker
          mode="single"
          required
          timeZone={PROVIDER_TIME_ZONE}
          noonSafe
          weekStartsOn={1}
          month={firstDayOf(month)}
          onMonthChange={(date) => setShownMonth(monthOf(toDateKey(date)))}
          startMonth={firstDayOf(currentMonth)}
          endMonth={firstDayOf(addMonths(currentMonth, NEXT_AVAILABLE_MONTHS_AHEAD))}
          selected={selectedDate ? providerDateTime(selectedDate) : undefined}
          onSelect={(date) => onSelectDate(toDateKey(date))}
          disabled={(day) => {
            const dateKey = toDateKey(day);
            return dateKey < todayKey || statusByDate.get(dateKey) !== "available";
          }}
          modifiers={{
            available: hasStatus("available"),
            fully_booked: hasStatus("fully_booked"),
            closed: hasStatus("closed"),
          }}
          modifiersClassNames={modifiersClassNames}
          classNames={classNames}
          labels={labels}
        />
      </div>

      {calendar.isPending && !isRetryingCalendar && <Spinner label="Loading availability" />}
      {(calendar.isError || isRetryingCalendar) && (
        <ErrorState
          layout="inline"
          title="Available dates didn't load."
          onRetry={() => calendar.refetch()}
          isRetrying={isRetryingCalendar}
        />
      )}
      {calendar.isSuccess && !hasOpenDays && (
        <p className="text-sm text-ink-muted">
          {isFindingOpeningMonth
            ? "Nothing open this month. Looking for the next open date…"
            : "No open days this month. Try another month."}
        </p>
      )}
      <p className="text-xs text-ink-muted">Dates in bold have open times.</p>
    </div>
  );
}

export function AvailabilityCalendarSkeleton() {
  return (
    <div className="rounded-card border border-line bg-white p-3 sm:p-4">
      <p role="status" className="sr-only">
        Loading available dates
      </p>
      <div className="flex h-10 items-center justify-between px-1">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-8 w-20" />
      </div>
      <div className="mt-2 grid grid-cols-7 gap-y-1 pt-6">
        {Array.from({ length: 35 }, (_, index) => (
          <Skeleton key={index} className="mx-auto size-9 rounded-full min-[375px]:size-11" />
        ))}
      </div>
    </div>
  );
}
