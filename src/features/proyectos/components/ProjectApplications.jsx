import { useEffect, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import { ChevronDown } from "lucide-react";
import { ApplicationsManager } from "../../postulaciones/components/ApplicationsManager.jsx";
import { FormField } from "../../../shared/components/FormField.jsx";
import { SelectInput } from "../../../shared/components/SelectInput.jsx";

export function ProjectApplications({ project, profiles, onChanged }) {
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const section = useRef(null);
  const focused = params.get("perfil") || "";
  const selected = profiles.some((profile) => profile._id === focused)
    ? focused
    : "";
  const visible = selected
    ? profiles.filter((profile) => profile._id === selected)
    : profiles;
  useEffect(() => {
    if (hash !== "#solicitudes") return;
    const frame = requestAnimationFrame(() => {
      section.current?.focus({ preventScroll: true });
      section.current?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, selected]);
  return (
    <section
      ref={section}
      className="project-applications-section"
      id="solicitudes"
      tabIndex={-1}
      aria-labelledby="applications-title"
    >
      <h2 id="applications-title">Postulaciones recibidas</h2>
      {!profiles.length ? (
        <p>Agregá un perfil buscado para recibir postulaciones.</p>
      ) : (
        <>
          <FormField label="Perfil a revisar">
            {(attributes) => (
              <SelectInput
                {...attributes}
                value={selected}
                onValueChange={(value) =>
                  setParams((current) => {
                    const next = new URLSearchParams(current);
                    value ? next.set("perfil", value) : next.delete("perfil");
                    return next;
                  })
                }
              >
                <option value="">Todos los perfiles</option>
                {profiles.map((profile) => (
                  <option key={profile._id} value={profile._id}>
                    {profile.descripcion}
                  </option>
                ))}
              </SelectInput>
            )}
          </FormField>
          {visible.map((profile, index) => (
            <Accordion
              key={`${profile._id}:${selected}`}
              defaultExpanded={Boolean(selected) || index === 0}
              className="applications-profile-group"
            >
              <AccordionSummary
                expandIcon={<ChevronDown size={19} />}
                aria-controls={`applications-${profile._id}`}
                id={`applications-heading-${profile._id}`}
              >
                <span>{profile.descripcion}</span>
              </AccordionSummary>
              <AccordionDetails id={`applications-${profile._id}`}>
                <ApplicationsManager
                  projectId={project._id}
                  profileId={profile._id}
                  profileName={profile.descripcion}
                  projectFinished={project.finalizado}
                  onChanged={onChanged}
                  hideHeading
                />
              </AccordionDetails>
            </Accordion>
          ))}
        </>
      )}
    </section>
  );
}
