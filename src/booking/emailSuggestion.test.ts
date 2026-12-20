import { describe, expect, it } from "vitest";
import { suggestEmail } from "./emailSuggestion";

describe("suggestEmail", () => {
  it("fixes a common typo in the domain", () => {
    expect(suggestEmail("ada@gmial.com")).toBe("ada@gmail.com");
  });

  it("leaves correct, real look-alike and unknown domains alone", () => {
    expect(suggestEmail("ada@gmail.com")).toBeNull();
    expect(suggestEmail("ada@ymail.com")).toBeNull();
    expect(suggestEmail("ada@hotspotsbeauty.com")).toBeNull();
  });
});
