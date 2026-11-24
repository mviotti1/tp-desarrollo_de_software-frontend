import { httpClient } from "../../shared/api/httpClient.js";
import { getAllPages } from "../../shared/api/getAllPages.js";
import { getCollaborator } from "../colaboradoras/collaboratorService.js";

function collection(response) {
  if (
    response.data.status !== "success" ||
    !Array.isArray(response.data.data)
  ) {
    throw new Error("El servidor devolvió una respuesta inesperada.");
  }
  return response.data;
}

// Una página de mensajes. El backend busca (q) en el contenido y en el nombre de la otra parte,
// y cada mensaje trae los nombres (colectivo.nombre, colaboradora.nombreFantasia).
export async function getMessages(page, q, signal) {
  const text = (q || "").trim();
  return collection(
    await httpClient.get("/mensajes", {
      requiresAuth: true,
      signal,
      params: { page, limit: 8, ...(text ? { q: text } : {}) },
    }),
  );
}

const toContact = (item) => ({
  id: item._id,
  name: item.nombreFantasia,
  acceptsMessages: item.aceptaNotificaciones !== false,
});

/*
Destinatarias para la organización: las colaboradoras compatibles con sus búsquedas abiertas,
que es lo que la consigna pide para el contacto interno. Si el enlace trae una destinataria que
no está entre ellas (por ejemplo, desde el detalle de una persona), se busca por id.
La colaboradora no envía mensajes: no necesita destinatarios.
*/
export async function getCorrespondents(role, recipient, signal) {
  if (role !== "colectivo") return [];
  const compatibles = (
    await getAllPages("/colaboradoras", {
      signal,
      requiresAuth: true,
      params: { compatibles: true },
    })
  ).map(toContact);
  if (!recipient || compatibles.some((item) => item.id === recipient))
    return compatibles;
  const { person } = await getCollaborator(recipient, signal);
  return person ? [...compatibles, toContact(person)] : compatibles;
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
