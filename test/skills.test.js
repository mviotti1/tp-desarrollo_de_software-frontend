import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { AxiosError } from "axios";
import { httpClient } from "../src/shared/api/httpClient.js";
import { createSkill } from "../src/features/habilidades/services/skillService.js";
const originalAdapter = httpClient.defaults.adapter;
afterEach(() => {
  httpClient.defaults.adapter = originalAdapter;
});

test("alta de habilidad manda solo título/descripción y usa el código del servidor", async () => {
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.method, "post");
    assert.equal(config.url, "/habilidades");
    assert.deepEqual(JSON.parse(config.data), {
      titulo: "Kotlin",
      descripcion: "Apps",
    });
    return {
      status: 201,
      config,
      headers: {},
      data: {
        status: "success",
        data: { _id: "id-1", titulo: "Kotlin", codigo: "codigo_del_servidor" },
      },
    };
  };
  const result = await createSkill({
    titulo: "Kotlin",
    descripcion: "Apps",
    codigo: "no-enviar",
  });
  assert.equal(result.codigo, "codigo_del_servidor");
});
test("alta sin código confirmado no se presenta como exitosa", async () => {
  httpClient.defaults.adapter = async (config) => ({
    status: 201,
    config,
    headers: {},
    data: { status: "success", data: { titulo: "Kotlin" } },
  });
  await assert.rejects(
    createSkill({ titulo: "Kotlin", descripcion: "Apps" }),
    /confirmar/,
  );
});
test("conserva el error de duplicado del backend", async () => {
  httpClient.defaults.adapter = async (config) => {
    throw new AxiosError(
      "duplicada",
      "ERR_BAD_REQUEST",
      config,
      {},
      { status: 409, data: { message: "Ya existe" }, config },
    );
  };
  await assert.rejects(
    createSkill({ titulo: "Kotlin", descripcion: "Apps" }),
    (error) => error.response.status === 409,
  );
});
