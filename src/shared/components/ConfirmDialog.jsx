import { useEffect, useId, useRef } from "react";
import { UiButton } from "./UiButton.jsx";

export function ConfirmDialog({
  open,
  title,
  children,
  pending,
  error,
  onConfirm,
  onCancel,
  confirmLabel = "Confirmar",
}) {
  const dialog = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal();
    if (!open && dialog.current.open) dialog.current.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      className="confirm-dialog"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={pending}
    >
      <h2 id={titleId}>{title}</h2>
      <div id={descriptionId}>{children}</div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="action-row">
        <UiButton
          type="button"
          onClick={onCancel}
          disabled={pending}
          aria-busy={pending}
          autoFocus
        >
          Cancelar
        </UiButton>
        <UiButton
          type="button"
          variant="contained"
          onClick={onConfirm}
          disabled={pending}
          aria-busy={pending}
        >
          {pending ? "Guardando…" : confirmLabel}
        </UiButton>
      </div>
    </dialog>
  );
}
