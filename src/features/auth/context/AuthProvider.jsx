import { createContext, useEffect, useSyncExternalStore } from "react";
import {
  clearSession,
  getSession,
  setSession,
  subscribeSession,
} from "../../../shared/session/sessionStore.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const session = useSyncExternalStore(subscribeSession, getSession);
  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(
      () => clearSession(session.token),
      Math.max(0, session.expiresAt - Date.now()),
    );
    const check = () => {
      if (session.expiresAt <= Date.now()) clearSession(session.token);
    };
    window.addEventListener("focus", check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", check);
    };
  }, [session]);
  return (
    <AuthContext.Provider
      value={{
        session,
        startSession: setSession,
        logout: () => clearSession(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
