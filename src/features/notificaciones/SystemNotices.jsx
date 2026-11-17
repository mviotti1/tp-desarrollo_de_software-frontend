import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import { useSearchParams } from "react-router-dom";
import { FormField } from "../../shared/components/FormField.jsx";
import { SelectInput } from "../../shared/components/SelectInput.jsx";
import { ResourceFeedback } from "../../shared/components/ResourceFeedback.jsx";
import { UiButton } from "../../shared/components/UiButton.jsx";
import { PagePagination } from "../../shared/components/PagePagination.jsx";
import { useNotifications } from "./useNotifications.js";

export function SystemNotices({ session }) {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const q = params.get("q") || "";
  const state = params.get("estado") || "todos";
  const { result, pendingId, actionError, notice, read, retry } =
    useNotifications(session, page);
  function update(key, value) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        value ? next.set(key, value) : next.delete(key);
        return next;
      },
      { replace: key === "q" },
    );
  }
  const items = result.data.filter(
    (item) =>
      (state === "todos" || (state === "leidos") === Boolean(item.leido)) &&
      String(item.contenido || "")
        .toLocaleLowerCase("es")
        .includes(q.toLocaleLowerCase("es").trim()),
  );
  return (
    <section aria-labelledby="system-notices-title">
      <h2 id="system-notices-title">Novedades de tu comunidad</h2>
      <div className="inbox-filters">
        <FormField
          label="Buscar avisos en esta página"
          type="search"
          value={q}
          onChange={(event) => update("q", event.target.value)}
        />
        <FormField label="Estado del aviso">
          {(attributes) => (
            <SelectInput
              {...attributes}
              value={state}
              onValueChange={(value) => update("estado", value)}
            >
              <option value="todos">Todos</option>
              <option value="sin-leer">Sin leer</option>
              <option value="leidos">Leídos</option>
            </SelectInput>
          )}
        </FormField>
      </div>
      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}
      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}
      <ResourceFeedback
        skeleton="notice"
        loading={result.loading}
        error={result.error}
        onRetry={retry}
      />
      {!result.loading && !result.error && (
        <>
          {!items.length && (
            <p role="status">No hay avisos que mostrar en esta página.</p>
          )}
          <div className="inbox-cards">
            {items.map((item) => (
              <Card component="article" className="inbox-card" key={item._id}>
                <Chip
                  label={item.leido ? "Leído" : "Sin leer"}
                  variant={item.leido ? "outlined" : "filled"}
                />
                <p className="message-full-content">
                  {item.contenido || "Aviso sin descripción disponible."}
                </p>
                {session.rol === "colaboradora" &&
                  /^Nuevo mensaje de /i.test(item.contenido || "") && (
                    <UiButton onClick={() => setParams({ tipo: "mensajes" })}>
                      Leer mensajes recibidos
                    </UiButton>
                  )}
                {!item.leido && (
                  <UiButton
                    pending={pendingId === item._id}
                    disabled={Boolean(pendingId)}
                    aria-label={`Marcar aviso como leído: ${item.contenido || "Aviso"}`}
                    onClick={() => read(item._id)}
                  >
                    Marcar aviso como leído
                  </UiButton>
                )}
              </Card>
            ))}
          </div>
          <PagePagination
            page={page}
            totalPages={result.totalPages}
            onChange={(next) => update("page", String(next))}
            label="Páginas de avisos"
          />
        </>
      )}
    </section>
  );
}
