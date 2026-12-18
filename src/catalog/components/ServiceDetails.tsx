import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { cn, formatPrice } from "@/shared/utils/utils";
import { getService } from "../services/catalog";
import { getProvider } from "../services/providers";
import { ProviderCard } from "./ProviderCard";
import { ServiceGallery } from "./ServiceGallery";

export async function ServiceDetails({ serviceId }: { serviceId: string }) {
  const service = await getService(serviceId);
  if (!service) notFound();

  const price = formatPrice(service.priceKobo);

  return (
    <div className="grid gap-8 pb-20 lg:grid-cols-2 lg:gap-12 lg:pb-0">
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
          <Suspense fallback={<ProviderCardSkeleton />}>
            <ProviderSection providerId={service.provider.id} name={service.provider.name} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}

// The provider id only comes with the service, so this loads after it and
// streams in on its own. A failure is shown in the card, not the error page.
async function ProviderSection({ providerId, name }: { providerId: string; name: string }) {
  const provider = await getProvider(providerId).catch(() => null);
  return <ProviderCard name={name} provider={provider} />;
}

function ProviderCardSkeleton() {
  return (
    <div className="space-y-5 rounded-card border border-line bg-white p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-full" />
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-7 w-28 rounded-full" />
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
    </div>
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
