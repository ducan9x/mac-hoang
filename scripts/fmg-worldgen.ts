/**
 * Headless world generator bridge for Mặc Hoang.
 * Runs against Fantasy-Map-Generator at the pinned commit (see vendor/fmg-commit.txt).
 *
 * Usage:
 *   FMG_ROOT=../Fantasy-Map-Generator npx vite-node -c "$FMG_ROOT/vitest.config.ts" scripts/fmg-worldgen.ts -- --seed=abc
 * Or from FMG root with MAC_HOANG_OUT env.
 */
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import "@/model/options/options-defaults";
import { Coastline } from "@/model/physical/coastline-generator";
import { generateMap } from "@/model/real-map.testing";
import { terrainClass } from "@/renderers/cultivation-terrain";
import { getIsolines } from "@/utils/path-utils";

const STARTING_TOWN = "Thanh Khê Trấn";
const FMG_COMMIT = process.env.FMG_COMMIT || "300e794f3ace0dcbac891407d7bad3bcb5cdd375";

function arg(name: string, fallback = ""): string {
  const hit = process.argv.find(a => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
}

function stablePickBurgIndex(seed: string, count: number): number {
  const digest = createHash("sha256").update(seed).digest();
  return digest.readUInt32BE(0) % Math.max(1, count);
}

function buildTerrainSvg(): string {
  const terrain = [
    { name: "Hoang Mạc", color: "#e8d7ad" },
    { name: "Tuyết Nguyên", color: "#dce7ec" },
    { name: "Bình Nguyên", color: "#dee6ce" },
    { name: "Cao Nguyên", color: "#dfd2c3" }
  ];
  const { cells } = pack;
  const types = new Uint8Array(cells.i.length);
  for (const i of cells.i) {
    const h = cells.h[i];
    let relief = 0;
    for (const j of cells.c[i]) relief = Math.max(relief, Math.abs(h - cells.h[j]));
    types[i] = terrainClass(h, cells.biome[i], grid.cells.temp[cells.g[i]], relief);
  }
  const regions = getIsolines(pack, i => types[i], { fill: true });
  const paths = Object.entries(regions).map(([id, region]) => {
    const { name, color } = terrain[Number(id) - 1] || terrain[0];
    return `<path d="${region.fill}" fill="${color}"><title>${name}</title></path>`;
  });
  return `<g id="cultivationTerrain">${paths.join("")}</g>`;
}

const seed = arg("seed", `mac-hoang-${Date.now()}`);
const points = Number(arg("points", "2000")) || 2000;
const outPath = arg("out", process.env.MAC_HOANG_OUT || "");

options.map.cultivation = true;
options.map.cultivationNames = true;
options.map.style = { ...(options.map.style || {}), preset: "macHoang" };

await generateMap({ seed, points, template: "continents" });

const burgsRaw = pack.burgs.filter(b => b.i && !b.removed);
const pick = stablePickBurgIndex(seed, burgsRaw.length);
const chosen = burgsRaw[pick];
chosen.name = STARTING_TOWN;

const features = pack.features
  .filter(f => f && f.type !== "ocean")
  .map(f => ({
    i: f.i,
    type: f.type,
    path: Coastline.getFeaturePath(f)
  }));

const snapshot = {
  fmgCommit: FMG_COMMIT,
  seed,
  width: options.map.graph.width,
  height: options.map.graph.height,
  stylePreset: "macHoang" as const,
  features,
  burgs: burgsRaw.map(b => ({
    i: b.i!,
    name: b.name,
    x: b.x,
    y: b.y,
    capital: Boolean(b.capital),
    population: b.population,
    isThanhKheTran: b.i === chosen.i
  })),
  states: pack.states
    .filter(s => s.i && !s.removed)
    .map(s => ({
      i: s.i!,
      name: s.name,
      color: s.color,
      capital: s.capital
    })),
  thanhKheTranBurgId: chosen.i!,
  terrainSvg: buildTerrainSvg()
};

const json = JSON.stringify(snapshot);
if (outPath) writeFileSync(outPath, json);
else process.stdout.write(json);
