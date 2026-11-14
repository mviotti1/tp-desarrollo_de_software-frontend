import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { FormField } from "../../../shared/components/FormField.jsx";
import { apiError } from "../../../shared/api/apiError.js";
import { createSkill } from "../services/skillService.js";
import "../styles/skills.css";

export function SkillSelector({ options, onCreated, onBusyChange, disabled }) {
  const [selected, setSelected] = useState([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const request = useRef(null);
  const busy = useRef(false);
  const titleInput = useRef(null);
  const toggle = useRef(null);
  const restoreFocus = useRef(false);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (open) titleInput.current?.focus();
    else if (restoreFocus.current) {
      toggle.current?.focus();
      restoreFocus.current = false;
    }
  }, [open]);

  function choose(skill) {
    setSelected((current) =>
      current.includes(skill.codigo) ? current : [...current, skill.codigo],
    );
  }
  async function add() {
    if (busy.current || disabled) return;
    setError("");
    setNotice("");
    const titulo = title.trim();
    const descripcion = description.trim();
    if (!titulo || !descripcion) {
      setError("Completá el nombre y una breve descripción de la habilidad.");
      return;
    }
    const existing = options.find(
      (skill) => skill.codigo === titulo.replaceAll(" ", "_"),
    );
    if (existing) {
      choose(existing);
      setNotice(
        `“${existing.titulo}” ya estaba en el catálogo y quedó seleccionada.`,
      );
      restoreFocus.current = true;
      setOpen(false);
      setTitle("");
      setDescription("");
      return;
    }
    busy.current = true;
    setPending(true);
    onBusyChange(true);
    const controller = new AbortController();
    request.current = controller;
    try {
      const skill = await createSkill(
        { titulo, descripcion },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      onCreated(skill);
      choose(skill);
      setNotice(
        `Agregaste “${skill.titulo}” al catálogo y quedó seleccionada para tu perfil.`,
      );
      setTitle("");
      setDescription("");
      restoreFocus.current = true;
      setOpen(false);
    } catch (err) {
      if (!controller.signal.aborted) setError(apiError(err));
    } finally {
      busy.current = false;
      if (!controller.signal.aborted) {
        setPending(false);
        onBusyChange(false);
      }
    }
  }
  function handleEnter(event) {
    if (
      event.key === "Enter" &&
      event.target.tagName !== "TEXTAREA" &&
      event.target.tagName !== "BUTTON"
    ) {
      event.preventDefault();
      add();
    }
  }
  return (
    <fieldset className="skill-options" disabled={disabled}>
      <legend>¿Qué habilidades querés compartir?</legend>
      <p>Elegí al menos una.</p>
      {options.map((skill) => (
        <label key={skill._id}>
          <input
            type="checkbox"
            name="habilidades"
            value={skill.codigo}
            checked={selected.includes(skill.codigo)}
            onChange={(event) =>
              setSelected((current) =>
                event.target.checked
                  ? [...current, skill.codigo]
                  : current.filter((code) => code !== skill.codigo),
              )
            }
          />
          <span>{skill.titulo}</span>
        </label>
      ))}
      <div className="new-skill-section">
        {!open && (
          <button
            type="button"
            ref={toggle}
            className="text-link skill-add-toggle"
            onClick={() => {
              setOpen(true);
              setError("");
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
              Se agregará al catálogo compartido y también podrás elegirla para
              tu perfil.
            </p>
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
                  setError("");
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
    </fieldset>
  );
}
