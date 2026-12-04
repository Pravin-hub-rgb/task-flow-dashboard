import { it, expect, describe } from "vitest";
import { getDeadlineStyle } from "./dateUtilities";

describe("getDeadlineStyle", () => {
  it("marks a passed deadline as red", () => {
    expect(getDeadlineStyle("2020-01-01")).toContain("text-red-700");
  });

  it("marks a deadline within 3 days as amber", () => {
    const soon = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];
    expect(getDeadlineStyle(soon)).toContain("text-amber-700");
  });

  it("marks a far-future deadline as normal", () => {
    expect(getDeadlineStyle("2099-12-31")).toContain("text-gray-600");
  });
});
