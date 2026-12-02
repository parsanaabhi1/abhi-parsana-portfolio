import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { profile } from '../data/profile';
import { projectCategories, projects, type Project } from '../data/projects';
import { ExternalLink } from './SiteChrome';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollReveal } from '../hooks/useScrollReveal';

function ProjectArtwork({ project, large = false }: { project: Project; large?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setImageFailed(false);
    setImageLoaded(Boolean(imgRef.current?.complete && imgRef.current.naturalWidth > 0));
  }, [project.id, project.image]);

  return (
    <div className={`project-art${large ? ' project-art-large' : ''}${imageLoaded ? ' is-loaded' : ''}`}>
      {project.image && !imageFailed ? (
        <>
          {!imageLoaded && <span className="project-art-skeleton" aria-hidden="true" />}
          <img
            ref={imgRef}
            className="project-preview"
            src={project.image}
            alt={`${project.title} — project preview by Abhi Parsana`}
            loading={large ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
          />
        </>
      ) : (
        <div className="project-preview-fallback" role="img" aria-label={`Preview unavailable for ${project.title}`}>
          <div className="art-grid" aria-hidden="true" />
          <div className="art-orbit" aria-hidden="true" />
          <span>OPEN ORIGINAL PROJECT</span>
        </div>
      )}
      <span className="project-art-sheen" aria-hidden="true" />
      <span className="project-reticle" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <div className="project-art-overlay" aria-hidden="true">
        <span className="art-label">{project.category}</span>
        <span className="art-id">{project.title}</span>
        {!large && <span className="art-open">↗</span>}
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  index,
  order,
  reducedMotion,
  onOpen,
}: {
  project: Project;
  index: number;
  order: number;
  reducedMotion: boolean;
  onOpen: (project: Project) => void;
}) {
  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const art = event.currentTarget.querySelector<HTMLElement>('.project-art');
    if (!art) return;
    const rect = art.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    art.style.setProperty('--px', `${(x * 100).toFixed(1)}%`);
    art.style.setProperty('--py', `${(y * 100).toFixed(1)}%`);
    art.style.setProperty('--shift-x', `${((0.5 - x) * 8).toFixed(2)}px`);
    art.style.setProperty('--shift-y', `${((0.5 - y) * 8).toFixed(2)}px`);
  };

  const resetPointer = (event: PointerEvent<HTMLButtonElement>) => {
    const art = event.currentTarget.querySelector<HTMLElement>('.project-art');
    if (!art) return;
    art.style.removeProperty('--px');
    art.style.removeProperty('--py');
    art.style.removeProperty('--shift-x');
    art.style.removeProperty('--shift-y');
  };

  const cardStyle = {
    '--reveal-delay': `${(order % 3) * 55}ms`,
  } as CSSProperties;

  return (
    <article className="project-card" data-reveal style={cardStyle}>
      <button
        className="project-card-button"
        type="button"
        onClick={() => onOpen(project)}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
        aria-label={`View details for ${project.title}`}
      >
        <ProjectArtwork project={project} />
        <div className="project-info">
          <div className="project-info-copy">
            <p className="project-category">{project.category}</p>
            <h3>{project.title}</h3>
          </div>
          <span className="project-number">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <span className="project-card-rule" aria-hidden="true" />
      </button>
    </article>
  );
}

