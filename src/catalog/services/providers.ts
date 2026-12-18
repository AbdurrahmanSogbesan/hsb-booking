import { cache } from "react";
import { apiGet, retryTransient } from "@/shared/utils/apiClient";
import type { Category } from "./catalog";

// The API also returns `availability`, but its items are always empty objects.
export type Provider = {
  id: string;
  name: string;
  slug: string;
  serviceCategories: Category[];
};

export const getProvider = cache((id: string) =>
  retryTransient(() => apiGet<Provider>(`/providers/${id}`)),
);
