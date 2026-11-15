import { httpClient } from "../../../shared/api/httpClient.js";

export async function createSkill({ titulo, descripcion }, signal) {
  const { data } = await httpClient.post(
    "/habilidades",
    { titulo, descripcion },
    { signal },
  );
  const skill = data.data;
  if (
    data.status !== "success" ||
    !skill?._id ||
    !skill.codigo ||
    !skill.titulo
  ) {
    throw new Error(
      "No pudimos confirmar la creación de la habilidad. Revisá el catálogo antes de volver a intentar.",
    );
  }
  return skill;
}
