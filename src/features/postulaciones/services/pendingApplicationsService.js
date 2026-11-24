import { httpClient } from "../../../shared/api/httpClient.js";
import { getAllPages } from "../../../shared/api/getAllPages.js";

const idOf = (value) => String(value?._id || value);
export async function getPendingApplications(session, signal) {
  // Solo los proyectos de la organización, con sus perfiles completos.
  const projects = await getAllPages(
    `/colectivos/${encodeURIComponent(session.id)}/proyectos`,
    { signal },
  );
  const profiles = new Map(
    projects
      .flatMap((project) => project.perfilesRequeridos || [])
      .filter((profile) => typeof profile === "object" && profile !== null)
      .map((profile) => [idOf(profile._id), profile]),
  );
  const groups = await Promise.all(
    projects.flatMap((project) =>
      (project.perfilesRequeridos || [])
        .filter((value) => profiles.has(idOf(value)))
        .map(async (value) => {
          const profileId = idOf(value);
          const path = `/proyectos/${project._id}/perfiles/${profileId}/postulaciones`;
          const first = (
            await httpClient.get(path, {
              signal,
              requiresAuth: true,
              params: { page: 1, limit: 50 },
            })
          ).data;
          const applications = [...first.data];
          for (let page = 2; page <= first.totalPages; page += 1) {
            const response = await httpClient.get(path, {
              signal,
              requiresAuth: true,
              params: { page, limit: 50 },
            });
            applications.push(...response.data.data);
          }
          return {
            projectId: project._id,
            projectTitle: project.titulo,
            profileId,
            profileName:
              profiles.get(profileId)?.descripcion || "Perfil del proyecto",
            count: applications.filter((item) => item.estado === "pendiente")
              .length,
          };
        }),
    ),
  );
  return groups.filter((group) => group.count > 0);
}
