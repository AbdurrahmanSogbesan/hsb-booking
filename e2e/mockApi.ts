import { test as base, expect, type Page, type Route } from "@playwright/test";
import {
  categories,
  december2026,
  glowStudio,
  NOW,
  services,
  slots,
  type ApiCalendarDay,
  type ApiPagination,
  type ApiService,
  type ApiServiceSummary,
} from "./fixtures/api";

export const API_ORIGIN = "https://staging-api.hotspotsbeauty.com";
export const API = `${API_ORIGIN}/api/v1/fe/hiring`;

const ONE_PIXEL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

export function fulfillJson(route: Route, status: number, body: unknown) {
  return route.fulfill({
    status,
    json: body,
    headers: { "access-control-allow-origin": "*" },
  });
}

export const test = base.extend<{ unmockedRequests: string[] }>({
  unmockedRequests: [
    async ({ page }, use) => {
      const unmockedRequests: string[] = [];

      await page.clock.setFixedTime(NOW);
      await page.route("**/_next/image**", (route) =>
        route.fulfill({ contentType: "image/png", body: ONE_PIXEL_PNG }),
      );
      await page.route(`${API_ORIGIN}/**`, (route) => {
        unmockedRequests.push(`${route.request().method()} ${route.request().url()}`);
        return route.abort();
      });

      await use(unmockedRequests);

      expect(unmockedRequests, "API requests the test didn't mock").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

type ListServicesBody = {
  filters: { categoryIds?: string[]; price?: { min?: number; max?: number } };
  pagination: { page: number; perPage: number };
};

function summaryOf(service: ApiService): ApiServiceSummary {
  return {
    id: service.id,
    name: service.name,
    slug: service.slug,
    price: service.price,
    provider: service.provider,
    imageUrls: service.imageUrls,
  };
}

function servicesMatching({ filters }: ListServicesBody) {
  return services.filter((service) => {
    if (filters.categoryIds && !filters.categoryIds.includes(service.category.id)) return false;
    if (filters.price?.min !== undefined && service.price < filters.price.min) return false;
    if (filters.price?.max !== undefined && service.price > filters.price.max) return false;
    return true;
  });
}

function onePage(total: number, perPage: number): ApiPagination {
  return {
    total,
    perPage,
    page: 1,
    totalPages: 1,
    isFirst: true,
    isLast: true,
    nextPage: null,
    previousPage: null,
  };
}

export async function mockCategories(page: Page) {
  await page.route(`${API}/service-categories/list`, (route) =>
    fulfillJson(route, 200, { data: categories, pagination: onePage(categories.length, 100) }),
  );
}

export async function mockServicesList(page: Page) {
  await page.route(`${API}/services/list`, (route) => {
    const body: ListServicesBody = route.request().postDataJSON();
    const matching = servicesMatching(body);
    return fulfillJson(route, 200, {
      data: matching.map(summaryOf),
      pagination: onePage(matching.length, body.pagination.perPage),
    });
  });
}

export async function mockService(page: Page, service: ApiService) {
  await page.route(`${API}/services/${service.id}`, (route) => fulfillJson(route, 200, service));
  await page.route(`${API}/providers/${glowStudio.id}`, (route) =>
    fulfillJson(route, 200, glowStudio),
  );
}

export async function mockAvailability(page: Page) {
  await page.route(`${API}/providers/${glowStudio.id}/availability-calendar`, (route) => {
    const { month, year } = route.request().postDataJSON();
    const daysInMonth = new Date(year, month, 0).getDate();
    const calendar: ApiCalendarDay[] =
      month === 12 && year === 2026
        ? december2026
        : Array.from({ length: daysInMonth }, (_, index) => ({
            date: `${year}-${String(month).padStart(2, "0")}-${String(index + 1).padStart(2, "0")}`,
            status: "closed",
          }));
    return fulfillJson(route, 200, { calendar });
  });
  await page.route(`${API}/providers/${glowStudio.id}/available-slots`, (route) =>
    fulfillJson(route, 200, { slots }),
  );
}
