import { BookOpen, Sprout, Sun } from "lucide-react";

const symbols = { sprout: Sprout, book: BookOpen, sun: Sun };

export function ProjectCard({ project }) {
  const Symbol = symbols[project.symbol];
  return (
    <article className={`project-card ${project.color}`}>
      <div className="card-top">
        <span className="project-symbol">
          <Symbol size={28} strokeWidth={1.7} />
        </span>
        <span className="example-tag">Búsqueda abierta</span>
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
    </article>
  );
}
