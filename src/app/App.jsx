import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "./theme.js";
import { HomePage } from "../features/home/HomePage.jsx";
import { SiteLayout } from "./layouts/SiteLayout.jsx";
import { LoginPage } from "../features/auth/pages/LoginPage.jsx";
import { RegisterChoicePage } from "../features/auth/pages/RegisterChoicePage.jsx";
import { RegisterPage } from "../features/auth/pages/RegisterPage.jsx";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute.jsx";
import { MySpacePage } from "../features/panel/MySpacePage.jsx";
import { CreateProjectPage } from "../features/proyectos/pages/CreateProjectPage.jsx";
import { ProjectDetailPage } from "../features/proyectos/pages/ProjectDetailPage.jsx";
import { ProjectHistoryPage } from "../features/proyectos/pages/ProjectHistoryPage.jsx";
import { ProjectsPage } from "../features/proyectos/pages/ProjectsPage.jsx";
import { CollaboratorsPage } from "../features/colaboradoras/CollaboratorsPage.jsx";
import { CollaboratorDetailPage } from "../features/colaboradoras/CollaboratorDetailPage.jsx";
import { CollaborationsPage } from "../features/colaboraciones/CollaborationsPage.jsx";
import { MessagesPage } from "../features/mensajes/MessagesPage.jsx";
import { NotificationsPage } from "../features/notificaciones/NotificationsPage.jsx";
import { useAuth } from "../features/auth/hooks/useAuth.js";
import { MyProfilePage } from "../features/auth/pages/MyProfilePage.jsx";

function ProjectDetailRoute({ history = false }) {
  const { id } = useParams();
  const { session } = useAuth();
  const Page = history ? ProjectHistoryPage : ProjectDetailPage;
  return <Page key={`${id}:${session?.token || "public"}`} />;
}

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <SiteLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/proyectos" element={<ProjectsPage />} />
          <Route path="/proyectos/:id" element={<ProjectDetailRoute />} />
          <Route
            path="/proyectos/:id/avances"
            element={<ProjectDetailRoute history />}
          />
          <Route path="/ingresar" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterChoicePage />} />
          <Route
            path="/registro/organizacion"
            element={<RegisterPage key="colectivo" role="colectivo" />}
          />
          <Route
            path="/registro/colaboradora"
            element={<RegisterPage key="colaboradora" role="colaboradora" />}
          />
          <Route element={<ProtectedRoute />}>
            <Route path="/mi-espacio" element={<MySpacePage />} />
            <Route path="/mi-perfil" element={<MyProfilePage />} />
            <Route
              path="/colaboradoras/:id"
              element={<CollaboratorDetailPage />}
            />
            <Route path="/colaboraciones" element={<CollaborationsRoute />} />
            <Route path="/mensajes" element={<MessagesRoute />} />
            <Route path="/notificaciones" element={<NotificationsPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={["colectivo"]} />}>
            <Route path="/proyectos/nuevo" element={<CreateProjectPage />} />
            <Route path="/colaboradoras" element={<CollaboratorsPage />} />
          </Route>
          <Route
            path="*"
            element={
              <section className="not-found">
                <h1>Por acá todavía no hay código.</h1>
                <a className="button" href="/">
                  Volver al inicio ↗
                </a>
              </section>
            }
          />
        </Routes>
      </SiteLayout>
    </ThemeProvider>
  );
}

function MessagesRoute() {
  const { session } = useAuth();
  return session?.rol === "colaboradora" ? (
    <Navigate to="/notificaciones?tipo=mensajes" replace />
  ) : (
    <MessagesPage />
  );
}
function CollaborationsRoute() {
  const { session } = useAuth();
  return session?.rol === "colectivo" ? (
    <Navigate to="/proyectos?propios=true" replace />
  ) : (
    <CollaborationsPage />
  );
}
