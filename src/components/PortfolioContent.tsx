import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { profile, services, skills, software } from '../data/profile';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { ExternalLink, SocialLinks } from './SiteChrome';
import { ProjectsSection } from './ProjectGallery';

const collaborationItems = [
  {
    index: '01',
    title: 'Product Visualization',
    detail: 'Photorealistic lighting, materials & turntable animation',
  },
  {
    index: '02',
    title: 'Hard-Surface & Game Assets',
    detail: 'Clean topology, UV mapping & PBR texture sets',
  },
  {
    index: '03',
    title: 'Primary Pipeline',
    detail: 'Blender, Autodesk Maya & Adobe Substance 3D Painter',
  },
] as const;

function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const copyEmail = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const helper = document.createElement('textarea');
      helper.value = profile.email;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      helper.remove();
    }
    if (ok) {
      setCopied(true);
      setCopyStatus(`Copied ${profile.email} to clipboard.`);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2500);
    } else {
      setCopied(false);
      setCopyStatus(`Direct email: ${profile.email}`);
    }
  };

  return (
    <section className="contact-section" id="contact">
      <div className="contact-left">
        <p className="eyebrow">CONTACT / START A CONVERSATION</p>
        <h2>Have a project<br />in <em>mind?</em></h2>
        <p className="contact-copy">For product visualization, hard-surface assets, game props, or a new creative challenge — send a brief and let's talk.</p>
        <a className="email-link" href={`mailto:${profile.email}`}>{profile.email} <span>↗</span></a>
        <SocialLinks className="contact-socials" />
      </div>
      <aside className="contact-card" data-reveal style={{ '--reveal-delay': '60ms' } as CSSProperties} aria-label="Collaboration details and direct contact options">
        <div className="contact-card-heading"><span>WORKING TOGETHER</span><span>FREELANCE / STUDIO</span></div>
        <div className="contact-brief-list">
          {collaborationItems.map((item) => (
            <div className="contact-brief-item" key={item.index}>
              <span>{item.index}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="contact-actions">
          <ExternalLink className="button button-light" href={profile.links.upwork}>Hire on Upwork</ExternalLink>
          <button className="button button-outline" type="button" onClick={copyEmail}>
            <span>{copied ? 'Email copied' : 'Copy email'}</span>
            <span aria-hidden="true">{copied ? '✓' : '→'}</span>
          </button>
        </div>
        <p className="contact-card-note" role="status" aria-live="polite">{copyStatus || `Direct email: ${profile.email}`}</p>
      </aside>
    </section>
  );
}

export default function PortfolioContent() {
  const contentRef = useRef<HTMLDivElement | null>(null);
  useScrollReveal(contentRef);

  return (
    <div className="portfolio-content" id="portfolio-content" ref={contentRef}>
      <section className="portfolio-landing" aria-labelledby="portfolio-landing-title">
        <div className="portfolio-landing-nav">
          <a href="#top" aria-label="Back to the beginning">ABHI PARSANA <span>/ 3D ARTIST</span></a>
          <nav aria-label="Portfolio sections">
            <a href="#projects">WORK</a><a href="#about">ABOUT</a><a href="#services">SERVICES</a><a href="#contact">CONTACT</a>
          </nav>
        </div>
        <div className="portfolio-landing-copy">
          <p className="eyebrow dark-eyebrow">PORTFOLIO / 3D ARTIST / {profile.experience.toUpperCase()}</p>
          <h1 id="portfolio-landing-title">LET’S CREATE SOMETHING <em>EXTRAORDINARY.</em></h1>
          <p>3D modeling, product visualization, hard-surface assets, and material-led presentation — built around form, detail, and purpose.</p>
          <div className="portfolio-landing-actions">
            <a className="button button-dark" href="#projects">Explore my work <span>↘</span></a>
            <a className="button button-light" href="#contact">Contact me <span>↗</span></a>
            <a className="landing-upwork" href={profile.links.upwork} target="_blank" rel="noreferrer noopener">Hire me on Upwork ↗</a>
          </div>
        </div>
        <div className="portfolio-landing-foot"><span>BLENDER / MAYA / SUBSTANCE 3D PAINTER</span><span>SCROLL-DRIVEN EXPERIENCE / PORTFOLIO INDEX</span></div>
      </section>
      <section className="about-section section" id="about">
        <div className="about-marker"><span>ABOUT / 001</span><span>EDUCATION / GUJARAT UNIVERSITY</span></div>
        <div className="about-grid">
          <div><p className="eyebrow dark-eyebrow">A PRACTICE OF FORM & SURFACE</p><h2 className="section-title">Objects.<br /><em>Presence.</em></h2></div>
          <div className="about-copy">
            <p>{profile.intro}</p>
            <div className="about-meta">
              <div data-reveal style={{ '--reveal-delay': '0ms' } as CSSProperties}><span>EXPERIENCE</span><strong>{profile.experience}</strong></div>
              <div data-reveal style={{ '--reveal-delay': '70ms' } as CSSProperties}><span>EDUCATION</span><strong>Master's in Animation<br />Gujarat University</strong></div>
            </div>
          </div>
        </div>
      </section>

      <ProjectsSection />

      <section className="section skills-section" id="skills">
        <div className="section-heading-row"><div><p className="eyebrow dark-eyebrow">TOOLS / PROCESS / CRAFT</p><h2 className="section-title">Built on <em>detail.</em></h2></div><p className="section-intro">A practical toolset for modeling, texturing, presentation, and real-time-oriented assets. No proficiency percentages or invented ratings.</p></div>
        <div className="skills-layout">
          <div className="software-list">
            <p className="small-label">PRIMARY SOFTWARE</p>
            {software.map((tool, index) => (
              <div className="software-row" key={tool} data-reveal style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}>
                <span>0{index + 1}</span>
                <strong>{tool}</strong>
                <span>↗</span>
              </div>
            ))}
          </div>
          <div className="skill-cloud">
            <p className="small-label">SKILLS & FOCUS</p>
            <div>
              {skills.map((skill, index) => (
                <span key={skill} data-reveal style={{ '--reveal-delay': `${Math.min(index, 7) * 35}ms` } as CSSProperties}>{skill}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="services-section" id="services">
        <div className="section services-inner"><div className="section-heading-row"><div><p className="eyebrow">SERVICES / WORKING TOGETHER</p><h2 className="section-title light-title">Make the idea<br /><em>real.</em></h2></div><p className="section-intro light-intro">Focused 3D support for product brands, creative teams, and game-oriented projects.</p></div>
          <div className="service-grid">
            {services.map((service, index) => (
              <article className="service-card" key={service.number} data-reveal style={{ '--reveal-delay': `${(index % 3) * 60}ms` } as CSSProperties}>
                <span className="service-number">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className="service-arrow">↗</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
      <footer className="site-footer"><a className="footer-mark" href="#top">AP<span>®</span></a><span>ABHI PARSANA / 3D ARTIST</span><span>FORM FOLLOWS INTENT.</span><a href="#top">BACK TO TOP ↑</a></footer>
    </div>
  );
}

