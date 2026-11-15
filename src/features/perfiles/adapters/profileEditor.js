export function profileToEditor(profile, skills) {
  const byId = new Map(
    skills.map((skill) => [String(skill._id), skill.codigo]),
  );
  function codes(ids = []) {
    return ids.map((id) => {
      const code = byId.get(String(id?._id || id));
      if (!code)
        throw new Error(
          "No pudimos resolver todas las habilidades de este perfil. Volvé a cargar los datos antes de editarlo; no se guardará una versión incompleta.",
        );
      return code;
    });
  }
  return {
    ...profile,
    habilidadesRequeridas: codes(profile.habilidadesRequeridas),
    habilidadesOpcionales: codes(profile.habilidadesOpcionales),
  };
}
