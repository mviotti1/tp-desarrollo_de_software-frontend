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
} from "../src/features/mensajes/messageService.js";
import {
  getNotifications,
  markRead,
} from "../src/features/notificaciones/notificationService.js";
import { getPendingApplications } from "../src/features/postulaciones/services/pendingApplicationsService.js";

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

test("bandeja de postulaciones consulta solo perfiles vigentes de proyectos propios y recorre páginas", async () => {
  signIn();
  const paths = [];
  httpClient.defaults.adapter = async (config) => {
    paths.push(config.url);
    // Solo los proyectos propios. El backend ya excluye los perfiles dados de baja del populate.
    if (config.url === "/colectivos/owner-1/proyectos")
      return respond(
        config,
        [
          {
            _id: "p1",
            id_colectivo: "owner-1",
            titulo: "Proyecto propio",
            perfilesRequeridos: [{ _id: "f1", descripcion: "Tester" }],
          },
        ],
        { totalPages: 1 },
      );
    assert.equal(config.url, "/proyectos/p1/perfiles/f1/postulaciones");
    assert.equal(config.requiresAuth, true);
    return respond(
      config,
      config.params.page === 1
        ? [{ estado: "pendiente" }, { estado: "aceptada" }]
        : [{ estado: "pendiente" }],
      { totalPages: 2 },
    );
  };
  const groups = await getPendingApplications({ id: "owner-1" });
  assert.deepEqual(groups, [
    {
      projectId: "p1",
      projectTitle: "Proyecto propio",
      profileId: "f1",
      profileName: "Tester",
      count: 2,
    },
  ]);
  assert.equal(
    paths.filter((path) => path.endsWith("postulaciones")).length,
    2,
  );
  // Ya no baja el catálogo completo de proyectos ni de perfiles.
  assert.equal(paths.includes("/proyectos"), false);
  assert.equal(paths.includes("/perfiles"), false);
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

test("notificaciones consulta una página privada con los metadatos del backend", async () => {
  signIn();
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.url, "/notificaciones");
    assert.equal(config.requiresAuth, true);
    assert.deepEqual(config.params, { page: 2, limit: 10 });
    return respond(
      config,
      [{ _id: "notice-1", contenido: "Una novedad", leido: false }],
      { total: 11, totalPages: 2, page: 2, limit: 10 },
    );
  };
  const result = await getNotifications(2);
  assert.equal(result.data[0].leido, false);
  assert.equal(result.total, 11);
});

test("marcar aviso como leído manda solo leido true y conserva el conflicto 409", async () => {
  signIn();
  const conflict = Object.assign(new Error("Ya leído"), {
    response: { status: 409 },
  });
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.url, "/notificaciones/notice-1");
    assert.equal(config.method, "patch");
    assert.equal(config.requiresAuth, true);
    assert.deepEqual(JSON.parse(config.data), { leido: true });
    throw conflict;
  };
  await assert.rejects(markRead("notice-1"), (error) => error === conflict);
});
