import { describe, expect, it } from "vitest";
import { formatLocalTime, providerDateTime } from "./datetime";

const tenAmInLagos = providerDateTime("2026-12-22", "10:00");

describe("formatLocalTime", () => {
  it("returns the visitor's own time when their zone differs from Lagos", () => {
    expect(formatLocalTime(tenAmInLagos, "Europe/London")).toBe("9:00 AM");
  });

  it("returns null when the time reads the same as in Lagos", () => {
    expect(formatLocalTime(tenAmInLagos, "Africa/Lagos")).toBeNull();
    expect(formatLocalTime(tenAmInLagos, "Europe/Paris")).toBeNull();
  });
});
