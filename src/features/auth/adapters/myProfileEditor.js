export const organizationTypes = [
  "fundacion",
  "asociacion barrial",
  "ONG",
  "asamblea",
];

function invalid(field, message) {
  const error = new Error("Revisá los campos indicados antes de guardar.");
  error.fieldErrors = { [field]: message };
  throw error;
}

export function profileToForm(role, person, skills = []) {
  if (!person) throw new Error("No encontramos los datos de tu cuenta.");
  if (role === "colectivo")
    return {
      descripcion: person.descripcion ?? "",
      tipo: person.tipo ?? "",
      ubicacion: {
        idLocalidad: String(person.ubicacion?.idLocalidad ?? ""),
        direccion: person.ubicacion?.direccion ?? "",
      },
    };
  if (role !== "colaboradora") throw new Error("Tipo de cuenta no reconocido.");
  const codes = (person.habilidades || []).map((reference) => {
    const skill = skills.find(
      (item) => String(item._id) === String(reference?._id || reference),
    );
    if (!skill?.codigo)
      throw new Error(
        "No pudimos resolver todas tus habilidades. Volvé a cargar tu perfil antes de editar para no perder ninguna.",
      );
    return skill.codigo;
  });
  return {
    nombreFantasia: person.nombreFantasia ?? "",
    habilidades: codes,
    aceptaNotificaciones: person.aceptaNotificaciones === true,
    nombre: person.nombre ?? "",
    apellido: person.apellido ?? "",
    presentacion: person.presentacion ?? "",
    pronombres: (person.pronombres || []).join(", "),
    originalPronouns: [...(person.pronombres || [])],
    pronounsEdited: false,
  };
}

export function formToProfilePayload(
  role,
  form,
  { skills = [], locations = [] } = {},
) {
  if (role === "colectivo") {
    if (!form.descripcion.trim())
      invalid("descripcion", "Contanos qué causa impulsa la organización.");
    if (!organizationTypes.includes(form.tipo))
      invalid("tipo", "Elegí un tipo de organización válido.");
    if (
      !locations.some((item) => String(item.id) === form.ubicacion.idLocalidad)
    )
      invalid(
        "ubicacion.idLocalidad",
        "Elegí una localidad válida del catálogo.",
      );
    if (!form.ubicacion.direccion.trim())
      invalid("ubicacion.direccion", "Indicá la dirección.");
    return {
      descripcion: form.descripcion.trim(),
      tipo: form.tipo,
      ubicacion: {
        idLocalidad: form.ubicacion.idLocalidad,
        direccion: form.ubicacion.direccion.trim(),
      },
    };
  }
  if (role !== "colaboradora") throw new Error("Tipo de cuenta no reconocido.");
  if (!form.nombreFantasia.trim())
    invalid("nombreFantasia", "Indicá cómo querés aparecer.");
  if (!form.habilidades.length)
    invalid("habilidades", "Elegí al menos una habilidad.");
  if (
    form.habilidades.some(
      (code) => !skills.some((skill) => skill.codigo === code),
    )
  )
    invalid(
      "habilidades",
      "Hay habilidades que ya no están disponibles. Volvé a cargar el perfil.",
    );
  if (typeof form.aceptaNotificaciones !== "boolean")
    invalid(
      "aceptaNotificaciones",
      "Indicá tu preferencia de mensajes y avisos.",
    );
  // PUT reemplaza el registro: incluir también los opcionales sin modificar.
  return {
    nombreFantasia: form.nombreFantasia.trim(),
    habilidades: [...form.habilidades],
    aceptaNotificaciones: form.aceptaNotificaciones,
    nombre: form.nombre,
    apellido: form.apellido,
    presentacion: form.presentacion,
    pronombres:
      !form.pronounsEdited &&
      Array.isArray(form.originalPronouns) &&
      form.pronombres === form.originalPronouns.join(", ")
        ? [...form.originalPronouns]
        : form.pronombres
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
  };
}
