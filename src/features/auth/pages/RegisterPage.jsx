import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { AuthLayout } from "../components/AuthLayout.jsx";
import {
  FormField,
  PasswordField,
} from "../../../shared/components/FormField.jsx";
import { useRegistration } from "../hooks/useRegistration.js";
import { useAuth } from "../hooks/useAuth.js";
import { SkillSelector } from "../../habilidades/components/SkillSelector.jsx";

export function RegisterPage({ role }) {
  const { session } = useAuth();
  const isOrganization = role === "colectivo";
  const {
    options,
    loading,
    catalogError,
    error,
    fieldErrors,
    pending,
    submit,
    retry,
    addOption,
  } = useRegistration(role);
  const [locationQuery, setLocationQuery] = useState("");
  const [localError, setLocalError] = useState("");
  const [creatingSkill, setCreatingSkill] = useState(false);
  const navigate = useNavigate();
  const visibleLocations = options
    .filter((item) =>
      [item.name, item.nombre, item.province?.name, item.provincia?.nombre]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("es")
        .includes(locationQuery.toLocaleLowerCase("es")),
    )
    .slice(0, 100);
  const locationLabel = (item) =>
    [
      item.name || item.nombre || item.id,
      item.province?.name || item.provincia?.nombre,
    ]
      .filter(Boolean)
      .join(" · ");
  if (session) return <Navigate to="/mi-espacio" replace />;
  async function handleSubmit(event) {
    event.preventDefault();
    if (creatingSkill) return;
    setLocalError("");
    const values = new FormData(event.currentTarget);
    const requiredText = isOrganization
      ? ["nombre", "descripcion", "direccion", "usuario"]
      : ["nombreFantasia", "cuentaGit"];
    if (requiredText.some((name) => !values.get(name)?.trim())) {
      setLocalError(
        "Completá los campos obligatorios con texto, no solo espacios.",
      );
      return;
    }
    if (values.get("password") !== values.get("confirmation")) {
      setLocalError("Las contraseñas no coinciden.");
      return;
    }
    if (!isOrganization && values.getAll("habilidades").length === 0) {
      setLocalError("Seleccioná al menos una habilidad.");
      return;
    }
    const credentials = { password: values.get("password") };
    const username = values.get("usuario").trim();
    if (username) credentials.usuario = username;
    const payload = isOrganization
      ? {
          ...credentials,
          nombre: values.get("nombre").trim(),
          descripcion: values.get("descripcion").trim(),
          tipo: values.get("tipo"),
          ubicacion: {
            idLocalidad: values.get("idLocalidad"),
            direccion: values.get("direccion").trim(),
          },
        }
      : {
          ...credentials,
          nombreFantasia: values.get("nombreFantasia").trim(),
          cuentaGit: values.get("cuentaGit").trim(),
          habilidades: values.getAll("habilidades"),
          aceptaNotificaciones: values.get("aceptaNotificaciones") === "on",
          ...(values.get("presentacion").trim()
            ? { presentacion: values.get("presentacion").trim() }
            : {}),
        };
    if (await submit(payload))
      navigate("/ingresar", {
        replace: true,
        state: { registered: true, username: username || payload.cuentaGit },
      });
  }
  return (
    <AuthLayout
      wide
      title={
        isOrganization
          ? "Dale un espacio a tu causa."
          : "Tu talento puede sumar mucho."
      }
      description={
        isOrganization
          ? "Registrá tu organización y creá su cuenta de acceso."
          : "Contanos qué te gusta hacer y creá tu cuenta para colaborar."
      }
    >
      <Link className="text-link back-choice" to="/registro">
        ← Elegir otro tipo de cuenta
      </Link>
      {loading && (
        <p className="form-note" role="status">
          {isOrganization ? "Cargando localidades…" : "Cargando habilidades…"}
        </p>
      )}
      {catalogError && (
        <div className="form-error" role="alert">
          <p>
            {isOrganization
              ? "No pudimos cargar las localidades necesarias para registrar tu organización."
              : "No pudimos cargar las habilidades."}
          </p>
          <p>{catalogError}</p>
          <button type="button" className="filter" onClick={retry}>
            Volver a intentar
          </button>
        </div>
      )}
      {!loading && !catalogError && options.length === 0 && (
        <p className="form-note" role="status">
          No hay opciones disponibles para completar el registro. Intentá más
          tarde.
        </p>
      )}
      <form onSubmit={handleSubmit} aria-busy={pending}>
        <fieldset disabled={pending}>
          {isOrganization ? (
            <>
              <FormField
                label="Nombre de la organización"
                name="nombre"
                required
                error={fieldErrors.nombre}
              />
              <FormField
                label="¿Qué causa impulsan?"
                error={fieldErrors.descripcion}
              >
                {(props) => (
                  <textarea {...props} name="descripcion" rows={3} required />
                )}
              </FormField>
              <FormField label="Tipo de organización" error={fieldErrors.tipo}>
                {(props) => (
                  <select {...props} name="tipo" required defaultValue="">
                    <option value="" disabled>
                      Elegí una opción
                    </option>
                    <option value="fundacion">Fundación</option>
                    <option value="asociacion barrial">
                      Asociación barrial
                    </option>
                    <option value="ONG">ONG</option>
                    <option value="asamblea">Asamblea</option>
                  </select>
                )}
              </FormField>
              <FormField
                label="Buscar localidad"
                value={locationQuery}
                onChange={(event) => setLocationQuery(event.target.value)}
                type="search"
                placeholder="Escribí el nombre de tu localidad"
                hint="Mostramos hasta 100 coincidencias. Escribí para acotar la búsqueda."
              />
              <FormField
                label="Localidad"
                error={fieldErrors["ubicacion.idLocalidad"]}
              >
                {(props) => (
                  <select
                    {...props}
                    name="idLocalidad"
                    required
                    disabled={loading || Boolean(catalogError)}
                    defaultValue=""
                  >
                    <option value="">Elegí una localidad</option>
                    {visibleLocations.map((item) => (
                      <option value={item.id} key={item.id}>
                        {locationLabel(item)}
                      </option>
                    ))}
                  </select>
                )}
              </FormField>
              <FormField
                label="Dirección"
                name="direccion"
                required
                autoComplete="street-address"
                error={fieldErrors["ubicacion.direccion"]}
              />
            </>
          ) : (
            <>
              <FormField
                label="¿Cómo querés aparecer?"
                name="nombreFantasia"
                required
                error={fieldErrors.nombreFantasia}
                hint="Podés usar un nombre de fantasía."
              />
              <FormField
                label="Cuenta de GitHub o GitLab"
                name="cuentaGit"
                required
                error={fieldErrors.cuentaGit}
                hint="Usá el identificador de tu cuenta, tal como querés registrarlo."
              />
              <SkillSelector
                options={options}
                onCreated={addOption}
                onBusyChange={setCreatingSkill}
                disabled={pending || loading || Boolean(catalogError)}
              />
              <FormField label="Presentación (opcional)">
                {(props) => (
                  <textarea
                    {...props}
                    name="presentacion"
                    rows={3}
                    placeholder="Contanos un poco de vos…"
                  />
                )}
              </FormField>
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  name="aceptaNotificaciones"
                  defaultChecked
                />
                <span>
                  Quiero recibir mensajes de organizaciones y avisos de
                  proyectos compatibles.
                </span>
              </label>
            </>
          )}
          <div className="form-divider">Tu acceso a la comunidad</div>
          <FormField
            label={isOrganization ? "Usuario" : "Usuario (opcional)"}
            name="usuario"
            required={isOrganization}
            autoComplete="username"
            error={fieldErrors.usuario}
            hint={
              isOrganization
                ? undefined
                : "Si lo dejás vacío, vas a ingresar con tu cuenta Git."
            }
          />
          <PasswordField
            name="password"
            minLength={8}
            autoComplete="new-password"
          />
          <PasswordField
            label="Repetir contraseña"
            name="confirmation"
            minLength={8}
            autoComplete="new-password"
          />
          {(localError || error) && (
            <p className="form-error" role="alert">
              {localError || error}
            </p>
          )}
          <button
            type="submit"
            className="button form-submit"
            disabled={
              loading ||
              Boolean(catalogError) ||
              options.length === 0 ||
              creatingSkill
            }
          >
            {pending ? "Creando tu cuenta…" : "Crear cuenta"}
            <ArrowUpRight size={18} />
          </button>
        </fieldset>
      </form>
      <p className="auth-footer">
        ¿Ya sos parte? <Link to="/ingresar">Ingresá</Link>
      </p>
    </AuthLayout>
  );
}
