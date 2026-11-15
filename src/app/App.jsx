import { Route, Routes } from "react-router-dom";
import { HomePage } from "../features/home/pages/HomePage.jsx";
import { SiteLayout } from "../shared/layouts/SiteLayout.jsx";
import { LoginPage } from "../features/auth/pages/LoginPage.jsx";
import { RegisterChoicePage } from "../features/auth/pages/RegisterChoicePage.jsx";
import { RegisterPage } from "../features/auth/pages/RegisterPage.jsx";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute.jsx";
import { MySpacePage } from "../features/panel/pages/MySpacePage.jsx";

export function App() {
  return (
    <SiteLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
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
  );
}
