import { Link, useSearchParams } from "react-router-dom";
import { Bell, Check } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { FormField } from "../../../shared/components/FormField.jsx";
import { useNotifications } from "../hooks/useNotifications.js";
import "../styles/notifications.css";

export function NotificationsPage() {
  const { session } = useAuth();
  return session ? (
    <NotificationsContent key={session.token} session={session} />
  ) : null;
}

function NotificationsContent({ session }) {
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get("page"));
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const { result, pendingId, actionError, notice, read, retry } =
    useNotifications(session, page);
  const search = params.get("q") || "";
  function setSearch(value) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set("q", value);
        else next.delete("q");
        return next;
      },
      { replace: true },
    );
  }
  const filtered = result.data.filter((item) =>
    item.contenido
      .toLocaleLowerCase("es")
      .includes(search.toLocaleLowerCase("es").trim()),
  );
  function changePage(nextPage) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("page", String(nextPage));
      return next;
    });
  }
  return (
    <section className="page-container wrap notifications-page">
      <Link className="text-link" to="/mi-espacio">
        ← Volver a mi espacio
      </Link>
      <div className="notifications-heading">
        <div>
          <h1>Lo que pasa en tu comunidad.</h1>
          <p className="page-intro">
            Tus avisos de proyectos, personas y mensajes. Cada novedad, en su
            lugar.
          </p>
        </div>
        <Bell size={39} aria-hidden="true" />
      </div>
      <section
        className="notifications-card"
        aria-labelledby="notifications-title"
      >
        <div className="notifications-section-heading">
          <h2 id="notifications-title">Tus notificaciones</h2>
          {!result.loading && !result.error && (
            <span>
              {result.total} {result.total === 1 ? "aviso" : "avisos"}
            </span>
          )}
        </div>
        <FormField
          label="Buscar en esta página"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscá una palabra del aviso"
        />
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
        {result.loading && (
          <p className="form-note" role="status">
            Cargando tus avisos…
          </p>
        )}
        {result.error && (
          <div className="form-error" role="alert">
            <p>{result.error}</p>
            <button className="filter" onClick={retry}>
              Volver a intentar
            </button>
          </div>
        )}
        {!result.loading && !result.error && result.data.length === 0 && (
          <div className="notifications-empty">
            <Bell size={36} aria-hidden="true" />
            <h3>
              {page > 1
                ? "No hay avisos en esta página."
                : "Todo tranquilo por acá."}
            </h3>
            <p>
              Cuando haya novedades para vos, las vas a encontrar en este
              espacio.
            </p>
          </div>
        )}
        {!result.loading &&
          !result.error &&
          result.data.length > 0 &&
          filtered.length === 0 && (
            <p className="form-note" role="status">
              No hay coincidencias en esta página. Probá otra palabra.
            </p>
          )}
        {!result.loading && !result.error && (
          <ul className="notifications-list">
            {filtered.map((item) => (
              <li
                className={item.leido ? "is-read" : "is-unread"}
                key={item._id}
              >
                <span className="notification-symbol" aria-hidden="true">
                  {item.leido ? <Check size={21} /> : <Bell size={21} />}
                </span>
                <div className="notification-content">
                  <p>{item.contenido}</p>
                  <span className="notification-status">
                    {item.leido ? "Leído" : "Sin leer"}
                  </span>
                </div>
                {!item.leido && (
                  <button
                    className="filter"
                    disabled={Boolean(pendingId)}
                    onClick={() => read(item._id)}
                  >
                    {pendingId === item._id
                      ? "Guardando…"
                      : "Marcar como leído"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {!result.loading &&
          !result.error &&
          (result.totalPages > 1 || page > 1) && (
            <nav
              className="notifications-pagination"
              aria-label="Páginas de notificaciones"
            >
              <button
                className="filter"
                disabled={page <= 1 || Boolean(pendingId)}
                onClick={() => changePage(page - 1)}
              >
                Anterior
              </button>
              <span>
                Página {page}
                {result.totalPages > 0 ? ` de ${result.totalPages}` : ""}
              </span>
              <button
                className="filter"
                disabled={page >= result.totalPages || Boolean(pendingId)}
                onClick={() => changePage(page + 1)}
              >
                Siguiente
              </button>
            </nav>
          )}
      </section>
      <Link className="text-link notification-message-link" to="/mensajes">
        Ir a mis mensajes →
      </Link>
    </section>
  );
}
