import { LogForm } from "./LogForm.jsx";
import { ConfirmDialog } from "../../../shared/components/ConfirmDialog.jsx";
import { useProjectProgress } from "../hooks/useProjectProgress.js";
import { Link } from "react-router-dom";

function SafeLink({ url, children }) {
  try {
    const parsed = new URL(url);
    if (!["https:", "http:"].includes(parsed.protocol)) return null;
  } catch {
    return null;
  }
  return (
    <a className="small-link" href={url} target="_blank" rel="noreferrer">
      {children} ↗
    </a>
  );
}

export function ProjectProgress({
  project,
  logs,
  owner,
  onChanged,
  preview = false,
}) {
  const {
    editing,
    setEditing,
    deleting,
    setDeleting,
    action,
    sorted,
    latest,
    progress,
    submit,
    confirmDelete,
  } = useProjectProgress({ project, logs, onChanged });
  return (
    <section className="content-section" id="avance">
      <h2>Avance total del proyecto</h2>
      {progress != null ? (
        <>
          <p className="progress-number">{progress}%</p>
          <progress
            className="progress-track"
            max={100}
            value={progress}
            aria-label="Avance total del proyecto"
          />
        </>
      ) : (
        <p className="muted-copy">
          Todavía no hay un porcentaje de avance registrado.
        </p>
      )}
      <p className="muted-copy">
        Estimación registrada por la organización sobre el proyecto completo.
        Cada registro refleja el avance acumulado a esa fecha; los porcentajes
        no se suman.
      </p>
      <div className="action-row">
        <SafeLink url={latest ? latest.enlaceSistema : project.enlaceSistema}>
          Ver sistema
        </SafeLink>
        <SafeLink
          url={latest ? latest.enlaceCodigoFuente : project.enlaceCodigoFuente}
        >
          Ver código público
        </SafeLink>
      </div>
      {owner && !editing && (
        <button
          className="button button-small"
          type="button"
          disabled={action.pending}
          onClick={() => setEditing({})}
        >
          Registrar avance
        </button>
      )}
      {editing && (
        <LogForm
          key={editing._id || "nuevo"}
          initialValue={editing._id ? editing : undefined}
          onSubmit={submit}
          pending={action.pending}
          onCancel={() => setEditing(null)}
        />
      )}
      {!sorted.length && (
        <p className="muted-copy">
          Los próximos hitos y avances van a aparecer acá.
        </p>
      )}
      {sorted.length > 0 && (
        <h3 className="history-heading">Historial de avances</h3>
      )}
      {(preview ? sorted.slice(0, 3) : sorted).map((log) => (
        <article className="log-entry" key={log._id}>
          <h4>Avance del proyecto: {log.porcentajeConcrecion}%</h4>
          {log.fecha && (
            <time className="muted-copy" dateTime={log.fecha}>
              {new Date(log.fecha).toLocaleDateString("es-AR")}
            </time>
          )}
          <p>{log.hitos || "Avance registrado sin descripción adicional."}</p>
          <div className="action-row">
            <SafeLink url={log.enlaceSistema}>Sistema</SafeLink>
            <SafeLink url={log.enlaceCodigoFuente}>Repositorio</SafeLink>
          </div>
          {owner && (
            <div className="action-row">
              <button
                className="filter"
                type="button"
                disabled={action.pending}
                onClick={() => setEditing(log)}
              >
                Editar avance
              </button>
              <button
                className="filter"
                type="button"
                disabled={action.pending}
                onClick={() => setDeleting(log)}
              >
                Eliminar avance
              </button>
            </div>
          )}
        </article>
      ))}
      {preview && (
        <Link className="small-link" to={`/proyectos/${project._id}/avances`}>
          Ver historial completo de avances ↗
        </Link>
      )}
      {action.error && (
        <p className="form-error" role="alert">
          {action.error}
        </p>
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="¿Eliminar este avance?"
        pending={action.pending}
        error={action.error}
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      >
        <p>
          El avance dejará de aparecer en el historial del proyecto. No se puede
          recuperar desde la aplicación.
        </p>
      </ConfirmDialog>
    </section>
  );
}