function ProjectDialog({
  project,
  index,
  hasMultiple,
  onPrev,
  onNext,
  onClose,
}: {
  project: Project;
  index: number;
  hasMultiple: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLElement | null>(null);
  useDialogAccessibility(dialogRef, onClose);

  useEffect(() => {
    if (!hasMultiple) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [hasMultiple, onPrev, onNext]);

  return (
    <div className="dialog-backdrop project-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
        <div className="dialog-topline">
          <span>PROJECT / {String(index + 1).padStart(2, '0')} — {project.category.toUpperCase()}</span>
          <div className="dialog-topline-actions">
            {hasMultiple && (
              <div className="dialog-nav" role="group" aria-label="Browse projects">
                <button className="icon-button dialog-step" type="button" onClick={onPrev} aria-label="Previous project">←</button>
                <button className="icon-button dialog-step" type="button" onClick={onNext} aria-label="Next project">→</button>
              </div>
            )}
            <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Close project details">×</button>
          </div>
        </div>
        <ProjectArtwork key={project.id} project={project} large />
        <p className="eyebrow">ABHI PARSANA / SELECTED WORK</p>
        <h2 id="project-dialog-title">{project.title}</h2>
        <p>{project.description}</p>
        <p className="dialog-note">This preview is linked to the original project on Behance. Open the source page for the complete image sequence and any additional production details.</p>
        <div className="dialog-buttons"><button className="button button-dark" type="button" onClick={onClose}>Back to projects</button><ExternalLink className="dialog-external" href={project.url}>View on Behance</ExternalLink></div>
      </section>
    </div>
  );
}

export function ProjectsSection() {
  const [category, setCategory] = useState<(typeof projectCategories)[number]>('All Projects');
  const [selected, setSelected] = useState<Project | null>(null);
  const reducedMotion = useReducedMotion();
  const gridRef = useRef<HTMLDivElement | null>(null);
  useScrollReveal(gridRef, category);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>([['All Projects', projects.length]]);
    for (const item of projects) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return counts;
  }, []);

  const visibleProjects = useMemo(
    () => category === 'All Projects' ? projects : projects.filter((project) => project.category === category),
    [category],
  );
  const closeProject = useCallback(() => setSelected(null), []);
  const selectedIndex = selected ? projects.findIndex((project) => project.id === selected.id) : -1;

  const stepProject = useCallback((direction: -1 | 1) => {
    if (!selected || visibleProjects.length <= 1) return;
    const currentPos = visibleProjects.findIndex((item) => item.id === selected.id);
    const nextPos = currentPos === -1 ? 0 : (currentPos + direction + visibleProjects.length) % visibleProjects.length;
    setSelected(visibleProjects[nextPos]);
  }, [selected, visibleProjects]);

  const selectPrev = useCallback(() => stepProject(-1), [stepProject]);
  const selectNext = useCallback(() => stepProject(1), [stepProject]);

  return (
    <section className="section projects-section" id="projects">
      <div className="section-heading-row">
        <div><p className="eyebrow dark-eyebrow">SELECTED WORK / INDEX 001—029</p><h2 className="section-title">Made in <em>3D.</em></h2></div>
        <p className="section-intro">Product renders, hard-surface models, characters, game assets, and environments. Select a project to view its details or open the original Behance presentation.</p>
      </div>
      <div className="filter-bar">
        <div className="filter-row" role="group" aria-label="Filter projects by category">
          {projectCategories.map((item) => {
            const count = categoryCounts.get(item) ?? 0;
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                className={active ? 'filter-button active' : 'filter-button'}
                onClick={() => setCategory(item)}
                aria-pressed={active}
              >
                <span className="filter-label">{item}</span>
                <span className="filter-count">{String(count).padStart(2, '0')}</span>
              </button>
            );
          })}
        </div>
        <p className="filter-readout" aria-live="polite">
          SHOWING {String(visibleProjects.length).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} WORKS
        </p>
      </div>
      <div className="project-grid" key={category} ref={gridRef}>
        {visibleProjects.map((project, order) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={projects.findIndex((p) => p.id === project.id)}
            order={order}
            reducedMotion={reducedMotion}
            onOpen={setSelected}
          />
        ))}
      </div>
      <div className="projects-footnote"><span>29 PROJECTS / IMAGE PREVIEWS FROM ORIGINAL BEHANCE WORK</span><ExternalLink href={profile.links.behance}>VIEW COMPLETE BEHANCE PORTFOLIO</ExternalLink></div>
      {selected && (
        <ProjectDialog
          project={selected}
          index={selectedIndex}
          hasMultiple={visibleProjects.length > 1}
          onPrev={selectPrev}
          onNext={selectNext}
          onClose={closeProject}
        />
      )}
    </section>
  );
}
