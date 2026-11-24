import { httpClient } from "../../../shared/api/httpClient.js";
import { getAllPages } from "../../../shared/api/getAllPages.js";
import { getOrganization } from "../../colectivos/collectiveService.js";
import { adaptProjects } from "../adapters/projectAdapter.js";

function readCollection({ data }) {
  if (data.status !== "success" || !Array.isArray(data.data)) {
    throw new Error("Respuesta inesperada del servidor.");
  }
  return data.data;
}

// Los proyectos ya traen sus perfiles completos (populate del backend).
const includedProfiles = (projects) =>
  projects.flatMap((project) =>
    (project.perfilesRequeridos || []).filter(
      (profile) => typeof profile === "object" && profile !== null,
    ),
  );

/*
Una página del catálogo público: proyectos en curso con alguna búsqueda abierta. El backend
filtra (abiertos, compatibles, q) y pagina; cada proyecto trae sus perfiles y el nombre de la
organización, así que no hace falta bajar /perfiles ni todas las páginas de /colectivos.
*/
export async function getProjectPage({
  q = "",
  compatible = false,
  page = 1,
  limit = 9,
  signal,
} = {}) {
  const text = q.trim();
  const [response, skills] = await Promise.all([
    httpClient.get("/proyectos", {
      signal,
      requiresAuth: compatible || undefined,
      params: {
        abiertos: true,
        page,
        limit,
        ...(text ? { q: text } : {}),
        ...(compatible ? { compatibles: true } : {}),
      },
    }),
    httpClient.get("/habilidades", { signal }).then(readCollection),
  ]);
  const projects = readCollection(response);
  const organizations = projects
    .map((project) => project.colectivo)
    .filter(Boolean);
  return {
    items: adaptProjects(
      projects,
      organizations,
      includedProfiles(projects),
      skills,
    ),
    total: response.data.total ?? projects.length,
    totalPages: response.data.totalPages ?? 1,
  };
}

// Proyectos de una organización: el backend ya los devuelve con sus perfiles completos,
// así que no hace falta bajar el catálogo entero ni todas las páginas de colectivos.
// Son solo los propios, así que la búsqueda por texto se hace en el navegador.
export async function getOrganizationProjects(organizationId, signal) {
  const [projects, skills, organization] = await Promise.all([
    getAllPages(`/colectivos/${encodeURIComponent(organizationId)}/proyectos`, {
      signal,
    }),
    httpClient.get("/habilidades", { signal }).then(readCollection),
    getOrganization(organizationId, signal),
  ]);
  return adaptProjects(
    projects,
    organization ? [organization] : [],
    includedProfiles(projects),
    skills,
  );
}
