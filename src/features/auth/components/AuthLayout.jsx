import { Link } from "react-router-dom";
import "../styles/auth.css";

export function AuthLayout({ title, description, children, wide = false }) {
  return (
    <section className={`auth-layout wrap ${wide ? "auth-wide" : ""}`}>
      <aside className="auth-aside">
        <Link className="text-link" to="/">
          ← Volver al inicio
        </Link>
        <h2>
          Las buenas causas
          <br />
          se construyen
          <br />
          <span>en comunidad.</span>
        </h2>
        <p>
          Tu talento y tus ideas pueden encontrar un lugar donde hacer la
          diferencia.
        </p>
        <span className="auth-flower" aria-hidden="true">
          ✳
        </span>
      </aside>
      <div className="auth-card">
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
        {children}
      </div>
    </section>
  );
}
