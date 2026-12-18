"use client";

import { ErrorState } from "@/shared/components/ErrorState";
import { Skeleton } from "@/shared/components/Skeleton";
import { isRetryingAfterError } from "@/shared/utils/queryClient";
import { useProvider } from "../hooks/catalog";

type ProviderDetailsProps = {
  providerId: string;
  name: string;
};

export function ProviderDetails({ providerId, name }: ProviderDetailsProps) {
  const providerQuery = useProvider(providerId);
  const { data: provider, isError, refetch } = providerQuery;
  const isRetrying = isRetryingAfterError(providerQuery);
  const hasFailed = !provider && (isError || isRetrying);
  const categories = provider?.serviceCategories ?? [];

  return (
    <>
      <div className="mt-3.5 flex items-center gap-3.5">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-full bg-blush text-lg font-semibold text-wine"
        >
          {name.charAt(0)}
        </span>
        <div>
          <p className="font-semibold">{name}</p>
          {!hasFailed && (!provider || categories.length > 0) && (
            <p id="provider-specialities" className="text-[0.8125rem] text-ink-muted">
              Specialities
            </p>
          )}
        </div>
      </div>

      {provider ? (
        categories.length > 0 && (
          <ul aria-labelledby="provider-specialities" className="mt-3.5 flex flex-wrap gap-2">
            {categories.map((category) => (
              <li
                key={category.id}
                className="rounded-full border border-line bg-white px-3 py-1 text-[0.8125rem]"
              >
                {category.name}
              </li>
            ))}
          </ul>
        )
      ) : hasFailed ? (
        <ErrorState
          layout="inline"
          title="Provider details didn't load."
          onRetry={() => refetch()}
          isRetrying={isRetrying}
          className="mt-3.5"
        />
      ) : (
        <SpecialitiesSkeleton />
      )}
    </>
  );
}

export function ProviderDetailsSkeleton() {
  return (
    <>
      <div className="mt-3.5 flex items-center gap-3.5">
        <Skeleton className="size-12 rounded-full" />
        <Skeleton className="h-5 w-40" />
      </div>
      <SpecialitiesSkeleton />
    </>
  );
}

function SpecialitiesSkeleton() {
  return (
    <div className="mt-3.5 flex gap-2">
      <Skeleton className="h-7.5 w-20 rounded-full" />
      <Skeleton className="h-7.5 w-16 rounded-full" />
    </div>
  );
}
