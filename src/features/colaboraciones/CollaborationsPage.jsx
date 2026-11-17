import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton.jsx";
import { ConfirmDialog } from "../../shared/components/ConfirmDialog.jsx";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/hooks/useAuth.js";
import { apiError } from "../../shared/api/apiError.js";
import { useCollaborations } from "./useCollaborations.js";
import { removeCollaboration } from "./collaborationService.js";
import "./collaborations.css";

export function CollaborationsPage() {
  const { session } = useAuth();
  const collaborations = useCollaborations(session);
  const [selected, setSelected] = useState(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const request = useRef(null);
  const busy = useRef(false);
  useEffect(() => {
    setSelected(null);
    setNotice("");
    setError("");
    setPending(false);
    busy.current = false;
    return () => request.current?.abort();
  }, [session?.token]);
  if (!session)
    return (
      <Navigate to="/ingresar" state={{ from: "/colaboraciones" }} replace />
    );
  const isOrganization = session.rol === "colectivo";
  async function remove() {
    if (!selected || busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    setNotice("");
    const controller = new AbortController();
    request.current = controller;
    try {
      await removeCollaboration(selected, controller.signal);
      if (!controller.signal.aborted) {
        setSelected(null);
        setNotice(
          isOrganization
            ? "La persona quedó desvinculada del proyecto."
            : "Te diste de baja del proyecto.",
        );
        collaborations.refresh();
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(apiError(err));
        collaborations.refresh();
      }
    } finally {
      if (request.current === controller) busy.current = false;
      if (!controller.signal.aborted) setPending(false);
    }
  }
  return (
    <section className="page-container wrap">
      <Link className="text-link" to="/mi-espacio">
        ← Volver a mi espacio
      </Link>
      <h1>
        {isOrganization ? "El equipo de tus proyectos" : "Tus colaboraciones"}
      </h1>
      <p className="page-intro">
        {isOrganization
          ? "Consultá las participaciones aceptadas en los proyectos de tu organización."
          : "Acá están los proyectos en los que ya estás colaborando."}
      </p>
      {collaborations.loading && (
        <LoadingSkeleton label="Cargando colaboraciones…" variant="list" />
      )}
      {collaborations.error && (
        <div className="form-error" role="alert">
          <p>{collaborations.error}</p>
          <button
            type="button"
            className="filter"
            onClick={collaborations.refresh}
          >
            Volver a intentar
          </button>
        </div>
      )}
      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!collaborations.loading &&
        !collaborations.error &&
        collaborations.data.length === 0 && (
          <div className="empty-state">
            <h2>
              {isOrganization
                ? "Todavía no hay colaboraciones aceptadas."
                : "Todavía no estás colaborando en un proyecto."}
            </h2>
            <p>
              {isOrganization
                ? "Las personas se incorporan cuando aceptás sus postulaciones."
                : "Explorá proyectos y postulate a un perfil que encaje con vos."}
            </p>
            <Link className="button button-small" to="/proyectos">
              Explorar proyectos
            </Link>
          </div>
        )}
      <div className="collaboration-grid">
        {collaborations.data.map((item) => (
          <article className="collaboration-card" key={item._id}>
            <span className="collaboration-label">
              {item.projectFinished
                ? "Proyecto finalizado"
                : "Participación en proyecto"}
            </span>
            <h2>{item.projectTitle}</h2>
            {item.profileDescription && (
              <p>
                <strong>Perfil:</strong> {item.profileDescription}
              </p>
            )}
            {isOrganization && (
              <p>
                <strong>Colaboradora:</strong> {item.collaboratorName}
              </p>
            )}
            <p className="collaboration-privacy">
              {item.anonima
                ? "Participación anónima en la página pública. La organización y la persona participante conocen la identidad."
                : "Participación pública con identidad."}
            </p>
            <div className="collaboration-actions">
              <Link
                className="text-link card-cover-link"
                to={`/proyectos/${encodeURIComponent(item.id_proyecto)}`}
                aria-label={`Ver proyecto: ${item.projectTitle}`}
              >
                Ver proyecto ↗
              </Link>
              <button
                type="button"
                className="collaboration-remove"
                disabled={pending}
                onClick={() => {
                  setSelected(item._id);
                  setError("");
                  setNotice("");
                }}
              >
                {isOrganization ? "Desvincular del proyecto" : "Darme de baja"}
              </button>
            </div>
          </article>
        ))}
      </div>
      <ConfirmDialog
        open={Boolean(selected)}
        title={
          isOrganization
            ? "¿Desvincular a esta persona?"
            : "¿Dejar de colaborar en este proyecto?"
        }
        confirmLabel="Confirmar baja permanente"
        pending={pending}
        error={error}
        onCancel={() => setSelected(null)}
        onConfirm={remove}
      >
        <p>
          Proyecto:{" "}
          {
            collaborations.data.find((item) => item._id === selected)
              ?.projectTitle
          }
          .
        </p>
        <p>
          Esta baja es permanente y no se puede deshacer. La participación se
          quitará del proyecto y, si corresponde, se liberará su cupo.
        </p>
      </ConfirmDialog>
    </section>
  );
}
