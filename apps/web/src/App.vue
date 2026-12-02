<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import {
  formatGameTime,
  THANH_KHE_SPOTS,
  type SaveGame,
  type TownSpot
} from "@mac-hoang/shared";
import { api } from "./api";
import PharmacyView from "./components/PharmacyView.vue";
import TownMap from "./components/TownMap.vue";
import WorldMap from "./components/WorldMap.vue";

const seed = ref("thanh-khe-01");
const saveName = ref("Thử nghiệm mốc 1");
const save = ref<SaveGame | null>(null);
const saves = ref<Array<Pick<SaveGame, "id" | "name" | "seed" | "updatedAt">>>([]);
const busy = ref(false);
const status = ref("Nhập hạt giống rồi tạo thế giới thủy mặc.");
const fmgCommit = ref("");
const panOnlyNote = ref("Xem / kéo nhìn bản đồ: miễn phí thời gian. Chỉ khi bấm di chuyển mới tốn giờ khắc.");

const timeLabel = computed(() => (save.value ? formatGameTime(save.value.time) : "—"));
const placeLabel = computed(() => {
  if (!save.value) return "Chưa vào thế giới";
  const { map, spotId } = save.value.position;
  if (map === "thegioi") return "Bản đồ thế giới";
  if (map === "duoc-duong") return "Dược Đường · Thanh Khê Trấn";
  const spot = THANH_KHE_SPOTS.find(s => s.id === spotId);
  return spot ? `${spot.name} · Thanh Khê Trấn` : "Thanh Khê Trấn";
});

async function refreshSaves() {
  const data = await api.listSaves();
  saves.value = data.saves;
}

async function bootstrap() {
  try {
    const health = await api.health();
    fmgCommit.value = health.fmgCommit;
    await refreshSaves();
  } catch (error) {
    status.value = error instanceof Error ? error.message : "Không kết nối được máy chủ.";
  }
}

async function createWorld() {
  busy.value = true;
  status.value = "Đang khai mở thiên địa (FMG)…";
  try {
    const { save: created } = await api.createWorld({
      seed: seed.value.trim() || undefined,
      saveName: saveName.value.trim() || undefined
    });
    save.value = created;
    status.value = "Thế giới đã thành. Hãy vào cổng Thanh Khê Trấn.";
    await refreshSaves();
  } catch (error) {
    status.value = error instanceof Error ? error.message : "Tạo thế giới thất bại.";
  } finally {
    busy.value = false;
  }
}

async function loadSelected(id: string) {
  busy.value = true;
  try {
    const { save: loaded } = await api.getSave(id);
    save.value = loaded;
    seed.value = loaded.seed;
    saveName.value = loaded.name;
    status.value = `Đã tải lại ván «${loaded.name}»: ${placeLabel.value}, ${formatGameTime(loaded.time)}.`;
  } catch (error) {
    status.value = error instanceof Error ? error.message : "Tải ván thất bại.";
  } finally {
    busy.value = false;
  }
}

async function travel(to: SaveGame["position"], travelMinutes: number, okMessage: string) {
  if (!save.value) return;
  busy.value = true;
  try {
    const { save: next } = await api.move({
      saveId: save.value.id,
      to,
      travelMinutes
    });
    save.value = next;
    status.value = okMessage;
    await refreshSaves();
  } catch (error) {
    status.value = error instanceof Error ? error.message : "Di chuyển thất bại.";
  } finally {
    busy.value = false;
  }
}

function enterTown() {
  const gate = THANH_KHE_SPOTS.find(s => s.id === "cong")!;
  void travel(
    { map: "thanh-khe-tran", x: gate.x, y: gate.y, spotId: "cong" },
    30,
    "Đã vào Thanh Khê Trấn qua cổng. Thời gian +30 phút."
  );
}

function leaveTown() {
  if (!save.value) return;
  const burg = save.value.world.burgs.find(b => b.isThanhKheTran)!;
  void travel(
    { map: "thegioi", x: burg.x, y: burg.y },
    20,
    "Đã ra bản đồ thế giới. Thời gian +20 phút."
  );
}

