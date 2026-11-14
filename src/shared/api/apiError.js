export function apiError(error) {
  if (error.response?.status === 403)
    return "Tu cuenta no tiene permiso para realizar esta acción.";
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === "ECONNABORTED")
    return "El servidor está tardando. Probá de nuevo en unos instantes.";
  if (error.request)
    return "No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.";
  return error.message || "No pudimos completar la operación.";
}
