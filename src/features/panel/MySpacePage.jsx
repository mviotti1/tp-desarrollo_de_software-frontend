import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton.jsx";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useAuth } from "../auth/hooks/useAuth.js";
import { usePanel } from "./usePanel.js";

export function MySpacePage() {
  const { session } = useAuth();
  const { projects, notifications, retry } = usePanel(session);
  const isOrganization = session.rol === "colectivo";
  return (
    <section className="page-container wrap">
      <div className="space-heading">
        <div>
          <h1>Hola, {session.username}.</h1>
          <p className="page-intro">
            {isOrganization
              ? "Este es el espacio de tu organización. Mirá los proyectos que están construyendo."
              : "Este es tu espacio para encontrar proyectos que encajen con lo que sabés."}
          </p>
        </div>
        <span className="role-badge">
          {isOrganization ? "Organización" : "Colaboradora"}
        </span>
      </div>
      {isOrganization && (
        <div className="action-row">
          <Link className="button button-small" to="/proyectos/nuevo">
            Crear un proyecto ↗
          </Link>
          <Link className="small-link" to="/colaboradoras">
            Buscar colaboradoras
          </Link>
        </div>
      )}
      <div className="space-grid">
        <section className="space-card" aria-labelledby="my-projects">
          <h2 id="my-projects">
            {isOrganization
              ? "Proyectos de tu organización"
              : "Proyectos compatibles con vos"}
          </h2>
          {!isOrganization && (
            <p>
              La compatibilidad se calcula con tus habilidades. Revisá el estado
              de cada proyecto: puede estar finalizado.
            </p>
          )}
          {projects.loading && (
            <LoadingSkeleton label="Buscando tus proyectos…" variant="list" />
          )}
          {projects.error && (
            <p className="form-error" role="alert">
              {projects.error}
            </p>
          )}
          {!projects.loading &&
            !projects.error &&
            projects.data.length === 0 && (
              <p>
                {isOrganization
                  ? "Tu organización todavía no tiene proyectos publicados."
                  : "Todavía no encontramos proyectos compatibles con tus habilidades."}
              </p>
            )}
          <ul>
            {projects.data.slice(0, 3).map((project) => (
              <li key={project._id}>
                <strong>{project.titulo}</strong>
                <span>{project.descripcion}</span>
                <div className="read-label">
                  {project.finalizado ? "Finalizado" : "En curso"}
                </div>
                <Link
                  className="small-link card-cover-link"
                  to={`/proyectos/${project._id}`}
                  aria-label={`${isOrganization ? "Administrar proyecto" : "Ver proyecto y perfiles"}: ${project.titulo}`}
                >
                  {isOrganization
                    ? "Administrar proyecto y postulaciones"
                    : "Ver proyecto y perfiles"}{" "}
                  ↗
                </Link>
              </li>
            ))}
          </ul>
          {!projects.loading && !projects.error && (
            <p className="muted-copy">
              Mostrando {Math.min(3, projects.data.length)} de{" "}
              {projects.data.length} proyectos.
            </p>
          )}
          <Link
            className="button button-small"
            to={
              isOrganization
                ? "/proyectos?propios=true"
                : "/proyectos?compatibles=true"
            }
          >
            {isOrganization
              ? "Ver todos nuestros proyectos"
              : "Ver todos los compatibles"}{" "}
            <ArrowUpRight size={16} />
          </Link>
        </section>
        <section className="space-card" aria-labelledby="my-notifications">
          <h2 id="my-notifications">Tus últimos avisos</h2>
          {notifications.loading && (
            <LoadingSkeleton
              label="Cargando tus avisos…"
              variant="notice-row"
            />
          )}
          {notifications.error && (
            <p className="form-error" role="alert">
              {notifications.error}
            </p>
          )}
          {!notifications.loading &&
            !notifications.error &&
            notifications.data.length === 0 && (
              <p>
                Por ahora no tenés avisos. Cuando haya novedades, las vas a
                encontrar acá.
              </p>
            )}
          <ul>
            {notifications.data.slice(0, 3).map((item) => (
              <li key={item._id}>
                {item.contenido}
                <div className="read-label">
                  {item.leido ? "Leído" : "Sin leer"}
                </div>
              </li>
            ))}
          </ul>
          {notifications.total > notifications.data.length && (
            <p className="read-label">
              Mostrando los {notifications.data.length} avisos más recientes de{" "}
              {notifications.total}.
            </p>
          )}
          <Link className="small-link" to="/notificaciones">
            Ver todos mis avisos ↗
          </Link>
        </section>
      </div>
      {(projects.error || notifications.error) && (
        <button className="button button-small" onClick={retry}>
          Volver a intentar
        </button>
      )}
    </section>
  );
}
