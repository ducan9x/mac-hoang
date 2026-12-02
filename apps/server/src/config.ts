import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../..");

function resolveFmgRoot(): string {
  const fromEnv = process.env.FMG_ROOT;
  if (fromEnv && existsSync(fromEnv)) return resolve(fromEnv);
  const siblings = [
    resolve(repoRoot, "../Fantasy-Map-Generator"),
    resolve(repoRoot, "vendor/Fantasy-Map-Generator")
  ];
  for (const path of siblings) if (existsSync(path)) return path;
  throw new Error(
    "Không tìm thấy Fantasy-Map-Generator. Đặt FMG_ROOT hoặc clone vào vendor/Fantasy-Map-Generator."
  );
}

export const config = {
  port: Number(process.env.PORT || 8787),
  host: process.env.HOST || "127.0.0.1",
  repoRoot,
  fmgRoot: resolveFmgRoot(),
  fmgCommit: process.env.FMG_COMMIT || "300e794f3ace0dcbac891407d7bad3bcb5cdd375",
  dbPath: process.env.DB_PATH || resolve(repoRoot, "data/mac-hoang.sqlite"),
  worldgenScript: resolve(repoRoot, "scripts/fmg-worldgen.ts"),
  webDist: resolve(repoRoot, "apps/web/dist")
};
