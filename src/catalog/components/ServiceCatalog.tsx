"use client";

import { FileQuestion, Info, SearchX, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { buttonStyles } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { Skeleton } from "@/shared/components/Skeleton";
import { Spinner } from "@/shared/components/Spinner";
import { isRetryingAfterError } from "@/shared/utils/queryClient";
import { cn } from "@/shared/utils/utils";
import { useCategories, useServices } from "../hooks/catalog";
import {
  catalogHref,
  hasActiveFilters,
  parseCatalogSearchParams,
  toListServicesRequest,
  type CatalogQuery,
} from "../searchParams";
import type { Category, ListServicesRequest, ServicesPage } from "../services/catalog";
import { RememberCatalogHref } from "./CatalogBackLink";
import { CatalogFilters } from "./CatalogFilters";
import { Pagination } from "./Pagination";
import { priceLabel } from "./PriceFilter";
import { ServiceCard } from "./ServiceCard";

const PRELOADED_IMAGES = 4;

export function ServiceCatalog() {
  const query = parseCatalogSearchParams(useSearchParams());
  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data ?? null;
  const needsCategories = query.categorySlugs.length > 0;

  return (
    <>
      <RememberCatalogHref href={catalogHref(query, query.page)} />
      {categoriesQuery.isPending ? (
        <FiltersSkeleton />
      ) : (
        <CatalogFilters categories={categories} query={query} />
      )}
      <CatalogResults
        query={query}
        categories={categories}
        request={toListServicesRequest(query, categories)}
        enabled={!needsCategories || !categoriesQuery.isPending}
        categoriesFailed={needsCategories && categoriesQuery.isError}
      />
    </>
  );
}

function resultsLabel(total: number, filtered: boolean) {
  if (!filtered) return `${total} ${total === 1 ? "service" : "services"}`;
  return total === 1 ? "1 service matches your filters" : `${total} services match your filters`;
}

type CatalogResultsProps = {
  query: CatalogQuery;
  categories: Category[] | null;
  request: ListServicesRequest;
  enabled: boolean;
  categoriesFailed: boolean;
};

function ClearFiltersLink() {
  return (
    <Link
      href="/"
      className="-my-1.5 inline-flex h-8 items-center rounded-control text-sm font-medium text-wine hover:underline"
    >
      Clear filters
    </Link>
  );
}

function CatalogResults({
  query,
  categories,
  request,
  enabled,
  categoriesFailed,
}: CatalogResultsProps) {
  const servicesQuery = useServices(request, enabled);
  const { data, isError, isPlaceholderData, refetch } = servicesQuery;
  const isRetrying = isRetryingAfterError(servicesQuery);

  if (!data) {
    if (!isError && !isRetrying) return <ResultsSkeleton />;
    return (
      <>
        {hasActiveFilters(query) && (
          <div className="mb-4 flex h-5 items-center justify-end">
            <ClearFiltersLink />
          </div>
        )}
        <ErrorState
          title="We couldn't load services"
          description="This is usually brief. Try again in a moment."
          onRetry={() => refetch()}
          isRetrying={isRetrying}
        />
      </>
    );
  }

  return (
    <div
      aria-busy={isPlaceholderData}
      className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
    >
      <ResultsContent
        query={query}
        categories={categories}
        request={request}
        data={data}
        categoriesFailed={categoriesFailed}
        isUpdating={isPlaceholderData}
      />
    </div>
  );
}

type ResultsContentProps = {
  query: CatalogQuery;
  categories: Category[] | null;
  request: ListServicesRequest;
  data: ServicesPage;
  categoriesFailed: boolean;
  isUpdating: boolean;
};

function ResultsContent({
  query,
  categories,
  request,
  data,
  categoriesFailed,
  isUpdating,
}: ResultsContentProps) {
  const { services, pagination } = data;
  const filtered = hasActiveFilters(query);
  const filtersApplied =
    request.filters.categoryIds !== undefined || request.filters.price !== undefined;

  const notices = [
    categoriesFailed
      ? "Categories didn't load, so these results aren't filtered by category."
      : null,
    query.priceError
      ? "The price range isn't valid, so these results aren't filtered by price."
      : null,
  ].filter((notice) => notice !== null);

  if (services.length === 0 && pagination.total > 0) {
    return (
      <EmptyState
        icon={<FileQuestion className="size-6" />}
        title="This page doesn't exist"
        description={
          pagination.totalPages === 1
            ? "There's only 1 page of results."
            : `There are only ${pagination.totalPages} pages of results.`
        }
        action={
          <Link href={catalogHref(query, 1)} className={buttonStyles({ variant: "secondary" })}>
            Go to page 1
          </Link>
        }
      />
    );
  }

  if (services.length === 0 && filtered) {
    return (
      <EmptyState
        icon={<SearchX className="size-6" />}
        title="No services match"
        description="Try removing a filter."
        action={<RemovableFilters query={query} categories={categories} />}
      />
    );
  }

  if (services.length === 0) {
    return (
      <EmptyState
        icon={<Sparkles className="size-6" />}
        title="No services yet"
        description="New treatments are added regularly. Check back soon."
      />
    );
  }

  return (
    <section aria-labelledby="results-heading">
      <h2 id="results-heading" className="sr-only">
        Services
      </h2>
      {notices.map((notice) => (
        <p
          key={notice}
          className="mb-4 flex items-start gap-2 rounded-control bg-blush px-4 py-3 text-sm"
        >
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-wine" />
          {notice}
        </p>
      ))}
      <div className="mb-4 flex h-5 items-center justify-between gap-4">
        {isUpdating ? (
          <Spinner label="Updating results" />
        ) : (
          <p className="text-sm text-ink-muted">{resultsLabel(pagination.total, filtersApplied)}</p>
        )}
        {filtered && <ClearFiltersLink />}
      </div>
      <ul className="grid grid-cols-1 gap-x-3 gap-y-6 min-[22.5rem]:grid-cols-2 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {services.map((service, index) => (
          <li key={service.id}>
            <ServiceCard service={service} preloadImage={index < PRELOADED_IMAGES} />
          </li>
        ))}
      </ul>
      <Pagination query={query} page={query.page} totalPages={pagination.totalPages} />
    </section>
  );
}

