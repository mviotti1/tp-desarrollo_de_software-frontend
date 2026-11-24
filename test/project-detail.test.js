import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { AxiosError } from "axios";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  setSession,
  clearSession,
} from "../src/shared/session/sessionStore.js";
import {
  getProjectDetail,
  getProjectHistory,
  saveProfile,
  closeProject,
  saveLog,
  deleteLog,
  associateProfile,
  detachProfile,
  deleteProfile,
} from "../src/features/proyectos/services/projectDetailService.js";
import { sortProjectLogs } from "../src/features/proyectos/adapters/projectLogs.js";
import { profileToEditor } from "../src/features/perfiles/profileEditor.js";
const originalAdapter = httpClient.defaults.adapter;
function auth() {
  const claims = {
    sub: "o1",
    rol: "colectivo",
    usuario: "org",
    exp: Math.floor(Date.now() / 1000) + 600,
  };
  setSession({
    token: `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`,
    rol: "colectivo",
    _id: "o1",
  });
}
afterEach(() => {
  clearSession();
  httpClient.defaults.adapter = originalAdapter;
});
const response = (config, data) => ({
  config,
  headers: {},
  status: 200,
  data: { status: "success", data },
});
test("detalle pide el proyecto y su organización por id, sin bajar los listados", async () => {
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push(config.url);
    if (config.url === "/proyectos/p1")
      return response(config, { _id: "p1", id_colectivo: "o1" });
    if (config.url === "/colectivos/o1")
      return response(config, { _id: "o1", nombre: "Organización" });
    return response(config, []);
  };
  const detail = await getProjectDetail("p1");
  assert.equal(detail.project._id, "p1");
  assert.equal(detail.organization.nombre, "Organización");
  assert.ok(calls.includes("/proyectos/p1/perfiles"));
  assert.ok(!calls.includes("/proyectos"));
  assert.ok(!calls.includes("/colectivos"));
});

test("un proyecto inexistente (404) muestra que no está disponible", async () => {
  httpClient.defaults.adapter = async (config) => {
    throw new AxiosError(
      "No encontrado",
      "ERR_BAD_REQUEST",
      config,
      {},
      { status: 404, config, data: { message: "No existe el proyecto" } },
    );
  };
  await assert.rejects(
    getProjectDetail("p9"),
    /Este proyecto no existe o ya no está disponible/,
  );
});

test("página de avances usa logros y organización existentes sin cargar perfiles innecesarios", async () => {
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push(config.url);
    const data =
      config.url === "/proyectos/p1"
        ? { _id: "p1", id_colectivo: "o1" }
        : config.url === "/colectivos/o1"
          ? { _id: "o1", nombre: "Organización" }
          : [{ _id: "l1", porcentajeConcrecion: 25 }];
    return response(config, data);
  };
  const result = await getProjectHistory("p1");
  assert.equal(result.organization.nombre, "Organización");
  assert.equal(result.logs[0].porcentajeConcrecion, 25);
  assert.deepEqual(calls.sort(), [
    "/colectivos/o1",
    "/proyectos/p1",
    "/proyectos/p1/logros",
  ]);
});

test("un error al cargar la organización no oculta el proyecto ni sus avances", async () => {
  httpClient.defaults.adapter = async (config) => {
    if (config.url === "/colectivos/o1")
      throw new Error("Organización no disponible");
    return response(
      config,
      config.url === "/proyectos/p1" ? { _id: "p1", id_colectivo: "o1" } : [],
    );
  };
  const result = await getProjectHistory("p1");
  assert.equal(result.project._id, "p1");
  assert.equal(result.organization, null);
});
test("perfil parcialmente guardado conserva ID para recuperar asociación", async () => {
  auth();
  httpClient.defaults.adapter = async (config) => {
    if (config.method === "post")
      return response(config, { _id: "f1", descripcion: "Frontend" });
    throw new AxiosError(
      "falla",
      "ERR_BAD_REQUEST",
      config,
      {},
      { status: 500, config, data: { message: "Error interno" } },
    );
  };
  await assert.rejects(
    saveProfile("p1", null, { descripcion: "Frontend" }),
    (error) =>
      error.createdProfile._id === "f1" && /sin crear otro perfil/.test(error.message),
  );
});
test("gestión envía rutas y cuerpos de cierre, perfiles y logros con token", async () => {
  auth();
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    assert.ok(config.headers.Authorization);
    calls.push({
      url: config.url,
      method: config.method,
      data: config.data ? JSON.parse(config.data) : undefined,
    });
    return response(config, {});
  };
  await closeProject("p1");
  await associateProfile("p1", "f1");
  await detachProfile("p1", "f1");
  await deleteProfile("f1");
  await saveLog("p1", null, { porcentajeConcrecion: 20 });
  await saveLog("p1", "l1", { porcentajeConcrecion: 50 });
  await deleteLog("p1", "l1");
  assert.deepEqual(calls[0].data, { finalizado: true });
  assert.deepEqual(
    calls.map((call) => call.method),
    ["patch", "put", "delete", "delete", "post", "patch", "delete"],
  );
  assert.equal(calls[4].url, "/proyectos/p1/logros");
  assert.equal(calls[6].url, "/proyectos/p1/logros/l1");
});
test("avance del mismo día usa desempate por ID sin mutar historial", () => {
  const logs = [
    { _id: "0001", fecha: "2026-11-15T12:00:00Z", porcentajeConcrecion: 20 },
    { _id: "0002", fecha: "2026-11-15T12:00:00Z", porcentajeConcrecion: 50 },
  ];
  assert.equal(sortProjectLogs(logs)[0].porcentajeConcrecion, 50);
  assert.equal(logs[0].porcentajeConcrecion, 20);
});

test("adaptar perfil conserva habilidades completas y rechaza referencias desconocidas", () => {
  const profile = {
    habilidadesRequeridas: ["s1"],
    habilidadesOpcionales: [{ _id: "s2" }],
  };
  const catalog = [
    { _id: "s1", codigo: "React" },
    { _id: "s2", codigo: "UX" },
  ];
  const editor = profileToEditor(profile, catalog);
  assert.deepEqual(editor.habilidadesRequeridas, ["React"]);
  assert.deepEqual(editor.habilidadesOpcionales, ["UX"]);
  assert.deepEqual(profile.habilidadesRequeridas, ["s1"]);
  assert.throws(
    () => profileToEditor(profile, catalog.slice(0, 1)),
    /no se guardará una versión incompleta/,
  );
});
