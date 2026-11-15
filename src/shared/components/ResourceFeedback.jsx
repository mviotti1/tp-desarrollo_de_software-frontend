export function ResourceFeedback({ loading, error, onRetry }) {
  if (loading)
    return (
      <p className="form-note" role="status">
        Cargando…
      </p>
    );
  if (error)
    return (
      <div className="form-error" role="alert">
        <p>{error}</p>
        {onRetry && (
          <button className="filter" type="button" onClick={onRetry}>
            Volver a intentar
          </button>
        )}
      </div>
    );
  return null;
}
