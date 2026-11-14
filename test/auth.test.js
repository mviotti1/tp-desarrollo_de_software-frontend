import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { AxiosError } from "axios";
import {
  parseSession,
  setSession,
  clearSession,
  getSession,
} from "../src/features/auth/services/sessionStore.js";
import { httpClient } from "../src/shared/api/httpClient.js";

const session = (
  rol = "colaboradora",
  id = "persona-1",
  expires = Date.now() + 60000,
) => ({
  token: `header.${Buffer.from(JSON.stringify({ sub: id, rol, usuario: "prueba", exp: Math.floor(expires / 1000) })).toString("base64url")}.signature`,
  rol,
  _id: id,
});
afterEach(() => clearSession());

test("recupera ambos roles y rechaza sesión vencida o identidad inconsistente", () => {
  for (const rol of ["colectivo", "colaboradora"])
    assert.equal(parseSession(session(rol)).rol, rol);
  assert.equal(
    parseSession(session("colaboradora", "x", Date.now() - 1000)),
    null,
  );
  assert.equal(parseSession({ ...session(), _id: "otra-persona" }), null);
});
test("una respuesta antigua no cierra una sesión nueva", () => {
  const old = session("colaboradora", "anterior");
  const current = session("colectivo", "actual");
  setSession(old);
  setSession(current);
  clearSession(old.token);
  assert.equal(getSession().id, "actual");
});
test("solo adjunta Bearer en solicitudes privadas", async () => {
  const current = session();
  setSession(current);
  const adapter = async (config) => ({
    status: 200,
    data: config.headers.Authorization,
    headers: {},
    config,
  });
  assert.equal((await httpClient.get("/publico", { adapter })).data, undefined);
  assert.equal(
    (await httpClient.get("/privado", { requiresAuth: true, adapter })).data,
    `Bearer ${current.token}`,
  );
});
test("401 privado termina sesión y 403 o 401 de login no la terminan", async () => {
  const adapter = (status) => async (config) => {
    throw new AxiosError(
      "rechazado",
      "ERR_BAD_REQUEST",
      config,
      {},
      { status, data: {}, config },
    );
  };
  setSession(session());
  await assert.rejects(
    httpClient.get("/privado", { requiresAuth: true, adapter: adapter(403) }),
  );
  assert.ok(getSession());
  await assert.rejects(
    httpClient.post("/login", {}, { adapter: adapter(401) }),
  );
  assert.ok(getSession());
  await assert.rejects(
    httpClient.get("/privado", { requiresAuth: true, adapter: adapter(401) }),
  );
  assert.equal(getSession(), null);
});
test("sin sesión no realiza una solicitud privada", async () => {
  let requested = false;
  await assert.rejects(
    httpClient.get("/privado", {
      requiresAuth: true,
      adapter: async () => {
        requested = true;
      },
    }),
  );
  assert.equal(requested, false);
});
