import { cacheLife } from "next/cache";
import { cache } from "react";
import { ApiError, apiGet, apiPost, retryTransient } from "@/shared/utils/apiClient";

const CATEGORIES_PER_PAGE = 100;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Category = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
};

export type ServiceSummary = {
  id: string;
  name: string;
  slug: string;
  priceKobo: number;
  imageUrls: string[];
  provider: { id: string; name: string };
};

export type Service = ServiceSummary & { category: Category };

export type Pagination = {
  total: number;
  perPage: number;
  page: number;
  totalPages: number;
};

export type ListServicesRequest = {
  filters: {
    categoryIds?: string[];
    price?: { min?: number; max?: number };
  };
  pagination: { page: number; perPage: number };
};

type ApiList<T> = {
  data: T[];
  pagination: Pagination;
};

type ApiServiceSummary = Omit<ServiceSummary, "priceKobo"> & { price: number };

export async function listServices(request: ListServicesRequest) {
  const { data, pagination } = await retryTransient(() =>
    apiPost<ApiList<ApiServiceSummary>>("/services/list", request),
  );

  return {
    services: data.map(({ price, ...service }): ServiceSummary => ({
      ...service,
      priceKobo: price,
    })),
    pagination: {
      total: pagination.total,
      perPage: pagination.perPage,
      page: pagination.page,
      totalPages: pagination.totalPages,
    } satisfies Pagination,
  };
}

export const getService = cache(async (id: string): Promise<Service | null> => {
  if (!UUID_PATTERN.test(id)) return null;

  try {
    const { price, ...service } = await retryTransient(() =>
      apiGet<Omit<Service, "priceKobo"> & { price: number }>(`/services/${id}`),
    );
    return { ...service, priceKobo: price };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
    throw error;
  }
});

// Categories are reference data, not booking data, so caching them keeps the
// filters instant on every filter change instead of refetching each time.
export async function listCategories() {
  "use cache";
  cacheLife("hours");

  const { data } = await retryTransient(() =>
    apiPost<ApiList<Category>>("/service-categories/list", {
      pagination: { page: 1, perPage: CATEGORIES_PER_PAGE },
    }),
  );
  return data;
}
