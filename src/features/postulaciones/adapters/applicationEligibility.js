const idOf = (value) => String(value?._id || value);

export function missingRequiredSkills(profile, skills, catalog = []) {
  const available = new Set(skills.map((skill) => idOf(skill._id)));
  const titles = new Map(
    catalog.map((skill) => [idOf(skill._id), skill.titulo]),
  );
  return (profile.habilidadesRequeridas || [])
    .filter((value) => !available.has(idOf(value)))
    .map(
      (value) =>
        titles.get(idOf(value)) || "Habilidad no disponible en el catálogo",
    );
}
