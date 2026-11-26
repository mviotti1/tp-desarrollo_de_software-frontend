import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function FormField({ label, hint, error, children, ...props }) {
  const id = useId();
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {children ? (
        children({
          id,
          "aria-describedby": hint || error ? `${id}-help` : undefined,
          "aria-invalid": Boolean(error),
        })
      ) : (
        <input
          id={id}
          {...props}
          aria-invalid={Boolean(error)}
          aria-describedby={hint || error ? `${id}-help` : undefined}
        />
      )}
      {(hint || error) && (
        <small id={`${id}-help`} className={error ? "field-error" : ""}>
          {error || hint}
        </small>
      )}
    </div>
  );
}

export function PasswordField({
  label = "Contraseña",
  autoComplete = "current-password",
  minLength,
  ...props
}) {
  const [visible, setVisible] = useState(false);
  return (
    <FormField
      label={label}
      hint={minLength ? `Al menos ${minLength} caracteres.` : undefined}
    >
      {(attributes) => (
        <div className="password-control">
          <input
            {...attributes}
            {...props}
            type={visible ? "text" : "password"}
            required
            autoComplete={autoComplete}
            minLength={minLength}
          />
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={visible}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      )}
    </FormField>
  );
}
