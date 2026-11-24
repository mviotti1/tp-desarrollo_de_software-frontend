import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  setSession,
  clearSession,
} from "../src/shared/session/sessionStore.js";
import {
  getMyProfile,
  updateMyProfile,
} from "../src/features/auth/services/myProfileService.js";
import {
  profileToForm,
  formToProfilePayload,
} from "../src/features/auth/adapters/myProfileEditor.js";
import { getOrganizations } from "../src/features/colectivos/collectiveService.js";

const originalAdapter = httpClient.defaults.adapter;
afterEach(() => {
  httpClient.defaults.adapter = originalAdapter;
  clearSession();
});
const response = (config, data, extra = {}) => ({
  config,
  status: 200,
  headers: {},
  data: { status: "success", data, ...extra },
});

const skills = [{ _id: "s1", codigo: "REACT", titulo: "React" }];
const fullPerson = {
  _id: "c1",
  nombreFantasia: "Lucía",
  cuentaGit: "lucia-git",
  habilidades: ["s1"],
  aceptaNotificaciones: false,
  nombre: "Lucía",
  apellido: "Pérez",
  presentacion: "Mi presentación",
  pronombres: ["ella", "elle"],
};

test("PUT de colaboradora conserva todos los opcionales cuando solo cambia el alias", () => {
  const form = profileToForm("colaboradora", fullPerson, skills);
  assert.deepEqual(form.habilidades, ["REACT"]);
  form.nombreFantasia = "Nuevo alias";
  const body = formToProfilePayload("colaboradora", form, { skills });
  assert.deepEqual(body, {
    nombreFantasia: "Nuevo alias",
    habilidades: ["REACT"],
    aceptaNotificaciones: false,
    nombre: "Lucía",
    apellido: "Pérez",
    presentacion: "Mi presentación",
    pronombres: ["ella", "elle"],
  });
  for (const name of ["_id", "cuentaGit", "usuario", "password"])
    assert.equal(Object.hasOwn(body, name), false);
  assert.deepEqual(fullPerson.habilidades, ["s1"]);
});

test("un ID de habilidad sin código resoluble bloquea la edición", () => {
  assert.throws(
    () => profileToForm("colaboradora", fullPerson, []),
    /resolver todas tus habilidades/,
  );
});

test("pronombres sin editar conservan exactamente los elementos originales del array", () => {
  const original = { ...fullPerson, pronombres: ["ella, elle", " él "] };
  const form = profileToForm("colaboradora", original, skills);
  form.nombreFantasia = "Otro alias";
  assert.deepEqual(
    formToProfilePayload("colaboradora", form, { skills }).pronombres,
    original.pronombres,
  );
});

test("PUT de colectivo limita campos y exige localidad real y tipo exacto", () => {
  const person = {
    _id: "o1",
    nombre: "No editable",
    descripcion: "Causa",
    tipo: "ONG",
    ubicacion: { idLocalidad: "l1", direccion: "Calle 1" },
  };
  const form = profileToForm("colectivo", person);
  const body = formToProfilePayload("colectivo", form, {
    locations: [{ id: "l1" }],
  });
  assert.deepEqual(body, {
    descripcion: "Causa",
    tipo: "ONG",
    ubicacion: { idLocalidad: "l1", direccion: "Calle 1" },
  });
  assert.throws(
    () =>
      formToProfilePayload(
        "colectivo",
        { ...form, tipo: "ong" },
        { locations: [{ id: "l1" }] },
      ),
    /Revisá/,
  );
  assert.throws(
    () => formToProfilePayload("colectivo", form, { locations: [] }),
    /Revisá/,
  );
});

test("edición envía PUT privado para cada rol y comprueba el envoltorio de éxito", async () => {
  for (const rol of ["colaboradora", "colectivo"]) {
    const id = rol === "colectivo" ? "o1" : "c1";
    const claims = {
      sub: id,
      rol,
      usuario: "prueba",
      exp: Math.floor(Date.now() / 1000) + 600,
    };
    const session = setSession({
      token: `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`,
      rol,
      _id: id,
    });
    const payload = { descripcion: "Causa" };
    httpClient.defaults.adapter = async (config) => {
      assert.equal(config.method, "put");
      assert.equal(
        config.url,
        `${rol === "colectivo" ? "/colectivos" : "/colaboradoras"}/${id}`,
      );
      assert.equal(config.requiresAuth, true);
      assert.equal(config.headers.Authorization, `Bearer ${session.token}`);
      assert.deepEqual(JSON.parse(config.data), payload);
      return response(config, { _id: id, descripcion: "Causa" });
    };
    assert.equal((await updateMyProfile(session, payload))._id, id);
    httpClient.defaults.adapter = async (config) => ({
      ...response(config, { _id: id }),
      data: { status: "fail", data: { _id: id } },
    });
    await assert.rejects(
      updateMyProfile(session, payload),
      /confirmar los cambios/,
    );
  }
});

test("catálogo compartido de colectivos recorre todas las páginas", async () => {
  const pages = [];
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.url, "/colectivos");
    pages.push(config.params.page);
    return response(config, [{ _id: `o${config.params.page}` }], {
      totalPages: 2,
    });
  };
  assert.deepEqual(
    (await getOrganizations()).map((item) => item._id),
    ["o1", "o2"],
  );
  assert.deepEqual(pages, [1, 2]);
});

test("mi perfil obtiene la cuenta propia por id, sin bajar el listado de colaboradoras", async () => {
  const claims = {
    sub: "c1",
    rol: "colaboradora",
    usuario: "prueba",
    exp: Math.floor(Date.now() / 1000) + 600,
  };
  const session = setSession({
    token: `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`,
    rol: "colaboradora",
    _id: "c1",
  });
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push(config.url);
    if (config.url === "/colaboradoras/c1") {
      assert.ok(config.headers.Authorization);
      return response(config, { _id: "c1", nombreFantasia: "Mi cuenta" });
    }
    if (config.url === "/habilidades") return response(config, []);
    throw new Error(`Consulta inesperada: ${config.url}`);
  };
  const result = await getMyProfile(session);
  assert.equal(result.person.nombreFantasia, "Mi cuenta");
  assert.deepEqual(calls.sort(), ["/colaboradoras/c1", "/habilidades"]);
});

test("mi perfil de organización se obtiene por id, sin recorrer las páginas de colectivos", async () => {
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push(config.url);
    if (config.url === "/colectivos/o1")
      return response(config, { _id: "o1", nombre: "Mi organización" });
    throw new Error(`Consulta inesperada: ${config.url}`);
  };
  const result = await getMyProfile({ id: "o1", rol: "colectivo" });
  assert.equal(result.person.nombre, "Mi organización");
  assert.deepEqual(calls, ["/colectivos/o1"]);
});
