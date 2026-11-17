import { useSearchParams } from "react-router-dom";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import { FormField } from "../../shared/components/FormField.jsx";
import { ResourceFeedback } from "../../shared/components/ResourceFeedback.jsx";
import { PagePagination } from "../../shared/components/PagePagination.jsx";
import { useMessages } from "./useMessages.js";

export function ReceivedMessages({ session }) {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("mensajesPage")) || 1);
  const search = params.get("q") || "";
  const { messages, contacts, retry } = useMessages(session, page);
  const names = new Map(
    contacts.data.map((item) => [String(item.id), item.name]),
  );
  const filtered = messages.data.filter((item) =>
    `${names.get(String(item.id_colectivo?._id || item.id_colectivo)) || ""} ${item.contenido}`
      .toLocaleLowerCase("es")
      .includes(search.toLocaleLowerCase("es").trim()),
  );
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
  return (
    <section aria-labelledby="received-messages-title">
      <h2 id="received-messages-title">Mensajes recibidos</h2>
      <p className="muted-copy">
        El contenido completo de los mensajes que te enviaron las
        organizaciones.
      </p>
      <FormField
        label="Buscar mensajes en esta página"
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
      {contacts.error && (
        <p role="status">
          No pudimos cargar los nombres de las organizaciones. El contenido de
          los mensajes sigue disponible.
        </p>
      )}
      {!messages.loading && !messages.error && (
        <>
          {!filtered.length && (
            <p role="status">
              {search
                ? "No hay mensajes que coincidan en esta página."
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
                  {names.get(
                    String(message.id_colectivo?._id || message.id_colectivo),
                  ) || "Organización"}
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
