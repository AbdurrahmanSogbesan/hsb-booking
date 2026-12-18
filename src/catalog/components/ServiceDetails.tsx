"use client";

import { CalendarX, Clock, Globe } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonStyles } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { Skeleton } from "@/shared/components/Skeleton";
import { ApiError } from "@/shared/utils/apiClient";
import { PROVIDER_TIME_ZONE_LABEL } from "@/shared/utils/datetime";
import { isRetryingAfterError } from "@/shared/utils/queryClient";
import { cn, formatPrice } from "@/shared/utils/utils";
import { useService } from "../hooks/catalog";
import { CatalogBackLink } from "./CatalogBackLink";
import { ProviderCard, ProviderCardSkeleton } from "./ProviderCard";
import { ServiceGallery } from "./ServiceGallery";

// The API has no duration field; every bookable slot is 30 minutes.
const APPOINTMENT_MINUTES = 30;

const BOOKING_STEPS = [
  "Pick a date and a time that suits you.",
  "Enter your email address.",
  "Your appointment is confirmed straight away.",
];

type ServiceDetailsProps = {
  serviceId: string;
  renderNextAvailable?: (providerId: string, layout: "card" | "fact") => ReactNode;
};

export function ServiceDetails({ serviceId, renderNextAvailable }: ServiceDetailsProps) {
  const serviceQuery = useService(serviceId);
  const { data: service, error, refetch } = serviceQuery;
  const isRetrying = isRetryingAfterError(serviceQuery);

  if (!service) {
    if (!error && !isRetrying) return <ServiceDetailsSkeleton />;

    // notFound() only works on the server, so an API 404 renders the same UI here.
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return (
        <WithBackLink>
          <meta name="robots" content="noindex" />
          <ServiceNotFound />
        </WithBackLink>
      );
    }

    return (
      <WithBackLink>
        <ErrorState
          title="We couldn't load this service"
          description="This is usually brief. Try again in a moment."
          onRetry={() => refetch()}
          isRetrying={isRetrying}
        />
      </WithBackLink>
    );
  }

  const price = formatPrice(service.priceKobo);
  const bookHref = `/services/${service.id}/book`;
  const providerId = service.provider.id;

  return (
    <div className="pb-20 lg:pb-0">
      <title>{`${service.name} | HSB Booking`}</title>
      <div className="hidden lg:block">
        <CatalogBackLink />
      </div>
      <div className="lg:mt-4">
        <ServiceGallery name={service.name} imageUrls={service.imageUrls} />
      </div>

      <div className="mt-5 lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-start lg:gap-16">
        <div>
          <h1 className={TITLE_CLASSES}>{service.name}</h1>
          <p className="mt-2 text-ink-muted">
            by{" "}
            <a
              href="#about-provider"
              className="font-medium text-ink underline decoration-line-strong underline-offset-3 hover:decoration-ink"
            >
              {service.provider.name}
            </a>
          </p>
          <div className="mt-3.5 flex">
            <Link
              href={`/?category=${service.category.slug}`}
              className="rounded-full bg-blush px-3 py-1 text-[0.8125rem] font-medium text-wine hover:bg-blush-strong"
            >
              {service.category.name}
            </Link>
          </div>

          <ul className={FACTS_CLASSES}>
            {renderNextAvailable && (
              <li className="empty:hidden lg:hidden">{renderNextAvailable(providerId, "fact")}</li>
            )}
            <li className="flex items-center gap-3">
              <Clock aria-hidden className="size-5 shrink-0 text-wine" />
              {APPOINTMENT_MINUTES}-minute appointment
            </li>
            <li className="flex items-center gap-3">
              <Globe aria-hidden className="size-5 shrink-0 text-wine" />
              Times shown in Lagos time ({PROVIDER_TIME_ZONE_LABEL})
            </li>
          </ul>

          <section id="about-provider" aria-labelledby="provider-heading" className="mt-7 scroll-mt-20">
            <h2 id="provider-heading" className={SECTION_HEADING_CLASSES}>
              About the provider
            </h2>
            <ProviderCard providerId={providerId} name={service.provider.name} />
          </section>

          <section aria-labelledby="steps-heading" className="mt-7">
            <h2 id="steps-heading" className={SECTION_HEADING_CLASSES}>
              How booking works
            </h2>
            <ol className="mt-3.5 grid gap-3 text-[0.9375rem] leading-6">
              {BOOKING_STEPS.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span
                    aria-hidden
                    className="grid size-6 shrink-0 place-items-center rounded-full bg-neutral-soft text-[0.8125rem] font-semibold text-ink-muted"
                  >
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside aria-label="Booking" className={CARD_CLASSES}>
          <p className="text-[1.625rem] leading-9 font-semibold tracking-[-0.02em]">
            {price}{" "}
            <span className="text-sm font-normal tracking-normal text-ink-muted">
              · {APPOINTMENT_MINUTES} min
            </span>
          </p>
          {renderNextAvailable?.(providerId, "card")}
          <Link
            href={bookHref}
            className={cn(buttonStyles({ size: "lg", fullWidth: true, pressable: true }), "mt-4")}
          >
            Book appointment
          </Link>
          <p className="mt-3 text-center text-xs text-ink-muted">You choose a time on the next step.</p>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 lg:hidden">
        <div>
          <p className="text-[1.0625rem] font-semibold">{price}</p>
          <p className="mt-0.5 text-[0.8125rem] text-ink-muted">
            {APPOINTMENT_MINUTES}-minute appointment
          </p>
        </div>
        <Link href={bookHref} className={buttonStyles({ pressable: true })}>
          Book appointment
        </Link>
      </div>
    </div>
  );
}

