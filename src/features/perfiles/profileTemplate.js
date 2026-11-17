import { profileToEditor } from "./profileEditor.js";

export function profileTemplate(profile, skills) {
  const editor = profileToEditor(profile, skills);
  return {
    descripcion: editor.descripcion,
    tipoCompromiso: editor.tipoCompromiso,
    habilidadesRequeridas: editor.habilidadesRequeridas,
    habilidadesOpcionales: editor.habilidadesOpcionales,
    modalidadColaboracion: editor.modalidadColaboracion,
    estadoPostulaciones: editor.estadoPostulaciones,
    ...(editor.fechaFinPostulaciones
      ? { fechaFinPostulaciones: editor.fechaFinPostulaciones }
      : {}),
    ...(editor.cantidadColaboradoras != null
      ? { cantidadColaboradoras: editor.cantidadColaboradoras }
      : {}),
  };
}
