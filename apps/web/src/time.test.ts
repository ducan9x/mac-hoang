import { describe, expect, it } from "vitest";
import { addMinutes, formatGameTime, initialTime } from "@mac-hoang/shared";

describe("client shared time", () => {
  it("keeps Vietnamese clock labels", () => {
    expect(formatGameTime(initialTime())).toContain("08:00");
    expect(addMinutes(initialTime(), 30).minute).toBe(30);
  });
});
