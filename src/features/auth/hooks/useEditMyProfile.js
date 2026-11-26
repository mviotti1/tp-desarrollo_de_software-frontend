import { useEffect, useRef, useState } from "react";
import { useAction } from "../../../shared/hooks/useAction.js";
import { useResource } from "../../../shared/hooks/useResource.js";
import {
  profileToForm,
  formToProfilePayload,
} from "../adapters/myProfileEditor.js";
import { updateMyProfile } from "../services/myProfileService.js";
import { getRegistrationCatalogs } from "../services/registrationService.js";

export function useEditMyProfile({ session, account, onSaved }) {
  const [initial] = useState(() => {
    try {
      return {
        form: profileToForm(session.rol, account.person, account.skills),
      };
    } catch (error) {
      return { error: error.message };
    }
  });
  const [form, setForm] = useState(initial.form);
  const [fieldErrors, setFieldErrors] = useState({});
  const action = useAction();
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const catalogs = useResource(
    (signal) =>
      session.rol === "colectivo"
        ? getRegistrationCatalogs("colectivo", signal)
        : Promise.resolve({ options: [], provinces: [] }),
    [session.token],
  );

  function change(field, value) {
    setForm((current) =>
      field.startsWith("ubicacion.")
        ? {
            ...current,
            ubicacion: { ...current.ubicacion, [field.split(".")[1]]: value },
          }
        : {
            ...current,
            [field]: value,
            ...(field === "pronombres" ? { pronounsEdited: true } : {}),
          },
    );
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    if (
      initial.error ||
      !form ||
      action.pending ||
      (session.rol === "colectivo" && (catalogs.loading || catalogs.error))
    )
      return;
    let saved;
    const success = await action.run(async () => {
      setFieldErrors({});
      const controller = new AbortController();
      request.current = controller;
      try {
        const payload = formToProfilePayload(session.rol, form, {
          skills: account.skills,
          locations: catalogs.data?.options || [],
        });
        saved = await updateMyProfile(session, payload, controller.signal);
      } catch (error) {
        if (!controller.signal.aborted) {
          const fields =
            error.fieldErrors ||
            Object.fromEntries(
              (error.response?.data?.details || []).map((item) => [
                /^(habilidades|pronombres)\./.test(item.campo)
                  ? item.campo.split(".")[0]
                  : item.campo,
                item.mensaje,
              ]),
            );
          setFieldErrors(fields);
        }
        throw error;
      }
    });
    if (success) onSaved(saved);
  }
  return {
    form,
    change,
    fieldErrors,
    initialError: initial.error,
    catalogs,
    action,
    submit,
  };
}
