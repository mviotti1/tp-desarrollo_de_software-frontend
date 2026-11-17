import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton.jsx";
import { SelectInput } from "../../shared/components/SelectInput.jsx";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Mail, Send } from "lucide-react";
import { useAuth } from "../auth/hooks/useAuth.js";
import { FormField } from "../../shared/components/FormField.jsx";
import { useMessages } from "./useMessages.js";
import "./messages.css";

export function MessagesPage() {
  const { session } = useAuth();
  return session ? (
    <MessagesContent key={session.token} session={session} />
  ) : null;
}

function MessagesContent({ session }) {
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get("page"));
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const recipient = params.get("destinataria") || "";
  const { messages, contacts, sending, sendError, notice, send, retry } =
    useMessages(session, page);
  const [content, setContent] = useState("");
  const search = params.get("q") || "";
  const setSearch = (value) => updateParam("q", value, true);
  const [localError, setLocalError] = useState("");
  const isOrganization = session.rol === "colectivo";
  const recipientData = contacts.data.find((item) => item.id === recipient);
  const names = new Map(contacts.data.map((item) => [item.id, item.name]));
  const visibleMessages = messages.data.filter((item) =>
    item.contenido
      .toLocaleLowerCase("es")
      .includes(search.toLocaleLowerCase("es").trim()),
  );

  function updateParam(key, value, replace = false) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace },
    );
  }
  async function submit(event) {
    event.preventDefault();
    setLocalError("");
    if (!recipientData?.acceptsMessages) {
      setLocalError("Elegí una colaboradora que acepte recibir mensajes.");
      return;
    }
    if (!content.trim()) {
      setLocalError("Escribí el mensaje que querés compartir.");
      return;
    }
    if (await send(recipient, content.trim())) {
      setContent("");
      updateParam("page", "1");
    }
  }

  return (
    <section className="page-container wrap messages-page">
      <Link className="text-link" to="/mi-espacio">
        ← Volver a mi espacio
      </Link>
      <div className="messages-heading">
        <div>
          <h1>Mensajes</h1>
          <p className="page-intro">
            {isOrganization
              ? "Tus mensajes enviados a las personas que pueden sumar a tu causa."
              : "Los mensajes que las organizaciones te enviaron, en un solo lugar."}
          </p>
        </div>
        <Mail aria-hidden="true" size={40} />
      </div>
      <div
        className={`messages-layout ${isOrganization ? "has-composer" : ""}`}
      >
        <section className="messages-inbox" aria-labelledby="messages-title">
          <div className="messages-section-title">
            <h2 id="messages-title">
              {isOrganization ? "Enviados" : "Recibidos"}
            </h2>
            {!messages.loading && !messages.error && (
              <span>
                {messages.total} {messages.total === 1 ? "mensaje" : "mensajes"}
              </span>
            )}
          </div>
          <FormField
            label="Buscar en esta página"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscá una palabra del mensaje"
          />
          {messages.loading && (
            <LoadingSkeleton
              label="Cargando mensajes…"
              variant="list"
              count={2}
            />
          )}
          {messages.error && (
            <div className="form-error" role="alert">
              <p>{messages.error}</p>
              <button className="filter" onClick={retry}>
                Volver a intentar
              </button>
            </div>
          )}
          {contacts.error && !isOrganization && (
            <p className="form-note">
              No pudimos cargar los nombres de las organizaciones. Los mensajes
              siguen disponibles.
            </p>
          )}
          {!messages.loading &&
            !messages.error &&
            messages.data.length === 0 && (
              <div className="messages-empty">
                <Mail size={33} aria-hidden="true" />
                <h3>
                  {page > 1
                    ? "No hay mensajes en esta página."
                    : "Tu bandeja todavía está vacía."}
                </h3>
                <p>
                  {isOrganization
                    ? "Buscá personas compatibles con tus proyectos y dales a conocer tu causa."
                    : "Cuando una organización quiera contactarte, vas a encontrar su mensaje acá."}
                </p>
                {isOrganization && (
                  <Link className="text-link" to="/colaboradoras">
                    Buscar colaboradoras <ArrowUpRight size={16} />
                  </Link>
                )}
              </div>
            )}
          {!messages.loading &&
            !messages.error &&
            messages.data.length > 0 &&
            visibleMessages.length === 0 && (
              <p className="form-note" role="status">
                No hay coincidencias en esta página. Probá otra palabra.
              </p>
            )}
          {!messages.loading && !messages.error && (
            <ul className="messages-list">
              {visibleMessages.map((item) => {
                const otherId = isOrganization
                  ? item.id_colaboradora
                  : item.id_colectivo;
                const id = typeof otherId === "object" ? otherId?._id : otherId;
                return (
                  <li key={item._id}>
                    <article>
                      <h3>
                        {isOrganization ? "Para: " : "De: "}
                        {names.get(id) ||
                          (isOrganization ? "Colaboradora" : "Organización")}
                      </h3>
                      <p>{item.contenido}</p>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
          {!messages.loading &&
            !messages.error &&
            (messages.totalPages > 1 || page > 1) && (
              <nav
                className="messages-pagination"
                aria-label="Páginas de mensajes"
              >
                <button
                  className="filter"
                  disabled={page <= 1}
                  onClick={() => updateParam("page", String(page - 1))}
                >
                  Anterior
                </button>
                <span>
                  Página {page}
                  {messages.totalPages > 0 ? ` de ${messages.totalPages}` : ""}
                </span>
                <button
                  className="filter"
                  disabled={page >= messages.totalPages}
                  onClick={() => updateParam("page", String(page + 1))}
                >
                  Siguiente
                </button>
              </nav>
            )}
        </section>
        {isOrganization && (
          <section className="message-composer" aria-labelledby="compose-title">
            <span className="message-composer-icon">
              <Send size={27} aria-hidden="true" />
            </span>
            <h2 id="compose-title">Enviar mensaje</h2>
            <p>
              Contale a una colaboradora de qué se trata tu proyecto y cómo
              puede sumar.
            </p>
            {contacts.error && (
              <div className="form-error" role="alert">
                <p>{contacts.error}</p>
                <button className="filter" onClick={retry}>
                  Cargar destinatarias
                </button>
              </div>
            )}
            {!contacts.loading &&
              !contacts.error &&
              contacts.data.length === 0 && (
                <p className="form-note">
                  Todavía no hay colaboradoras registradas.
                </p>
              )}
            {!contacts.loading &&
              !contacts.error &&
              recipient &&
              !recipientData && (
                <p className="form-note">
                  La destinataria del enlace no está disponible. Elegí otra
                  persona.
                </p>
              )}
            <form onSubmit={submit} aria-busy={sending}>
              <fieldset
                disabled={
                  sending || contacts.loading || Boolean(contacts.error)
                }
              >
                {contacts.loading && (
                  <LoadingSkeleton
                    label="Cargando destinatarias…"
                    variant="field"
                  />
                )}
                <div hidden={contacts.loading}>
                  <FormField label="Destinataria">
                    {(attributes) => (
                      <SelectInput
                        {...attributes}
                        value={recipient}
                        onValueChange={(value) =>
                          updateParam("destinataria", value)
                        }
                        required
                      >
                        <option value="">Elegí una colaboradora</option>
                        {contacts.data.map((item) => (
                          <option
                            key={item.id}
                            value={item.id}
                            disabled={!item.acceptsMessages}
                          >
                            {item.name}
                            {!item.acceptsMessages
                              ? " · No recibe mensajes"
                              : ""}
                          </option>
                        ))}
                      </SelectInput>
                    )}
                  </FormField>
                </div>
                <FormField
                  label="Tu mensaje"
                  hint="Presentá la causa y el perfil que están buscando."
                >
                  {(attributes) => (
                    <textarea
                      {...attributes}
                      value={content}
                      onChange={(event) => setContent(event.target.value)}
                      required
                      rows={6}
                      placeholder="Hola, nos gustaría contarte sobre…"
                    />
                  )}
                </FormField>
                {(localError || sendError) && (
                  <p className="form-error" role="alert">
                    {localError || sendError}
                  </p>
                )}
                <button
                  className="button form-submit"
                  type="submit"
                  disabled={!recipientData?.acceptsMessages}
                >
                  {sending ? "Enviando…" : "Enviar mensaje"}
                  <ArrowUpRight size={18} />
                </button>
              </fieldset>
            </form>
            {notice && (
              <p className="form-success" role="status">
                {notice}
              </p>
            )}
          </section>
        )}
      </div>
    </section>
  );
}
