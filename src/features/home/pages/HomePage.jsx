import { ArrowDown, ArrowUpRight, CodeXml, Heart, Search } from "lucide-react";
import { ProjectCard } from "../../proyectos/components/ProjectCard.jsx";
import { useProjects } from "../../proyectos/hooks/useProjects.js";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";

export function HomePage() {
  const { search, setSearch, projects, loading, error, total, retry } =
    useProjects();
  const { session } = useAuth();
  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>
            Tu código.
            <br />
            Una buena causa.
            <br />
            <span>Un gran cambio.</span>
          </h1>
          <p>
            Hay causas que necesitan tecnología.
            <br />Y personas como vos que pueden hacerla posible.
            <br />
            Conectemos esas ganas de transformar.
          </p>
          <div className="hero-actions">
            <a className="button" href="#proyectos">
              Explorar proyectos <ArrowUpRight size={20} />
            </a>
            {!session && (
              <Link className="text-link" to="/registro/organizacion">
                Somos una organización <ArrowUpRight size={17} />
              </Link>
            )}
          </div>
          <div className="hero-note">
            <span className="mini-avatars" aria-hidden="true">
              <span>✳</span>
              <span>☺</span>
              <span>♥</span>
            </span>
            <span>
              Distintas habilidades.
              <br />
              <strong>Las mismas ganas de sumar.</strong>
            </span>
          </div>
        </div>
        <div
          className="hero-art"
          role="img"
          aria-label="Ilustración de una ventana de código conectada con un corazón y una flor, como símbolo de colaboración"
        >
          <span className="art-spark spark-one">✳</span>
          <span className="art-label">pequeños aportes, grandes cosas</span>
          <div className="code-window">
            <div className="window-bar">
              <i />
              <i />
              <i />
              <span>un-futuro-mejor.js</span>
            </div>
            <div className="window-code">
              <span className="code-comment">// las ganas nos conectan</span>
              <br />
              <span className="code-purple">const</span> comunidad = {"{"}
              <br />
              &nbsp; talento: <span className="code-red">'compartido'</span>,
              <br />
              &nbsp; impacto: <span className="code-red">'real'</span>,<br />
              &nbsp; posibilidades:{" "}
              <span className="code-purple">Infinity</span>
              <br />
              {"}"}
              <br />
              <br />
              <span className="code-purple">construir</span>(comunidad)
              <span className="cursor">▌</span>
            </div>
            <span className="code-sticker">
              <CodeXml size={36} />
            </span>
          </div>
          <div className="heart-sticker">
            <Heart fill="currentColor" size={49} strokeWidth={1.4} />
          </div>
          <div className="flower-sticker">✿</div>
          <span className="art-spark spark-two">✦</span>
          <span className="art-bottom">hecho en comunidad ↗</span>
        </div>
      </section>
      <div className="purpose-strip">
        <div className="wrap">
          <span>EL TALENTO SE MULTIPLICA CUANDO SE COMPARTE</span>
          <span aria-hidden="true">✳</span>
          <span>CÓDIGO ABIERTO. IMPACTO REAL.</span>
          <span aria-hidden="true">✳</span>
          <span>HAGAMOS QUE PASE</span>
        </div>
      </div>
      <section id="proyectos" className="projects-section wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ENCONTRÁ TU PRÓXIMA CAUSA</span>
            <h2>
              Buenas ideas buscan <span>equipo.</span>
            </h2>
          </div>
          <ArrowDown className="section-arrow" size={34} />
        </div>
        <p className="section-description">
          Un poco de tu tiempo puede ser el comienzo de algo enorme.
        </p>

        <div className="project-toolbar">
          <span className="read-label">Proyectos con búsquedas abiertas</span>
          <label className="search-box">
            <Search size={18} />
            <span className="sr-only">Buscar proyectos</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Probá con React, diseño…"
              type="search"
            />
          </label>
        </div>
        <p className="sr-only" role="status">
          {projects.length} proyectos encontrados
        </p>
        <div aria-live="polite">
          {loading && (
            <p className="empty-state" role="status">
              Cargando proyectos…
            </p>
          )}
          {error && (
            <div className="empty-state" role="alert">
              <p>{error}</p>
              <button className="button" onClick={retry}>
                Reintentar
              </button>
            </div>
          )}
        </div>
        <div className="project-grid">
          {!loading &&
            !error &&
            projects
              .slice(0, 6)
              .map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
        </div>
        {!loading && !error && projects.length > 6 && (
          <p className="catalog-more">
            <Link
              className="button button-small"
              to={`/proyectos${search ? `?q=${encodeURIComponent(search)}` : ""}`}
            >
              Ver los {projects.length} proyectos encontrados ↗
            </Link>
          </p>
        )}
        {!loading && !error && projects.length === 0 && (
          <div className="empty-state">
            <h3>
              {total === 0
                ? "Por ahora no hay proyectos con búsquedas abiertas."
                : "No encontramos proyectos con esa búsqueda."}
            </h3>
            <p>Probá otra búsqueda o volvé a ver todos.</p>
            <button
              className="button"
              onClick={() => {
                setSearch("");
              }}
            >
              Limpiar búsqueda
            </button>
          </div>
        )}
      </section>
      <section id="como-funciona" className="how-section wrap">
        <span className="eyebrow">MENOS VUELTAS, MÁS IMPACTO</span>
        <h2>Las ganas son el primer paso.</h2>
        <div className="steps">
          <article>
            <h3>Encontrá una causa</h3>
            <p>
              Descubrí proyectos de organizaciones que necesitan una mano con
              tecnología.
            </p>
          </article>
          <article>
            <h3>Sumá lo que sabés</h3>
            <p>
              Buscá un perfil acorde a tus habilidades y postulate para formar
              parte.
            </p>
          </article>
          <article>
            <h3>Construyan en equipo</h3>
            <p>
              Una vez aceptada tu postulación, empieza el trabajo compartido.
            </p>
          </article>
        </div>
      </section>
      <section id="sumate" className="join-section wrap">
        <div>
          <span className="eyebrow">DE ESTE LADO HAY LUGAR PARA VOS</span>
          <h2>
            El próximo cambio
            <br />
            lo hacemos <span>en comunidad.</span>
          </h2>
          <p>
            Personas que aportan su talento. Organizaciones que impulsan causas.
            <br />
            Una misma idea: usar la tecnología para ayudar.
          </p>
        </div>
        <span className="join-flower" aria-hidden="true">
          ✳
        </span>
        <Link
          className="button button-small"
          to={session ? "/mi-espacio" : "/registro"}
        >
          {session ? "Ir a mi espacio" : "Crear mi cuenta"}{" "}
          <ArrowUpRight size={17} />
        </Link>
      </section>
    </>
  );
}
