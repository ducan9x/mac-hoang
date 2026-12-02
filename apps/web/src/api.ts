import type { CreateWorldRequest, MoveRequest, SaveGame } from "@mac-hoang/shared";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Lỗi ${response.status}`);
  return data as T;
}

export const api = {
  health: () => request<{ ok: boolean; fmgCommit: string }>("/api/health"),
  listSaves: () => request<{ saves: Array<Pick<SaveGame, "id" | "name" | "seed" | "updatedAt">> }>("/api/saves"),
  getSave: (id: string) => request<{ save: SaveGame }>(`/api/saves/${id}`),
  createWorld: (body: CreateWorldRequest) =>
    request<{ save: SaveGame }>("/api/worlds", { method: "POST", body: JSON.stringify(body) }),
  move: (body: MoveRequest) => request<{ save: SaveGame }>("/api/move", { method: "POST", body: JSON.stringify(body) }),
  touchSave: (id: string) => request<{ save: SaveGame }>(`/api/saves/${id}/touch`, { method: "POST", body: "{}" })
};