function goSpot(spot: TownSpot) {
  void travel(
    { map: "thanh-khe-tran", x: spot.x, y: spot.y, spotId: spot.id },
    10,
    `Đi tới ${spot.name}. Thời gian +10 phút.`
  );
}

function enterPharmacy() {
  const pharmacy = THANH_KHE_SPOTS.find(s => s.id === "duoc-duong")!;
  void travel(
    { map: "duoc-duong", x: pharmacy.x, y: pharmacy.y, spotId: "duoc-duong" },
    5,
    "Đã vào Dược Đường. Thời gian +5 phút."
  );
}

function leavePharmacy() {
  const pharmacy = THANH_KHE_SPOTS.find(s => s.id === "duoc-duong")!;
  void travel(
    { map: "thanh-khe-tran", x: pharmacy.x, y: pharmacy.y, spotId: "duoc-duong" },
    5,
    "Ra phố Thanh Khê. Thời gian +5 phút."
  );
}

async function saveAgain() {
  if (!save.value) return;
  busy.value = true;
  try {
    const { save: next } = await api.touchSave(save.value.id);
    save.value = next;
    status.value = "Đã lưu ván vào SQLite.";
    await refreshSaves();
  } catch (error) {
    status.value = error instanceof Error ? error.message : "Lưu thất bại.";
  } finally {
    busy.value = false;
  }
}

onMounted(() => {
  void bootstrap();
});
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        Mặc Hoang
        <small>Bản chơi thử · thủy mặc · mốc 1</small>
      </div>
      <div class="meta">
        <div>{{ placeLabel }}</div>
        <div>{{ timeLabel }}</div>
        <div v-if="fmgCommit">FMG {{ fmgCommit.slice(0, 8) }}</div>
      </div>
    </header>

    <div class="layout">
      <aside class="panel stack">
        <h2>Khai mở thế giới</h2>
        <label class="hint" for="seed">Hạt giống</label>
        <input id="seed" v-model="seed" placeholder="ví dụ thanh-khe-01" :disabled="busy" />
        <label class="hint" for="saveName">Tên ván</label>
        <input id="saveName" v-model="saveName" :disabled="busy" />
        <button class="primary" :disabled="busy" @click="createWorld">Tạo thế giới</button>
        <button :disabled="busy || !save" @click="saveAgain">Lưu ván</button>
        <p class="hint">{{ panOnlyNote }}</p>

        <h2>Ván đã lưu</h2>
        <div class="save-list">
          <button
            v-for="item in saves"
            :key="item.id"
            :disabled="busy"
            @click="loadSelected(item.id)"
          >
            <strong>{{ item.name }}</strong><br />
            <span class="hint">{{ item.seed }} · {{ new Date(item.updatedAt).toLocaleString("vi-VN") }}</span>
          </button>
          <p v-if="!saves.length" class="hint">Chưa có ván nào.</p>
        </div>
      </aside>

      <main class="panel map-stage">
        <template v-if="save">
          <WorldMap
            v-if="save.position.map === 'thegioi'"
            :world="save.world"
            :player-x="save.position.x"
            :player-y="save.position.y"
            @enter-town="enterTown"
          />
          <TownMap
            v-else-if="save.position.map === 'thanh-khe-tran'"
            :player-x="save.position.x"
            :player-y="save.position.y"
            :highlight-id="save.position.spotId"
            @go-spot="goSpot"
            @leave-town="leaveTown"
            @enter-pharmacy="enterPharmacy"
          />
          <PharmacyView v-else @back="leavePharmacy" />
          <div class="toast">{{ status }}</div>
        </template>
        <div v-else class="toast">{{ status }}</div>
      </main>

      <aside class="panel stack">
        <h2>Nhật ký</h2>
        <div class="log">
          <div v-for="(line, index) in save?.log || []" :key="index">{{ line }}</div>
          <p v-if="!save?.log?.length" class="hint">Chưa có sự kiện.</p>
        </div>
        <h2>Mốc 1</h2>
        <p class="hint">
          Tạo thế giới → vào cổng Thanh Khê Trấn → tới Dược Đường → lưu và tải lại, xác nhận đúng thế giới,
          bản đồ con, vị trí và thời gian.
        </p>
      </aside>
    </div>
  </div>
</template>
