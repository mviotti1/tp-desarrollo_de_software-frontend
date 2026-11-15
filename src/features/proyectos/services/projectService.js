import { httpClient } from "../../../shared/api/httpClient.js";
import { getOrganizations } from "../../colectivos/services/collectiveService.js";
import { adaptProjects } from "../adapters/projectAdapter.js";

function readCollection({ data }) {
  if (data.status !== "success" || !Array.isArray(data.data)) {
    throw new Error("Respuesta inesperada del servidor.");
  }
  return data.data;
}

export async function getProjects(signal) {
  const responses = await Promise.all(
    ["/proyectos", "/perfiles", "/habilidades"].map((path) =>
      httpClient.get(path, { signal }),
    ),
  );
  const [projects, profiles, skills] = responses.map(readCollection);
  const organizations = await getOrganizations(signal);
  return adaptProjects(projects, organizations, profiles, skills);
}

export async function getProjectCatalog({ compatible = false, signal } = {}) {
  const projects = await getProjects(signal);
  if (!compatible) return projects;
  const { data } = await httpClient.get("/proyectos", {
    signal,
    requiresAuth: true,
    params: { compatibles: true },
  });
  const ids = new Set(data.data.map((item) => item._id));
  return projects.filter((item) => ids.has(item.id));
}
