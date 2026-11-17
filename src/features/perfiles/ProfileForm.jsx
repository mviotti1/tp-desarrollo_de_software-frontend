import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton.jsx";
import { SelectInput } from "../../shared/components/SelectInput.jsx";
import { SkillCreator } from "../habilidades/SkillCreator.jsx";
import { useRef, useState } from "react";
import { FormField } from "../../shared/components/FormField.jsx";
import { apiError } from "../../shared/api/apiError.js";
import "./profiles.css";

export function ProfileForm({
  initialValue,
  skills = [],
  loadingSkills = false,
  onSubmit,
  pending = false,
  submitLabel = "Guardar perfil",
  onCancel,
  onSkillCreated,
  onSkillBusyChange,
}) {
  const [createdSkills, setCreatedSkills] = useState([]);
  const [creatingSkill, setCreatingSkill] = useState(false);
  const [skillKind, setSkillKind] = useState("required");
  const availableSkills = [
    ...skills,
    ...createdSkills.filter(
      (skill) => !skills.some((item) => item.codigo === skill.codigo),
    ),
  ];
  const [required, setRequired] = useState(
    initialValue?.habilidadesRequeridas || [],
  );
  const [optional, setOptional] = useState(
    initialValue?.habilidadesOpcionales || [],
  );
  const [error, setError] = useState("");
  const busy = useRef(false);
  async function submit(event) {
    event.preventDefault();
    if (pending || loadingSkills || creatingSkill || busy.current) return;
    setError("");
    const data = new FormData(event.currentTarget);
    const descripcion = data.get("descripcion").trim();
    const horas = Number(data.get("horas"));
    const cantidad = data.get("cantidadColaboradoras");
    const closingDate = data.get("fechaFinPostulaciones");
    if (
      initialValue?._id &&
      initialValue.cantidadColaboradoras != null &&
      !cantidad
    ) {
      setError(
        "Este perfil ya tiene un cupo. Podés cambiar la cantidad, pero por ahora no quitar el límite.",
      );
      return;
    }
    if (
      initialValue?._id &&
      initialValue.fechaFinPostulaciones &&
      !data.get("fechaFinPostulaciones")
    ) {
      setError(
        "Este perfil ya tiene una fecha de cierre. Podés cambiarla, pero por ahora no quitarla.",
      );
      return;
    }
    if (!descripcion) {
      setError("Indicá el nombre del perfil que necesita el proyecto.");
      return;
    }
    if (!required.length) {
      setError("Elegí al menos una habilidad requerida para el perfil.");
      return;
    }
    if (!Number.isInteger(horas) || horas < 1) {
      setError(
        "El compromiso debe ser una cantidad entera de horas, mayor que cero.",
      );
      return;
    }
    if (
      cantidad &&
      (!Number.isInteger(Number(cantidad)) || Number(cantidad) < 1)
    ) {
      setError(
        "El cupo debe ser un número entero mayor que cero, o dejarse vacío.",
      );
      return;
    }
    if (required.some((code) => optional.includes(code))) {
      setError(
        "Una habilidad no puede ser obligatoria y opcional al mismo tiempo.",
      );
      return;
    }
    const payload = {
      descripcion,
      tipoCompromiso: { tipo: data.get("tipoCompromiso"), horas },
      habilidadesRequeridas: required,
      habilidadesOpcionales: optional,
      modalidadColaboracion: data.get("modalidadColaboracion"),
      estadoPostulaciones: data.get("estadoPostulaciones"),
      ...(closingDate
        ? {
            fechaFinPostulaciones:
              initialValue?.fechaFinPostulaciones &&
              String(initialValue.fechaFinPostulaciones).slice(0, 10) ===
                closingDate
                ? initialValue.fechaFinPostulaciones
                : new Date(`${closingDate}T12:00:00`).toISOString(),
          }
        : {}),
      ...(cantidad ? { cantidadColaboradoras: Number(cantidad) } : {}),
    };
    busy.current = true;
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(apiError(err));
    } finally {
      busy.current = false;
    }
  }
  function toggle(code, type) {
    if (type === "required") {
      setRequired((current) =>
        current.includes(code)
          ? current.filter((item) => item !== code)
          : [...current, code],
      );
      setOptional((current) => current.filter((item) => item !== code));
    } else {
      setOptional((current) =>
        current.includes(code)
          ? current.filter((item) => item !== code)
          : [...current, code],
      );
      setRequired((current) => current.filter((item) => item !== code));
    }
  }
  return (
    <form className="profile-form" onSubmit={submit} aria-busy={pending}>
      <fieldset disabled={pending || loadingSkills}>
        <FormField
          label="Nombre del perfil"
          hint="Por ejemplo, Desarrollo frontend con React."
        >
          {(props) => (
            <input
              {...props}
              name="descripcion"
              required
              defaultValue={initialValue?.descripcion || ""}
            />
          )}
        </FormField>
        <div className="profile-form-grid">
          <FormField label="Tipo de compromiso">
            {(props) => (
              <SelectInput
                {...props}
                name="tipoCompromiso"
                defaultValue={
                  initialValue?.tipoCompromiso?.tipo || "horas_semanales"
                }
              >
                <option value="horas_semanales">Horas semanales</option>
                <option value="horas_mensuales">Horas mensuales</option>
                <option value="horas_totales">Horas totales</option>
              </SelectInput>
            )}
          </FormField>
          <FormField
            label="Cantidad de horas"
            name="horas"
            type="number"
            min="1"
            step="1"
            required
            defaultValue={initialValue?.tipoCompromiso?.horas || ""}
          />
        </div>
        <fieldset className="profile-skills">
          <legend>Habilidades requeridas</legend>
          <p>Elegí las habilidades que necesita cumplir la persona.</p>
          {loadingSkills && (
            <LoadingSkeleton
              label="Cargando habilidades…"
              variant="choices"
              count={4}
            />
          )}
          <div hidden={loadingSkills}>
            {availableSkills.map((skill) => (
              <label key={skill.codigo}>
                <input
                  type="checkbox"
                  checked={required.includes(skill.codigo)}
                  onChange={() => toggle(skill.codigo, "required")}
                />
                <span>{skill.titulo}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="profile-skills">
          <legend>Habilidades opcionales</legend>
          <p>Sumarían al perfil, pero no son obligatorias.</p>
          {loadingSkills && (
            <LoadingSkeleton
              label="Cargando habilidades…"
              variant="choices"
              count={4}
            />
          )}
          <div hidden={loadingSkills}>
            {availableSkills.map((skill) => (
              <label key={skill.codigo}>
                <input
                  type="checkbox"
                  checked={optional.includes(skill.codigo)}
                  onChange={() => toggle(skill.codigo, "optional")}
                />
                <span>{skill.titulo}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <SkillCreator
          options={availableSkills}
          disabled={pending}
          selectionLabel={
            skillKind === "required"
              ? "como requerida para este perfil"
              : "como opcional para este perfil"
          }
          onBusyChange={(value) => {
            setCreatingSkill(value);
            onSkillBusyChange?.(value);
          }}
          onCreated={(skill) => {
            setCreatedSkills((current) => [...current, skill]);
            onSkillCreated?.(skill);
          }}
          onSelected={(skill) => {
            const add = (current) =>
              current.includes(skill.codigo)
                ? current
                : [...current, skill.codigo];
            const remove = (current) =>
              current.filter((code) => code !== skill.codigo);
            setRequired(skillKind === "required" ? add : remove);
            setOptional(skillKind === "optional" ? add : remove);
          }}
          selectionControl={
            <FormField label="Usar la habilidad como">
              {(props) => (
                <SelectInput
                  {...props}
                  value={skillKind}
                  onValueChange={setSkillKind}
                  disabled={creatingSkill}
                >
                  <option value="required">Requerida para este perfil</option>
                  <option value="optional">Opcional para este perfil</option>
                </SelectInput>
              )}
            </FormField>
          }
        />
        <FormField label="Modalidad de colaboración">
          {(props) => (
            <SelectInput
              {...props}
              name="modalidadColaboracion"
              defaultValue={initialValue?.modalidadColaboracion || "gratuita"}
            >
              <option value="gratuita">
                Voluntaria, sin incentivo económico
              </option>
              <option value="incentivada">Con incentivo económico</option>
              <option value="contratacion">
                Con posibilidad de contratación
              </option>
            </SelectInput>
          )}
        </FormField>
        <div className="profile-form-grid">
          <FormField label="Búsqueda de postulaciones">
            {(props) => (
              <SelectInput
                {...props}
                name="estadoPostulaciones"
                defaultValue={initialValue?.estadoPostulaciones || "abiertas"}
              >
                <option value="abiertas">Abierta</option>
                <option value="cerradas">Cerrada</option>
              </SelectInput>
            )}
          </FormField>
          <FormField
            label="Fecha de cierre (opcional)"
            name="fechaFinPostulaciones"
            type="date"
            defaultValue={
              initialValue?.fechaFinPostulaciones
                ? String(initialValue.fechaFinPostulaciones).slice(0, 10)
                : ""
            }
            hint={
              initialValue?.fechaFinPostulaciones
                ? "Podés cambiar la fecha existente; por ahora no se puede quitar."
                : undefined
            }
          />
        </div>
        <FormField
          label="Cantidad de personas (opcional)"
          name="cantidadColaboradoras"
          type="number"
          min="1"
          step="1"
          defaultValue={initialValue?.cantidadColaboradoras ?? ""}
          hint={
            initialValue?.cantidadColaboradoras != null
              ? "Podés cambiar el cupo existente; por ahora no se puede quitar el límite."
              : "Dejalo vacío para que el perfil no tenga límite de cupos."
          }
        />
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="profile-actions">
          <button
            className="button button-small"
            type="submit"
            disabled={creatingSkill}
          >
            {pending ? "Guardando perfil…" : submitLabel}
          </button>
          {onCancel && (
            <button
              className="filter"
              type="button"
              onClick={onCancel}
              disabled={creatingSkill}
            >
              Cancelar
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
