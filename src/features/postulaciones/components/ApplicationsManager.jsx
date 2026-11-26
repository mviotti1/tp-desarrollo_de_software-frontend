import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton.jsx";
import { ConfirmDialog } from "../../../shared/components/ConfirmDialog.jsx";
import { UiButton } from "../../../shared/components/UiButton.jsx";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useApplicationReview } from "../hooks/useApplicationReview.js";
import "../styles/applications.css";

const statusNames = {
  pendiente: "Pendiente",
  aceptada: "Aceptada",
  rechazada: "Rechazada",
  cancelada: "Cancelada",
};

export function ApplicationsManager({
  projectId,
  profileId,
  profileName,
  onChanged,
  projectFinished = false,
  hideHeading = false,
}) {
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  const pageKey = `postulacionesPage_${profileId}`;
  const rawPage = Number(params.get(pageKey));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const {
    applications,
    confirmation,
    setConfirmation,
    pending,
    notice,
    error,
    requestDecision,
    decide,
  } = useApplicationReview({
    session,
    projectId,
    profileId,
    page,
    projectFinished,
    onChanged,
  });
  if (session?.rol !== "colectivo") return null;
  // El backend informa el cupo del perfil (limite null = sin tope), contado igual que al aceptar.
  const cupo = applications.cupo;
  const fullQuota = cupo?.limite != null && cupo.ocupados >= cupo.limite;
  function changePage(next) {
    setConfirmation(null);
    setParams((current) => {
      const updated = new URLSearchParams(current);
      updated.set(pageKey, String(next));
      return updated;
    });
  }
  return (
    <section
      className="applications-manager"
      aria-label={`Postulaciones de ${profileName || "este perfil"}`}
    >
      {!hideHeading && <h3>{profileName || "Postulaciones recibidas"}</h3>}
      {projectFinished && (
        <p className="application-help">
          El proyecto está finalizado. Podés revisar sus postulaciones, pero ya
          no aceptar nuevas colaboraciones.
        </p>
      )}
      {fullQuota && (
        <p className="application-help" role="status">
          Cupo completo ({cupo.ocupados}/{cupo.limite}). Para aceptar a alguien
          más tiene que liberarse un lugar.
        </p>
      )}
      {applications.loading && (
        <LoadingSkeleton
          label="Cargando postulaciones…"
          variant="application"
          count={1}
        />
      )}
      {applications.error && (
        <div className="form-error" role="alert">
          <p>{applications.error}</p>
          <button
            type="button"
            className="filter"
            onClick={applications.refresh}
          >
            Reintentar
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
      {!applications.loading &&
        !applications.error &&
        applications.data.length === 0 && (
          <p>Todavía no hay postulaciones en esta página.</p>
        )}
      <ul className="application-list">
        {applications.data.map((item, index) => (
          <li key={item._id}>
            <div className="application-list-heading">
              <strong>
                {item.cuentaGit || `Postulación ${(page - 1) * 5 + index + 1}`}
              </strong>
              <span className="application-status">
                {statusNames[item.estado] || item.estado}
              </span>
            </div>
            <p>
              {item.anonima
                ? "Solicita participación pública anónima."
                : "Participación pública con identidad."}
            </p>
            {!item.cuentaGit && (
              <p className="application-help">
                La cuenta Git se comparte recién al aceptar la postulación.
              </p>
            )}
            <p className="application-help">
              Habilidades declaradas:{" "}
              {item.skillTitles?.join(" · ") || "Sin información disponible"}.
              Al aceptar se comprobarán los requisitos y el cupo.
            </p>
            {item.estado === "pendiente" && (
              <div className="application-actions">
                <UiButton
                  type="button"
                  variant="contained"
                  aria-label={`Aceptar postulación ${(page - 1) * 5 + index + 1} para ${profileName}`}
                  disabled={pending || projectFinished || fullQuota}
                  onClick={() =>
                    requestDecision({
                      id: item._id,
                      state: "aceptada",
                      reference: `Postulación ${(page - 1) * 5 + index + 1}`,
                    })
                  }
                >
                  Aceptar
                </UiButton>
                <UiButton
                  type="button"
                  aria-label={`Rechazar postulación ${(page - 1) * 5 + index + 1} para ${profileName}`}
                  disabled={pending}
                  onClick={() =>
                    requestDecision({
                      id: item._id,
                      state: "rechazada",
                      reference: `Postulación ${(page - 1) * 5 + index + 1}`,
                    })
                  }
                >
                  Rechazar
                </UiButton>
              </div>
            )}
          </li>
        ))}
      </ul>
      {applications.totalPages > 1 && (
        <nav
          className="application-pagination"
          aria-label={`Páginas de postulaciones de ${profileName || "este perfil"}`}
        >
          <button
            type="button"
            className="filter"
            disabled={pending || applications.loading || page <= 1}
            onClick={() => changePage(page - 1)}
          >
            Anterior
          </button>
          <span>
            Página {page} de {applications.totalPages}
          </span>
          <button
            type="button"
            className="filter"
            disabled={
              pending || applications.loading || page >= applications.totalPages
            }
            onClick={() => changePage(page + 1)}
          >
            Siguiente
          </button>
        </nav>
      )}
      {!applications.loading && page > applications.totalPages && page > 1 && (
        <button type="button" className="filter" onClick={() => changePage(1)}>
          Volver a la primera página
        </button>
      )}
      <ConfirmDialog
        open={Boolean(confirmation)}
        title={
          confirmation?.state === "aceptada"
            ? "¿Aceptar esta postulación?"
            : "¿Rechazar esta postulación?"
        }
        confirmLabel="Confirmar decisión"
        pending={pending}
        error={error}
        onCancel={() => setConfirmation(null)}
        onConfirm={decide}
      >
        <p>{confirmation?.reference}</p>
        <p>Perfil: {profileName || "perfil seleccionado"}.</p>
        <p>
          {confirmation?.state === "aceptada"
            ? "Se incorporará a la persona al proyecto si cumple las habilidades y hay cupo disponible."
            : "La solicitud quedará rechazada y no se creará una colaboración."}
        </p>
      </ConfirmDialog>
    </section>
  );
}
