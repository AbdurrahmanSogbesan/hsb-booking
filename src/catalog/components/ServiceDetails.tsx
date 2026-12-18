"use client";

import { CalendarX } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { Skeleton } from "@/shared/components/Skeleton";
import { ApiError } from "@/shared/utils/apiClient";
import { isRetryingAfterError } from "@/shared/utils/queryClient";
import { cn, formatPrice } from "@/shared/utils/utils";
import { useService } from "../hooks/catalog";
import { ProviderCard, ProviderCardSkeleton } from "./ProviderCard";
import { ServiceGallery } from "./ServiceGallery";

export function ServiceDetails({ serviceId }: { serviceId: string }) {
  const serviceQuery = useService(serviceId);
  const { data: service, error, refetch } = serviceQuery;
  const isRetrying = isRetryingAfterError(serviceQuery);

  if (!service) {
    if (!error && !isRetrying) return <ServiceDetailsSkeleton />;

    // notFound() only works on the server, so an API 404 renders the same UI here.
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return (
        <>
          <meta name="robots" content="noindex" />
          <ServiceNotFound />
        </>
      );
    }

    return (
      <ErrorState
        title="We couldn't load this service"
        description="This is usually brief. Try again in a moment."
        onRetry={() => refetch()}
        isRetrying={isRetrying}
      />
    );
  }

  const price = formatPrice(service.priceKobo);

  return (
    <div className="grid gap-8 pb-20 lg:grid-cols-2 lg:gap-12 lg:pb-0">
      <title>{`${service.name} | HSB Booking`}</title>
      <div className="space-y-6">
        <ServiceGallery name={service.name} imageUrls={service.imageUrls} />
        <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-4 border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:block lg:rounded-card lg:border lg:p-5">
          <div>
            <p className="hidden font-semibold lg:block">{service.name}</p>
            <p className="font-semibold lg:mt-0.5 lg:font-normal lg:text-ink-muted">{price}</p>
          </div>
          <Link
            href={`/services/${service.id}/book`}
            className={cn(buttonStyles(), "lg:mt-4 lg:w-full")}
          >
            Book appointment
          </Link>
        </div>
      </div>

      <div className="space-y-8">
        <div>
          <h1 className="text-display font-semibold">{service.name}</h1>
          <Link
            href={`/?category=${service.category.slug}`}
            className="mt-3 inline-flex rounded-full bg-blush px-3 py-1 text-sm font-medium text-wine hover:bg-blush-strong"
          >
            {service.category.name}
          </Link>
          <p className="mt-4 text-title font-semibold">{price}</p>
        </div>

        <section aria-labelledby="provider-heading">
          <h2 id="provider-heading" className="mb-3 text-lg font-semibold">
            Provider
          </h2>
          <ProviderCard providerId={service.provider.id} name={service.provider.name} />
        </section>
      </div>
    </div>
  );
}

export function ServiceNotFound() {
  return (
    <>
      <title>Service not found | HSB Booking</title>
      <EmptyState
        icon={<CalendarX className="size-6" />}
        headingLevel="h1"
        title="This service isn't available"
        description="It may have been removed, or the link is wrong."
        action={
          <Link href="/" className={buttonStyles({ variant: "secondary" })}>
            Browse services
          </Link>
        }
      />
    </>
  );
}

export function ServiceDetailsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <p role="status" className="sr-only">
        Loading service
      </p>
      <div className="space-y-6">
        <Skeleton className="aspect-[4/3] w-full rounded-card" />
        <Skeleton className="h-36 w-full rounded-card" />
      </div>
      <div className="space-y-8">
        <div className="space-y-4">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-7 w-28 rounded-full" />
          <Skeleton className="h-7 w-24" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-6 w-24" />
          <ProviderCardSkeleton />
        </div>
      </div>
    </div>
  );
}
