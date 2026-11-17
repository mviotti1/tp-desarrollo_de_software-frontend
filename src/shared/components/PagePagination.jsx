import { UiButton } from "./UiButton.jsx";

export function PagePagination({
  page,
  totalPages,
  onChange,
  label,
  pending = false,
}) {
  if (totalPages <= 1 && page <= 1) return null;
  return (
    <nav className="page-pagination" aria-label={label}>
      <UiButton
        disabled={pending || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Anterior
      </UiButton>
      <span role="status">
        Página {page}
        {totalPages ? ` de ${totalPages}` : ""}
      </span>
      <UiButton
        disabled={pending || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Siguiente
      </UiButton>
    </nav>
  );
}
