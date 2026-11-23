import { useEffect, useRef, useState } from "react";
import { FormField } from "../../../shared/components/FormField.jsx";
import { SearchableSelect } from "../../../shared/components/SearchableSelect.jsx";
import { SelectInput } from "../../../shared/components/SelectInput.jsx";
import { UiButton } from "../../../shared/components/UiButton.jsx";
import { ResourceFeedback } from "../../../shared/components/ResourceFeedback.jsx";
import { useEditMyProfile } from "../hooks/useEditMyProfile.js";

export function MyProfileEditor({
  session,
  account,
  onSaved,
  onCancel,
  onReload,
}) {
  const { form, change, fieldErrors, initialError, catalogs, action, submit } =
    useEditMyProfile({ session, account, onSaved });
  const organization = session.rol === "colectivo";
  const title = useRef(null);
  const formRef = useRef(null);
  const summary = useRef(null);
  const [province, setProvince] = useState("");
  useEffect(() => {
    title.current?.focus();
  }, []);
  useEffect(() => {
    if (action.error && !action.pending) {
      const invalid = formRef.current?.querySelector('[aria-invalid="true"]');
      (invalid || summary.current)?.focus();
    }
  }, [action.error, action.pending]);
  const locations = catalogs.data?.options || [];
  const visibleLocations = locations.filter(
    (item) =>
      !province ||
      String(
        item.province?.id ||
          item.provincia?.id ||
          item.province_id ||
          item.idProvincia ||
          "",
      ).padStart(2, "0") === province,
  );
  const locationLabel = (item) =>
    [
      item.name || item.nombre || item.id,
      item.province?.name || item.provincia?.nombre,
    ]
      .filter(Boolean)
      .join(" · ");
  const field = (name, label, extra = {}) => (
    <FormField
      label={label}
      value={form[name]}
      onChange={(event) => change(name, event.target.value)}
      error={fieldErrors[name]}
      {...extra}
    />
  );

  return (
    <section
      className="content-section profile-editor"
      aria-labelledby="profile-editor-title"
    >
      <h2 id="profile-editor-title" ref={title} tabIndex={-1}>
        {organization ? "Editar organización" : "Editar mi perfil"}
      </h2>
      <p className="muted-copy">
        Los cambios se aplican a tu cuenta cuando tocás Guardar cambios.
      </p>
      {initialError ? (
        <div role="alert">
          <p>{initialError}</p>
          <UiButton onClick={onReload}>Volver a cargar el perfil</UiButton>
          <UiButton onClick={onCancel}>Cancelar edición</UiButton>
        </div>
      ) : (
        <form
          ref={formRef}
          onSubmit={submit}
          className="profile-edit-form"
          aria-label={organization ? "Editar organización" : "Editar mi perfil"}
          aria-busy={action.pending}
        >
          <fieldset disabled={action.pending}>
            <FormField
              label={organization ? "Nombre de la organización" : "Cuenta Git"}
              value={
                organization
                  ? account.person.nombre
                  : account.person.cuentaGit || ""
              }
              readOnly
              hint={
                organization
                  ? "El nombre se conserva desde el registro y no se puede modificar desde aquí."
                  : "La cuenta Git identifica tu acceso y no se puede modificar desde aquí."
              }
            />
            {organization ? (
              <>
                <FormField label="Descripción" error={fieldErrors.descripcion}>
                  {(props) => (
                    <textarea
                      {...props}
                      required
                      rows={4}
                      value={form.descripcion}
                      onChange={(event) =>
                        change("descripcion", event.target.value)
                      }
                    />
                  )}
                </FormField>
                <FormField
                  label="Tipo de organización"
                  error={fieldErrors.tipo}
                >
                  {(props) => (
                    <SelectInput
                      {...props}
                      value={form.tipo}
                      onValueChange={(value) => change("tipo", value)}
                      required
                    >
                      <option value="" disabled>
                        Elegí una opción
                      </option>
                      <option value="fundacion">Fundación</option>
                      <option value="asociacion barrial">
                        Asociación barrial
                      </option>
                      <option value="ONG">ONG</option>
                      <option value="asamblea">Asamblea</option>
                    </SelectInput>
                  )}
                </FormField>
                <div
                  className="profile-edit-location"
                  aria-label="Ubicación de la organización"
                >
                  <ResourceFeedback
                    {...catalogs}
                    onRetry={catalogs.reload}
                    skeleton="field"
                  />
                  {catalogs.error && (
                    <p className="form-note">
                      Conservamos lo que editaste. Para guardar la organización
                      necesitamos validar la localidad; volvé a intentar cargar
                      el catálogo.
                    </p>
                  )}
                  {!catalogs.loading && !catalogs.error && (
                    <>
                      <FormField label="Provincia (opcional)">
                        {(props) => (
                          <SelectInput
                            {...props}
                            value={province}
                            onValueChange={(value) => {
                              setProvince(value);
                              change("ubicacion.idLocalidad", "");
                            }}
                          >
                            <option value="">Todas las provincias</option>
                            {(catalogs.data?.provinces || []).map((item) => (
                              <option
                                key={item.id}
                                value={String(item.id).padStart(2, "0")}
                              >
                                {item.name || item.nombre}
                              </option>
                            ))}
                          </SelectInput>
                        )}
                      </FormField>
                      <SearchableSelect
                        label="Localidad"
                        name="idLocalidad"
                        options={visibleLocations}
                        value={form.ubicacion.idLocalidad}
                        onValueChange={(value) =>
                          change("ubicacion.idLocalidad", value)
                        }
                        getOptionLabel={locationLabel}
                        disabled={action.pending}
                        error={fieldErrors["ubicacion.idLocalidad"]}
                        required
                      />
                      {form.ubicacion.idLocalidad &&
                        !locations.some(
                          (item) =>
                            String(item.id) === form.ubicacion.idLocalidad,
                        ) && (
                          <p className="form-note">
                            La localidad registrada (
                            {form.ubicacion.idLocalidad}) no está en el catálogo
                            disponible. Elegí una localidad válida antes de
                            guardar.
                          </p>
                        )}
                      {!locations.length && (
                        <p role="status">
                          El catálogo no tiene localidades disponibles. Volvé a
                          cargarlo antes de guardar.
                        </p>
                      )}
                    </>
                  )}
                </div>
                <FormField
                  label="Dirección"
                  value={form.ubicacion.direccion}
                  onChange={(event) =>
                    change("ubicacion.direccion", event.target.value)
                  }
                  error={fieldErrors["ubicacion.direccion"]}
                  required
                  autoComplete="street-address"
                />
              </>
            ) : (
              <>
                {field("nombreFantasia", "Nombre de fantasía", {
                  required: true,
                })}
                <div className="profile-edit-fields">
                  {field("nombre", "Nombre", { autoComplete: "given-name" })}
                  {field("apellido", "Apellido", {
                    autoComplete: "family-name",
                  })}
                </div>
                <FormField
                  label="Presentación"
                  error={fieldErrors.presentacion}
                >
                  {(props) => (
                    <textarea
                      {...props}
                      rows={4}
                      value={form.presentacion}
                      onChange={(event) =>
                        change("presentacion", event.target.value)
                      }
                    />
                  )}
                </FormField>
                {field("pronombres", "Pronombres", {
                  hint: "Separá los pronombres con comas. Por ejemplo: ella, elle.",
                })}
                <fieldset
                  className="profile-edit-skills"
                  aria-invalid={Boolean(fieldErrors.habilidades)}
                  aria-describedby={
                    fieldErrors.habilidades ? "profile-skills-error" : undefined
                  }
                  tabIndex={fieldErrors.habilidades ? -1 : undefined}
                >
                  <legend>Habilidades</legend>
                  <p>
                    Elegí al menos una. Las que ya tenés aparecen seleccionadas.
                  </p>
                  <div className="profile-edit-skills-grid">
                    {account.skills.map((skill) => (
                      <label key={skill._id} className="checkbox-field">
                        <input
                          type="checkbox"
                          checked={form.habilidades.includes(skill.codigo)}
                          onChange={(event) =>
                            change(
                              "habilidades",
                              event.target.checked
                                ? [...form.habilidades, skill.codigo]
                                : form.habilidades.filter(
                                    (code) => code !== skill.codigo,
                                  ),
                            )
                          }
                        />
                        <span>{skill.titulo}</span>
                      </label>
                    ))}
                  </div>
                  {fieldErrors.habilidades && (
                    <small className="field-error" id="profile-skills-error">
                      {fieldErrors.habilidades}
                    </small>
                  )}
                </fieldset>
                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={form.aceptaNotificaciones}
                    onChange={(event) =>
                      change("aceptaNotificaciones", event.target.checked)
                    }
                    aria-invalid={Boolean(fieldErrors.aceptaNotificaciones)}
                    aria-describedby={
                      fieldErrors.aceptaNotificaciones
                        ? "profile-notifications-error"
                        : undefined
                    }
                  />
                  <span>
                    Quiero recibir mensajes de organizaciones y avisos de
                    proyectos compatibles.
                  </span>
                </label>
                {fieldErrors.aceptaNotificaciones && (
                  <small
                    className="field-error"
                    id="profile-notifications-error"
                  >
                    {fieldErrors.aceptaNotificaciones}
                  </small>
                )}
              </>
            )}
            <div className="profile-edit-credentials">
              <FormField
                label="Usuario de acceso"
                value={session.username || ""}
                readOnly
                hint="El usuario de acceso no se modifica desde esta pantalla."
              />
              <p className="muted-copy">
                La contraseña no se recibe del servidor ni se puede cambiar
                desde esta pantalla.
              </p>
            </div>
            {action.error && (
              <div
                className="form-error"
                role="alert"
                ref={summary}
                tabIndex={-1}
              >
                <p>{action.error}</p>
                {Object.keys(fieldErrors).length > 0 && (
                  <ul>
                    {Object.entries(fieldErrors)
                      .filter(([, value]) => value)
                      .map(([key, message]) => (
                        <li key={key}>{message}</li>
                      ))}
                  </ul>
                )}
                <p>
                  Conservamos los datos que editaste. Revisalos y volvé a
                  guardar.
                </p>
              </div>
            )}
            <div className="action-row">
              <UiButton
                type="submit"
                variant="contained"
                pending={action.pending}
                disabled={
                  organization &&
                  (catalogs.loading ||
                    Boolean(catalogs.error) ||
                    !locations.length)
                }
              >
                {action.pending ? "Guardando cambios…" : "Guardar cambios"}
              </UiButton>
              <UiButton
                type="button"
                onClick={onCancel}
                disabled={action.pending}
              >
                Cancelar edición
              </UiButton>
            </div>
          </fieldset>
        </form>
      )}
    </section>
  );
}
