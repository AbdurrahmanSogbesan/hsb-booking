"use client";

import { ErrorState } from "@/shared/components/ErrorState";
import { Skeleton } from "@/shared/components/Skeleton";
import { isRetryingAfterError } from "@/shared/utils/queryClient";
import { useProvider } from "../hooks/catalog";

type ProviderCardProps = {
  providerId: string;
  name: string;
};

export function ProviderCard({ providerId, name }: ProviderCardProps) {
  const providerQuery = useProvider(providerId);
  const { data: provider, isError, refetch } = providerQuery;
  const isRetrying = isRetryingAfterError(providerQuery);

  return (
    <div className="rounded-card border border-line bg-white p-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-blush font-semibold text-wine"
        >
          {name.charAt(0)}
        </span>
        <p className="text-lg font-semibold">{name}</p>
      </div>

      {provider ? (
        provider.serviceCategories.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2.5 text-sm font-semibold">Specialities</h3>
            <ul className="flex flex-wrap gap-2">
              {provider.serviceCategories.map((category) => (
                <li
                  key={category.id}
                  className="rounded-full bg-blush px-3 py-1 text-sm font-medium text-wine"
                >
                  {category.name}
                </li>
              ))}
            </ul>
          </div>
        )
      ) : isError || isRetrying ? (
        <ErrorState
          layout="inline"
          title="Provider details didn't load."
          onRetry={() => refetch()}
          isRetrying={isRetrying}
          className="mt-5"
        />
      ) : (
        <div className="mt-5 flex gap-2">
          <Skeleton className="h-7 w-28 rounded-full" />
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
      )}
    </div>
  );
}

export function ProviderCardSkeleton() {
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
