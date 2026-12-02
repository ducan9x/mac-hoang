import {
  addMinutes,
  formatGameTime,
  initialTime,
  PHARMACY,
  STARTING_TOWN,
  THANH_KHE_SPOTS,
  type CreateWorldRequest,
  type GamePosition,
  type MapView,
  type MoveRequest,
  type SaveGame
} from "@mac-hoang/shared";
import { nanoid } from "nanoid";
import { config } from "./config.js";
import { getSave, listSaves, upsertSave } from "./db.js";
import { generateWorld } from "./worldgen/generate-world.js";

function nowIso(): string {
  return new Date().toISOString();
}

function pushLog(save: SaveGame, line: string): void {
  save.log = [`[${formatGameTime(save.time)}] ${line}`, ...save.log].slice(0, 40);
}

export async function createWorld(body: CreateWorldRequest): Promise<SaveGame> {
  const seed = (body.seed || "").trim() || `mac-${nanoid(8)}`;
  const world = await generateWorld(seed);
  const gate = THANH_KHE_SPOTS.find(s => s.id === "cong")!;
  const createdAt = nowIso();
  const save: SaveGame = {
    id: nanoid(12),
    name: body.saveName?.trim() || `Ván ${seed}`,
    createdAt,
    updatedAt: createdAt,
    seed,
    fmgCommit: config.fmgCommit,
    world,
    position: {
      map: "thegioi",
      x: world.burgs.find(b => b.isThanhKheTran)?.x ?? world.width / 2,
      y: world.burgs.find(b => b.isThanhKheTran)?.y ?? world.height / 2,
      spotId: undefined
    },
    time: initialTime(),
    log: []
  };
  pushLog(save, `Thiên địa khai mở với hạt giống «${seed}». ${STARTING_TOWN} đã hiện trên bản đồ thủy mặc.`);
  pushLog(save, `Đứng gần cổng ${gate.name}. Xem bản đồ không tốn thời gian; di chuyển mới hao giờ khắc.`);
  upsertSave(save);
  return save;
}

function assertReachable(from: GamePosition, to: GamePosition): void {
  const key = `${from.map}->${to.map}`;
  const allowed = new Set([
    "thegioi->thegioi",
    "thegioi->thanh-khe-tran",
    "thanh-khe-tran->thegioi",
    "thanh-khe-tran->thanh-khe-tran",
    "thanh-khe-tran->duoc-duong",
    "duoc-duong->thanh-khe-tran",
    "duoc-duong->duoc-duong"
  ]);
  if (!allowed.has(key)) throw new Error(`Không thể đi từ ${from.map} sang ${to.map}.`);

  if (from.map === "thegioi" && to.map === "thanh-khe-tran") {
    // entering town through the gate
    return;
  }
  if (from.map === "thanh-khe-tran" && to.map === "duoc-duong" && to.spotId !== "duoc-duong" && !to.spotId) {
    to.spotId = "duoc-duong";
  }
  if (to.map === "thanh-khe-tran" && to.spotId) {
    const spot = THANH_KHE_SPOTS.find(s => s.id === to.spotId);
    if (!spot) throw new Error("Không tìm thấy địa điểm trong trấn.");
  }
  if (to.map === "duoc-duong") {
    to.spotId = "duoc-duong";
    to.x = THANH_KHE_SPOTS.find(s => s.id === "duoc-duong")!.x;
    to.y = THANH_KHE_SPOTS.find(s => s.id === "duoc-duong")!.y;
  }
}

function describeArrival(map: MapView, spotId?: string): string {
  if (map === "thegioi") return "Trở lại bản đồ thế giới thủy mặc.";
  if (map === "duoc-duong") return `Bước vào ${PHARMACY}. Mùi linh thảo quyện trong không khí.`;
  if (spotId) {
    const spot = THANH_KHE_SPOTS.find(s => s.id === spotId);
    return spot ? `Đến ${spot.name}.` : `Di chuyển trong ${STARTING_TOWN}.`;
  }
  return `Vào ${STARTING_TOWN} qua cổng trấn.`;
}

export function move(body: MoveRequest): SaveGame {
  const save = getSave(body.saveId);
  if (!save) throw new Error("Không tìm thấy ván đã lưu.");
  if (!Number.isFinite(body.travelMinutes) || body.travelMinutes < 0) {
    throw new Error("travelMinutes không hợp lệ.");
  }
  if (body.travelMinutes === 0) {
    throw new Error("Di chuyển phải tốn thời gian (> 0). Xem bản đồ thì không gọi API di chuyển.");
  }

  const next = { ...body.to };
  assertReachable(save.position, next);

  if (next.map === "thanh-khe-tran" && !next.spotId) next.spotId = "cong";
  if (next.spotId) {
    const spot = THANH_KHE_SPOTS.find(s => s.id === next.spotId);
    if (spot) {
      next.x = spot.x;
      next.y = spot.y;
    }
  }

  save.time = addMinutes(save.time, body.travelMinutes);
  save.position = next;
  save.updatedAt = nowIso();
  pushLog(save, describeArrival(next.map, next.spotId));
  upsertSave(save);
  return save;
}

export function loadSave(id: string): SaveGame {
  const save = getSave(id);
  if (!save) throw new Error("Không tìm thấy ván đã lưu.");
  return save;
}

export function savesSummary() {
  return listSaves();
}

export function persistSave(save: SaveGame): SaveGame {
  save.updatedAt = nowIso();
  upsertSave(save);
  return save;
}
