import { useEffect, useState } from "react";

// Devuelve el valor recién cuando dejó de cambiar durante `delay` ms. Sirve para buscar en el
// backend mientras el usuario escribe sin mandar un pedido por cada letra.
export function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
