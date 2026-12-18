"use client";

import { Clock, TriangleAlert } from "lucide-react";
import type { Ref } from "react";
import { ErrorState } from "@/shared/components/ErrorState";
import { Skeleton } from "@/shared/components/Skeleton";
import {
  formatDayMonth,
  formatTime,
  PROVIDER_TIME_ZONE,
  PROVIDER_TIME_ZONE_LABEL,
  providerDateTime,
} from "@/shared/utils/datetime";
import { isRetryingAfterError } from "@/shared/utils/queryClient";
import { cn } from "@/shared/utils/utils";
import { withoutTakenSlots } from "../bookingFlow";
import { useSlots } from "../hooks/booking";
import type { Slot } from "../services/booking";

// Slot times are "HH:mm", so plain string comparison orders them.
const SLOT_GROUPS = [
  { label: "Morning", includes: (start: string) => start < "12:00" },
  { label: "Afternoon", includes: (start: string) => start >= "12:00" && start < "17:00" },
  { label: "Evening", includes: (start: string) => start >= "17:00" },
];

// Three columns on a 320px screen, five in the desktop column.
const SLOT_GRID_CLASSES = "grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2";

type SlotPickerProps = {
  providerId: string;
  serviceId: string;
  date: string | null;
  takenSlots: Record<string, string[]>;
  selectedSlot: Slot | null;
  notice: string | null;
  headingRef?: Ref<HTMLHeadingElement>;
  onSelectSlot: (slot: Slot) => void;
};

export function SlotPicker({
  providerId,
  serviceId,
  date,
  takenSlots,
  selectedSlot,
  notice,
  headingRef,
  onSelectSlot,
}: SlotPickerProps) {
  const slots = useSlots(providerId, serviceId, date);
  const isRetryingSlots = isRetryingAfterError(slots);

  if (!date) {
    return (
      <p className="flex items-center gap-2 text-sm text-ink-muted">
        <Clock aria-hidden className="size-4" />
        Pick a date to see open times.
      </p>
    );
  }

  const openSlots = slots.data ? withoutTakenSlots(slots.data, takenSlots, date) : [];

  return (
    <section aria-labelledby="slots-heading" className="space-y-4">
      <div>
        <h2 ref={headingRef} id="slots-heading" className="text-[1.0625rem] font-semibold">
          Times on {formatDayMonth(providerDateTime(date))}
        </h2>
        <p className="mt-0.5 text-[0.8125rem] text-ink-muted">
          Times shown in {PROVIDER_TIME_ZONE_LABEL} ({PROVIDER_TIME_ZONE})
        </p>
      </div>

      {notice && (
        <p className="flex items-start gap-2 rounded-control bg-warning-soft p-3 text-sm font-medium text-warning">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {notice}
        </p>
      )}

      {slots.isError || isRetryingSlots ? (
        <ErrorState
          layout="inline"
          title="Times didn't load."
          onRetry={() => slots.refetch()}
          isRetrying={isRetryingSlots}
        />
      ) : slots.isPending ? (
        <SlotsSkeleton />
      ) : openSlots.length === 0 ? (
        <p className="rounded-control bg-blush p-4 text-sm">
          No times left on this day, pick another date.
        </p>
      ) : (
        <div aria-busy={slots.isFetching} className="space-y-5">
          {SLOT_GROUPS.map(({ label, includes }) => {
            const groupSlots = openSlots.filter((slot) => includes(slot.start));
            if (groupSlots.length === 0) return null;

            return (
              <div key={label} role="group" aria-labelledby={`slots-${label}`}>
                <h3 id={`slots-${label}`} className="mb-2 text-[0.8125rem] font-medium text-ink-muted">
                  {label}
                </h3>
                <ul className={SLOT_GRID_CLASSES}>
                  {groupSlots.map((slot) => {
                    const isSelected = selectedSlot?.start === slot.start;
                    return (
                      <li key={slot.start}>
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onSelectSlot(slot)}
                          className={cn(
                            "pressable h-10.5 w-full rounded-control border text-sm font-medium tabular-nums",
                            isSelected
                              ? "border-wine bg-wine text-white"
                              : "border-line-strong/50 bg-white hover:border-wine",
                          )}
                        >
                          {formatTime(providerDateTime(date, slot.start))}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function SlotsSkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading times
      </p>
      <Skeleton className="mb-2 h-4 w-20" />
      <div className={SLOT_GRID_CLASSES}>
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-10.5" />
        ))}
      </div>
    </div>
  );
}
