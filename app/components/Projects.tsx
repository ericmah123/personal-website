import MuseumWalkIn from "./MuseumWalkIn";
import { projects } from "@/lib/projects";

export default function Projects() {
  return (
    <section id="projects" className="page-section">
      <h2 className="hand-heading reveal">
        things I&apos;ve built
        <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
          <path d="M3 9 C 50 3, 120 12, 197 5" />
        </svg>
      </h2>

      <details className="work-toggle">
        <summary>Just show me the list</summary>
        <ul className="work-list">
          {projects.map((project) => (
            <li key={project.name} className="work-item">
              <h3 className="work-name">{project.name}</h3>
              <div className="work-story">
                {project.problem && <p className="work-muted">{project.problem}</p>}
                <p>{project.description}</p>
                <p className="work-stack">{project.stack.join(" / ")}</p>
                {project.links?.map((link) => (
                  <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="work-link">
                    {link.label} ↗
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </details>

      <MuseumWalkIn />
    </section>
  );
}
