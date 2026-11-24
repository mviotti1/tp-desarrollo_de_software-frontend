import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { httpClient } from "../src/shared/api/httpClient.js";
import {
  clearSession,
  setSession,
} from "../src/shared/session/sessionStore.js";
import {
  applyToProfile,
  buildApplicantSkills,
  decideApplication,
  getApplicant,
  getApplications,
} from "../src/features/postulaciones/services/applicationService.js";

const originalAdapter = httpClient.defaults.adapter;
const signIn = (role = "colaboradora") => {
  const payload = Buffer.from(
    JSON.stringify({
      sub: "person-1",
      rol: role,
      usuario: "prueba",
      exp: Math.floor(Date.now() / 1000) + 60,
    }),
  ).toString("base64url");
  setSession({
    token: `header.${payload}.signature`,
    rol: role,
    _id: "person-1",
  });
};
const response = (config, data) => ({
  status: 200,
  headers: {},
  config,
  data: { status: "success", data },
});
afterEach(() => {
  httpClient.defaults.adapter = originalAdapter;
  clearSession();
});

test("resuelve exclusivamente las habilidades guardadas del perfil", () => {
  const catalog = [
    { _id: "real-1", titulo: "React", codigo: "React" },
    { _id: "other", codigo: "Python" },
  ];
  assert.deepEqual(buildApplicantSkills({ habilidades: ["real-1"] }, catalog), [
    catalog[0],
  ]);
  assert.throws(
    () => buildApplicantSkills({ habilidades: ["missing"] }, catalog),
    /resolver/,
  );
});

test("busca el perfil por ID de sesión y no toma habilidades de otra colaboradora", async () => {
  signIn();
  httpClient.defaults.adapter = async (config) =>
    config.url === "/colaboraciones"
      ? response(config, [])
      : config.url === "/colaboradoras/person-1"
        ? response(config, { _id: "person-1", habilidades: ["react"] })
        : config.url === "/colaboradoras"
          ? response(config, [
              { _id: "other", habilidades: ["python"] },
              { _id: "person-1", habilidades: ["react"] },
            ])
          : response(config, [
              { _id: "python", codigo: "Python" },
              { _id: "react", codigo: "React" },
            ]);
  const result = await getApplicant({ id: "person-1" });
  assert.deepEqual(
    result.skills.map((item) => item.codigo),
    ["React"],
  );
});

test("postula con códigos reales, anonimato y sin identidad enviada en body", async () => {
  signIn();
  httpClient.defaults.adapter = async (config) => {
    assert.equal(
      config.url,
      "/proyectos/project-1/perfiles/profile-1/postulaciones",
    );
    assert.equal(config.requiresAuth, true);
    assert.deepEqual(JSON.parse(config.data), {
      habilidades: ["React"],
      anonima: true,
    });
    return response(config, { _id: "application-1", estado: "pendiente" });
  };
  assert.equal(
    (
      await applyToProfile(
        "project-1",
        "profile-1",
        [{ codigo: "React" }],
        true,
      )
    ).estado,
    "pendiente",
  );
});

test("lista paginada preserva totales y traduce habilidades para revisión", async () => {
  signIn("colectivo");
  httpClient.defaults.adapter = async (config) => {
    if (config.url === "/habilidades")
      return response(config, [{ _id: "react", titulo: "React" }]);
    assert.deepEqual(config.params, { page: 2, limit: 5 });
    return {
      ...response(config, [{ _id: "application-1", habilidades: ["react"] }]),
      data: {
        status: "success",
        data: [{ _id: "application-1", habilidades: ["react"] }],
        page: 2,
        totalPages: 3,
        total: 12,
      },
    };
  };
  const result = await getApplications("project", "profile", 2);
  assert.equal(result.totalPages, 3);
  assert.deepEqual(result.data[0].skillTitles, ["React"]);
});

test("decisión usa PATCH anidado sin asumir DTO de postulación para aceptación", async () => {
  signIn("colectivo");
  httpClient.defaults.adapter = async (config) => {
    assert.equal(config.method, "patch");
    assert.equal(
      config.url,
      "/proyectos/project/perfiles/profile/postulaciones/application",
    );
    assert.deepEqual(JSON.parse(config.data), { estado: "aceptada" });
    return response(config, {
      _id: "collaboration",
      id_colaboradora: "person-1",
    });
  };
  assert.equal(
    (await decideApplication("project", "profile", "application", "aceptada"))
      .id_colaboradora,
    "person-1",
  );
});
