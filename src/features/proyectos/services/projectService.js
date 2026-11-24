import { httpClient } from "../../../shared/api/httpClient.js";
import {
  getOrganization,
  getOrganizations,
} from "../../colectivos/collectiveService.js";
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

// Proyectos de una organización: el backend ya los devuelve con sus perfiles completos,
// así que no hace falta bajar el catálogo entero ni todas las páginas de colectivos.
export async function getOrganizationProjects(organizationId, signal) {
  const [projects, skills, organization] = await Promise.all([
    httpClient
      .get(`/colectivos/${encodeURIComponent(organizationId)}/proyectos`, {
        signal,
      })
      .then(readCollection),
    httpClient.get("/habilidades", { signal }).then(readCollection),
    getOrganization(organizationId, signal),
  ]);
  const profiles = projects.flatMap((project) =>
    (project.perfilesRequeridos || []).filter(
      (profile) => typeof profile === "object" && profile !== null,
    ),
  );
  return adaptProjects(
    projects,
    organization ? [organization] : [],
    profiles,
    skills,
  );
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
