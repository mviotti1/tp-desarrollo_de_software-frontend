import { httpClient } from "../../../shared/api/httpClient.js";

export async function login(credentials, signal) {
  const { data } = await httpClient.post("/login", credentials, { signal });
  if (data.status !== "success") throw new Error("No pudimos iniciar sesión.");
  return data.data;
}
