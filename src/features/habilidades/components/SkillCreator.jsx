import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { FormField } from "../../../shared/components/FormField.jsx";
import { useCreateSkill } from "../hooks/useCreateSkill.js";
import "../styles/skills.css";

export function SkillCreator({
  options,
  onCreated,
  onSelected,
  onBusyChange,
  disabled,
  selectionLabel = "para tu perfil",
  selectionControl,
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");
  const creation = useCreateSkill(onBusyChange);
  const { pending, error } = creation;
  const titleInput = useRef(null);
  const toggle = useRef(null);
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (open) titleInput.current?.focus();
    else if (restoreFocus.current) {
      toggle.current?.focus();
      restoreFocus.current = false;
    }
  }, [open]);

  async function add() {
    if (disabled) return;
    setNotice("");
    const result = await creation.add({ title, description, options });
    if (!result) return;
    if (result.created) onCreated(result.skill);
    onSelected(result.skill);
    setNotice(
      result.created
        ? `Agregaste “${result.skill.titulo}” al catálogo y quedó seleccionada ${selectionLabel}.`
        : `“${result.skill.titulo}” ya estaba en el catálogo y quedó seleccionada.`,
    );
    setTitle("");
    setDescription("");
    restoreFocus.current = true;
    setOpen(false);
  }
  function handleEnter(event) {
    if (event.key === "Enter" && event.target.tagName === "INPUT") {
      event.preventDefault();
      add();
    }
  }
  return (
    <div className="new-skill-section">
      {!open && (
        <button
          type="button"
          ref={toggle}
          className="text-link skill-add-toggle"
          onClick={() => {
            setOpen(true);
            creation.clearError();
            setNotice("");
          }}
        >
          <Plus size={17} />
          ¿No encontrás la tuya? Agregar habilidad
        </button>
      )}
      {open && (
        <div
          className="new-skill-editor"
          onKeyDown={handleEnter}
          aria-busy={pending}
        >
          <h3>Sumá una habilidad</h3>
          <p>
            Se agregará al catálogo compartido y también podrás elegirla para tu
            perfil.
          </p>
          {selectionControl}
          <FormField label="Nombre de la habilidad">
            {(attributes) => (
              <input
                {...attributes}
                ref={titleInput}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={pending}
                placeholder="Por ejemplo, Desarrollo con Kotlin"
              />
            )}
          </FormField>
          <FormField label="Descripción de la habilidad">
            {(attributes) => (
              <textarea
                {...attributes}
                rows={2}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                disabled={pending}
                placeholder="¿Qué conocimientos incluye?"
              />
            )}
          </FormField>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="skill-editor-actions">
            <button
              type="button"
              className="button button-small"
              onClick={add}
              disabled={pending}
            >
              {pending ? "Agregando…" : "Agregar y seleccionar"}
            </button>
            <button
              type="button"
              className="filter"
              disabled={pending}
              onClick={() => {
                restoreFocus.current = true;
                setOpen(false);
                creation.clearError();
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}
    </div>
  );
}
