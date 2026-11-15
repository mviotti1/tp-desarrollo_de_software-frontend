import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export function ProtectedRoute({ roles }) {
  const { session } = useAuth();
  const location = useLocation();
  if (!session)
    return (
      <Navigate
        to="/ingresar"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  if (roles && !roles.includes(session.rol))
    return (
      <section className="page-container wrap">
        <h1>Esta sección es para otro tipo de cuenta.</h1>
        <a className="button" href="/mi-espacio">
          Ir a mi espacio
        </a>
      </section>
    );
  return <Outlet key={session.token} />;
}
