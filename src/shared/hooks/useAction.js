import { useEffect, useRef, useState } from "react";
import { apiError } from "../api/apiError.js";

export function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  async function run(operation) {
    if (busy.current) return false;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      await operation();
      return active.current;
    } catch (err) {
      if (active.current) setError(apiError(err));
      return false;
    } finally {
      busy.current = false;
      if (active.current) setPending(false);
    }
  }
  return { pending, error, run };
}
