import { useEffect, useState } from "react";
import { apiError } from "../api/apiError.js";

// Declarar en dependencies cada valor capturado por loader que cambie la consulta.
// No incluir loader: suele ser una función inline con identidad nueva en cada render.
export function useResource(loader, dependencies = []) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: "" });
    Promise.resolve()
      .then(() => loader(controller.signal))
      .then((data) => {
        if (!controller.signal.aborted)
          setState({ data, loading: false, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ data: null, loading: false, error: apiError(error) });
      });
    return () => controller.abort();
  }, [...dependencies, version]);
  return { ...state, reload: () => setVersion((value) => value + 1) };
}
