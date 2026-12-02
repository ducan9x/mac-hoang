import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addMinutes, formatGameTime, initialTime } from "@mac-hoang/shared";
import { move } from "./game.js";
import { upsertSave } from "./db.js";
import type { SaveGame } from "@mac-hoang/shared";

describe("time rules", () => {
  it("formats Vietnamese game time", () => {
    assert.equal(formatGameTime(initialTime()), "Năm 1, tháng 3, ngày 7 — 08:00");
  });

  it("adds minutes across midnight", () => {
    const next = addMinutes({ year: 1, month: 1, day: 1, hour: 23, minute: 50 }, 20);
    assert.deepEqual(next, { year: 1, month: 1, day: 2, hour: 0, minute: 10 });
  });
});

describe("move persistence shape", () => {
  it("rejects zero-cost moves", () => {
    const save: SaveGame = {
      id: "test-save",
      name: "Thử",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      seed: "s",
      fmgCommit: "x",
      world: {
        fmgCommit: "x",
        seed: "s",
        width: 100,
        height: 100,
        stylePreset: "macHoang",
        features: [],
        burgs: [{ i: 1, name: "Thanh Khê Trấn", x: 10, y: 10, isThanhKheTran: true }],
        states: [],
        thanhKheTranBurgId: 1
      },
      position: { map: "thegioi", x: 10, y: 10 },
      time: initialTime(),
      log: []
    };
    upsertSave(save);
    assert.throws(
      () =>
        move({
          saveId: "test-save",
          travelMinutes: 0,
          to: { map: "thanh-khe-tran", x: 120, y: 280, spotId: "cong" }
        }),
      /tốn thời gian/
    );
  });
});
