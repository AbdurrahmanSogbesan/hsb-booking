import { errorBody } from "./fixtures/api";
import { API, expect, fulfillJson, mockCategories, mockServicesList, test } from "./mockApi";

test("a service the API can't find shows the not-available page", async ({ page }) => {
  const missingId = "4a2e7b3f-9c5d-4e8a-8b3c-2d4e6f8a0b11";
  await page.route(`${API}/services/${missingId}`, (route) =>
    fulfillJson(
      route,
      404,
      errorBody(
        404,
        `/api/v1/fe/hiring/services/${missingId}`,
        "Service not found",
        "SERVICE_NOT_FOUND",
      ),
    ),
  );

  await page.goto(`/services/${missingId}`);

  await expect(page.getByRole("heading", { name: "This service isn't available" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Browse services" })).toBeVisible();
});

test("a failed services request shows the error state, and Try again recovers", async ({
  page,
}) => {
  await mockCategories(page);
  await page.route(`${API}/services/list`, (route) =>
    fulfillJson(
      route,
      500,
      errorBody(500, "/api/v1/fe/hiring/services/list", "Internal server error"),
    ),
  );

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "We couldn't load services" })).toBeVisible();

  await page.unroute(`${API}/services/list`);
  await mockServicesList(page);
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByRole("heading", { name: "Silk Press" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "We couldn't load services" })).toBeHidden();
});
