import { httpClient } from "../../shared/api/httpClient.js";
import { getAllPages } from "../../shared/api/getAllPages.js";
import { isProfileOpen } from "../proyectos/adapters/recruitment.js";

// Una colaboradora por id. Si no existe (404) person es null. El backend decide si
// incluye los datos de contacto según quién pregunta.
export async function getCollaborator(id, signal) {
  const [person, skills] = await Promise.all([
    httpClient
      .get(`/colaboradoras/${encodeURIComponent(id)}`, {
        signal,
        requiresAuth: true,
      })
      .then(({ data }) => data.data)
      .catch((error) => {
        if (error.response?.status === 404) return null;
        throw error;
      }),
    httpClient.get("/habilidades", { signal }),
  ]);
  return { person, skills: skills.data.data };
}

/*
Directorio de una organización: las colaboradoras que encajan con alguna de sus búsquedas
abiertas (GET /colaboradoras?compatibles=true), cada una con perfilesCompatibles. El backend
busca (q) y pagina; acá se pide solo la página que se muestra. Las opciones del filtro son las
búsquedas abiertas propias, no los perfiles de todo el sistema.
*/
export async function getCompatibleCollaborators(
  organizationId,
  { profileId, q = "", page = 1, limit = 9 } = {},
  signal,
) {
  const text = q.trim();
  const [response, skills, projects] = await Promise.all([
    httpClient.get("/colaboradoras", {
      signal,
      requiresAuth: true,
      params: {
        compatibles: true,
        page,
        limit,
        ...(profileId ? { id_perfil: profileId } : {}),
        ...(text ? { q: text } : {}),
      },
    }),
    httpClient.get("/habilidades", { signal }).then(({ data }) => data.data),
    getAllPages(`/colectivos/${encodeURIComponent(organizationId)}/proyectos`, {
      signal,
    }),
  ]);
  const searches = projects
    .filter((project) => !project.finalizado)
    .flatMap((project) =>
      (project.perfilesRequeridos || [])
        .filter(
          (profile) =>
            profile && typeof profile === "object" && isProfileOpen(profile),
        )
        .map((profile) => ({
          id: String(profile._id),
          label: `${project.titulo} · ${profile.descripcion}`,
        })),
    );
  return {
    collaborators: response.data.data,
    total: response.data.total ?? response.data.data.length,
    totalPages: response.data.totalPages ?? 1,
    skills,
    searches,
  };
}
