import { httpClient } from "../../../shared/api/httpClient.js";

const idOf = (value) => String(value?._id || value);
export async function getPendingApplications(session, signal) {
  const [projectsResponse, profilesResponse] = await Promise.all([
    httpClient.get("/proyectos", { signal }),
    httpClient.get("/perfiles", { signal }),
  ]);
  const profiles = new Map(
    profilesResponse.data.data.map((item) => [idOf(item._id), item]),
  );
  const projects = projectsResponse.data.data.filter(
    (project) => idOf(project.id_colectivo) === session.id,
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
