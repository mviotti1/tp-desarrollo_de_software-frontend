import { getOrganizations } from "../../colectivos/services/collectiveService.js";
import { httpClient } from "../../../shared/api/httpClient.js";

function collection(response) {
  if (
    response.data.status !== "success" ||
    !Array.isArray(response.data.data)
  ) {
    throw new Error("El servidor devolvió una respuesta inesperada.");
  }
  return response.data;
}

export async function getMessages(page, signal) {
  return collection(
    await httpClient.get("/mensajes", {
      requiresAuth: true,
      signal,
      params: { page, limit: 8 },
    }),
  );
}

export async function getCorrespondents(role, signal) {
  if (role === "colectivo") {
    const result = collection(
      await httpClient.get("/colaboradoras", { requiresAuth: true, signal }),
    );
    // Conservar solo los datos necesarios; los contactos privados no se usan acá.
    return result.data.map((item) => ({
      id: item._id,
      name: item.nombreFantasia,
      acceptsMessages: item.aceptaNotificaciones !== false,
    }));
  }
  const items = await getOrganizations(signal);
  return items.map((item) => ({ id: item._id, name: item.nombre }));
}

export async function sendMessage(recipient, content, signal) {
  const { data } = await httpClient.post(
    "/mensajes",
    {
      id_colaboradora: recipient,
      contenido: content,
    },
    { requiresAuth: true, signal },
  );
  if (data.status !== "success")
    throw new Error("No pudimos enviar el mensaje.");
  return data.data;
}
