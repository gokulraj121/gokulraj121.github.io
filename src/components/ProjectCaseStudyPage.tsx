import { SHOWCASE_PROJECTS, type ShowcaseProject } from '@/data/projects';

export function ProjectCaseStudyPage({
  project,
  onBack,
  onSelectProject,
}: {
  project: ShowcaseProject;
  onBack: () => void;
  onSelectProject: (projectId: string) => void;
}) {
  const idx = SHOWCASE_PROJECTS.findIndex((p) => p.id === project.id);
  const nextProject = SHOWCASE_PROJECTS[(idx + 1) % SHOWCASE_PROJECTS.length];
  const prevProject = SHOWCASE_PROJECTS[(idx - 1 + SHOWCASE_PROJECTS.length) % SHOWCASE_PROJECTS.length];

  return (
    <article className="pcs-page" role="region" aria-label={`${project.title} case study`}>
      {/* Sticky Top Navigation Bar */}
      <header className="pcs-topbar">
        <button type="button" className="pcs-back-btn" onClick={onBack}>
          ← Back to Work
        </button>
        <span className="pcs-top-meta">
          {project.folder} · {project.platform} · {project.year}
        </span>
        <button
          type="button"
          className="pcs-next-top-btn"
          onClick={() => onSelectProject(nextProject.id)}
        >
          Next: {nextProject.title} →
        </button>
      </header>

      <div className="pcs-container">
        {/* Editorial Hero */}
        <section className="pcs-hero">
          <span className="pcs-eyebrow" style={{ color: project.accent }}>
            {project.folder} / {project.platform}
          </span>
          <h1 className="pcs-title">{project.title}</h1>
          <p className="pcs-summary">{project.summary}</p>

          <div className="pcs-meta-strip">
            {project.metrics.map((m) => (
              <div key={m.label} className="pcs-metric">
                <strong>{m.value}</strong>
                <span>{m.label}</span>
              </div>
            ))}
          </div>

          <div className="pcs-tools">
            <span className="pcs-tools-label">Built with</span>
            {project.tools.map((t) => (
              <span key={t} className="work-tool-chip">
                {t}
              </span>
            ))}
          </div>
        </section>

        {/* Problem Statement */}
        <section className="pcs-problem">
          <span className="pcs-section-label">The Problem</span>
          <p>{project.problem}</p>
        </section>

        {/* Real UI/UX Design Cards & Explanations */}
        <section className="pcs-showcase">
          <span className="pcs-section-label">UI / UX Design Breakdown</span>
          <div className="pcs-screens">
            {project.screens.map((screen, i) => (
              <div
                key={screen.id}
                className={`pcs-screen-row${i % 2 === 1 ? ' is-reversed' : ''}`}
              >
                <div
                  className="pcs-screen-canvas"
                  dangerouslySetInnerHTML={{ __html: screen.previewHtml }}
                />
                <div className="pcs-screen-copy">
                  <span className="pcs-screen-tag" style={{ color: project.accent }}>
                    {screen.tag}
                  </span>
                  <h2>{screen.title}</h2>
                  <p>{screen.description}</p>
                  <ul>
                    {screen.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Project Navigation */}
        <footer className="pcs-footer">
          <button
            type="button"
            className="pcs-nav-card"
            onClick={() => onSelectProject(prevProject.id)}
          >
            <span>← Previous</span>
            <strong>{prevProject.title}</strong>
          </button>
          <button
            type="button"
            className="pcs-nav-card pcs-nav-card--right"
            onClick={() => onSelectProject(nextProject.id)}
          >
            <span>Next Project →</span>
            <strong>{nextProject.title}</strong>
          </button>
        </footer>
      </div>
    </article>
  );
}
