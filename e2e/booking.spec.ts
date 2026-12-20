import type { Page } from "@playwright/test";
import {
  BOOKING_ID,
  bookingFor,
  errorBody,
  glowStudio,
  silkPress,
  type ApiBookingRequest,
} from "./fixtures/api";
import { API, expect, fulfillJson, mockAvailability, mockService, test } from "./mockApi";

const BOOKINGS_URL = `${API}/providers/${glowStudio.id}/bookings`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

async function openBookingPage(page: Page) {
  await mockService(page, silkPress);
  await mockAvailability(page);
  await page.goto(`/services/${silkPress.id}/book`);
}

async function chooseTimeAndEnterEmail(page: Page, time: string, email: string) {
  await page.getByRole("button", { name: time }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Email address").fill(email);
}

test(
  "a customer books from the details page and the booking is sent in WAT with the corrected email",
  { tag: "@mobile" },
  async ({ page }) => {
    const requests: ApiBookingRequest[] = [];
    await page.route(BOOKINGS_URL, (route) => {
      const request: ApiBookingRequest = route.request().postDataJSON();
      requests.push(request);
      return fulfillJson(route, 201, bookingFor(request));
    });
    await mockService(page, silkPress);
    await mockAvailability(page);

    await page.goto(`/services/${silkPress.id}`);
    await expect(page.getByRole("heading", { level: 1, name: "Silk Press" })).toBeVisible();
    await page.getByRole("link", { name: "Book appointment" }).click();

    await expect(
      page.getByRole("button", { name: "Saturday, December 19th, 2026, selected" }),
    ).toBeVisible();
    await chooseTimeAndEnterEmail(page, "9:00 AM", "ada@gmial.com");
    await page.getByLabel("Email address").blur();
    await page.getByRole("button", { name: "ada@gmail.com" }).click();
    await expect(page.getByLabel("Email address")).toHaveValue("ada@gmail.com");
    await page.getByRole("button", { name: "Confirm booking · ₦18,000" }).click();

    await expect(page.getByRole("heading", { name: "You're booked" })).toBeVisible();
    await expect(page.getByText(BOOKING_ID)).toBeVisible();
    expect(requests).toHaveLength(1);
    expect(requests[0].idempotencyKey).toMatch(UUID);
    expect(requests[0].serviceId).toBe(silkPress.id);
    expect(requests[0].startsAt).toBe("2026-12-19T09:00:00+01:00");
    expect(requests[0].email).toBe("ada@gmail.com");
  },
);

test("a taken slot sends the customer back to pick another time, which then books", async ({
  page,
}) => {
  const requests: ApiBookingRequest[] = [];
  await page.route(BOOKINGS_URL, (route) => {
    const request: ApiBookingRequest = route.request().postDataJSON();
    requests.push(request);
    if (requests.length === 1) {
      return fulfillJson(
        route,
        409,
        errorBody(409, "Interview slot is already booked", "RESOURCE_CONFLICT"),
      );
    }
    return fulfillJson(route, 201, bookingFor(request));
  });
  await openBookingPage(page);

  await chooseTimeAndEnterEmail(page, "9:00 AM", "ada@example.com");
  await page.getByRole("button", { name: "Confirm booking · ₦18,000" }).click();

  const times = page.getByRole("region", { name: "Times on Saturday, 19 December" });
  await expect(times.getByText("That time was just booked. Pick another.")).toBeVisible();
  await expect(times.getByRole("button", { name: "9:30 AM" })).toBeVisible();
  await expect(times.getByRole("button", { name: "9:00 AM" })).toHaveCount(0);

  await times.getByRole("button", { name: "9:30 AM" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Email address")).toHaveValue("ada@example.com");
  await page.getByRole("button", { name: "Confirm booking · ₦18,000" }).click();

  await expect(page.getByRole("heading", { name: "You're booked" })).toBeVisible();
  expect(requests).toHaveLength(2);
  expect(requests[1].startsAt).toBe("2026-12-19T09:30:00+01:00");
});

test("a server error is retried with the same key and shows one confirmation", async ({ page }) => {
  const requests: ApiBookingRequest[] = [];
  await page.route(BOOKINGS_URL, (route) => {
    const request: ApiBookingRequest = route.request().postDataJSON();
    requests.push(request);
    if (requests.length === 1) {
      return fulfillJson(route, 503, errorBody(503, "Service temporarily unavailable"));
    }
    return fulfillJson(route, 201, bookingFor(request));
  });
  await openBookingPage(page);

  await chooseTimeAndEnterEmail(page, "9:00 AM", "ada@example.com");
  await page.getByRole("button", { name: "Confirm booking · ₦18,000" }).click();

  await expect(page.getByRole("heading", { name: "You're booked" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "You're booked" })).toHaveCount(1);
  expect(requests).toHaveLength(2);
  expect(requests[1].idempotencyKey).toBe(requests[0].idempotencyKey);
});

test("when the outcome is unknown, Try again resends the same key and confirms", async ({
  page,
}) => {
  const requests: ApiBookingRequest[] = [];
  let networkIsDown = true;
  await page.route(BOOKINGS_URL, (route) => {
    const request: ApiBookingRequest = route.request().postDataJSON();
    requests.push(request);
    if (networkIsDown) return route.abort("internetdisconnected");
    return fulfillJson(route, 201, bookingFor(request));
  });
  await openBookingPage(page);

  await chooseTimeAndEnterEmail(page, "9:00 AM", "ada@example.com");
  await page.getByRole("button", { name: "Confirm booking · ₦18,000" }).click();

  await expect(
    page.getByRole("heading", { name: "We couldn't confirm your booking yet." }),
  ).toBeVisible();
  expect(requests).toHaveLength(3);

  networkIsDown = false;
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByRole("heading", { name: "You're booked" })).toBeVisible();
  expect(requests).toHaveLength(4);
  for (const request of requests) {
    expect(request.idempotencyKey).toBe(requests[0].idempotencyKey);
  }
});

test.describe("in London", () => {
  test.use({ timezoneId: "Europe/London" });

  test("the summary also shows the chosen time in the visitor's own zone", async ({ page }) => {
    await openBookingPage(page);
    await page.getByRole("button", { name: "9:00 AM" }).click();

    const summary = page.getByRole("complementary", { name: "Booking summary" });
    await expect(summary.getByText("9:00 – 9:30 AM WAT")).toBeVisible();
    await expect(summary.getByText(/^8:00 AM GMT(\+0)? \(your time\)$/)).toBeVisible();
  });
});
