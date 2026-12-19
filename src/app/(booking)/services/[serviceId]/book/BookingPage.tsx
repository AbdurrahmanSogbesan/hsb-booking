"use client";

import { ChevronLeft, X } from "lucide-react";
import Link from "next/link";
import { BookingFlow, BookingFlowSkeleton, clearConfirmation } from "@/booking";
import { ServiceNotFound, useService } from "@/catalog";
import { ErrorState } from "@/shared/components/ErrorState";
import { Skeleton } from "@/shared/components/Skeleton";
import { ApiError } from "@/shared/utils/apiClient";
import { isRetryingAfterError } from "@/shared/utils/queryClient";

// The app layer joins the two modules: catalog loads the service, booking books it.
export function BookingPage({ serviceId }: { serviceId: string }) {
  const serviceQuery = useService(serviceId);
  const { data: service, error, refetch } = serviceQuery;
  const isRetrying = isRetryingAfterError(serviceQuery);

  if (service) {
    return (
      <BookingFlow
        service={{
          id: service.id,
          name: service.name,
          priceKobo: service.priceKobo,
          providerId: service.provider.id,
          providerName: service.provider.name,
          imageUrl: service.imageUrls[0] ?? null,
        }}
      />
    );
  }

  if (!error && !isRetrying) return <BookingFlowSkeleton />;

  return (
    <div className="mx-auto w-full max-w-booking px-4 py-8 sm:px-6 sm:py-12">
      {error instanceof ApiError && (error.status === 404 || error.status === 400) ? (
        <>
          <meta name="robots" content="noindex" />
          <ServiceNotFound />
        </>
      ) : (
        <ErrorState
          title="We couldn't load booking"
          description="This is usually brief. Try again in a moment."
          onRetry={() => refetch()}
          isRetrying={isRetrying}
        />
      )}
    </div>
  );
}

const topBarClass = "border-b border-line bg-white";
const topBarInnerClass =
  "mx-auto flex h-14 w-full max-w-booking items-center justify-between px-4 sm:px-6";

export function BookingTopBar({ serviceId }: { serviceId: string }) {
  const serviceHref = `/services/${serviceId}`;
  // Leaving ends the confirmation, so booking this service again opens the calendar.
  const leave = () => clearConfirmation(serviceId);

  return (
    <nav aria-label="Booking" className={topBarClass}>
      <div className={topBarInnerClass}>
        <Link
          href={serviceHref}
          onClick={leave}
          className="-ml-2 inline-flex items-center gap-1 rounded-control px-2 py-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ChevronLeft aria-hidden className="size-4" />
          Back to service
        </Link>
        <Link
          href={serviceHref}
          onClick={leave}
          aria-label="Close booking"
          className="-mr-2 grid size-10 place-items-center rounded-full text-ink-muted hover:bg-blush hover:text-ink"
        >
          <X aria-hidden className="size-5" />
        </Link>
      </div>
    </nav>
  );
}

export function BookingPageSkeleton() {
  return (
    <>
      <div className={topBarClass}>
        <div className={topBarInnerClass}>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      </div>
      <BookingFlowSkeleton />
    </>
  );
}
