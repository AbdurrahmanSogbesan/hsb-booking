import type { CatalogQuery } from "../searchParams";
import type { Category } from "../services/catalog";
import { CategoryChips } from "./CategoryChips";
import { PriceFilter } from "./PriceFilter";

type CatalogFiltersProps = {
  categories: Category[] | null;
  query: CatalogQuery;
};

export function CatalogFilters({ categories, query }: CatalogFiltersProps) {
  return (
    <div className="mb-4">
      <div className="flex items-start gap-2 max-sm:flex-wrap">
        {categories && categories.length > 0 && (
          <CategoryChips categories={categories} query={query} />
        )}
        <PriceFilter query={query} />
      </div>
      {query.priceError && <p className="mt-2 text-sm text-danger">{query.priceError.message}</p>}
    </div>
  );
}
