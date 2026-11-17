import { useSearchParams } from "react-router-dom";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import { useAuth } from "../auth/hooks/useAuth.js";
import { ReceivedMessages } from "../mensajes/ReceivedMessages.jsx";
import { PendingApplicationsInbox } from "../postulaciones/components/PendingApplicationsInbox.jsx";
import { SystemNotices } from "./SystemNotices.jsx";
import "./notifications.css";

export function NotificationsPage() {
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  if (!session) return null;
  const primary = session.rol === "colectivo" ? "postulaciones" : "mensajes";
  const type = params.get("tipo") === "novedades" ? "novedades" : primary;
  return (
    <section className="page-container wrap notifications-page">
      <h1>Avisos</h1>
      <p className="page-intro">
        {session.rol === "colectivo"
          ? "Revisá las postulaciones de tus proyectos y las novedades de tu organización."
          : "Leé los mensajes completos de las organizaciones y las novedades para vos."}
      </p>
      <Tabs
        value={type}
        onChange={(_, value) => setParams({ tipo: value })}
        aria-label="Tipo de avisos"
        sx={{ mb: 3 }}
      >
        <Tab
          id="inbox-primary-tab"
          aria-controls="inbox-primary-panel"
          value={primary}
          label={
            session.rol === "colectivo" ? "Postulaciones" : "Mensajes recibidos"
          }
        />
        <Tab
          id="inbox-news-tab"
          aria-controls="inbox-news-panel"
          value="novedades"
          label="Novedades"
        />
      </Tabs>
      <div
        role="tabpanel"
        id={type === primary ? "inbox-primary-panel" : "inbox-news-panel"}
        aria-labelledby={
          type === primary ? "inbox-primary-tab" : "inbox-news-tab"
        }
      >
        {type === "novedades" ? (
          <SystemNotices key={session.token} session={session} />
        ) : session.rol === "colectivo" ? (
          <PendingApplicationsInbox session={session} />
        ) : (
          <ReceivedMessages key={session.token} session={session} />
        )}
      </div>
    </section>
  );
}
