import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  clearSession,
  setSession,
} from "../src/shared/session/sessionStore.js";
import {
  adaptCollaborations,
  getMyCollaborations,
  removeCollaboration,
} from "../src/features/colaboraciones/collaborationService.js";

const originalAdapter = httpClient.defaults.adapter;
afterEach(() => {
  httpClient.defaults.adapter = originalAdapter;
  clearSession();
});

test("usa los nombres que trae la colaboración sin alterar anonimato ni IDs originales", () => {
  const original = {
    _id: "collab",
    id_proyecto: "p",
    id_perfil: "r",
    id_colaboradora: "c",
    anonima: true,
    proyecto: { _id: "p", titulo: "Proyecto", finalizado: true },
    perfil: { _id: "r", descripcion: "Frontend" },
    colaboradora: { _id: "c", nombreFantasia: "Alias" },
  };
  const copia = structuredClone(original);
  const [result] = adaptCollaborations([original]);
  assert.equal(result.projectTitle, "Proyecto");
  assert.equal(result.projectFinished, true);
  assert.equal(result.profileDescription, "Frontend");
  assert.equal(result.collaboratorName, "Alias");
  assert.equal(result.anonima, true);
  assert.equal(result.id_colaboradora, "c");
  assert.deepEqual(original, copia);
});

test("mis colaboraciones hace un solo pedido, sin bajar proyectos, perfiles ni colaboradoras", async () => {
  const payload = Buffer.from(
    JSON.stringify({ sub: "c", rol: "colaboradora", usuario: "p", exp: Math.floor(Date.now() / 1000) + 60 }),
  ).toString("base64url");
  setSession({ token: `header.${payload}.signature`, rol: "colaboradora", _id: "c" });
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push(config.url);
    return {
      config,
      status: 200,
      headers: {},
      data: {
        status: "success",
        data: [{ _id: "co1", id_proyecto: "p", proyecto: { _id: "p", titulo: "Portal" } }],
      },
    };
  };
  const [result] = await getMyCollaborations();
  assert.deepEqual(calls, ["/colaboraciones"]);
  assert.equal(result.projectTitle, "Portal");
});

test("baja usa identidad del token sin enviar rol o dueño", async () => {
  const payload = Buffer.from(
    JSON.stringify({
      sub: "c",
      rol: "colaboradora",
      usuario: "prueba",
      exp: Math.floor(Date.now() / 1000) + 60,
    }),
  ).toString("base64url");
  setSession({
    token: `header.${payload}.signature`,
    rol: "colaboradora",
    _id: "c",
  });
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.method, "delete");
    assert.equal(config.url, "/colaboraciones/collab");
    assert.equal(config.requiresAuth, true);
    assert.equal(config.data, undefined);
    return {
      status: 200,
      config,
      headers: {},
      data: { status: "success", data: { _id: "collab" } },
    };
  };
  assert.equal((await removeCollaboration("collab"))._id, "collab");
});
