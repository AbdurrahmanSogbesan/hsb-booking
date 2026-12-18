import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getService,
  listCategories,
  listServices,
  type ListServicesRequest,
} from "../services/catalog";
import { getProvider } from "../services/providers";

const CATEGORIES_STALE_TIME_MS = 60 * 60 * 1000;

const catalogKeys = {
  services: (request: ListServicesRequest) => ["catalog", "services", request] as const,
  categories: ["catalog", "categories"] as const,
  service: (id: string) => ["catalog", "service", id] as const,
  provider: (id: string) => ["catalog", "provider", id] as const,
};

// Waits while `enabled` is false, so category slugs can be mapped to ids first.
export function useServices(request: ListServicesRequest, enabled: boolean) {
  return useQuery({
    queryKey: catalogKeys.services(request),
    queryFn: () => listServices(request),
    enabled,
    placeholderData: keepPreviousData,
  });
}

// Categories are reference data that rarely change, unlike services and availability.
export function useCategories() {
  return useQuery({
    queryKey: catalogKeys.categories,
    queryFn: listCategories,
    staleTime: CATEGORIES_STALE_TIME_MS,
  });
}

export function useService(id: string) {
  return useQuery({
    queryKey: catalogKeys.service(id),
    queryFn: () => getService(id),
  });
}

export function useProvider(id: string) {
  return useQuery({
    queryKey: catalogKeys.provider(id),
    queryFn: () => getProvider(id),
  });
}
