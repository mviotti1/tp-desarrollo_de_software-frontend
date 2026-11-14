const KEY = "codigo-a-voluntad.session";
const listeners = new Set();

export function parseSession(value) {
  try {
    if (!value || !["colectivo", "colaboradora"].includes(value.rol))
      return null;
    const encoded = value.token
      .split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const claims = JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0)),
      ),
    );
    if (
      claims.sub !== value._id ||
      claims.rol !== value.rol ||
      !Number.isFinite(claims.exp) ||
      claims.exp * 1000 <= Date.now()
    )
      return null;
    return {
      token: value.token,
      rol: value.rol,
      id: value._id,
      username: claims.usuario,
      expiresAt: claims.exp * 1000,
    };
  } catch {
    return null;
  }
}

function restore() {
  try {
    return parseSession(JSON.parse(sessionStorage.getItem(KEY)));
  } catch {
    return null;
  }
}

let current = restore();
export const getSession = () => current;
export const subscribeSession = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function setSession(value) {
  const session = parseSession(value);
  if (!session) throw new Error("El servidor devolvió una sesión inválida.");
  try {
    sessionStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* Sesión en memoria si el almacenamiento está deshabilitado. */
  }
  current = session;
  listeners.forEach((listener) => listener());
  return session;
}

export function clearSession(expectedToken) {
  // Una respuesta vieja no debe cerrar una sesión nueva.
  if (expectedToken && expectedToken !== current?.token) return;
  current = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* Sin persistencia. */
  }
  listeners.forEach((listener) => listener());
}
