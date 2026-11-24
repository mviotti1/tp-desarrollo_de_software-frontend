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
  getProjects,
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

test("el catálogo recorre todas las páginas de /proyectos", async () => {
  const pages = [];
  httpClient.defaults.adapter = async (config) => {
    if (config.url === "/proyectos") {
      pages.push(config.params.page);
      return response(
        config,
        [{ _id: `p${config.params.page}`, titulo: `Proyecto ${config.params.page}`, id_colectivo: "o1", perfilesRequeridos: [] }],
        { page: config.params.page, limit: 50, total: 3, totalPages: 3 },
      );
    }
    if (config.url === "/colectivos")
      return response(config, [{ _id: "o1", nombre: "Org" }], { totalPages: 1 });
    return response(config, []);
  };
  const projects = await getProjects();
  assert.deepEqual(pages, [1, 2, 3]);
  assert.deepEqual(projects.map((item) => item.title), ["Proyecto 1", "Proyecto 2", "Proyecto 3"]);
});
