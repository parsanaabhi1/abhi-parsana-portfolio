/**
 * Color Hunt-inspired 4-color palette generator and centralized CSS theme applier.
 * Generates harmonious primary, secondary, accent, and background colors from any
 * user-selected hex color while enforcing WCAG AA contrast across light and dark surfaces.
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function normalizeHex(input, fallback = '#2260d9') {
  if (typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

export function hexToRgb(hex) {
  const clean = normalizeHex(hex);
  const num = parseInt(clean.slice(1), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')}`;
}

export function hexToHsl(hex) {
  const [r8, g8, b8] = hexToRgb(hex);
  const r = r8 / 255;
  const g = g8 / 255;
  const b = b8 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return { h, s, l };
}

export function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 1);
  const lig = clamp(l, 0, 1);
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let rgb;
  if (hue < 60) rgb = [c, x, 0];
  else if (hue < 120) rgb = [x, c, 0];
  else if (hue < 180) rgb = [0, c, x];
  else if (hue < 240) rgb = [0, x, c];
  else if (hue < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return rgbToHex((rgb[0] + m) * 255, (rgb[1] + m) * 255, (rgb[2] + m) * 255);
}

export function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
}

export function mixHex(hexA, hexB, weightB) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const t = clamp(weightB, 0, 1);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export function relativeLuminance(hex) {
  const channels = hexToRgb(hex).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/**
 * Adjusts a color's lightness while keeping its hue/saturation intact until
 * it meets `minRatio` against `backgroundHex`.
 */
