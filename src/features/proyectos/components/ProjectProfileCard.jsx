import { useId } from "react";
import { Link } from "react-router-dom";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import { ChevronDown } from "lucide-react";
import { UiButton } from "../../../shared/components/UiButton.jsx";
import { isProfileOpen } from "../adapters/recruitment.js";
import { ApplyToProfile } from "../../postulaciones/components/ApplyToProfile.jsx";

const commitments = {
  horas_totales: "horas en total",
  horas_semanales: "horas por semana",
  horas_mensuales: "horas por mes",
};
const modalities = {
  gratuita: "Voluntaria",
  incentivada: "Con incentivo",
  contratacion: "Posibilidad de contratación",
};

export function ProjectProfileCard({
  profile,
  project,
  session,
  skills,
  owner,
  applicant,
  onEdit,
  onDetach,
  onDelete,
  onCopy,
  shared,
  pending,
  children,
}) {
  const detailId = useId();
  const skillName = (value) =>
    skills.find((skill) => String(skill._id) === String(value?._id || value))
      ?.titulo || "Habilidad no disponible";
  const open = !project.finalizado && isProfileOpen(profile);
  return (
    <Card component="article" className="project-profile-card">
      <div className="profile-card-heading">
        <h3>{profile.descripcion}</h3>
        <Chip
          label={open ? "Búsqueda abierta" : "Búsqueda cerrada"}
          size="small"
        />
      </div>
      <p className="profile-card-meta">
        {profile.tipoCompromiso?.horas}{" "}
        {commitments[profile.tipoCompromiso?.tipo]} ·{" "}
        {modalities[profile.modalidadColaboracion] ||
          profile.modalidadColaboracion}
      </p>
      <div
        className="profile-required-skills"
        aria-label="Habilidades necesarias"
      >
        {profile.habilidadesRequeridas.map((value) => (
          <Chip
            key={String(value?._id || value)}
            label={skillName(value)}
            variant="outlined"
            size="small"
          />
        ))}
      </div>
      <Accordion>
        <AccordionSummary
          expandIcon={<ChevronDown size={18} />}
          aria-controls={detailId}
          id={`${detailId}-heading`}
        >
          <span>Detalles de {profile.descripcion}</span>
        </AccordionSummary>
        <AccordionDetails id={detailId}>
          {profile.habilidadesOpcionales?.length > 0 && (
            <p>
              También suma:{" "}
              {profile.habilidadesOpcionales.map(skillName).join(" · ")}
            </p>
          )}
          {profile.fechaFinPostulaciones && (
            <p>
              Cierre:{" "}
              {new Date(profile.fechaFinPostulaciones).toLocaleDateString(
                "es-AR",
              )}
            </p>
          )}
          <p>
            {profile.cantidadColaboradoras != null
              ? `Límite: ${profile.cantidadColaboradoras} participantes. El cupo se comprueba al aceptar.`
              : "Sin límite de cupos indicado."}
          </p>
        </AccordionDetails>
      </Accordion>
      {owner && (
        <>
          {shared && (
            <p className="muted-copy">
              Este perfil viene de un catálogo compartido. Creá una versión
              propia para editarlo sin afectar otros proyectos.
            </p>
          )}
          <div className="profile-context-actions">
            <UiButton
              disabled={pending || shared}
              onClick={onEdit}
              aria-label={`Editar búsqueda de ${profile.descripcion}`}
            >
              Editar
            </UiButton>
            {shared && (
              <UiButton onClick={onCopy} disabled={pending}>
                Crear versión propia
              </UiButton>
            )}
            <UiButton
              disabled={pending}
              onClick={onDetach}
              aria-label={`Desvincular perfil ${profile.descripcion}`}
            >
              Desvincular
            </UiButton>
            <UiButton
              disabled={pending || shared}
              onClick={onDelete}
              aria-label={`Eliminar perfil ${profile.descripcion}`}
            >
              Eliminar
            </UiButton>
            <UiButton
              component={Link}
              to={`/colaboradoras?id_perfil=${profile._id}`}
              aria-label={`Buscar colaboradoras compatibles con ${profile.descripcion}`}
            >
              Buscar compatibles
            </UiButton>
          </div>
        </>
      )}
      {children}
      {open && session?.rol === "colaboradora" && (
        <ApplyToProfile
          projectId={project._id}
          profile={profile}
          skillCatalog={skills}
          applicant={applicant}
          onApplied={() => {}}
        />
      )}
      {open && !session && (
        <UiButton
          component={Link}
          to="/ingresar"
          state={{ from: `/proyectos/${project._id}` }}
          aria-label={`Ingresar para postularme como ${profile.descripcion}`}
        >
          Ingresá para postularte
        </UiButton>
      )}
    </Card>
  );
}
