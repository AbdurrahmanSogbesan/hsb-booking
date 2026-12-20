import Image from "next/image";
import type { ReactNode } from "react";
import { Button } from "@/shared/components/Button";
import {
  APPOINTMENT_MINUTES,
  formatLocalTime,
  formatShortDayMonth,
  formatTime,
  formatTimeRange,
  PROVIDER_TIME_ZONE_LABEL,
  providerDateTime,
} from "@/shared/utils/datetime";
import { cn, formatPrice } from "@/shared/utils/utils";
import type { Slot } from "../services/booking";
import type { BookableService } from "./BookingFlow";

type SummaryAction = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
  disabledHint?: string;
};

type BookingSummaryProps = {
  service: BookableService;
  date: string | null;
  slot: Slot | null;
  action: SummaryAction;
  // On the date and time step the card turns into a bar pinned to the bottom of small screens.
  barOnMobile?: boolean;
  className?: string;
};

function slotTimeRange(date: string, slot: Slot) {
  const range = formatTimeRange(
    providerDateTime(date, slot.start),
    providerDateTime(date, slot.end),
  );
  return `${range} ${PROVIDER_TIME_ZONE_LABEL}`;
}

export function ServiceThumbnail({
  imageUrl,
  className,
}: {
  imageUrl: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn("relative block shrink-0 overflow-hidden rounded-control bg-blush", className)}
    >
      {imageUrl && <Image src={imageUrl} alt="" fill sizes="56px" className="object-cover" />}
    </span>
  );
}

export function LocalTime({ date }: { date: Date }) {
  const localTime = formatLocalTime(date);
  if (!localTime) return null;
  return <span className="block font-normal text-ink-muted">{localTime} (your time)</span>;
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

function NotChosen() {
  return <span className="font-normal text-ink-muted">Not chosen</span>;
}

export function BookingSummary({
  service,
  date,
  slot,
  action,
  barOnMobile = false,
  className,
}: BookingSummaryProps) {
  const price = formatPrice(service.priceKobo);
  const timeRange = date && slot ? slotTimeRange(date, slot) : null;
  const shortDate = date ? formatShortDayMonth(providerDateTime(date)) : null;
  const actionButton = (inBar: boolean) => (
    <Button
      variant={action.variant}
      size={inBar || action.variant === "secondary" ? "md" : "lg"}
      onClick={action.onClick}
      disabled={action.disabled}
      fullWidth={!inBar}
      pressable
    >
      {action.label}
    </Button>
  );

  return (
    <>
      <aside
        aria-label="Booking summary"
        className={cn(
          "rounded-card border border-line bg-white p-4.5 lg:sticky lg:top-6",
          barOnMobile && "hidden lg:block",
          className,
        )}
      >
        <div className="flex items-center gap-3 border-b border-line pb-3.5">
          <ServiceThumbnail imageUrl={service.imageUrl} className="size-13" />
          <div className="min-w-0">
            <p className="font-semibold">{service.name}</p>
            <p className="text-[0.8125rem] text-ink-muted">
              with {service.providerName} · {APPOINTMENT_MINUTES} min
            </p>
          </div>
        </div>
        <dl className="grid gap-2.5 py-3.5 text-sm">
          <SummaryRow label="Date">{shortDate ?? <NotChosen />}</SummaryRow>
          <SummaryRow label="Time">
            {date && slot ? (
              <>
                {timeRange}
                <LocalTime date={providerDateTime(date, slot.start)} />
              </>
            ) : (
              <NotChosen />
            )}
          </SummaryRow>
          <SummaryRow label="Price">{price}</SummaryRow>
        </dl>
        {actionButton(false)}
        {action.disabledHint && (
          <p className="mt-2.5 min-h-4 text-center text-xs text-ink-muted">
            {action.disabled && action.disabledHint}
          </p>
        )}
      </aside>

      {barOnMobile && (
        <aside
          aria-label="Booking summary"
          className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 lg:hidden"
        >
          <div className="min-w-0 text-[0.8125rem] text-ink-muted">
            {date && slot ? (
              <>
                <p className="truncate text-sm font-semibold text-ink">
                  {shortDate} · {formatTime(providerDateTime(date, slot.start))}{" "}
                  {PROVIDER_TIME_ZONE_LABEL}
                </p>
                <LocalTime date={providerDateTime(date, slot.start)} />
                <p>
                  {price} · {APPOINTMENT_MINUTES} min
                </p>
              </>
            ) : (
              <>
                {shortDate && (
                  <p className="truncate text-sm font-semibold text-ink">{shortDate}</p>
                )}
                <p>Choose a time</p>
              </>
            )}
          </div>
          {actionButton(true)}
        </aside>
      )}
    </>
  );
}
