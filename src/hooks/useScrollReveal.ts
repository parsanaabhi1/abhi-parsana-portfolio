import { useEffect, type RefObject } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * Reveals `[data-reveal]` containers smoothly as they enter the viewport while scrolling.
 * Falls back to immediate visibility under reduced-motion or when IntersectionObserver is unavailable.
 */
export function useScrollReveal(containerRef: RefObject<HTMLElement | null>, depsKey = ''): void {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (targets.length === 0) return undefined;

    const revealAll = () => {
      for (const el of targets) el.classList.add('is-revealed');
    };

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      revealAll();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
    );

    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
  }, [containerRef, reducedMotion, depsKey]);
}
