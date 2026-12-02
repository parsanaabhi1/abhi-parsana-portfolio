import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const checks = [
  ['profile source', 'src/data/profile.ts'],
  ['project source', 'src/data/projects.ts'],
  ['React application shell', 'src/App.tsx'],
  ['reference Three.js scene loader', 'src/reference3d/main.js'],
  ['custom animated cheetah loader', 'src/reference3d/cheetah.js'],
  ['procedural wireframe cheetah fallback', 'src/reference3d/fallbackCheetah.js'],
  ['ABHI finale', 'src/reference3d/ascii.js'],
  ['scroll progress controller', 'src/reference3d/scroll.js'],
  ['React portfolio sections', 'src/components/PortfolioContent.tsx'],
  ['project gallery', 'src/components/ProjectGallery.tsx'],
  ['profile dialog and social links', 'src/components/SiteChrome.tsx'],
  ['reference stylesheet and embedded fonts', 'src/styles/reference.css'],
  ['portfolio stylesheet', 'src/styles/global.css'],
  ['asset preparation helper', 'scripts/prepare-cheetah-assets.mjs'],
  ['Windows launcher', 'START_WEBSITE.bat'],
  ['README', 'README.md'],
  ['QA report', 'QA-STATUS.md'],
  ['reference cheetah head texture', 'public/cheetah/head-lines.png'],
  ['reference cheetah limb texture', 'public/cheetah/limb-lines.png'],
  ['uploaded running animation', 'public/cheetah/motion.bin.gz'],
  ['local flow globe SVG source', 'src/flow-globe.svg'],
  ['local flow globe SVG public asset', 'public/flow-globe.svg'],
];
const errors = [];
for (const [label, relative] of checks) {
  if (!existsSync(resolve(root, relative))) errors.push(`Missing ${label}: ${relative}`);
}

const read = (relative) => readFileSync(resolve(root, relative), 'utf8');
const profile = read('src/data/profile.ts');
const projects = read('src/data/projects.ts');
const app = read('src/App.tsx');
const gallery = read('src/components/ProjectGallery.tsx');
const portfolio = read('src/components/PortfolioContent.tsx');
const refScene = read('src/reference3d/main.js');
const cheetah = read('src/reference3d/cheetah.js');
const finale = read('src/reference3d/ascii.js');
const scroll = read('src/reference3d/scroll.js');
const readme = read('README.md');
const launcher = read('START_WEBSITE.bat');

const required = [
  ['profile name', profile, 'Abhi Parsana'],
  ['professional title', profile, '3D Artist'],
  ['experience', profile, '5+ years in 3D'],
  ['education', profile, "Master's in Animation — Gujarat University"],
  ['email', profile, 'parsanaabhi1@gmail.com'],
  ['Behance portfolio', profile, 'https://www.behance.net/28a03'],
  ['watch project link', profile, 'https://www.behance.net/gallery/255975375/Luxury-Watch-3D-Product-Visualization'],
  ['Instagram', profile, 'https://www.instagram.com/aj3d_motion/'],
  ['Upwork', profile, 'https://www.upwork.com/freelancers/~010ab4236514033beb'],
  ['LinkedIn', profile, 'https://in.linkedin.com/in/abhi-parsana-502066250'],
  ['Behance image fallback', gallery, 'project-preview-fallback'],
  ['text color picker', read('src/reference3d/hud.js'), 'hud-text-color'],
  ['reset both color settings', read('src/reference3d/hud.js'), 'RESET COLORS'],
  ['mesh fallback branch', cheetah, 'createFallbackCheetah'],
  ['independent text color callback', refScene, 'onTextColor'],
  ['live Three.js background', refScene, 'l.background.set(e)'],
  ['project category filters', projects, 'Product Animation'],
  ['working contact fallback', portfolio, 'mailto:'],
  ['call to action', portfolio, 'LET’S CREATE SOMETHING'],
  ['contact section title', portfolio, 'Have a project'],
  ['actual WebGL renderer', refScene, 'new s.WebGLRenderer'],
  ['mesh asset request', cheetah, 'mesh.bin.gz'],
  ['running animation request', cheetah, 'motion.bin.gz'],
  ['ABHI finale', finale, 'fillText("ABHI"'],
  ['portfolio work button', finale, 'VIEW MY WORK'],
  ['scroll track-based progress', scroll, 't.offsetHeight'],
  ['reduced-motion support', readme, 'reduced-motion'],
  ['honest missing mesh fallback note', readme, 'procedural wireframe cheetah fallback'],
  ['launcher install path', launcher, 'npm install'],
];
for (const [label, text, needle] of required) {
  if (!text.includes(needle)) errors.push(`Missing ${label}: expected ${JSON.stringify(needle)}`);
}

for (const relative of ['public/cheetah/motion.bin.gz', 'public/cheetah/head-lines.png', 'public/cheetah/limb-lines.png']) {
  if (existsSync(resolve(root, relative)) && statSync(resolve(root, relative)).size <= 100) errors.push(`Asset suspiciously small: ${relative}`);
}
if (finale.includes('KIMI') || finale.includes('RUN ABHI')) errors.push('Original KIMI finale text remains in ASCII destination module.');
if (read('index.html').includes('sdk-seed.js')) errors.push('External reference-builder SDK was left in the document.');

const projectCount = (projects.match(/^\s*id: '/gm) || []).length;
if (projectCount !== 29) errors.push(`Expected 29 Behance project entries, found ${projectCount}.`);
const imageCount = (projects.match(/image: behanceImage\(/g) || []).length;
if (imageCount < 25) errors.push(`Expected at least 25 public project preview URLs, found ${imageCount}.`);
if (errors.length) {
  console.error(`CONTENT AUDIT FAILED (${errors.length} issues)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`CONTENT AUDIT PASSED (${checks.length} file checks, ${required.length} content checks, ${projectCount} projects, ${imageCount} image URLs, 3 asset-size checks).`);
  console.log('This audit verifies source presence/content and basic asset sizes. It does not replace a production build or runtime WebGL test.');
}
