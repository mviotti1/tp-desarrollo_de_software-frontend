import { useEffect, useRef, useState } from "react";
import {
  getRegistrationCatalogs,
  register,
} from "../services/registrationService.js";
import { apiError } from "../../../shared/api/apiError.js";

export function useRegistration(role) {
  const [options, setOptions] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const submitting = useRef(false);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setCatalogError("");
    setOptions([]);
    getRegistrationCatalogs(role, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setOptions(data.options);
          setProvinces(data.provinces);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) setCatalogError(apiError(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [role, attempt]);
  async function submit(payload) {
    if (submitting.current) return false;
    submitting.current = true;
    setPending(true);
    setError("");
    setFieldErrors({});
    const controller = new AbortController();
    request.current = controller;
    try {
      await register(role, payload, controller.signal);
      return !controller.signal.aborted;
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(apiError(err));
        setFieldErrors(
          Object.fromEntries(
            (err.response?.data?.details || []).map((item) => [
              item.campo,
              item.mensaje,
            ]),
          ),
        );
      }
      return false;
    } finally {
      submitting.current = false;
      if (!controller.signal.aborted) setPending(false);
    }
  }
  return {
    options,
    provinces,
    loading,
    catalogError,
    error,
    fieldErrors,
    pending,
    submit,
    addOption: (skill) =>
      setOptions((current) =>
        current.some((item) => item._id === skill._id)
          ? current
          : [...current, skill],
      ),
    retry: () => setAttempt((value) => value + 1),
  };
}
