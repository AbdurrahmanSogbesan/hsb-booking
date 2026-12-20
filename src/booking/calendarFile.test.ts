import { describe, expect, it } from "vitest";
import { buildCalendarFile } from "./calendarFile";

describe("buildCalendarFile", () => {
  it("writes the appointment in UTC with CRLF line endings", () => {
    const file = buildCalendarFile({
      uid: "booking-1@hsb-booking",
      start: new Date("2026-12-22T10:30:00+01:00"),
      end: new Date("2026-12-22T11:00:00+01:00"),
      summary: "Silk Press at Glow Studio",
      description: "Booking reference booking-1",
    });

    expect(file).toContain("\r\nDTSTART:20261222T093000Z\r\n");
    expect(file).toContain("\r\nDTEND:20261222T100000Z\r\n");
    expect(file.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(file.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });
});
