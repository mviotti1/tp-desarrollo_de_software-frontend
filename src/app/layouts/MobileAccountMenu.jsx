import { useEffect, useId, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { LogOut, Menu, X } from "lucide-react";

export function MobileAccountMenu({ sections, session, onLogout }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const drawerId = useId();
  const titleId = useId();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal();
    if (!open && dialog.current.open) dialog.current.close();
  }, [open]);
  useEffect(() => {
    const mobile = window.matchMedia?.("(max-width: 800px)");
    if (!mobile) return;
    function closeOnDesktop() {
      if (!mobile.matches) setOpen(false);
    }
    mobile.addEventListener("change", closeOnDesktop);
    return () => mobile.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <>
      <button
        className="mobile-account-toggle"
        type="button"
        aria-label="Abrir menú de mi cuenta"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen(true)}
      >
        <Menu size={25} aria-hidden="true" />
        <span>Menú</span>
      </button>
      {createPortal(
        <dialog
          id={drawerId}
          ref={dialog}
          className="account-drawer"
          aria-labelledby={titleId}
          onCancel={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
          onClick={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            if (
              event.target === event.currentTarget &&
              event.clientX < bounds.left
            )
              setOpen(false);
          }}
        >
          <div className="account-drawer-heading">
            <h2 id={titleId}>Mi cuenta</h2>
            <button
              className="account-drawer-close"
              type="button"
              aria-label="Cerrar menú de mi cuenta"
              autoFocus
              onClick={() => setOpen(false)}
            >
              <X size={23} aria-hidden="true" />
            </button>
          </div>
          <div className="account-drawer-identity">
            <strong>{session.username}</strong>
            <span>
              {session.rol === "colectivo" ? "Organización" : "Colaboradora"}
            </span>
          </div>
          <nav
            className="account-drawer-links"
            aria-label="Secciones de mi cuenta"
          >
            {sections.map(([path, label]) => (
              <NavLink key={path} to={path} onClick={() => setOpen(false)}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="account-drawer-footer">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
            >
              <LogOut size={19} aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
