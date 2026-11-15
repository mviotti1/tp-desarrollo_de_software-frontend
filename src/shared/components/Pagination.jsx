export function Pagination({
  page,
  totalPages,
  start,
  end,
  total,
  changePage,
  resultsId,
  label,
}) {
  if (!total) return null;
  function change(next) {
    changePage(next);
    const results = document.getElementById(resultsId);
    results?.focus({ preventScroll: true });
    results?.scrollIntoView({ block: "start" });
  }
  return (
    <nav className="list-pagination" aria-label={label}>
      <span role="status">
        Mostrando {start}–{end} de {total}
      </span>
      {totalPages > 1 && (
        <div>
          <button
            type="button"
            className="filter"
            disabled={page <= 1}
            onClick={() => change(page - 1)}
            aria-controls={resultsId}
          >
            Anterior
          </button>
          <span>
            Página {page} de {totalPages}
          </span>
          <button
            type="button"
            className="filter"
            disabled={page >= totalPages}
            onClick={() => change(page + 1)}
            aria-controls={resultsId}
          >
            Siguiente
          </button>
        </div>
      )}
    </nav>
  );
}
