import { useEffect, useRef, useState } from "react";
import { apiError } from "../../../shared/api/apiError.js";
import { getNotifications, markRead } from "../services/notificationService.js";

export function useNotifications(session, page) {
  const [result, setResult] = useState({
    loading: true,
    data: [],
    total: 0,
    totalPages: 0,
    error: "",
  });
  const [attempt, setAttempt] = useState(0);
  const [pendingId, setPendingId] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const request = useRef(null);
  const busy = useRef(false);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    setResult({ loading: true, data: [], total: 0, totalPages: 0, error: "" });
    getNotifications(page, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({ loading: false, ...data, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            loading: false,
            data: [],
            total: 0,
            totalPages: 0,
            error: apiError(error),
          });
      });
    return () => controller.abort();
  }, [session.token, page, attempt]);

  async function read(id) {
    if (busy.current) return;
    busy.current = true;
    setPendingId(id);
    setActionError("");
    setNotice("");
    const controller = new AbortController();
    request.current = controller;
    try {
      await markRead(id, controller.signal);
      if (controller.signal.aborted) return;
      setNotice("Aviso marcado como leído.");
      setAttempt((value) => value + 1);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error.response?.status === 409) {
        setNotice("El aviso ya estaba leído. Actualizamos la lista.");
        setAttempt((value) => value + 1);
      } else setActionError(apiError(error));
    } finally {
      busy.current = false;
      if (!controller.signal.aborted) setPendingId("");
    }
  }
  return {
    result,
    pendingId,
    actionError,
    notice,
    read,
    retry: () => setAttempt((value) => value + 1),
  };
}
