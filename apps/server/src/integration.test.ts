import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { createWorld, loadSave, move } from "./game.js";

describe("milestone 1 flow", () => {
  let saveId = "";

  it("creates world, enters town and pharmacy, reloads state", async () => {
    const created = await createWorld({ seed: "integration-m1", saveName: "Integration" });
    saveId = created.id;
    assert.equal(created.position.map, "thegioi");
    assert.ok(created.world.burgs.some(b => b.isThanhKheTran && b.name === "Thanh Khê Trấn"));

    const inTown = move({
      saveId,
      travelMinutes: 30,
      to: { map: "thanh-khe-tran", x: 120, y: 280, spotId: "cong" }
    });
    assert.equal(inTown.position.map, "thanh-khe-tran");
    assert.equal(inTown.time.minute, 30);

    const inPharmacy = move({
      saveId,
      travelMinutes: 5,
      to: { map: "duoc-duong", x: 420, y: 200, spotId: "duoc-duong" }
    });
    assert.equal(inPharmacy.position.map, "duoc-duong");
    assert.equal(inPharmacy.time.minute, 35);

    const reloaded = loadSave(saveId);
    assert.equal(reloaded.seed, "integration-m1");
    assert.equal(reloaded.position.map, "duoc-duong");
    assert.equal(reloaded.position.spotId, "duoc-duong");
    assert.deepEqual(reloaded.time, inPharmacy.time);
  });

  after(() => {
    assert.ok(saveId);
  });
});
