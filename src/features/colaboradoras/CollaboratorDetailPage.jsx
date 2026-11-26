import { ContentSkeleton } from "../../shared/components/ContentSkeleton.jsx";
import { Link, useParams } from "react-router-dom";
import { useResource } from "../../shared/hooks/useResource.js";
import { ResourceFeedback } from "../../shared/components/ResourceFeedback.jsx";
import { getCollaborator } from "./collaboratorService.js";
import { useAuth } from "../auth/hooks/useAuth.js";

export function CollaboratorDetailPage() {
  const { id } = useParams();
  const { session } = useAuth();
  const resource = useResource(
    (signal) => getCollaborator(id, signal),
    [id, session.token],
  );
  const person = resource.data?.person;
  return (
    <section className="page-container wrap">
      {/* El listado es solo para organizaciones; una colaboradora llega desde el equipo de un proyecto. */}
      {session.rol === "colectivo" && (
        <Link to="/colaboradoras" className="small-link">
          ← Volver a las colaboradoras
        </Link>
      )}
      <ResourceFeedback
        {...resource}
        onRetry={resource.reload}
        loadingContent={<ContentSkeleton heading />}
      />
      {!resource.loading &&
        !resource.error &&
        (person ? (
          <>
            <h1>{person.nombreFantasia}</h1>
            <div className="content-grid">
              <section className="content-section">
                <h2>Un poco sobre mí</h2>
                <p className="detail-description">
                  {person.presentacion || "Sin presentación por el momento."}
                </p>
                {person.pronombres?.length > 0 && (
                  <p className="muted-copy">
                    Pronombres: {person.pronombres.join(", ")}
                  </p>
                )}
                <h3>Habilidades</h3>
                <div className="skill-list">
                  {person.habilidades.map((id) => (
                    <span key={String(id)}>
                      {resource.data.skills.find(
                        (item) => item._id === String(id?._id || id),
                      )?.titulo || "Habilidad no disponible"}
                    </span>
                  ))}
                </div>
                {session.rol === "colectivo" && person.aceptaNotificaciones && (
                  <Link
                    className="button button-small"
                    to={`/mensajes?destinataria=${person._id}`}
                  >
                    Enviar mensaje interno ↗
                  </Link>
                )}
              </section>
              <section className="content-section">
                <h2>Datos de contacto</h2>
                {person.cuentaGit ? (
                  <>
                    <p className="profile-meta">
                      <strong>Cuenta Git</strong>
                      <br />
                      {person.cuentaGit}
                    </p>
                    {(person.nombre || person.apellido) && (
                      <p>
                        {[person.nombre, person.apellido]
                          .filter(Boolean)
                          .join(" ")}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="form-note">
                    Tu cuenta no tiene acceso a los datos de contacto de esta
                    persona. El colectivo los recibe cuando acepta una
                    postulación.
                  </p>
                )}
                <p className="muted-copy">
                  {person.aceptaNotificaciones
                    ? "Acepta recibir mensajes dentro de la plataforma."
                    : "Prefiere no recibir mensajes dentro de la plataforma."}
                </p>
              </section>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <h1>No encontramos ese perfil.</h1>
            <p>Puede que ya no esté disponible.</p>
          </div>
        ))}
    </section>
  );
}
