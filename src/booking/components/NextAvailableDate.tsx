"use client";

import { CalendarCheck, CalendarX } from "lucide-react";
import { Skeleton } from "@/shared/components/Skeleton";
import { formatShortDayMonth, providerDateTime } from "@/shared/utils/datetime";
import { useNextAvailableDate } from "../hooks/booking";

const NONE_FOUND = "No open dates in the next two months";

type NextAvailableDateProps = {
  providerId: string;
  serviceId: string;
  layout: "card" | "fact";
};

// A hint on the service page, not core to booking, so a failed lookup is left out.
export function NextAvailableDate({ providerId, serviceId, layout }: NextAvailableDateProps) {
  const { data, isPending, isError } = useNextAvailableDate(providerId, serviceId);
  if (isError) return null;

  const isNoneFound = data === null;
  const date = isPending ? (
    <Skeleton className="h-4 w-24" />
  ) : (
    data && <span className="font-semibold">{formatShortDayMonth(providerDateTime(data))}</span>
  );

  if (layout === "fact") {
    const Icon = isNoneFound ? CalendarX : CalendarCheck;
    return (
      <div className="flex items-center gap-3">
        <Icon aria-hidden className="size-5 shrink-0 text-wine" />
        {isNoneFound ? (
          NONE_FOUND
        ) : (
          <div className="flex items-center gap-1.5">
            Next available
            {date}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-4 flex items-center justify-between gap-2 rounded-control bg-canvas px-3.5 py-3 text-sm">
      <span className="text-ink-muted">{isNoneFound ? NONE_FOUND : "Next available"}</span>
      {date}
    </div>
  );
}
