import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  clearSession,
  setSession,
} from "../src/shared/session/sessionStore.js";
import {
  getCorrespondents,
  getMessages,
  sendMessage,
} from "../src/features/mensajes/services/messageService.js";

const originalAdapter = httpClient.defaults.adapter;
function signIn(role = "colectivo") {
  const claims = Buffer.from(
    JSON.stringify({
      sub: "owner-1",
      rol: role,
      usuario: "prueba",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  ).toString("base64url");
  setSession({
    token: `header.${claims}.signature`,
    rol: role,
    _id: "owner-1",
  });
}
const respond = (config, data, metadata = {}) => ({
  status: 200,
  statusText: "OK",
  headers: {},
  config,
  data: { status: "success", data, ...metadata },
});
afterEach(() => {
  httpClient.defaults.adapter = originalAdapter;
  clearSession();
});

test("mensajes pagina con Bearer sin enviar la identidad del dueño", async () => {
  signIn("colaboradora");
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.url, "/mensajes");
    assert.equal(config.requiresAuth, true);
    assert.match(config.headers.Authorization, /^Bearer /);
    assert.deepEqual(config.params, { page: 3, limit: 8 });
    return respond(config, [{ _id: "message-1", contenido: "Hola" }], {
      total: 17,
      totalPages: 3,
      page: 3,
      limit: 8,
    });
  };
  const result = await getMessages(3);
  assert.equal(result.data[0]._id, "message-1");
  assert.equal(result.totalPages, 3);
});

test("el selector usa alias y preferencia de contacto sin conservar datos privados", async () => {
  signIn();
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.url, "/colaboradoras");
    assert.equal(config.requiresAuth, true);
    return respond(config, [
      {
        _id: "person-1",
        nombreFantasia: "Alias",
        cuentaGit: "dato-privado",
        nombre: "Privado",
        aceptaNotificaciones: true,
      },
      {
        _id: "person-2",
        nombreFantasia: "Otra persona",
        aceptaNotificaciones: false,
      },
    ]);
  };
  assert.deepEqual(await getCorrespondents("colectivo"), [
    { id: "person-1", name: "Alias", acceptsMessages: true },
    { id: "person-2", name: "Otra persona", acceptsMessages: false },
  ]);
});

test("enviar mensaje usa el DTO estricto y emisor del token", async () => {
  signIn();
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.method, "post");
    assert.equal(config.url, "/mensajes");
    assert.equal(config.requiresAuth, true);
    assert.deepEqual(JSON.parse(config.data), {
      id_colaboradora: "person-1",
      contenido: "Nuestro proyecto necesita tu ayuda.",
    });
    return respond(config, { _id: "message-1" });
  };
  assert.equal(
    (await sendMessage("person-1", "Nuestro proyecto necesita tu ayuda."))._id,
    "message-1",
  );
});

