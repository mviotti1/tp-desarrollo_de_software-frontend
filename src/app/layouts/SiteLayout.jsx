import { useRouteFocus } from "../hooks/useRouteFocus.js";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, CodeXml } from "lucide-react";
import { useAuth } from "../../features/auth/hooks/useAuth.js";

export function SiteLayout({ children }) {
  useRouteFocus();
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  function endSession() {
    logout();
    navigate("/ingresar", { replace: true });
  }
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="site-header wrap">
        <Link className="brand" to="/" aria-label="Código a Voluntad, inicio">
          <span className="brand-symbol">
            <CodeXml />
          </span>
          <span>
            código a<br />
            <strong>
              voluntad<span className="brand-dot">.</span>
            </strong>
          </span>
        </Link>
        <nav aria-label="Navegación principal">
          <a href="/#proyectos">
            Explorar proyectos <ArrowUpRight size={16} />
          </a>
          <a href="/#como-funciona">Cómo funciona</a>
        </nav>
        <div className="header-account">
          {session ? (
            <>
              <Link className="session-link" to="/mi-espacio">
                <span className="session-menu-name">Mi espacio</span>
                <span className="session-role">
                  {session.rol === "colectivo"
                    ? "Organización"
                    : "Colaboradora"}
                </span>
              </Link>
              <button className="logout-button" onClick={endSession}>
                Salir
              </button>
            </>
          ) : (
            <>
              <Link className="text-link" to="/ingresar">
                Ingresar
              </Link>
              <Link className="button button-small" to="/registro">
                Sumate <ArrowUpRight size={17} />
              </Link>
            </>
          )}
        </div>
      </header>
      <main id="contenido" tabIndex={-1}>{children}</main>
      <footer className="site-footer wrap">
        <span>
          código a voluntad<span className="brand-dot"> ✳</span>
        </span>
        <p>Hecho para conectar. Creado para compartir.</p>
        <span>UTN FRBA · Grupo 08 · 2026</span>
      </footer>
    </>
  );
}
