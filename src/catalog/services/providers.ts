import { apiGet } from "@/shared/utils/apiClient";
import type { Category } from "./catalog";

// The API also returns `availability`, but its items are always empty objects.
export type Provider = {
  id: string;
  name: string;
  slug: string;
  serviceCategories: Category[];
};

export function getProvider(id: string) {
  return apiGet<Provider>(`/providers/${id}`);
}
