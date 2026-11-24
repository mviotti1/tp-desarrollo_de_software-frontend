import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  setSession,
  clearSession,
} from "../src/shared/session/sessionStore.js";
import {
  getProjectSkills,
  saveNewProfile,
  saveNewProject,
} from "../src/features/proyectos/services/createProjectService.js";

const adapter = httpClient.defaults.adapter;
afterEach(() => {
  httpClient.defaults.adapter = adapter;
  clearSession();
});

function authenticate() {
  const token = `header.${Buffer.from(JSON.stringify({ sub: "org-1", rol: "colectivo", usuario: "organizacion", exp: Math.floor(Date.now() / 1000) + 600 })).toString("base64url")}.signature`;
  setSession({ token, rol: "colectivo", _id: "org-1" });
  return token;
}
const response = (config, data) => ({
  config,
  status: 201,
  headers: {},
  data: { status: "success", data },
});

test("crea perfil con DTO completo, códigos del catálogo e identidad Bearer", async () => {
  const token = authenticate();
  const payload = {
    descripcion: "Desarrollo frontend",
    tipoCompromiso: { tipo: "horas_semanales", horas: 5 },
    habilidadesRequeridas: ["Desarrollo_Web_React"],
    habilidadesOpcionales: ["Diseño_UX_UI"],
    modalidadColaboracion: "gratuita",
    estadoPostulaciones: "abiertas",
    busquedaAbierta: true,
    cantidadColaboradoras: 2,
  };
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.method, "post");
    assert.equal(config.url, "/perfiles");
    assert.equal(config.headers.Authorization, `Bearer ${token}`);
    assert.deepEqual(JSON.parse(config.data), payload);
    return response(config, { _id: "perfil-guardado", ...payload });
  };
  assert.equal((await saveNewProfile(payload))._id, "perfil-guardado");
});

test("publica proyecto usando IDs de perfiles guardados y el dueño del token", async () => {
  authenticate();
  const payload = {
    titulo: "Web de la organización",
    descripcion: "Conectar a la comunidad",
    perfilesRequeridos: ["perfil-guardado-1", "perfil-guardado-2"],
  };
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.method, "post");
    assert.equal(config.url, "/proyectos");
    assert.equal(config.requiresAuth, true);
    assert.deepEqual(JSON.parse(config.data), payload);
    assert.equal(Object.hasOwn(JSON.parse(config.data), "id_colectivo"), false);
    return response(config, {
      _id: "proyecto-creado",
      ...payload,
      id_colectivo: "org-1",
    });
  };
  assert.equal((await saveNewProject(payload))._id, "proyecto-creado");
});

test("no da por creados recursos si el servidor no confirma su ID", async () => {
  authenticate();
  httpClient.defaults.adapter = async (config) =>
    response(config, { descripcion: "Sin ID" });
  await assert.rejects(saveNewProfile({}), /confirmar el perfil/);
  await assert.rejects(saveNewProject({}), /confirmar el proyecto/);
});

test("el catálogo de habilidades es público y rechaza respuestas incompatibles", async () => {
  authenticate();
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.url, "/habilidades");
    assert.equal(config.headers.Authorization, undefined);
    return response(config, { documentos: [] });
  };
  await assert.rejects(getProjectSkills(), /catálogo de habilidades/);
});
