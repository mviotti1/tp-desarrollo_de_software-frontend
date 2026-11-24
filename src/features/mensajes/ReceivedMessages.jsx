import { useSearchParams } from "react-router-dom";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import { FormField } from "../../shared/components/FormField.jsx";
import { ResourceFeedback } from "../../shared/components/ResourceFeedback.jsx";
import { PagePagination } from "../../shared/components/PagePagination.jsx";
import { useMessages } from "./useMessages.js";
import { useDebouncedValue } from "../../shared/hooks/useDebouncedValue.js";

export function ReceivedMessages({ session }) {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("mensajesPage")) || 1);
  const search = params.get("q") || "";
  // El backend busca en todos los mensajes (contenido y nombre de la organización).
  const text = useDebouncedValue(search);
  const { messages, retry } = useMessages(session, page, text);
  const filtered = messages.data;
  function update(key, value) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (key === "q") next.delete("mensajesPage");
        value ? next.set(key, value) : next.delete(key);
        return next;
      },
      { replace: key === "q" },
    );
  }
  return (
    <section aria-labelledby="received-messages-title">
      <h2 id="received-messages-title">Mensajes recibidos</h2>
      <p className="muted-copy">
        El contenido completo de los mensajes que te enviaron las
        organizaciones.
      </p>
      <FormField
        label="Buscar en tus mensajes"
        type="search"
        value={search}
        onChange={(event) => update("q", event.target.value)}
        placeholder="Organización o contenido"
      />
      <ResourceFeedback
        skeleton="inbox"
        loading={messages.loading}
        error={messages.error}
        onRetry={retry}
      />
      {!messages.loading && !messages.error && (
        <>
          {!filtered.length && (
            <p role="status">
              {text.trim()
                ? "No encontramos mensajes con esa búsqueda."
                : "Todavía no recibiste mensajes en esta página."}
            </p>
          )}
          <div className="inbox-cards">
            {filtered.map((message) => (
              <Card
                component="article"
                className="inbox-card"
                key={message._id}
              >
                <Chip label="Mensaje" size="small" />
                <h3>
                  De:{" "}
                  {message.colectivo?.nombre || "Organización"}
                </h3>
                <p className="message-full-content">{message.contenido}</p>
              </Card>
            ))}
          </div>
          <PagePagination
            page={page}
            totalPages={messages.totalPages}
            label="Páginas de mensajes recibidos"
            onChange={(next) => update("mensajesPage", String(next))}
          />
        </>
      )}
    </section>
  );
}
