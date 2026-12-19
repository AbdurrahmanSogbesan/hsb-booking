import { expect, mockCategories, mockServicesList, test } from "./mockApi";

test("filtering by category and price updates the URL and results, and Back restores them", async ({
  page,
}) => {
  await mockCategories(page);
  await mockServicesList(page);

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Silk Press" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Gel Manicure" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Soft Glam Makeup" })).toBeVisible();

  await page.getByText("Nails", { exact: true }).click();
  await expect(page).toHaveURL("/?category=nails");
  await expect(page.getByRole("checkbox", { name: "Nails" })).toBeChecked();
  await expect(page.getByRole("heading", { name: "Gel Manicure" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Acrylic Full Set" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Silk Press" })).toBeHidden();

  await page.getByRole("button", { name: "Price" }).click();
  await page.getByLabel("Minimum").fill("1000");
  await page.getByLabel("Maximum").fill("10000");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL("/?category=nails&min=1000&max=10000");
  await expect(page.getByRole("heading", { name: "Gel Manicure" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Acrylic Full Set" })).toBeHidden();

  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Silk Press" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Acrylic Full Set" })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL("/?category=nails&min=1000&max=10000");
  await expect(page.getByRole("checkbox", { name: "Nails" })).toBeChecked();
  await expect(page.getByRole("button", { name: "₦1,000–₦10,000" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Gel Manicure" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Silk Press" })).toBeHidden();
});