function RemovableFilters({
  query,
  categories,
}: {
  query: CatalogQuery;
  categories: Category[] | null;
}) {
  const nameBySlug = new Map(categories?.map((category) => [category.slug, category.name]));
  const filters = query.categorySlugs.map((slug) => ({
    label: nameBySlug.get(slug) ?? slug,
    href: catalogHref(
      { ...query, categorySlugs: query.categorySlugs.filter((selected) => selected !== slug) },
      1,
    ),
  }));
  if (query.min || query.max) {
    filters.push({
      label: priceLabel(query),
      href: catalogHref({ ...query, min: "", max: "" }, 1),
    });
  }

  return (
    <>
      <ul className="flex flex-wrap justify-center gap-2">
        {filters.map((filter) => (
          <li key={filter.href} className="max-w-full">
            <Link
              href={filter.href}
              aria-label={`Remove filter: ${filter.label}`}
              className="pressable inline-flex h-8.5 max-w-full items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 text-sm hover:bg-blush"
            >
              <span className="truncate">{filter.label}</span>
              <X aria-hidden className="size-3.5 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="mt-3.5 text-sm font-medium text-wine hover:underline">
        Clear all filters
      </Link>
    </>
  );
}

function FiltersSkeleton() {
  return (
    <div className="mb-4 flex gap-2 overflow-hidden max-sm:flex-wrap">
      <div className="flex min-w-0 flex-1 gap-2 overflow-hidden max-sm:basis-full">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-24 flex-none rounded-full" />
        ))}
      </div>
      <Skeleton className="h-9 w-20 flex-none rounded-full" />
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading services
      </p>
      <div className="mb-4 flex h-5 items-center">
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="grid grid-cols-1 gap-x-3 gap-y-6 min-[22.5rem]:grid-cols-2 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index}>
            <Skeleton className="aspect-[4/3] w-full rounded-[0.9rem]" />
            <Skeleton className="mt-3 h-4 w-2/3" />
            <Skeleton className="mt-2 h-4 w-1/2" />
            <Skeleton className="mt-2.5 h-4 w-1/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServiceCatalogSkeleton() {
  return (
    <>
      <FiltersSkeleton />
      <ResultsSkeleton />
    </>
  );
}
