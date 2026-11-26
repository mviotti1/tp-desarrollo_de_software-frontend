import { Link, Navigate } from "react-router-dom";
import { CodeXml, HeartHandshake, ArrowUpRight } from "lucide-react";
import { AuthLayout } from "../components/AuthLayout.jsx";
import { useAuth } from "../hooks/useAuth.js";

export function RegisterChoicePage() {
  const { session } = useAuth();
  if (session) return <Navigate to="/mi-espacio" replace />;
  return (
    <AuthLayout
      title="Hay un lugar para vos."
      description="Elegí cómo querés ser parte de Código a Voluntad."
    >
      <div className="role-choices">
        <Link to="/registro/colaboradora" className="role-choice">
          <CodeXml size={30} />
          <h2>Quiero colaborar</h2>
          <p>Compartí tus habilidades y encontrá proyectos con propósito.</p>
          <span>
            Crear mi cuenta <ArrowUpRight size={18} />
          </span>
        </Link>
        <Link to="/registro/organizacion" className="role-choice coral">
          <HeartHandshake size={30} />
          <h2>Somos una organización</h2>
          <p>Conectá tu causa con personas que quieran sumar su talento.</p>
          <span>
            Registrar organización <ArrowUpRight size={18} />
          </span>
        </Link>
      </div>
      <p className="auth-footer">
        ¿Ya tenés cuenta? <Link to="/ingresar">Ingresá</Link>
      </p>
    </AuthLayout>
  );
}
