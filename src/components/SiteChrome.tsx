import { useRef, type ReactNode } from 'react';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';
import { profile } from '../data/profile';

export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer noopener">{children}<span aria-hidden="true"> ↗</span></a>;
}

export function SocialLinks({ className = '' }: { className?: string }) {
  return (
    <div className={`social-links ${className}`}>
      <ExternalLink href={profile.links.behance}>Behance</ExternalLink>
      <ExternalLink href={profile.links.instagram}>Instagram</ExternalLink>
      <ExternalLink href={profile.links.upwork}>Upwork</ExternalLink>
      <ExternalLink href={profile.links.linkedin}>LinkedIn</ExternalLink>
    </div>
  );
}

export function InfoDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLElement | null>(null);
  useDialogAccessibility(dialogRef, onClose);

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} className="info-dialog" role="dialog" aria-modal="true" aria-labelledby="info-title">
        <div className="dialog-topline"><span>ARTIST INFORMATION / 001</span><button className="icon-button" onClick={onClose} aria-label="Close information panel">×</button></div>
        <p className="eyebrow">3D ARTIST / PORTFOLIO</p>
        <h2 id="info-title">Abhi<br /><span>Parsana.</span></h2>
        <p className="dialog-role">3D Artist / {profile.experience}</p>
        <p className="dialog-copy">{profile.intro}</p>
        <div className="dialog-facts"><span>01 — Modeling</span><span>02 — Visualization</span><span>03 — Game assets</span></div>
        <a className="button button-light" href="#projects" onClick={onClose}>Explore selected work <span>↘</span></a>
        <a className="text-link" href={`mailto:${profile.email}`}>{profile.email} ↗</a>
      </section>
    </div>
  );
}
