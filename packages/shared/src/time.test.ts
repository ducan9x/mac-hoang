import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addMinutes, formatGameTime, initialTime } from "./index";

describe("shared time", () => {
  it("formats and advances", () => {
    assert.match(formatGameTime(initialTime()), /Năm 1/);
    const next = addMinutes(initialTime(), 125);
    assert.equal(next.hour, 10);
    assert.equal(next.minute, 5);
  });
});
