import { httpClient } from "../../../shared/api/httpClient.js";
import { getCollaborator } from "../../colaboradoras/collaboratorService.js";

const idOf = (value) => String(value?._id || value);
const base = (projectId, profileId) =>
  `/proyectos/${encodeURIComponent(projectId)}/perfiles/${encodeURIComponent(profileId)}/postulaciones`;

export function buildApplicantSkills(collaborator, catalog) {
  const byId = new Map(catalog.map((skill) => [idOf(skill._id), skill]));
  return (collaborator.habilidades || []).map((value) => {
    const skill = byId.get(idOf(value));
    if (!skill?.codigo)
      throw new Error(
        "No pudimos resolver todas las habilidades de tu perfil. Volvé a intentar.",
      );
    return skill;
  });
}

export async function getApplicant(session, signal) {
  // people sigue siendo el listado: el equipo del proyecto lo usa para mostrar nombres.
  const [{ person: collaborator, skills: catalog }, people, collaborations] =
    await Promise.all([
      getCollaborator(session.id, signal),
      httpClient.get("/colaboradoras", { signal, requiresAuth: true }),
      httpClient.get("/colaboraciones", { signal, requiresAuth: true }),
    ]);
  if (!collaborator)
    throw new Error("No encontramos el perfil asociado a tu cuenta.");
  return {
    collaborator,
    people: people.data.data.map(({ _id, nombreFantasia }) => ({
      _id,
      nombreFantasia,
    })),
    skills: buildApplicantSkills(collaborator, catalog),
    collaborations: collaborations.data.data,
  };
}

export async function applyToProfile(
  projectId,
  profileId,
  skills,
  anonymous,
  signal,
) {
  const { data } = await httpClient.post(
    base(projectId, profileId),
    {
      habilidades: [...new Set(skills.map((skill) => skill.codigo))],
      anonima: anonymous,
    },
    { signal, requiresAuth: true },
  );
  return data.data;
}

export async function getApplications(projectId, profileId, page, signal) {
  const [applications, skills] = await Promise.all([
    httpClient.get(base(projectId, profileId), {
      signal,
      requiresAuth: true,
      params: { page, limit: 5 },
    }),
    httpClient.get("/habilidades", { signal }),
  ]);
  const byId = new Map(
    skills.data.data.map((skill) => [idOf(skill._id), skill.titulo]),
  );
  return {
    ...applications.data,
    data: applications.data.data.map((item) => ({
      ...item,
      skillTitles: (item.habilidades || []).map(
        (value) =>
          byId.get(idOf(value)) || "Habilidad sin información disponible",
      ),
    })),
  };
}

export async function decideApplication(
  projectId,
  profileId,
  applicationId,
  state,
  signal,
) {
  const { data } = await httpClient.patch(
    `${base(projectId, profileId)}/${encodeURIComponent(applicationId)}`,
    {
      estado: state,
    },
    { signal, requiresAuth: true },
  );
  return data.data;
}
