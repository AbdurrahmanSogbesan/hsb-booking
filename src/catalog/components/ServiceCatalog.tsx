import { Info, SearchX } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";
import { Skeleton } from "@/shared/components/Skeleton";
import {
  catalogHref,
  hasActiveFilters,
  parseCatalogSearchParams,
  toListServicesRequest,
  type CatalogQuery,
  type RawSearchParams,
} from "../searchParams";
import { listCategories, listServices, type Category } from "../services/catalog";
import { RememberCatalogHref } from "./CatalogBackLink";
import { CatalogFilters } from "./CatalogFilters";
import { Pagination } from "./Pagination";
import { ServiceCard } from "./ServiceCard";

const PRELOADED_IMAGES = 4;

type CategoriesPromise = Promise<Category[] | null>;

async function loadCategories() {
  try {
    return await listCategories();
  } catch {
    return null;
  }
}

export async function ServiceCatalog({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const query = parseCatalogSearchParams(await searchParams);
  const categoriesPromise = loadCategories();

  return (
    <>
      <RememberCatalogHref href={catalogHref(query, query.page)} />
      <Suspense fallback={<FiltersSkeleton />}>
        <FiltersSection query={query} categoriesPromise={categoriesPromise} />
      </Suspense>
      <Suspense key={catalogHref(query, query.page)} fallback={<ResultsSkeleton />}>
        <CatalogResults query={query} categoriesPromise={categoriesPromise} />
      </Suspense>
    </>
  );
}

async function FiltersSection({
  query,
  categoriesPromise,
}: {
  query: CatalogQuery;
  categoriesPromise: CategoriesPromise;
}) {
  return <CatalogFilters categories={await categoriesPromise} query={query} />;
}

function resultsLabel(total: number, filtered: boolean) {
  const count = `${total} ${total === 1 ? "service" : "services"}`;
  return filtered ? `${count} match your filters` : count;
}

async function CatalogResults({
  query,
  categoriesPromise,
}: {
  query: CatalogQuery;
  categoriesPromise: CategoriesPromise;
}) {
  const needsCategories = query.categorySlugs.length > 0;
  const categories = needsCategories ? await categoriesPromise : null;
  const request = toListServicesRequest(query, categories);
  const { services, pagination } = await listServices(request);
  const filtered = hasActiveFilters(query);
  const filtersApplied = request.filters.categoryIds !== undefined || request.filters.price !== undefined;

  const notices = [
    needsCategories && categories === null
      ? "Categories didn't load, so these results aren't filtered by category."
      : null,
    query.priceError ? "The price range isn't valid, so these results aren't filtered by price." : null,
  ].filter((notice) => notice !== null);

  if (services.length === 0 && pagination.total > 0) {
    return (
      <EmptyState
        title={`Page ${query.page} doesn't exist`}
        description={`These results have ${pagination.totalPages} ${pagination.totalPages === 1 ? "page" : "pages"}.`}
        action={
          <Link href={catalogHref(query, 1)} className={buttonStyles({ variant: "secondary" })}>
            Go to page 1
          </Link>
        }
      />
    );
  }

  if (services.length === 0) {
    return (
      <EmptyState
        icon={<SearchX className="size-6" />}
        title={filtered ? "No services match these filters" : "No services available yet"}
        description={
          filtered ? "Try a wider price range or fewer categories." : "Check back soon for new services."
        }
        action={
          filtered && (
            <Link href="/" className={buttonStyles({ variant: "secondary" })}>
              Clear filters
            </Link>
          )
        }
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
      <p className="mb-4 text-sm text-ink-muted">{resultsLabel(pagination.total, filtersApplied)}</p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {services.map((service, index) => (
          <li key={service.id}>
            <ServiceCard service={service} preloadImage={index < PRELOADED_IMAGES} />
          </li>
        ))}
      </ul>
      <Pagination query={query} page={pagination.page} totalPages={pagination.totalPages} />
    </section>
  );
}

function FiltersSkeleton() {
  return (
    <>
      <Skeleton className="mb-6 h-11 w-32 md:hidden" />
      <div className="mb-8 hidden space-y-5 rounded-card border border-line bg-white p-5 md:block">
        <Skeleton className="h-4 w-20" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-28 rounded-full" />
          ))}
        </div>
        <Skeleton className="h-11 w-80" />
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading services
      </p>
      <Skeleton className="mb-4 h-4 w-28" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-3 rounded-card border border-line bg-white p-3">
            <Skeleton className="aspect-[4/3] w-full rounded-[0.9rem]" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="mt-6 h-4 w-1/4" />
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
