import MuseumDoor from "./MuseumDoor";
import { projects } from "@/lib/projects";

export default function Projects() {
  return (
    <section id="projects" className="page-section">
      <div className="section-label reveal">Projects</div>

      <MuseumDoor />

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
    </section>
  );
}
