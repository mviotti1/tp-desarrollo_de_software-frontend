import { isProfileOpen } from "./recruitment.js";

const idOf = (value) =>
  typeof value === "object" && value !== null ? value._id : value;

export function adaptProjects(projects, organizations, profiles, skills) {
  const organizationMap = new Map(
    organizations.map((item) => [item._id, item]),
  );
  const profileMap = new Map(profiles.map((item) => [item._id, item]));
  const skillMap = new Map(skills.map((item) => [item._id, item]));
  return projects.map((project, index) => {
    const requiredProfiles = (project.perfilesRequeridos || [])
      .map((id) => profileMap.get(idOf(id)))
      .filter(Boolean);
    const openProfiles = project.finalizado
      ? []
      : requiredProfiles.filter((profile) => isProfileOpen(profile));
    const skillIds = [
      ...new Set(
        openProfiles
          .flatMap((profile) => profile.habilidadesRequeridas || [])
          .map(idOf),
      ),
    ];
    return {
      id: project._id,
      ownerId: String(idOf(project.id_colectivo)),
      title: project.titulo,
      description: project.descripcion,
      organization:
        organizationMap.get(idOf(project.id_colectivo))?.nombre ||
        "Organización sin información disponible",
      category: project.finalizado ? "Finalizados" : "En curso",
      status: project.finalizado ? "Finalizado" : "En curso",
      openProfileCount: openProfiles.length,
      skills: skillIds.map((id) => skillMap.get(id)?.titulo).filter(Boolean),
      profileDescriptions: openProfiles.map((profile) => profile.descripcion),
      profileCount: (project.perfilesRequeridos || []).length,
      symbol: ["sprout", "book", "sun"][index % 3],
      color: ["green", "pink", "yellow"][index % 3],
    };
  });
}
