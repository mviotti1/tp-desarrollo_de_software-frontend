import { FormField } from "../../../shared/components/FormField.jsx";
import { useState } from "react";

export function LogForm({ initialValue, onSubmit, pending, onCancel }) {
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const percentage = Number(values.get("porcentaje"));
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      setError("El avance debe estar entre 0 y 100.");
      return;
    }
    const payload = {
      porcentajeConcrecion: percentage,
      hitos: values.get("hitos").trim(),
      enlaceSistema: values.get("sistema").trim(),
      enlaceCodigoFuente: values.get("codigo").trim(),
    };
    const date = values.get("fecha");
    if (date) payload.fecha = new Date(`${date}T12:00:00`).toISOString();
    setError("");
    onSubmit(payload);
  }
  return (
    <form onSubmit={submit} className="inline-editor" aria-busy={pending}>
      <h3>{initialValue ? "Editar avance" : "Compartir un nuevo avance"}</h3>
      <p className="muted-copy">
        Indicá cuánto del proyecto completo está terminado a esta fecha,
        considerando todos los avances anteriores.
      </p>
      <fieldset disabled={pending}>
        <div className="two-fields">
          <FormField
            label="Avance total del proyecto (%)"
            name="porcentaje"
            type="number"
            min={0}
            max={100}
            step="any"
            defaultValue={initialValue?.porcentajeConcrecion ?? 0}
            required
          />
          <FormField
            label="Fecha"
            type="date"
            name="fecha"
            defaultValue={
              initialValue?.fecha?.slice(0, 10) ||
              new Date().toLocaleDateString("sv-SE")
            }
          />
        </div>
        <FormField label="¿Qué lograron?">
          {(props) => (
            <textarea
              {...props}
              name="hitos"
              rows={3}
              defaultValue={initialValue?.hitos || ""}
            />
          )}
        </FormField>
        <FormField
          label="Enlace al sistema (opcional)"
          type="url"
          name="sistema"
          defaultValue={initialValue?.enlaceSistema || ""}
          placeholder="https://..."
        />
        <FormField
          label="Repositorio público (opcional)"
          type="url"
          name="codigo"
          defaultValue={initialValue?.enlaceCodigoFuente || ""}
          placeholder="https://..."
        />
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="action-row">
          <button className="button button-small" type="submit">
            {pending ? "Guardando…" : "Guardar avance"}
          </button>
          <button className="filter" type="button" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      </fieldset>
    </form>
  );
}
