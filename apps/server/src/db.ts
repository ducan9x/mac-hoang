import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { SaveGame } from "@mac-hoang/shared";
import { config } from "./config.js";

mkdirSync(dirname(config.dbPath), { recursive: true });

export const db = new Database(config.dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS saves (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  seed TEXT NOT NULL,
  fmg_commit TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`);

type SaveRow = {
  id: string;
  name: string;
  seed: string;
  fmg_commit: string;
  payload: string;
  created_at: string;
  updated_at: string;
};

export function upsertSave(save: SaveGame): void {
  db.prepare(
    `INSERT INTO saves (id, name, seed, fmg_commit, payload, created_at, updated_at)
     VALUES (@id, @name, @seed, @fmg_commit, @payload, @created_at, @updated_at)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       seed = excluded.seed,
       fmg_commit = excluded.fmg_commit,
       payload = excluded.payload,
       updated_at = excluded.updated_at`
  ).run({
    id: save.id,
    name: save.name,
    seed: save.seed,
    fmg_commit: save.fmgCommit,
    payload: JSON.stringify(save),
    created_at: save.createdAt,
    updated_at: save.updatedAt
  });
}

export function getSave(id: string): SaveGame | null {
  const row = db.prepare(`SELECT payload FROM saves WHERE id = ?`).get(id) as { payload: string } | undefined;
  return row ? (JSON.parse(row.payload) as SaveGame) : null;
}

export function listSaves(): Array<Pick<SaveGame, "id" | "name" | "seed" | "createdAt" | "updatedAt" | "fmgCommit">> {
  const rows = db
    .prepare(`SELECT id, name, seed, fmg_commit, created_at, updated_at FROM saves ORDER BY updated_at DESC`)
    .all() as SaveRow[];
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    seed: row.seed,
    fmgCommit: row.fmg_commit,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));
}

export function deleteSave(id: string): boolean {
  const result = db.prepare(`DELETE FROM saves WHERE id = ?`).run(id);
  return result.changes > 0;
}