export function ensureContrast(fgHex, bgHex, minRatio = 4.5) {
  const cleanFg = normalizeHex(fgHex);
  const cleanBg = normalizeHex(bgHex);
  if (contrastRatio(cleanFg, cleanBg) >= minRatio) return cleanFg;

  const { h, s } = hexToHsl(cleanFg);
  const bgLum = relativeLuminance(cleanBg);
  const moveDarker = bgLum > 0.36;

  let lo = moveDarker ? 0.02 : hexToHsl(cleanFg).l;
  let hi = moveDarker ? hexToHsl(cleanFg).l : 0.98;
  let best = moveDarker ? '#080a0f' : '#f8f9fc';

  for (let i = 0; i < 18; i += 1) {
    const mid = (lo + hi) * 0.5;
    const candidate = hslToHex(h, s, mid);
    if (contrastRatio(candidate, cleanBg) >= minRatio) {
      best = candidate;
      if (moveDarker) lo = mid;
      else hi = mid;
    } else if (moveDarker) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return contrastRatio(best, cleanBg) >= minRatio ? best : (moveDarker ? '#080a0f' : '#ffffff');
}

function pickBestContrast(bgHex, candidates, minRatio = 4.5) {
  for (const candidate of candidates) {
    if (contrastRatio(candidate, bgHex) >= minRatio) return candidate;
  }
  return relativeLuminance(bgHex) > 0.4 ? '#0a0b0e' : '#ffffff';
}

function getColorHuntCompanionHue(h) {
  const hue = ((h % 360) + 360) % 360;
  if (hue < 20 || hue >= 340) return { accentHue: 174, accentSat: 0.58, accentLig: 0.52, secOffset: -12 };
  if (hue < 60) return { accentHue: 214, accentSat: 0.74, accentLig: 0.60, secOffset: -8 };
  if (hue < 115) return { accentHue: 248, accentSat: 0.70, accentLig: 0.65, secOffset: 16 };
  if (hue < 165) return { accentHue: 22, accentSat: 0.76, accentLig: 0.60, secOffset: 12 };
  if (hue < 200) return { accentHue: 18, accentSat: 0.78, accentLig: 0.61, secOffset: 10 };
  if (hue < 252) return { accentHue: 34, accentSat: 0.82, accentLig: 0.61, secOffset: 6 };
  if (hue < 310) return { accentHue: 44, accentSat: 0.78, accentLig: 0.60, secOffset: -10 };
  return { accentHue: 164, accentSat: 0.62, accentLig: 0.55, secOffset: -14 };
}

/**
 * Generates a harmonious 4-color Color Hunt palette `{ primary, secondary, accent, background }`
 * plus all derived semantic UI tokens for light, dark, and mixed surfaces.
 */
export function generateColorHuntPalette(seedInput, mode = 'auto') {
  const seed = normalizeHex(seedInput, '#2260d9');
  const { h, s, l } = hexToHsl(seed);
  const isNeutral = s < 0.09;

  let primaryBase;
  let secondaryBase;
  let accentBase;
  let backgroundBase;

  if (isNeutral) {
    // Editorial slate-monochrome harmony for black, white, or neutral gray selections.
    const neutralHue = 216;
    backgroundBase = l < 0.28 ? '#dce2ec' : '#dfe6f2';
    secondaryBase = l < 0.28 ? '#1c222e' : '#1d283a';
    primaryBase = l > 0.22 && l < 0.58 ? seed : hslToHex(neutralHue, 0.34, 0.40);
    accentBase = '#7a92b8';
  } else {
    const { accentHue, accentSat, accentLig, secOffset } = getColorHuntCompanionHue(h);
    const bgSat = clamp(s * 0.44, 0.18, 0.40);
    backgroundBase = hslToHex(h, bgSat, 0.89);

    const secHue = (h + secOffset + 360) % 360;
    const secSat = clamp(s * 0.62, 0.32, 0.58);
    secondaryBase = hslToHex(secHue, secSat, 0.21);

    const priSat = clamp(s, 0.36, 0.86);
    const priLig = clamp(l, 0.34, 0.52);
    primaryBase = hslToHex(h, priSat, priLig);
    accentBase = hslToHex(accentHue, clamp(accentSat * (0.75 + s * 0.25), 0.48, 0.84), accentLig);
  }

  const lightSurface = backgroundBase;
  const lightSurfaceAlt = mixHex(backgroundBase, primaryBase, 0.12);
  const lightSurfaceSoft = mixHex(backgroundBase, '#ffffff', 0.30);
  const darkBg = mixHex(secondaryBase, '#090b10', 0.16);
  const darkSurface = mixHex(secondaryBase, primaryBase, 0.18);
  const darkCard = mixHex(secondaryBase, primaryBase, 0.10);
  const darkCardHover = mixHex(secondaryBase, primaryBase, 0.26);

  const isFullDarkMode = mode === 'dark';
  const isFullLightMode = mode === 'light';

  const pageSurface = isFullDarkMode ? darkSurface : lightSurface;
  const pageSurfaceAlt = isFullDarkMode ? darkBg : lightSurfaceAlt;
  const pageSurfaceSoft = isFullDarkMode ? darkCard : lightSurfaceSoft;

  const sectionDarkBg = isFullLightMode ? mixHex(backgroundBase, primaryBase, 0.14) : darkBg;
  const sectionDarkSurface = isFullLightMode ? lightSurface : darkSurface;
  const sectionDarkCard = isFullLightMode ? rgba(mixHex(backgroundBase, '#ffffff', 0.52), 0.88) : rgba(darkCard, 0.94);
  const sectionDarkCardHover = isFullLightMode ? mixHex(backgroundBase, '#ffffff', 0.78) : darkCardHover;

  const lightContrastTarget = isFullLightMode ? sectionDarkBg : lightSurfaceAlt;
  const darkContrastTarget = darkSurface;

  const primary = ensureContrast(primaryBase, isFullDarkMode ? darkBg : lightContrastTarget, 4.5);
  const primaryStrong = mixHex(primary, darkBg, 0.18);
  const onPrimary = pickBestContrast(primary, ['#ffffff', '#0a0b0e'], 4.5);

  const inkDark = ensureContrast(mixHex(secondaryBase, '#08090c', 0.55), lightContrastTarget, 10.0);
  const inkMuted = ensureContrast(hslToHex(hexToHsl(secondaryBase).h, isNeutral ? 0.10 : 0.20, 0.36), lightContrastTarget, 4.6);
  const inkSubtle = ensureContrast(hslToHex(hexToHsl(secondaryBase).h, isNeutral ? 0.10 : 0.18, 0.50), lightSurfaceAlt, 3.0);

  const inkLight = ensureContrast(mixHex('#ffffff', backgroundBase, 0.26), darkContrastTarget, 10.0);
  const inkLightMuted = ensureContrast(mixHex(backgroundBase, secondaryBase, 0.28), darkContrastTarget, 4.6);

  const sectionDarkInk = isFullLightMode ? inkDark : inkLight;
  const sectionDarkInkMuted = isFullLightMode ? inkMuted : inkLightMuted;
  const borderDark = isFullLightMode ? rgba(inkDark, 0.18) : rgba(inkLight, 0.20);

  const accentOnDark = ensureContrast(
    ensureContrast(accentBase, darkSurface, 4.6),
    secondaryBase,
    4.6,
  );
  const accentOnLight = isFullDarkMode
    ? accentOnDark
    : ensureContrast(accentBase, lightContrastTarget, 4.6);
  const sectionAccent = isFullLightMode ? accentOnLight : accentOnDark;
  const onSecondary = pickBestContrast(secondaryBase, ['#ffffff', '#0a0b0e'], 7.0);
  const onAccent = pickBestContrast(accentOnDark, ['#080a0f', '#ffffff'], 4.5);

  const pageInk = isFullDarkMode ? inkLight : inkDark;
  const pageInkMuted = isFullDarkMode ? inkLightMuted : inkMuted;
  const pageInkSubtle = isFullDarkMode ? inkLightMuted : inkSubtle;
  const cardLight = isFullDarkMode ? rgba(darkCardHover, 0.86) : rgba(mixHex(backgroundBase, '#ffffff', 0.45), 0.90);
  const cardLightHover = isFullDarkMode ? mixHex(darkCardHover, primaryBase, 0.16) : mixHex(backgroundBase, '#ffffff', 0.72);
  const borderLight = isFullDarkMode ? rgba(inkLight, 0.20) : rgba(inkDark, 0.18);
  const borderLightHover = isFullDarkMode ? rgba(accentOnDark, 0.62) : rgba(primary, 0.54);

  const borderDarkHover = isFullLightMode ? rgba(primary, 0.55) : rgba(accentOnDark, 0.62);
  const briefItemBg = isFullLightMode ? rgba(lightSurfaceSoft, 0.76) : rgba(darkBg, 0.52);
  const backdropBg = rgba(mixHex(secondaryBase, '#04060a', 0.55), 0.76);

  const buttonLightBg = isFullDarkMode ? inkLight : lightSurfaceSoft;
  const buttonLightHover = isFullDarkMode
    ? mixHex(inkLight, accentOnDark, 0.22)
    : mixHex(lightSurfaceSoft, accentOnLight, 0.16);
  const buttonLightFg = pickBestContrast(buttonLightHover, [inkDark, '#0a0b0e', '#ffffff'], 4.5);

  const buttonDarkBg = isFullLightMode ? inkDark : darkBg;
  const buttonDarkHover = primary;
  const buttonDarkFg = pickBestContrast(buttonDarkBg, ['#ffffff', '#0a0b0e'], 7.0);

  return {
    palette: {
      primary,
      secondary: secondaryBase,
      accent: accentOnDark,
      background: backgroundBase,
    },
    tokens: {
      '--scene-color': seed,
      '--ink': seed,
      '--paper': lightSurfaceSoft,
      '--muted': pageInkMuted,
      '--line': borderLight,
      '--theme-primary': primary,
      '--theme-primary-strong': primaryStrong,
      '--theme-on-primary': onPrimary,
      '--theme-secondary': secondaryBase,
      '--theme-on-secondary': onSecondary,
      '--theme-accent': sectionAccent,
      '--theme-accent-on-secondary': accentOnDark,
      '--theme-accent-ink': accentOnLight,
      '--theme-on-accent': onAccent,
      '--theme-accent-soft': rgba(sectionAccent, 0.16),
      '--theme-accent-glow': rgba(sectionAccent, 0.55),
      '--theme-primary-soft': rgba(primary, 0.14),
      '--theme-bg': pageSurface,
      '--theme-bg-alt': pageSurfaceAlt,
      '--theme-bg-soft': pageSurfaceSoft,
      '--theme-ink-dark': pageInk,
      '--theme-ink-muted': pageInkMuted,
      '--theme-ink-subtle': pageInkSubtle,
      '--theme-card-light': cardLight,
      '--theme-card-light-hover': cardLightHover,
      '--theme-border-light': borderLight,
      '--theme-border-light-hover': borderLightHover,
      '--theme-shadow-light': `0 16px 32px -18px ${rgba(secondaryBase, 0.26)}`,
      '--theme-dark-bg': sectionDarkBg,
      '--theme-dark-surface': sectionDarkSurface,
      '--theme-dark-card': sectionDarkCard,
      '--theme-dark-card-hover': sectionDarkCardHover,
      '--theme-media-bg': darkSurface,
      '--theme-media-bg-deep': darkBg,
      '--theme-media-card': rgba(darkCard, 0.92),
      '--theme-media-hover': darkCardHover,
      '--theme-ink-light': sectionDarkInk,
      '--theme-ink-light-muted': sectionDarkInkMuted,
      '--theme-border-dark': borderDark,
      '--theme-border-dark-hover': borderDarkHover,
      '--theme-brief-item': briefItemBg,
      '--theme-backdrop': backdropBg,
      '--theme-shadow-dark': `0 22px 42px -24px ${rgba(darkBg, 0.78)}`,
      '--theme-button-light-bg': buttonLightBg,
      '--theme-button-light-fg': buttonLightFg,
      '--theme-button-light-hover': buttonLightHover,
      '--theme-button-dark-bg': buttonDarkBg,
      '--theme-button-dark-fg': buttonDarkFg,
      '--theme-button-dark-hover': buttonDarkHover,
      '--theme-focus-ring': sectionAccent,
      '--theme-vignette-edge': rgba(darkBg, 0.44),
      '--theme-vignette-mid': rgba(darkSurface, 0.14),
      '--theme-art-scrim-top': rgba(darkBg, 0.46),
      '--theme-art-scrim-bottom': rgba(darkBg, 0.76),
      '--theme-art-scrim-top-hover': rgba(darkBg, 0.54),
      '--theme-art-scrim-bottom-hover': rgba(darkBg, 0.84),
    },
  };
}

let activeSeedHex = '#2260d9';
let themeObserverStarted = false;

export function getActiveThemeMode() {
  if (typeof document === 'undefined') return 'auto';
  const mode = document.documentElement.dataset.theme;
  if (mode === 'dark' || mode === 'light') return mode;
  return 'auto';
}

export function applyColorHuntTheme(seedInput, root = typeof document !== 'undefined' ? document.documentElement : null) {
  activeSeedHex = normalizeHex(seedInput, '#2260d9');
  const mode = getColorHuntModeSafe(root);
  const generated = generateColorHuntPalette(activeSeedHex, mode);
  if (root) {
    for (const [name, value] of Object.entries(generated.tokens)) {
      root.style.setProperty(name, value);
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', generated.tokens['--scene-color']);

    if (!themeObserverStarted && typeof MutationObserver !== 'undefined') {
      themeObserverStarted = true;
      const observer = new MutationObserver(() => {
        const next = generateColorHuntPalette(activeSeedHex, getColorHuntModeSafe(root));
        for (const [name, value] of Object.entries(next.tokens)) {
          root.style.setProperty(name, value);
        }
        if (typeof window !== 'undefined') window.__colorHuntTheme = next;
      });
      observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    }
  }
  if (typeof window !== 'undefined') {
    window.__colorHuntTheme = generated;
  }
  return generated;
}

function getColorHuntModeSafe(root) {
  const mode = root?.dataset?.theme;
  if (mode === 'dark' || mode === 'light') return mode;
  return 'auto';
}
