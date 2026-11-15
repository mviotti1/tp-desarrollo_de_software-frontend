import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function useRouteFocus() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.getElementById("contenido")?.focus({ preventScroll: true });
    // Los cambios de filtros no reinician el foco ni la posición del listado.
    // Los enlaces con ancla conservan su destino dentro de la página.
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
}
