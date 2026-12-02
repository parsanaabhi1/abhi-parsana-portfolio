import { THEME } from './config.js';
import { clamp, smoothstep } from './kit.js';
import { applyColorHuntTheme } from './colorHuntTheme.js';

function hsvToRgb(h, s, v) {
  const chroma = v * s;
  const x = chroma * (1 - Math.abs((h / 60) % 2 - 1));
  const m = v - chroma;
  let rgb;
  if (h < 60) rgb = [chroma, x, 0];
  else if (h < 120) rgb = [x, chroma, 0];
  else if (h < 180) rgb = [0, chroma, x];
  else if (h < 240) rgb = [0, x, chroma];
  else if (h < 300) rgb = [x, 0, chroma];
  else rgb = [chroma, 0, x];
  return rgb.map((value) => Math.round((value + m) * 255));
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function hexToHsv(hex) {
  const number = parseInt(hex.slice(1), 16);
  const r = ((number >> 16) & 255) / 255;
  const g = ((number >> 8) & 255) / 255;
  const b = (number & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === r) h = 60 * (((g - b) / delta) % 6);
    else if (max === g) h = 60 * ((b - r) / delta + 2);
    else h = 60 * ((r - g) / delta + 4);
  }
  if (h < 0) h += 360;
  return { h, s: max ? delta / max : 0, v: max };
}

function readStoredColor(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return /^#[0-9a-f]{6}$/i.test(value || '') ? value : fallback;
  } catch {
    return fallback;
  }
}

function contrastTextFor(hex) {
  const value = parseInt(hex.slice(1), 16);
  const channels = [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > 0.48 ? '#101010' : '#ffffff';
}

function storeColor(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage can be disabled by browser privacy settings. */ }
}

function removeStoredColor(key) {
  try { localStorage.removeItem(key); } catch { /* Storage can be disabled by browser privacy settings. */ }
}

