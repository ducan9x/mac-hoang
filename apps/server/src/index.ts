import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import { existsSync } from "node:fs";
import Fastify from "fastify";
import type { CreateWorldRequest, MoveRequest, SaveGame } from "@mac-hoang/shared";
import { THANH_KHE_SPOTS } from "@mac-hoang/shared";
import { config } from "./config.js";
import { createWorld, loadSave, move, persistSave, savesSummary } from "./game.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });

app.get("/api/health", async () => ({
  ok: true,
  fmgCommit: config.fmgCommit,
  fmgRoot: config.fmgRoot
}));

app.get("/api/town/thanh-khe", async () => ({
  name: "Thanh Khê Trấn",
  spots: THANH_KHE_SPOTS
}));

app.get("/api/saves", async () => ({ saves: savesSummary() }));

app.get<{ Params: { id: string } }>("/api/saves/:id", async request => {
  return { save: loadSave(request.params.id) };
});

app.post<{ Body: CreateWorldRequest }>("/api/worlds", async (request, reply) => {
  try {
    const save = await createWorld(request.body || {});
    return reply.code(201).send({ save });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: error instanceof Error ? error.message : "Lỗi tạo thế giới" });
  }
});

app.post<{ Body: MoveRequest }>("/api/move", async (request, reply) => {
  try {
    const save = move(request.body);
    return { save };
  } catch (error) {
    return reply.code(400).send({ error: error instanceof Error ? error.message : "Lỗi di chuyển" });
  }
});

app.post<{ Params: { id: string } }>("/api/saves/:id/touch", async (request, reply) => {
  try {
    const save = loadSave(request.params.id);
    return { save: persistSave(save) };
  } catch (error) {
    return reply.code(404).send({ error: error instanceof Error ? error.message : "Không thấy ván" });
  }
});

app.put<{ Params: { id: string }; Body: SaveGame }>("/api/saves/:id", async (request, reply) => {
  try {
    const existing = loadSave(request.params.id);
    const incoming = request.body;
    if (incoming.id !== existing.id) return reply.code(400).send({ error: "id không khớp" });
    return { save: persistSave(incoming) };
  } catch (error) {
    return reply.code(404).send({ error: error instanceof Error ? error.message : "Không thấy ván" });
  }
});

if (existsSync(config.webDist)) {
  await app.register(fastifyStatic, { root: config.webDist, prefix: "/" });
  app.setNotFoundHandler((request, reply) => {
    if (request.url.startsWith("/api/")) return reply.code(404).send({ error: "Not found" });
    return reply.sendFile("index.html");
  });
}

await app.listen({ port: config.port, host: config.host });
app.log.info(`Mặc Hoang server tại http://${config.host}:${config.port}`);
app.log.info(`FMG commit ${config.fmgCommit} @ ${config.fmgRoot}`);
