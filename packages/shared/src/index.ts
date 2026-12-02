export type MapView = "thegioi" | "thanh-khe-tran" | "duoc-duong";

export type WorldFeature = {
  i: number;
  type: "island" | "lake" | "ocean" | string;
  path: string;
};

export type WorldBurg = {
  i: number;
  name: string;
  x: number;
  y: number;
  capital?: boolean;
  population?: number;
  isThanhKheTran?: boolean;
};

export type WorldState = {
  i: number;
  name: string;
  color?: string;
  capital?: number;
};

export type WorldSnapshot = {
  fmgCommit: string;
  seed: string;
  width: number;
  height: number;
  stylePreset: "macHoang";
  features: WorldFeature[];
  burgs: WorldBurg[];
  states: WorldState[];
  thanhKheTranBurgId: number;
  terrainSvg?: string;
};

export type TownSpot = {
  id: string;
  name: string;
  x: number;
  y: number;
  kind: "cong" | "duoc-duong" | "cho" | "quan-tra" | "khac";
  description: string;
};

export type GameTime = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

export type GamePosition = {
  map: MapView;
  x: number;
  y: number;
  spotId?: string;
};

export type SaveGame = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  seed: string;
  fmgCommit: string;
  world: WorldSnapshot;
  position: GamePosition;
  time: GameTime;
  log: string[];
};

export type CreateWorldRequest = {
  seed?: string;
  saveName?: string;
};

export type CreateWorldResponse = {
  save: SaveGame;
};

export type MoveRequest = {
  saveId: string;
  to: GamePosition;
  /** Di chuyển tốn thời gian; xem bản đồ thì không gửi move */
  travelMinutes: number;
};

export type MoveResponse = {
  save: SaveGame;
};

export const STARTING_TOWN = "Thanh Khê Trấn";
export const STARTING_GATE = "Cổng Thanh Khê";
export const PHARMACY = "Dược Đường";

export const THANH_KHE_SPOTS: TownSpot[] = [
  {
    id: "cong",
    name: STARTING_GATE,
    x: 120,
    y: 280,
    kind: "cong",
    description: "Cổng chính dẫn vào Thanh Khê Trấn. Từ đây có thể trở lại bản đồ thế giới."
  },
  {
    id: "cho",
    name: "Chợ Thanh Khê",
    x: 260,
    y: 220,
    kind: "cho",
    description: "Chợ nhỏ bên khe nước trong, người qua kẻ lại mua bán linh thảo."
  },
  {
    id: "quan-tra",
    name: "Quán Trà Hàn Nguyệt",
    x: 340,
    y: 160,
    kind: "khac",
    description: "Quán trà ven đường, nghe ngóng tin tức giang hồ."
  },
  {
    id: "duoc-duong",
    name: PHARMACY,
    x: 420,
    y: 200,
    kind: "duoc-duong",
    description: "Dược đường của trấn. Trong có bàn thảo dược và mùi đan hương nhè nhẹ."
  }
];

export function formatGameTime(time: GameTime): string {
  const hh = String(time.hour).padStart(2, "0");
  const mm = String(time.minute).padStart(2, "0");
  return `Năm ${time.year}, tháng ${time.month}, ngày ${time.day} — ${hh}:${mm}`;
}

export function addMinutes(time: GameTime, minutes: number): GameTime {
  const total = ((((time.hour * 60 + time.minute + minutes) % (24 * 60)) + 24 * 60) % (24 * 60));
  let dayCarry = Math.floor((time.hour * 60 + time.minute + minutes) / (24 * 60));
  let day = time.day + dayCarry;
  let month = time.month;
  let year = time.year;
  while (day > 30) {
    day -= 30;
    month += 1;
  }
  while (month > 12) {
    month -= 12;
    year += 1;
  }
  return {
    year,
    month,
    day,
    hour: Math.floor(total / 60),
    minute: total % 60
  };
}

export function initialTime(): GameTime {
  return { year: 1, month: 3, day: 7, hour: 8, minute: 0 };
}