function createColorEditor(onColor, onTextColor) {
  const root = document.documentElement;
  const editor = document.createElement('div');
  editor.id = 'bg-editor';
  editor.innerHTML = `
    <button class="bg-toggle" type="button" aria-expanded="false">BG&nbsp; COLOR</button>
    <div class="bg-panel" aria-label="Background and text color controls">
      <canvas class="sv" width="182" height="132" aria-label="Choose background color saturation and brightness"></canvas>
      <canvas class="hue" width="182" height="12" aria-label="Choose background color hue"></canvas>
      <div class="row"><span class="chip" aria-hidden="true"></span><input class="hex" aria-label="Background hex color" spellcheck="false" maxlength="7"></div>
      <div class="dots" aria-label="Background presets"></div>
      <div class="text-row"><label for="hud-text-color">TEXT COLOR</label><input id="hud-text-color" class="text-color" type="color" value="#ffffff" aria-label="Choose interface text color"><span class="text-hex">#ffffff</span></div>
      <button class="reset" type="button">RESET COLORS</button>
    </div>`;
  document.body.appendChild(editor);

  const panel = editor.querySelector('.bg-panel');
  const sv = editor.querySelector('.sv');
  const svContext = sv.getContext('2d');
  const hueCanvas = editor.querySelector('.hue');
  const hueContext = hueCanvas.getContext('2d');
  const chip = editor.querySelector('.chip');
  const hexInput = editor.querySelector('.hex');
  const presets = editor.querySelector('.dots');
  const textInput = editor.querySelector('.text-color');
  const textHex = editor.querySelector('.text-hex');
  const state = { h: 220, s: 1, v: 0.85 };
  const textColorKey = 'abhi-portfolio-hud-text-v1';
  let manualTextColor = Boolean(readStoredColor(textColorKey, '')); 

  function paintHue() {
    const gradient = hueContext.createLinearGradient(0, 0, hueCanvas.width, 0);
    for (let step = 0; step <= 6; step += 1) {
      const [r, g, b] = hsvToRgb(step * 60, 1, 1);
      gradient.addColorStop(step / 6, `rgb(${r}, ${g}, ${b})`);
    }
    hueContext.fillStyle = gradient;
    hueContext.fillRect(0, 0, hueCanvas.width, hueCanvas.height);
    hueContext.fillStyle = '#fff';
    hueContext.fillRect(Math.round((state.h / 360) * (hueCanvas.width - 3)), 0, 3, hueCanvas.height);
  }

  function paintSaturationValue() {
    const [r, g, b] = hsvToRgb(state.h, 1, 1);
    svContext.fillStyle = `rgb(${r}, ${g}, ${b})`;
    svContext.fillRect(0, 0, sv.width, sv.height);
    let gradient = svContext.createLinearGradient(0, 0, sv.width, 0);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    svContext.fillStyle = gradient;
    svContext.fillRect(0, 0, sv.width, sv.height);
    gradient = svContext.createLinearGradient(0, 0, 0, sv.height);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, '#000');
    svContext.fillStyle = gradient;
    svContext.fillRect(0, 0, sv.width, sv.height);
    svContext.strokeStyle = '#fff';
    svContext.lineWidth = 2;
    svContext.beginPath();
    svContext.arc(state.s * sv.width, (1 - state.v) * sv.height, 5, 0, Math.PI * 2);
    svContext.stroke();
  }

  function applyBackground(hex, persist = true) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    const stage = document.querySelector('#stage');
    const canvas = stage?.querySelector('canvas');
    // Keep the scene background, page fallback, and full Color Hunt palette in sync.
    // --hud-text-color stays independent when the user chooses a custom text color.
    applyColorHuntTheme(hex, root);
    document.body.style.setProperty('background-color', hex, 'important');
    if (stage) stage.style.setProperty('background-color', hex, 'important');
    if (canvas) canvas.style.setProperty('background-color', hex, 'important');
    onColor(hex);
    if (!manualTextColor) applyTextColor(contrastTextFor(hex), false);
    chip.style.background = hex;
    presets.querySelectorAll('.dot').forEach((button) => button.setAttribute('aria-pressed', String(button.title.toLowerCase() === hex.toLowerCase())));
    if (document.activeElement !== hexInput) hexInput.value = hex;
    if (persist) storeColor(THEME.storageKey, hex);
  }

  function applyTextColor(hex, persist = true) {
    root.style.setProperty('--hud-text-color', hex);
    onTextColor(hex);
    document.querySelector('.hud')?.style.setProperty('color', hex, 'important');
    textInput.value = hex;
    textHex.textContent = hex.toLowerCase();
    if (persist) storeColor(textColorKey, hex);
  }

  function setBackground(hex, persist = true) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    Object.assign(state, hexToHsv(hex));
    paintHue();
    paintSaturationValue();
    applyBackground(hex.toLowerCase(), persist);
  }

  function startDrag(canvas, update) {
    const move = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      update(x, y);
    };
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      move(event);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (event.buttons) move(event);
    });
  }

  startDrag(sv, (x, y) => {
    state.s = clamp(x, 0, 1);
    state.v = 1 - clamp(y, 0, 1);
    paintSaturationValue();
    const [r, g, b] = hsvToRgb(state.h, state.s, state.v);
    applyBackground(rgbToHex(r, g, b));
  });

  startDrag(hueCanvas, (x) => {
    state.h = clamp(x * 360, 0, 359.9);
    paintHue();
    paintSaturationValue();
    const [r, g, b] = hsvToRgb(state.h, state.s, state.v);
    applyBackground(rgbToHex(r, g, b));
  });

  hexInput.addEventListener('change', () => {
    const hex = hexInput.value.trim();
    if (/^#[0-9a-f]{6}$/i.test(hex)) setBackground(hex);
    else hexInput.value = readStoredColor(THEME.storageKey, THEME.ink);
  });

  for (const color of THEME.presets) {
    const button = document.createElement('button');
    button.className = 'dot';
    button.type = 'button';
    button.style.background = color;
    button.title = color;
    button.setAttribute('aria-label', `Set background color ${color}`);
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => setBackground(color));
    presets.appendChild(button);
  }

  textInput.addEventListener('input', () => {
    manualTextColor = true;
    applyTextColor(textInput.value);
  });
  editor.querySelector('.reset').addEventListener('click', () => {
    removeStoredColor(THEME.storageKey);
    removeStoredColor(textColorKey);
    manualTextColor = false;
    setBackground(THEME.ink, false);
    applyTextColor('#ffffff', false);
  });

  const toggle = editor.querySelector('.bg-toggle');
  toggle.addEventListener('click', () => {
    const isOpen = editor.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  paintHue();
  const startingBackground = readStoredColor(THEME.storageKey, THEME.ink);
  setBackground(startingBackground, false);
  applyTextColor(manualTextColor ? readStoredColor(textColorKey, '#ffffff') : contrastTextFor(startingBackground), false);
}

export function createHud({ onColor, onTextColor, onScrollCue, onInfo, onRestart }) {
  const hud = document.querySelector('.hud');
  const intro = document.querySelector('.intro');
  createColorEditor(onColor, onTextColor);
  document.querySelector('#journey-next').addEventListener('click', onScrollCue);
  document.querySelector('#info-link').addEventListener('click', onInfo);
  document.querySelector('#restart-link').addEventListener('click', onRestart);

  return {
    update(progress) {
      const fade = smoothstep(progress, 0.94, 1);
      hud.style.opacity = String(1 - fade);
      hud.setAttribute('aria-hidden', String(fade === 1));
      hud.inert = fade === 1;
      intro.style.opacity = String(1 - clamp(progress / 0.09, 0, 1));
      document.documentElement.style.setProperty('--cover-progress', String(clamp(progress, 0, 1)));
      document.documentElement.dataset.phase = progress >= 0.999 ? 'title' : progress > 0.82 ? 'approach' : 'journey';
    },
  };
}
