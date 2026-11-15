import { httpClient } from "../../../shared/api/httpClient.js";

function readResult(data) {
  if (data.status !== "success" || !data.data)
    throw new Error("El servidor devolvió una respuesta inesperada.");
  return data.data;
}

export async function getProjectSkills(signal) {
  const { data } = await httpClient.get("/habilidades", { signal });
  const skills = readResult(data);
  if (!Array.isArray(skills))
    throw new Error("No pudimos cargar el catálogo de habilidades.");
  return skills;
}

export async function saveNewProfile(payload, signal) {
  const { data } = await httpClient.post("/perfiles", payload, {
    requiresAuth: true,
    signal,
  });
  const profile = readResult(data);
  if (!profile._id)
    throw new Error(
      "No pudimos confirmar el perfil creado. Revisá el catálogo antes de volver a intentar.",
    );
  return profile;
}

export async function saveNewProject(payload, signal) {
  const { data } = await httpClient.post("/proyectos", payload, {
    requiresAuth: true,
    signal,
  });
  const project = readResult(data);
  if (!project._id)
    throw new Error(
      "No pudimos confirmar el proyecto creado. Revisá tus proyectos antes de volver a intentar.",
    );
  return project;
}
