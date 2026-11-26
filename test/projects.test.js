import { test } from "node:test";
import assert from "node:assert/strict";
import { isProfileOpen } from "../src/features/proyectos/adapters/recruitment.js";
import { adaptProjects } from "../src/features/proyectos/adapters/projectAdapter.js";

test("una búsqueda está abierta solo si el backend lo dice (busquedaAbierta)", () => {
  assert.equal(isProfileOpen({ busquedaAbierta: true }), true);
  assert.equal(isProfileOpen({ busquedaAbierta: false }), false);
  // Sin el dato del backend no se asume abierta, aunque el estado diga abiertas.
  assert.equal(isProfileOpen({ estadoPostulaciones: "abiertas" }), false);
  assert.equal(isProfileOpen(undefined), false);
});
test("finalizados nunca reclutan y solo se anuncian habilidades de perfiles abiertos", () => {
  const profiles = [
    {
      _id: "abierto",
      estadoPostulaciones: "abiertas",
      busquedaAbierta: true,
      habilidadesRequeridas: ["s1"],
    },
    {
      _id: "cerrado",
      estadoPostulaciones: "cerradas",
      busquedaAbierta: false,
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
