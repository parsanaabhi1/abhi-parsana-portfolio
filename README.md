# Abhi Parsana — Complete 3D Artist Portfolio

A React + TypeScript + Vite portfolio combining the Run Wild scroll experience with Abhi Parsana's artist profile, real Behance project links, thumbnail previews, software, skills, services, and contact details.

## Included

- React + TypeScript + Vite application shell and responsive portfolio pages.
- Three.js stage with a scroll-driven camera/road, the original animated cheetah loader when its full mesh asset is available, sculptural 3D cards and controls, and the ABHI finale.
- A self-contained, animated procedural wireframe cheetah fallback. The provided ZIP is missing the original `mesh.bin.gz`, so the fallback keeps the model and the rest of the interactive scene visible without requiring a model download. Add a valid `public/cheetah/mesh.bin.gz` to restore the exact original mesh animation.
- 29 Behance project entries, 28 original project-thumbnail URLs, category filters, keyboard-accessible project dialogs, and links to each original project. The Luxury Watch visualization is first and points to its specified Behance project. If a remote thumbnail fails, a designed fallback tile appears.
- Separate background and text-color controls. Background color synchronizes the Three.js scene, renderer clear color, stage canvas, and CSS background. Text color changes the RUN WILD 3D title and HUD typography. Both choices persist, and **RESET COLORS** restores the default blue background and white text.
- Working HUD navigation buttons: scroll/explore, info dialog, and restart. Project filters, project detail dialogs, social links, contact links, color presets, custom background picker, hex input, and text-color picker are wired in source.
- About, education, experience, software, skills, services, contact form, Behance, Instagram, Upwork, and LinkedIn links.
- reduced-motion behavior, focus states, responsive styles, and a mailto contact form that clearly prepares an email draft rather than pretending to send messages through a backend.

## Important image / asset notes

- Project previews are linked to the public Behance CDN and require browser internet access. The source archive does not include copies of the artwork; unavailable previews fall back to labelled artwork tiles rather than fabricated project imagery.
- `public/cheetah/motion.bin.gz`, `head-lines.png`, and `limb-lines.png` are present. The exact original model's `mesh.bin.gz` was not included in the supplied ZIP, so the in-project fallback is enabled automatically. If a valid original `mesh.bin.gz` is added to `public/cheetah/`, the loader uses the original animated mesh.

## Run on Windows

1. Extract the ZIP into a normal folder.
2. Install a current Node.js LTS release (npm is included).
3. Double-click `START_WEBSITE.bat`.
4. The launcher checks for the optional mesh, installs dependencies if needed, and starts Vite.
5. Open the local URL shown in the terminal (normally `http://127.0.0.1:5173/`). Keep the terminal open while using the site.

The first dependency install requires npm registry access. Behance previews require browser internet access, but the fallback cheetah model does not require a mesh download.

## Run manually

```bash
npm install
npm run dev
```

Build/type-check commands:

```bash
npm run check
npm run build
npm run preview
```

## Edit portfolio content

- `src/data/profile.ts` — profile, education, email, social links, software, skills, and services.
- `src/data/projects.ts` — project titles, descriptions, categories, image URLs, and Behance URLs.
- `src/components/ProjectGallery.tsx` — gallery, category filters, thumbnails, and detail dialogs.
- `src/components/PortfolioContent.tsx` — About, skills, services, contact, and footer.
- `src/reference3d/hud.js` — background/text color controls, presets, reset, and HUD behavior.
- `src/reference3d/cheetah.js` — original model loader and fallback selection.
- `src/reference3d/fallbackCheetah.js` — procedural articulated wireframe cheetah used when the original mesh is absent.
- `src/reference3d/main.js` — Three.js scene, render loop, camera, controls, and synchronized background color.
- `src/styles/reference.css` — Run Wild experience and HUD colors.
- `src/styles/global.css` — responsive portfolio layout.

## Contact form

The contact form validates the input, then opens a `mailto:` draft addressed to `parsanaabhi1@gmail.com`. It does not send or store messages without a backend service.
