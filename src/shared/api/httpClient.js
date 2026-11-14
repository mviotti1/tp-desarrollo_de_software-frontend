import axios from "axios";
import {
  getSession,
  clearSession,
} from "../../features/auth/services/sessionStore.js";

export const httpClient = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || "http://localhost:3000",
  timeout: 10000,
  headers: { Accept: "application/json" },
});

httpClient.interceptors.request.use((config) => {
  if (config.requiresAuth) {
    const session = getSession();
    if (!session || session.expiresAt <= Date.now()) {
      clearSession(session?.token);
      return Promise.reject(new Error("Tu sesión terminó. Volvé a ingresar."));
    }
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.requiresAuth) {
      const token = error.config.headers.Authorization?.replace("Bearer ", "");
      clearSession(token);
    }
    return Promise.reject(error);
  },
);
