import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  setSession,
  clearSession,
} from "../src/shared/session/sessionStore.js";
import { getPanelProjects } from "../src/features/panel/panelService.js";
import {
  getOrganizationProjects,
  getProjectPage,
} from "../src/features/proyectos/services/projectService.js";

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

test("mi espacio de una organización pide solo la primera página y usa el total del backend", async () => {
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push({ url: config.url, params: config.params });
    return response(
      config,
      [{ _id: "p1" }, { _id: "p2" }, { _id: "p3" }],
      { page: 1, limit: 3, total: 12, totalPages: 4 },
    );
  };
  const result = await getPanelProjects({ id: "o1", rol: "colectivo" });
  assert.deepEqual(calls, [
    { url: "/colectivos/o1/proyectos", params: { page: 1, limit: 3 } },
  ]);
  assert.equal(result.data.length, 3);
  assert.equal(result.total, 12);
});

test("proyectos de nuestra organización recorre todas las páginas propias, sin bajar el catálogo", async () => {
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push(`${config.url}${config.params?.page ? `?page=${config.params.page}` : ""}`);
    if (config.url === "/colectivos/o1/proyectos")
      return response(
        config,
        [{ _id: `p${config.params.page}`, titulo: `Proyecto ${config.params.page}`, id_colectivo: "o1", perfilesRequeridos: [] }],
        { page: config.params.page, limit: 50, total: 2, totalPages: 2 },
      );
    if (config.url === "/colectivos/o1")
      return response(config, { _id: "o1", nombre: "Mi organización" });
    if (config.url === "/habilidades") return response(config, []);
    throw new Error(`Consulta inesperada: ${config.url}`);
  };
  const projects = await getOrganizationProjects("o1");
  assert.deepEqual(
    projects.map((item) => item.title),
    ["Proyecto 1", "Proyecto 2"],
  );
  assert.equal(projects[0].organization, "Mi organización");
  assert.ok(!calls.includes("/proyectos"));
  assert.ok(!calls.includes("/colectivos"));
  assert.ok(calls.includes("/colectivos/o1/proyectos?page=2"));
});

test("mi espacio de una colaboradora pide solo la primera página de proyectos compatibles", async () => {
  const claims = { sub: "c1", rol: "colaboradora", usuario: "c", exp: Math.floor(Date.now() / 1000) + 600 };
  setSession({
    token: `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`,
    rol: "colaboradora",
    _id: "c1",
  });
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push({ url: config.url, params: config.params });
    return response(config, [{ _id: "p1" }], { page: 1, limit: 3, total: 7, totalPages: 3 });
  };
  const result = await getPanelProjects({ id: "c1", rol: "colaboradora" });
  assert.deepEqual(calls, [
    { url: "/proyectos", params: { compatibles: true, page: 1, limit: 3 } },
  ]);
  assert.equal(result.total, 7);
});

test("el catálogo pide una sola página al backend, con perfiles y organización incluidos", async () => {
  const calls = [];
  httpClient.defaults.adapter = async (config) => {
    calls.push({ url: config.url, params: config.params });
    if (config.url === "/proyectos")
      return response(
        config,
        [
          {
            _id: "p1",
            titulo: "Proyecto 1",
            id_colectivo: "o1",
            colectivo: { _id: "o1", nombre: "Org" },
            perfilesRequeridos: [
              { _id: "f1", descripcion: "Frontend", estadoPostulaciones: "abiertas", busquedaAbierta: true, habilidadesRequeridas: ["s1"] },
            ],
          },
        ],
        { page: 2, limit: 9, total: 10, totalPages: 2 },
      );
    if (config.url === "/habilidades")
      return response(config, [{ _id: "s1", titulo: "React" }]);
    throw new Error(`Consulta inesperada: ${config.url}`);
  };
  const result = await getProjectPage({ q: " react ", page: 2, limit: 9 });
  assert.deepEqual(calls.find((call) => call.url === "/proyectos").params, {
    abiertos: true,
    page: 2,
    limit: 9,
    q: "react",
  });
  assert.equal(result.total, 10);
  assert.equal(result.totalPages, 2);
  assert.equal(result.items[0].organization, "Org");
  assert.deepEqual(result.items[0].skills, ["React"]);
  // Ya no baja /perfiles ni todas las páginas de /colectivos.
  assert.deepEqual(calls.map((call) => call.url).sort(), ["/habilidades", "/proyectos"]);
});
