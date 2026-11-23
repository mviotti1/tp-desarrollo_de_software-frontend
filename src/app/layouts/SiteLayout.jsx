import { Link, NavLink, useNavigate } from "react-router-dom";
import { ArrowUpRight, CodeXml } from "lucide-react";
import { useAuth } from "../../features/auth/hooks/useAuth.js";
import { useRouteFocus } from "../hooks/useRouteFocus.js";
import { MobileAccountMenu } from "./MobileAccountMenu.jsx";

export function SiteLayout({ children }) {
  useRouteFocus();
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const accountSections = [
    ["/mi-espacio", "Mi espacio"],
    [
      "/mi-perfil",
      session?.rol === "colectivo" ? "Nuestra organización" : "Mi perfil",
    ],
    ...(session?.rol === "colectivo"
      ? [
          ["/proyectos/nuevo", "Crear proyecto"],
          ["/colaboradoras", "Buscar colaboradoras"],
        ]
      : []),
    ...(session?.rol === "colaboradora"
      ? [["/colaboraciones", "Mis colaboraciones"]]
      : []),
    ...(session?.rol === "colectivo" ? [["/mensajes", "Mensajes"]] : []),
    ["/notificaciones", "Avisos"],
  ];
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
          <Link to="/proyectos">
            Explorar proyectos <ArrowUpRight size={16} />
          </Link>
          <a href="/#como-funciona">Cómo funciona</a>
        </nav>
        <div className="header-account">
          {session ? (
            <>
              <div className="desktop-account-actions">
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
              </div>
              <MobileAccountMenu
                sections={accountSections}
                session={session}
                onLogout={endSession}
              />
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
      <main id="contenido" tabIndex={-1}>
        {session && (
          <nav className="workspace-nav wrap" aria-label="Mi cuenta">
            {accountSections.map(([path, label]) => (
              <NavLink key={path} to={path}>
                {label}
              </NavLink>
            ))}
          </nav>
        )}
        {children}
      </main>
      <footer className="site-footer wrap">
        <span>código a voluntad</span>
        <p>Hecho para conectar. Creado para compartir.</p>
        <span>UTN FRBA · Grupo 08 · 2026</span>
      </footer>
    </>
  );
}
