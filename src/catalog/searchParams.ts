import { formatPrice, nairaToKobo } from "@/shared/utils/utils";
import type { Category, ListServicesRequest } from "./services/catalog";

const SERVICES_PER_PAGE = 12;
const MAX_PRICE_NAIRA = 5_000_000;
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

export type RawSearchParams = Record<string, string | string[] | undefined>;

export type PriceField = "min" | "max";
export type PriceError = { field: PriceField; message: string };

export type CatalogQuery = {
  categorySlugs: string[];
  min: string;
  max: string;
  minNaira?: number;
  maxNaira?: number;
  priceError?: PriceError;
  page: number;
};

const PRICE_LABELS: Record<PriceField, string> = { min: "minimum", max: "maximum" };

function toList(value: string | string[] | undefined) {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function first(value: string | string[] | undefined) {
  return toList(value)[0] ?? "";
}

function parsePriceInput(field: PriceField, input: string) {
  const value = input.replaceAll(",", "").trim();
  if (value === "") return {};
  if (!PRICE_PATTERN.test(value)) {
    return {
      error: { field, message: `Enter the ${PRICE_LABELS[field]} price as a number, like 5000.` },
    };
  }
  const naira = Number(value);
  if (naira > MAX_PRICE_NAIRA) {
    return {
      error: {
        field,
        message: `Enter a ${PRICE_LABELS[field]} price of ${formatPrice(nairaToKobo(MAX_PRICE_NAIRA))} or less.`,
      },
    };
  }
  return { naira };
}

export function validatePrice(min: string, max: string) {
  const parsedMin = parsePriceInput("min", min);
  if (parsedMin.error) return { error: parsedMin.error };
  const parsedMax = parsePriceInput("max", max);
  if (parsedMax.error) return { error: parsedMax.error };

  if (
    parsedMin.naira !== undefined &&
    parsedMax.naira !== undefined &&
    parsedMin.naira > parsedMax.naira
  ) {
    return {
      error: {
        field: "min" as const,
        message: "The minimum price can't be more than the maximum.",
      },
    };
  }

  return { minNaira: parsedMin.naira, maxNaira: parsedMax.naira };
}

function parsePage(input: string) {
  const page = Number(input);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export function parseCatalogSearchParams(raw: RawSearchParams): CatalogQuery {
  const categorySlugs = [
    ...new Set(toList(raw.category).map((slug) => slug.trim()).filter(Boolean)),
  ];
  const min = first(raw.min).trim();
  const max = first(raw.max).trim();
  const { minNaira, maxNaira, error } = validatePrice(min, max);

  return {
    categorySlugs,
    min,
    max,
    minNaira,
    maxNaira,
    priceError: error,
    page: parsePage(first(raw.page)),
  };
}

export function hasPriceFilter(query: CatalogQuery) {
  return query.minNaira !== undefined || query.maxNaira !== undefined;
}

export function hasActiveFilters(query: CatalogQuery) {
  return query.categorySlugs.length > 0 || query.min !== "" || query.max !== "";
}

export function catalogHref(query: CatalogQuery, page: number) {
  const params = new URLSearchParams();
  for (const slug of query.categorySlugs) params.append("category", slug);
  if (query.min) params.set("min", query.min);
  if (query.max) params.set("max", query.max);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/?${search}` : "/";
}

export function toListServicesRequest(
  query: CatalogQuery,
  categories: Category[] | null,
): ListServicesRequest {
  const idBySlug = new Map(categories?.map((category) => [category.slug, category.id]));
  const categoryIds = query.categorySlugs.flatMap((slug) => idBySlug.get(slug) ?? []);

  const filters: ListServicesRequest["filters"] = {};
  if (categoryIds.length > 0) filters.categoryIds = categoryIds;
  if (hasPriceFilter(query)) {
    filters.price = {
      min: query.minNaira === undefined ? undefined : nairaToKobo(query.minNaira),
      max: query.maxNaira === undefined ? undefined : nairaToKobo(query.maxNaira),
    };
  }

  return { filters, pagination: { page: query.page, perPage: SERVICES_PER_PAGE } };
}
