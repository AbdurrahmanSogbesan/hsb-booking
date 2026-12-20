import { describe, expect, it } from "vitest";
import { formatLocalTime, providerDateTime } from "./datetime";

const tenAmInLagos = providerDateTime("2026-12-22", "10:00");

describe("formatLocalTime", () => {
  it("returns the visitor's own time when their zone differs from Lagos", () => {
    expect(formatLocalTime(tenAmInLagos, "Europe/London")).toBe("9:00 AM GMT");
  });

  it("adds the weekday when the visitor's date differs from Lagos", () => {
    const halfFourInLagos = providerDateTime("2026-12-22", "16:30");
    expect(formatLocalTime(halfFourInLagos, "Asia/Tokyo")).toBe("12:30 AM Wed GMT+9");
  });

  it("returns null when the time reads the same as in Lagos", () => {
    expect(formatLocalTime(tenAmInLagos, "Africa/Lagos")).toBeNull();
    expect(formatLocalTime(tenAmInLagos, "Europe/Paris")).toBeNull();
  });

  it("returns null instead of throwing when the browser's zone is unknown", () => {
    expect(formatLocalTime(tenAmInLagos, "Etc/Unknown")).toBeNull();
  });
});
