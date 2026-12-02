import { useCallback, useEffect, useRef, useState } from 'react';
import PortfolioContent from './components/PortfolioContent';
import { InfoDialog } from './components/SiteChrome';
import { useReducedMotion } from './hooks/useReducedMotion';

export default function App() {
  const [infoOpen, setInfoOpen] = useState(false);
  const [sceneError, setSceneError] = useState('');
  const scrollSpaceRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    const onSceneError = (event: Event) => {
      if (!active) return;
      const customEvent = event as CustomEvent<string>;
      setSceneError(customEvent.detail || 'The 3D scene could not be initialised.');
    };
    window.addEventListener('reference3d:error', onSceneError);

    // Initialise the supplied native Three.js experience only after React has rendered
    // the exact DOM elements the reference modules query by ID.
    import('./reference3d/main.js').catch((error: unknown) => {
      if (!active) return;
      const message = error instanceof Error ? error.message : String(error);
      setSceneError(message);
      document.querySelector('#loading')?.remove();
    });

    return () => {
      active = false;
      window.removeEventListener('reference3d:error', onSceneError);
    };
  }, []);

  useEffect(() => {
    const track = scrollSpaceRef.current;
    if (!track) return undefined;

    const syncPortfolioVisibility = () => {
      const start = track.offsetHeight;
      document.documentElement.dataset.portfolioActive = String(window.scrollY >= start - 4);
    };
    syncPortfolioVisibility();
    window.addEventListener('scroll', syncPortfolioVisibility, { passive: true });
    window.addEventListener('resize', syncPortfolioVisibility);
    return () => {
      window.removeEventListener('scroll', syncPortfolioVisibility);
      window.removeEventListener('resize', syncPortfolioVisibility);
      delete document.documentElement.dataset.portfolioActive;
    };
  }, []);

  const restartExperience = useCallback(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    setInfoOpen(false);
  }, [reducedMotion]);

  const scrollToExplore = useCallback(() => {
    const track = scrollSpaceRef.current;
    const end = track?.offsetHeight ?? window.innerHeight * 5;
    const target = Math.min(window.scrollY + window.innerHeight * 0.8, Math.max(0, end - window.innerHeight * 0.2));
    window.scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  return (
    <div className={sceneError ? 'app scene-error' : 'app'} id="top">
      <div id="loading" role="status" aria-live="polite">LOADING CHEETAH / RUN 0%</div>
      <div id="stage" role="img" aria-label="A white latitude and longitude wireframe cheetah running through a three-dimensional monochrome design environment." />
      <div ref={scrollSpaceRef} className="scroll-space" aria-hidden="true" />

      <div className="hud">
        <span className="corner corner-tl" aria-hidden="true" />
        <span className="corner corner-tr" aria-hidden="true" />
        <span className="corner corner-bl" aria-hidden="true" />
        <span className="corner corner-br" aria-hidden="true" />
        <div className="top">
          <div className="brand">
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M8 1v14M1 8h14" /></svg>
            <span className="brand-label">CHEETAH&nbsp;&nbsp;/&nbsp;&nbsp;RUN WILD</span>
          </div>
          <button className="info-link" id="info-link" type="button" aria-label="Open Abhi Parsana information" onClick={() => setInfoOpen(true)}>
            INFO
            <svg viewBox="0 0 12 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M2 10 10 2M4 2h6v6" /></svg>
          </button>
        </div>

        <div className="intro">
          <h1>RUN WILD</h1>
          <p className="cover-subtitle">BORN FOR<br />THE CHASE</p>
          <div className="cover-slider" aria-hidden="true" />
        </div>

        <div className="edge-gauge" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1"><path d="m14 2 4 8 8 4-8 4-4 8-4-8-8-4 8-4 4-8Z" /><circle cx="14" cy="14" r="3" /></svg>
          <div className="gauge-track"><span className="gauge-dot" /></div>
          <span className="gauge-text">INSTINCT / IN MOTION</span>
          <span className="gauge-line" />
        </div>

        <div className="bottom">
          <button className="scroll-cue" id="journey-next" type="button" aria-label="Scroll down to explore the experience" onClick={scrollToExplore}>
            <svg viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M7 1v11M2 8l5 5 5-5" /></svg>
            <span>SCROLL TO EXPLORE</span>
          </button>
          <div className="bottom-actions">
            <button id="restart-link" type="button" aria-label="Restart from the beginning" onClick={restartExperience}>
              <svg viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 7A5 5 0 1 1 7 2c1.8 0 3.4 1 4.2 2.4M11.5 1.5v3h-3" /></svg>
              <span>RESTART</span>
            </button>
          </div>
        </div>
      </div>

      {sceneError && <div className="scene-error-banner" role="status">3D scene unavailable. Your profile, work index and contact links remain available below.</div>}
      <PortfolioContent />
      {infoOpen && <InfoDialog onClose={() => setInfoOpen(false)} />}
    </div>
  );
}
