import type { ReactNode } from "react";
import { Button } from "@/shared/components/Button";
import { formatDay, formatTimeRange, providerDateTime } from "@/shared/utils/datetime";
import { cn, formatPrice } from "@/shared/utils/utils";
import type { Slot } from "../services/booking";
import type { BookableService } from "./BookingFlow";

type SummaryAction = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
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
  return formatTimeRange(providerDateTime(date, slot.start), providerDateTime(date, slot.end));
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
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
  const actionButton = (fullWidth: boolean) => (
    <Button
      variant={action.variant}
      onClick={action.onClick}
      disabled={action.disabled}
      fullWidth={fullWidth}
    >
      {action.label}
    </Button>
  );

  return (
    <>
      <aside
        aria-label="Booking summary"
        className={cn(
          "rounded-card border border-line bg-white p-5 lg:sticky lg:top-6",
          barOnMobile && "hidden lg:block",
          className,
        )}
      >
        <p className="font-semibold">{service.name}</p>
        <p className="mt-0.5 text-sm text-ink-muted">with {service.providerName}</p>
        <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
          <SummaryRow label="Date">{date ? formatDay(providerDateTime(date)) : "Not chosen"}</SummaryRow>
          <SummaryRow label="Time">{timeRange ?? "Not chosen"}</SummaryRow>
          <SummaryRow label="Price">{price}</SummaryRow>
        </dl>
        <div className="mt-5">{actionButton(true)}</div>
      </aside>

      {barOnMobile && (
        <aside
          aria-label="Booking summary"
          className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-4 border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          <div className="min-w-0 text-sm">
            <p className="truncate font-semibold">{timeRange ?? "Pick a time"}</p>
            <p className="text-ink-muted">{price}</p>
          </div>
          {actionButton(false)}
        </aside>
      )}
    </>
  );
}
