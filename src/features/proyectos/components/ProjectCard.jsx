import { BookOpen, Sprout, Sun } from "lucide-react";
import { Link } from "react-router-dom";

const symbols = { sprout: Sprout, book: BookOpen, sun: Sun };

export function ProjectCard({ project }) {
  const Symbol = symbols[project.symbol];
  return (
    <article className={`project-card project-card--linked ${project.color}`}>
      <div className="card-top">
        <span className="project-symbol">
          <Symbol size={28} strokeWidth={1.7} />
        </span>
        <span className="example-tag">
          {project.status === "Finalizado"
            ? "Proyecto finalizado"
            : project.openProfileCount
              ? "Búsqueda abierta"
              : "Búsqueda cerrada"}
        </span>
      </div>
      <p className="organization">{project.organization}</p>
      <h3>{project.title}</h3>
      <p className="project-description">{project.description}</p>
      <div className="skill-list">
        {project.skills.map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
      <div className="card-bottom">
        <span>
          {project.openProfileCount}{" "}
          {project.openProfileCount === 1
            ? "perfil con búsqueda abierta"
            : "perfiles con búsqueda abierta"}
        </span>
        <span aria-hidden="true">✳</span>
      </div>
      <Link
        className="card-detail-link card-cover-link"
        to={`/proyectos/${project.id}`}
        aria-label={`Conocer el proyecto: ${project.title}`}
      >
        Conocer el proyecto <span aria-hidden="true">↗</span>
      </Link>
    </article>
  );
}
