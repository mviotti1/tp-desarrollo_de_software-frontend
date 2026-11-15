import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  clearSession,
  setSession,
} from "../src/shared/session/sessionStore.js";
import {
  adaptCollaborations,
  removeCollaboration,
} from "../src/features/colaboraciones/services/collaborationService.js";

const originalAdapter = httpClient.defaults.adapter;
afterEach(() => {
  httpClient.defaults.adapter = originalAdapter;
  clearSession();
});

test("resuelve nombres privados sin alterar anonimato ni IDs originales", () => {
  const original = {
    _id: "collab",
    id_proyecto: "p",
    id_perfil: "r",
    id_colaboradora: "c",
    anonima: true,
  };
  const [result] = adaptCollaborations(
    [original],
    [{ _id: "p", titulo: "Proyecto" }],
    [{ _id: "r", descripcion: "Frontend" }],
    [{ _id: "c", nombreFantasia: "Alias" }],
  );
  assert.equal(result.projectTitle, "Proyecto");
  assert.equal(result.profileDescription, "Frontend");
  assert.equal(result.collaboratorName, "Alias");
  assert.equal(result.anonima, true);
  assert.deepEqual(original, {
    _id: "collab",
    id_proyecto: "p",
    id_perfil: "r",
    id_colaboradora: "c",
    anonima: true,
  });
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
