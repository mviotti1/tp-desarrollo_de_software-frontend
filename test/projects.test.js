import { test } from "node:test";
import assert from "node:assert/strict";
import { isProfileOpen } from "../src/features/proyectos/adapters/recruitment.js";
import { adaptProjects } from "../src/features/proyectos/adapters/projectAdapter.js";

test("solo cuenta búsquedas explícitamente abiertas y no vencidas", () => {
  const now = new Date(2026, 10, 14, 18);
  assert.equal(isProfileOpen({ estadoPostulaciones: "abiertas" }, now), true);
  assert.equal(isProfileOpen({ estadoPostulaciones: "cerradas" }, now), false);
  assert.equal(isProfileOpen({}, now), false);
  assert.equal(
    isProfileOpen(
      { estadoPostulaciones: "abiertas", fechaFinPostulaciones: "incorrecta" },
      now,
    ),
    false,
  );
  assert.equal(
    isProfileOpen(
      {
        estadoPostulaciones: "abiertas",
        fechaFinPostulaciones: new Date(2026, 10, 13),
      },
      now,
    ),
    false,
  );
  assert.equal(
    isProfileOpen(
      {
        estadoPostulaciones: "abiertas",
        fechaFinPostulaciones: new Date(2026, 10, 14),
      },
      now,
    ),
    true,
  );
});
test("finalizados nunca reclutan y solo se anuncian habilidades de perfiles abiertos", () => {
  const profiles = [
    {
      _id: "abierto",
      estadoPostulaciones: "abiertas",
      habilidadesRequeridas: ["s1"],
    },
    {
      _id: "cerrado",
      estadoPostulaciones: "cerradas",
      habilidadesRequeridas: ["s2"],
    },
  ];
  const skills = [
    { _id: "s1", titulo: "React" },
    { _id: "s2", titulo: "Python" },
  ];
  const result = adaptProjects(
    [
      {
        _id: "activo",
        finalizado: false,
        perfilesRequeridos: ["abierto", "cerrado"],
      },
      { _id: "terminado", finalizado: true, perfilesRequeridos: ["abierto"] },
      {
        _id: "sin-busqueda",
        finalizado: false,
        perfilesRequeridos: ["cerrado"],
      },
    ],
    [],
    profiles,
    skills,
  );
  assert.equal(result[0].openProfileCount, 1);
  assert.deepEqual(result[0].skills, ["React"]);
  assert.equal(result[1].openProfileCount, 0);
  assert.equal(result[2].openProfileCount, 0);
  assert.deepEqual(
    result
      .filter((project) => project.openProfileCount > 0)
      .map((project) => project.id),
    ["activo"],
  );
});
