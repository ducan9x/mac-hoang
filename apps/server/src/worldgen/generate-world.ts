import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import type { WorldSnapshot } from "@mac-hoang/shared";
import { config } from "../config.js";

function run(command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    child.stderr.on("data", chunk => {
      stderr += String(chunk);
    });
    child.on("error", reject);
    child.on("close", code => {
      if (code === 0) resolve();
      else reject(new Error(stderr || `worldgen thoát ${code}`));
    });
  });
}

export async function generateWorld(seed: string, points = 1800): Promise<WorldSnapshot> {
  const dir = mkdtempSync(join(tmpdir(), "mac-hoang-world-"));
  const out = join(dir, "world.json");
  try {
    await run(
      "npx",
      [
        "vite-node",
        "-c",
        "vitest.config.ts",
        config.worldgenScript,
        "--",
        `--seed=${seed}`,
        `--points=${points}`,
        `--out=${out}`
      ],
      config.fmgRoot,
      {
        ...process.env,
        FMG_COMMIT: config.fmgCommit,
        MAC_HOANG_OUT: out
      }
    );
    const snapshot = JSON.parse(readFileSync(out, "utf8")) as WorldSnapshot;
    snapshot.fmgCommit = config.fmgCommit;
    return snapshot;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
