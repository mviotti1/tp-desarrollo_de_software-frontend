import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton.jsx";
import { Link, useLocation } from "react-router-dom";
import { useId } from "react";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useApplicationSubmission } from "../hooks/useApplicationSubmission.js";
import "../styles/applications.css";

export function ApplyToProfile({
  projectId,
  profile,
  applicant,
  skillCatalog,
  onApplied,
}) {
  const eligibilityId = useId();
  const { session } = useAuth();
  const location = useLocation();
  const {
    anonymous,
    setAnonymous,
    pending,
    posted,
    error,
    matches,
    alreadyCollaborating,
    missingSkills,
    submit,
  } = useApplicationSubmission({
    session,
    projectId,
    profile,
    applicant,
    skillCatalog,
    onApplied,
  });
  if (!session)
    return (
      <Link
        className="button button-small"
        to="/ingresar"
        state={{ from: location.pathname }}
      >
        Ingresá para postularte
      </Link>
    );
  if (session.rol !== "colaboradora") return null;
  if (!applicant.loading && !applicant.error && alreadyCollaborating)
    return (
      <div className="application-box">
        <p className="form-success">
          Ya formás parte del equipo de este proyecto.
        </p>
        <Link className="small-link" to="/colaboraciones">
          Ver mis colaboraciones ↗
        </Link>
      </div>
    );
  return (
    <div className="application-box">
      {applicant.loading && (
        <LoadingSkeleton
          label="Consultando tus habilidades…"
          variant="action"
        />
      )}
      {applicant.error && (
        <div role="alert" className="form-error">
          <p>{applicant.error}</p>
          <button type="button" className="filter" onClick={applicant.retry}>
            Volver a intentar
          </button>
        </div>
      )}
      {posted ? (
        <p className="form-success" role="status">
          Tu postulación quedó pendiente de revisión. La organización decidirá
          si puede incorporarte.
        </p>
      ) : (
        !applicant.loading &&
        !applicant.error && (
          <>
            <p className="application-help">
              Usaremos las habilidades guardadas en tu perfil para esta
              postulación.
            </p>
            {!matches && (
              <p className="form-note" id={eligibilityId}>
                Para postularte a este perfil te faltan estas habilidades:{" "}
                {missingSkills.join(", ")}.
              </p>
            )}
            {applicant.skills.length === 0 && (
              <p className="form-note">
                Tu perfil no tiene habilidades disponibles para postularte.
              </p>
            )}
            <label className="application-checkbox">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => setAnonymous(event.target.checked)}
                disabled={pending || !matches || applicant.skills.length === 0}
              />
              <span>
                Quiero que mi participación sea anónima en la página pública.
              </span>
            </label>
            <p className="application-help">
              Si te aceptan, la organización podrá conocer tu identidad. El
              anonimato se aplica a tu participación pública.
            </p>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button
              type="button"
              className="button button-small"
              onClick={submit}
              disabled={pending || !matches || applicant.skills.length === 0}
              aria-busy={pending}
              aria-label={`Postularme como ${profile.descripcion}`}
              aria-describedby={!matches ? eligibilityId : undefined}
            >
              {pending ? "Enviando…" : "Postularme a este perfil"}
            </button>
          </>
        )
      )}
    </div>
  );
}
