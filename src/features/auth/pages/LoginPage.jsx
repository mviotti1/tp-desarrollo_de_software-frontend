import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { AuthLayout } from "../components/AuthLayout.jsx";
import {
  FormField,
  PasswordField,
} from "../../../shared/components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { login } from "../services/authService.js";
import { apiError } from "../../../shared/api/apiError.js";

export function LoginPage() {
  const { session, startSession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const busy = useRef(false);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  if (session) return <Navigate to="/mi-espacio" replace />;
  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    const fields = new FormData(event.currentTarget);
    if (!fields.get("usuario").trim()) {
      setError("Ingresá tu usuario.");
      busy.current = false;
      setPending(false);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    try {
      const result = await login(
        {
          usuario: fields.get("usuario").trim(),
          password: fields.get("password"),
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      startSession(result);
      const from = location.state?.from;
      navigate(
        typeof from === "string" &&
          from.startsWith("/") &&
          !from.startsWith("//") &&
          from !== "/ingresar"
          ? from
          : "/mi-espacio",
        { replace: true },
      );
    } catch (err) {
      if (!controller.signal.aborted) setError(apiError(err));
    } finally {
      busy.current = false;
      if (!controller.signal.aborted) setPending(false);
    }
  }
  return (
    <AuthLayout
      title="Qué bueno verte por acá."
      description="Ingresá y seguí construyendo con tu comunidad."
    >
      {location.state?.registered && (
        <p className="form-success" role="status">
          Tu cuenta ya está creada. Ingresá con tu usuario y contraseña.
        </p>
      )}
      {location.state?.from && (
        <p className="form-note">Ingresá para continuar a tu espacio.</p>
      )}
      <form onSubmit={submit} aria-busy={pending}>
        <fieldset disabled={pending}>
          <FormField
            label="Usuario"
            name="usuario"
            required
            autoComplete="username"
            defaultValue={location.state?.username || ""}
          />
          <PasswordField name="password" />
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button form-submit" type="submit">
            {pending ? "Ingresando…" : "Ingresar"}
            <ArrowUpRight size={18} />
          </button>
        </fieldset>
      </form>
      <p className="auth-footer">
        ¿Todavía no tenés cuenta? <Link to="/registro">Encontrá tu lugar</Link>
      </p>
    </AuthLayout>
  );
}
