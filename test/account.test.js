import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  setSession,
  clearSession,
} from "../src/shared/session/sessionStore.js";
import { getMyProfile } from "../src/features/auth/services/myProfileService.js";
import { getOrganizations } from "../src/features/colectivos/services/collectiveService.js";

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

test("mi perfil obtiene la cuenta privada sin depender del catálogo de perfiles buscados", async () => {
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
    if (config.url === "/colaboradoras") {
      assert.ok(config.headers.Authorization);
      return response(config, [
        { _id: "c2" },
        { _id: "c1", nombreFantasia: "Mi cuenta" },
      ]);
    }
    if (config.url === "/habilidades") return response(config, []);
    throw new Error(`Consulta inesperada: ${config.url}`);
  };
  const result = await getMyProfile(session);
  assert.equal(result.person.nombreFantasia, "Mi cuenta");
  assert.deepEqual(calls.sort(), ["/colaboradoras", "/habilidades"]);
});