const TITLE_CLASSES =
  "text-[1.625rem] leading-[1.12] font-semibold tracking-[-0.02em] text-balance lg:text-display";
const FACTS_CLASSES =
  "mt-6 grid gap-3.5 border-y border-line py-4.5 text-[0.9375rem] leading-6";
const SECTION_HEADING_CLASSES = "text-lg font-semibold tracking-[-0.01em]";
const CARD_CLASSES =
  "sticky top-22 hidden rounded-card border border-line bg-white p-5.5 shadow-[0_1px_2px_rgb(31_26_29/0.04),0_8px_24px_rgb(31_26_29/0.05)] lg:block";

function WithBackLink({ children }: { children: ReactNode }) {
  return (
    <div className="pt-6 lg:pt-0">
      <div className="mb-6">
        <CatalogBackLink />
      </div>
      {children}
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
    <div className="pb-20 lg:pb-0">
      <p role="status" className="sr-only">
        Loading service
      </p>
      <div className="relative -mx-4 sm:-mx-6 lg:hidden">
        <Skeleton className="aspect-[4/3] w-full rounded-none sm:aspect-[3/2]" />
        <CatalogBackLink variant="overlay" />
      </div>
      <div className="hidden lg:block">
        <CatalogBackLink />
        <Skeleton className="mt-4 h-[27.5rem] w-full rounded-card" />
      </div>

      <div className="mt-5 lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-start lg:gap-16">
        <div>
          <Skeleton className="h-7 w-3/4 lg:h-9" />
          <Skeleton className="mt-2 h-6 w-40" />
          <Skeleton className="mt-3.5 h-7 w-20 rounded-full" />
          <div className={FACTS_CLASSES}>
            <Skeleton className="h-6 w-52 lg:hidden" />
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-6 w-64" />
          </div>
          <div className="mt-7">
            <Skeleton className="h-7 w-44" />
            <ProviderCardSkeleton />
          </div>
        </div>
        <div className={CARD_CLASSES}>
          <Skeleton className="h-9 w-36" />
          <Skeleton className="mt-4 h-11 w-full rounded-control" />
          <Skeleton className="mt-4 h-12 w-full rounded-control" />
          <Skeleton className="mx-auto mt-3 h-4 w-48" />
        </div>
      </div>
    </div>
  );
}
