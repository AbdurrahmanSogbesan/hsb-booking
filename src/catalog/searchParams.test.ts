import { describe, expect, it } from "vitest";
import { parseCatalogSearchParams, toListServicesRequest } from "./searchParams";

const categories = [
  { id: "category-1", name: "Hair Styling", slug: "hair-styling", imageUrl: "" },
  { id: "category-2", name: "Nails", slug: "nails", imageUrl: "" },
];

describe("toListServicesRequest", () => {
  it("sends prices in kobo and categories as ids", () => {
    const query = parseCatalogSearchParams(
      new URLSearchParams("category=hair-styling&category=unknown&min=5000&max=20000&page=2"),
    );

    expect(toListServicesRequest(query, categories)).toEqual({
      filters: {
        categoryIds: ["category-1"],
        price: { min: 500_000, max: 2_000_000 },
      },
      pagination: { page: 2, perPage: 12 },
    });
  });
});
