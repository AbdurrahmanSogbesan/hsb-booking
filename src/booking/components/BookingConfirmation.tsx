import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { Button, buttonStyles } from "@/shared/components/Button";
import {
  APPOINTMENT_MINUTES,
  formatDay,
  formatTimeRange,
  PROVIDER_TIME_ZONE_LABEL,
} from "@/shared/utils/datetime";
import { cn, formatPrice } from "@/shared/utils/utils";
import { clearConfirmation } from "../bookingFlow";
import { buildCalendarFile, downloadCalendarFile } from "../calendarFile";
import type { Booking } from "../services/booking";
import type { BookableService } from "./BookingFlow";
import { LocalTime, ServiceThumbnail } from "./BookingSummary";

const COPIED_MS = 2000;

type BookingConfirmationProps = {
  service: BookableService;
  booking: Booking;
  email: string;
  restored: boolean;
  headingRef: Ref<HTMLHeadingElement>;
  onBookAnother: () => void;
};

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="font-medium break-words">{children}</dd>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="pressable h-8 shrink-0 rounded-lg border border-line-strong bg-white px-2.5 font-sans text-xs font-medium hover:bg-blush"
      >
        {copied ? "Copied" : "Copy"}
        <span className="sr-only"> reference</span>
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Reference copied" : ""}
      </span>
    </>
  );
}

export function BookingConfirmation({
  service,
  booking,
  email,
  restored,
  headingRef,
  onBookAnother,
}: BookingConfirmationProps) {
  const start = new Date(booking.startsAt);
  const end = new Date(start.getTime() + APPOINTMENT_MINUTES * 60_000);
  // Only rendered in the browser. navigator.clipboard is undefined outside secure contexts.
  const canCopy = "clipboard" in navigator;

  function addToCalendar() {
    const contents = buildCalendarFile({
      uid: `${booking.id}@hsb-booking`,
      start,
      end,
      summary: `${service.name} with ${service.providerName}`,
      description: `Booking reference: ${booking.id}`,
    });
    downloadCalendarFile(contents, `booking-${booking.id.slice(0, 8)}.ics`);
  }

  return (
    <div className="flex flex-col items-center text-center sm:pt-6">
      <div aria-hidden className="grid size-15 place-items-center rounded-full bg-success-soft">
        <svg
          viewBox="0 0 24 24"
          className="size-7 fill-none stroke-success"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            pathLength={1}
            className={cn("[stroke-dasharray:1]", !restored && "motion-safe:animate-draw-tick")}
          />
        </svg>
      </div>
      <h1 ref={headingRef} tabIndex={-1} className="mt-4 text-title font-semibold sm:text-display">
        You&apos;re booked
      </h1>
      <p className="mt-2 text-ink-muted">
        Your appointment with {service.providerName} is confirmed.
      </p>

      <div className="mt-7 w-full max-w-[32.5rem] overflow-hidden rounded-card border border-line bg-white text-left">
        <div className="flex items-center gap-3.5 border-b border-line p-4">
          <ServiceThumbnail imageUrl={service.imageUrl} className="size-14" />
          <div className="min-w-0">
            <p className="font-semibold break-words">{service.name}</p>
            <p className="mt-0.5 text-[0.8125rem] text-ink-muted">
              with {service.providerName} · {formatPrice(service.priceKobo)}
            </p>
          </div>
        </div>
        <dl className="grid gap-2.5 px-4 py-3.5 text-sm">
          <DetailRow label="Date">{formatDay(start)}</DetailRow>
          <DetailRow label="Time">
            {formatTimeRange(start, end)} ({PROVIDER_TIME_ZONE_LABEL})
            <LocalTime date={start} />
          </DetailRow>
          <DetailRow label="Email">{email}</DetailRow>
          <DetailRow label="Reference">
            <span className="flex min-w-0 items-center gap-2 font-mono text-[0.8125rem] font-normal">
              <code className={canCopy ? "truncate" : "break-all"}>{booking.id}</code>
              {canCopy && <CopyButton text={booking.id} />}
            </span>
          </DetailRow>
        </dl>
      </div>

      <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
        <Button variant="secondary" size="lg" pressable onClick={addToCalendar}>
          <CalendarPlus aria-hidden className="size-4.5" />
          Add to calendar
        </Button>
        <Button variant="secondary" size="lg" pressable onClick={onBookAnother}>
          Book another time
        </Button>
        <Link
          href="/"
          onClick={() => clearConfirmation(booking.serviceId)}
          className={buttonStyles({ size: "lg", pressable: true })}
        >
          Browse services
        </Link>
      </div>
    </div>
  );
}
