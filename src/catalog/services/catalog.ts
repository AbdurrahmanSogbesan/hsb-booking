import { ApiError, apiGet, apiPost } from "@/shared/utils/apiClient";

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

type Pagination = {
  total: number;
  perPage: number;
  page: number;
  totalPages: number;
};

export type ServicesPage = {
  services: ServiceSummary[];
  pagination: Pagination;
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

export async function listServices(request: ListServicesRequest): Promise<ServicesPage> {
  const { data, pagination } = await apiPost<ApiList<ApiServiceSummary>>("/services/list", request);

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

// Checked on the server before rendering, so a malformed id never reaches the API.
export function isServiceId(id: string) {
  return UUID_PATTERN.test(id);
}

export function isServiceNotFound(error: unknown) {
  return error instanceof ApiError && (error.status === 404 || error.status === 400);
}

export async function getService(id: string): Promise<Service> {
  const { price, ...service } = await apiGet<Omit<Service, "priceKobo"> & { price: number }>(
    `/services/${id}`,
  );
  return { ...service, priceKobo: price };
}

export async function listCategories() {
  const { data } = await apiPost<ApiList<Category>>("/service-categories/list", {
    pagination: { page: 1, perPage: CATEGORIES_PER_PAGE },
  });
  return data;
}
