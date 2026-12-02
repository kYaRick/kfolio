/**
 * Avatar reveal effect. A canvas over the photo renders a theme-aware filter:
 *  - pixel:    gold mosaic in the PixelTryzub style (dark themes); hover reveals the photo
 *  - halftone: newspaper dots (light theme); hover reveals the photo
 *  - frost:    fogged glass (winter); the pointer wipes it, organic frost creeps back,
 *              and an interactive pixel heater thaws the center while leaving a soft icy rim
 * Colours come from the theme's CSS custom properties, so new themes work too.
 * `data-avatar-fx="locked"` keeps the photo encoded (pixel or halftone) with no reveal.
 */

import { animateDogLeap, getWinterOutfit } from './dog-leap';

type Mode = 'pixel' | 'halftone' | 'frost';

const PITCH = 7; // CSS px per mosaic cell (small avatars use a finer grid)
const INTRO_MS = 900;
const FROST_INTRO_MS = 3400;
const BRUSH = 30; // CSS px wipe radius
const REFOG_DELAY_MS = 2500; // pause after last wipe before organic refog starts
const REFOG_REDUCED_DELAY_MS = 12000; // longer pause when motion is reduced
const REFOG_MS = 6500; // duration of organic frost regrowth across wiped glass
const THAW_MS = 1800; // heater defrost duration from bottom-right outward
const REFREEZE_MS = 2600; // refreeze duration when heater is knocked over

const reducedMotion = () =>
  document.documentElement.classList.contains('fx-reduced') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function modeFor(theme: string, locked: boolean): Mode {
  if (theme === 'seasonal-winter' && !locked) return 'frost';
  if (theme === 'hermes-light') return 'halftone';
  return 'pixel';
}

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Draw `img` like `object-fit: cover; object-position: center <posY>`. */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, posY = 0.15) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) * posY;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

/** Average luminance (0..1) per cell of a cols x rows grid. */
function sampleGrid(img: HTMLImageElement, cols: number, rows: number): Float32Array {
  const c = document.createElement('canvas');
  c.width = cols;
  c.height = rows;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high';
  drawCover(ctx, img, cols, rows);
  const data = ctx.getImageData(0, 0, cols, rows).data;
  const out = new Float32Array(cols * rows);
  for (let i = 0; i < out.length; i++) {
    out[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
  }
  return out;
}

/** Contrast stretch between the 2nd and 98th percentile, so faces read on bright backgrounds. */
function stretch(lum: Float32Array): Float32Array {
  const sorted = Float32Array.from(lum).sort();
  const lo = sorted[Math.floor(sorted.length * 0.02)];
  const hi = sorted[Math.floor(sorted.length * 0.98)];
  const span = Math.max(0.05, hi - lo);
  return lum.map((v) => Math.min(1, Math.max(0, (v - lo) / span)));
}

/** Smoothstep: gentle start and gentle finish. */
function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function hash2(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
}

function fbm(x: number, y: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < 3; i++) {
    sum += valueNoise(x * freq, y * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return sum / norm;
}

class AvatarFx {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private mode: Mode = 'pixel';
  private raf = 0;
  private fog: HTMLCanvasElement | null = null;
  /** Frost: alpha = how much of the glass is wiped clear by pointer. */
  private mask: HTMLCanvasElement | null = null;
  /** Offscreen working copy of `mask` combined with organic refog mask. */
  private workMask: HTMLCanvasElement | null = null;
  private introGrid = 48;
  private introMap: Float32Array | null = null;
  private rimMap: Float32Array | null = null;
  private thawMap: Float32Array | null = null;
  private frostAlphaGrid: Float32Array | null = null;
  private introMask: HTMLCanvasElement | null = null;
  private introImg: ImageData | null = null;
  private refogMask: HTMLCanvasElement | null = null;
  private refogImg: ImageData | null = null;
  /** Frost: progress (0..1) of the current organic fog-up. */
  private refog = 0;
  private last: { x: number; y: number } | null = null;
  private lastWipe = 0;
  private introDone = true;
  private heaterOn = false;
  private heaterBusy = false;
  private heaterBtn: HTMLButtonElement | null = null;
  private heaterEmote: HTMLElement | null = null;
  private heaterEmoteTimer = 0;
  private heaterRattleTimer = 0;
  private currentTheme: string;
  private resizeObs: ResizeObserver;
  private readonly locked: boolean;
  private themeObs: MutationObserver;

  constructor(
    private box: HTMLElement,
    private img: HTMLImageElement,
    private canvas: HTMLCanvasElement,
  ) {
    this.ctx = canvas.getContext('2d')!;
    this.locked = box.dataset.avatarFx === 'locked';
    this.currentTheme = document.documentElement.getAttribute('data-theme') || 'hermes-dark';

    const frame = box.closest('.avatar-frame-wrap');
    this.heaterBtn = frame?.querySelector<HTMLButtonElement>('[data-avatar-heater]') ?? null;
    this.heaterEmote = this.heaterBtn?.querySelector<HTMLElement>('[data-heater-emote]') ?? null;
    this.heaterOn = this.heaterBtn?.dataset.state === 'on';

    this.resizeObs = new ResizeObserver(() => this.render(false));
    this.resizeObs.observe(box);
    this.themeObs = new MutationObserver(() => {
      const nextTheme = document.documentElement.getAttribute('data-theme') || 'hermes-dark';
      if (nextTheme === this.currentTheme) return;
      this.currentTheme = nextTheme;
      if (nextTheme !== 'seasonal-winter') {
        this.setHeaterUiState(false);
      }
      this.render(true);
    });
    this.themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    if (!this.locked) {
      box.addEventListener('pointermove', this.onMove);
      box.addEventListener('pointerdown', this.onDown);
      box.addEventListener('pointerup', this.onRelease);
      box.addEventListener('pointercancel', this.onRelease);
      box.addEventListener('pointerleave', this.onRelease);
      box.addEventListener('contextmenu', this.onContextMenu);
      this.heaterBtn?.addEventListener('click', this.onHeaterClick);
      document.addEventListener('kfolio:winter-shake', this.onWinterShake);
    }
    this.render(true);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.heaterEmoteTimer);
    window.clearTimeout(this.heaterRattleTimer);
    document.documentElement.classList.remove('dog-heater-busy');
    this.resizeObs.disconnect();
    this.themeObs.disconnect();
    this.box.removeEventListener('pointermove', this.onMove);
    this.box.removeEventListener('pointerdown', this.onDown);
    this.box.removeEventListener('pointerup', this.onRelease);
    this.box.removeEventListener('pointercancel', this.onRelease);
    this.box.removeEventListener('pointerleave', this.onRelease);
    this.box.removeEventListener('contextmenu', this.onContextMenu);
    this.heaterBtn?.removeEventListener('click', this.onHeaterClick);
    document.removeEventListener('kfolio:winter-shake', this.onWinterShake);
  }

  private get pitch() {
    return this.w < 120 ? 4 : PITCH;
  }

  private setup() {
    const rect = this.box.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(1, Math.round(rect.width));
    this.h = Math.max(1, Math.round(rect.height));
    this.canvas.width = this.w * this.dpr;
    this.canvas.height = this.h * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private setHeaterUiState(on: boolean) {
    this.heaterOn = on;
    if (!this.heaterBtn) return;
    this.heaterBtn.dataset.state = on ? 'on' : 'off';
    this.heaterBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const label = on ? this.heaterBtn.dataset.labelOn : this.heaterBtn.dataset.labelOff;
    if (label) {
      this.heaterBtn.title = label;
      this.heaterBtn.dataset.tooltip = label;
      this.heaterBtn.setAttribute('aria-label', label);
    }
  }

  private showHeaterEmote(on: boolean) {
    if (!this.heaterBtn || !this.heaterEmote) return;
    const text = on ? this.heaterBtn.dataset.emoteOn : this.heaterBtn.dataset.emoteOff;
    if (!text) return;
    window.clearTimeout(this.heaterEmoteTimer);
    this.heaterEmote.textContent = text;
    this.heaterBtn.classList.add('show-emote');
    this.heaterEmoteTimer = window.setTimeout(() => {
      this.heaterBtn?.classList.remove('show-emote');
    }, 1400);
  }

  render(intro: boolean) {
    cancelAnimationFrame(this.raf);
    this.setup();
    this.mode = modeFor(document.documentElement.getAttribute('data-theme') || 'hermes-dark', this.locked);
    this.box.dataset.fx = this.mode;
    this.box.classList.remove('is-revealed', 'fx-hint-peek');
    this.canvas.classList.remove('fx-intro');
    if (!this.locked && !reducedMotion()) {
      void this.box.offsetWidth;
      this.box.classList.add('fx-hint-peek');
    }

    if (this.mode === 'frost') {
      this.fog = this.buildFog();
      this.mask = document.createElement('canvas');
      this.mask.width = this.canvas.width;
      this.mask.height = this.canvas.height;
      this.workMask = document.createElement('canvas');
      this.workMask.width = this.canvas.width;
      this.workMask.height = this.canvas.height;
      this.refog = 0;
      this.ensureFrostMaps();

      if (this.heaterOn) {
        this.introDone = true;
        this.writeFrostGrid((i) => this.rimMap![i]);
        this.compositeLayers(this.introMask, null);
        return;
      }

      if (intro && !reducedMotion()) {
        this.introDone = false;
        const start = performance.now();
        const stepFrost = (now: number) => {
          const t = Math.min(1, (now - start) / FROST_INTRO_MS);
          this.drawFrostIntro(smooth(t));
          if (t < 1) {
            this.raf = requestAnimationFrame(stepFrost);
          } else {
            this.introDone = true;
            this.writeFrostGrid(() => 1);
            this.compositeLayers(null, null);
          }
        };
        this.raf = requestAnimationFrame(stepFrost);
        return;
      }

      this.introDone = true;
      this.writeFrostGrid(() => 1);
      this.compositeLayers(null, null);
      return;
    }

    const draw = this.mode === 'pixel' ? this.drawPixels : this.drawHalftone;
    if (!intro || reducedMotion()) {
      draw(1);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / INTRO_MS);
      draw(easeOut(t));
      if (t < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  /** Mosaic: resolves from big blocks to the fine grid while `p` goes 0..1. */
  private drawPixels = (p: number) => {
    const fine = Math.max(8, Math.floor(this.w / this.pitch));
    const cols = Math.max(4, Math.round(4 + (fine - 4) * p));
    const pitch = this.w / cols;
    const rows = Math.ceil(this.h / pitch);
    const lum = stretch(sampleGrid(this.img, cols, rows));
    const ctx = this.ctx;
    const dim = cssVar('--accent-dim');
    const amber = cssVar('--accent-amber');
    const gold = cssVar('--accent-gold');
    const hot = cssVar('--text-main');

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = cssVar('--bg-base');
    ctx.fillRect(0, 0, this.w, this.h);

    const cell = pitch * 0.8;
    const radius = Math.min(2, cell * 0.22);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const l = lum[r * cols + c];
        if (l < 0.45) {
          ctx.fillStyle = dim;
          ctx.globalAlpha = 0.1 + l * 1.6;
        } else if (l < 0.75) {
          ctx.fillStyle = amber;
          ctx.globalAlpha = 0.55 + (l - 0.45) * 1.5;
        } else if (l < 0.93) {
          ctx.fillStyle = gold;
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = hot;
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.roundRect(c * pitch + (pitch - cell) / 2, r * pitch + (pitch - cell) / 2, cell, cell, radius);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  /** Halftone: darker areas give bigger dots. */
  private drawHalftone = (p: number) => {
    const fine = Math.max(8, Math.floor(this.w / (this.pitch - 1)));
    const cols = Math.max(4, Math.round(4 + (fine - 4) * p));
    const pitch = this.w / cols;
    const rows = Math.ceil(this.h / pitch) + 1;
    const lum = stretch(sampleGrid(this.img, cols, rows));
    const ctx = this.ctx;

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = cssVar('--bg-panel') || '#fff';
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.fillStyle = cssVar('--text-main');
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 ? pitch / 2 : 0;
      for (let c = 0; c < cols; c++) {
        const dark = 1 - lum[r * cols + c];
        const radius = (pitch / 2) * Math.sqrt(dark) * 1.05;
        if (radius < 0.35) continue;
        ctx.beginPath();
        ctx.arc(c * pitch + pitch / 2 + offset, r * pitch + pitch / 2, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = cssVar('--accent-gold');
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };

  /** Fogged glass: blurred photo + frosty haze + condensation droplets. */
  private buildFog(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w * this.dpr;
    c.height = this.h * this.dpr;
    const ctx = c.getContext('2d')!;
    ctx.scale(this.dpr, this.dpr);

    ctx.filter = 'blur(7px) saturate(0.6) brightness(1.15)';
    ctx.save();
    ctx.translate(-10, -10);
    drawCover(ctx, this.img, this.w + 20, this.h + 20);
    ctx.restore();
    ctx.filter = 'none';

    const haze = ctx.createLinearGradient(0, 0, 0, this.h);
    haze.addColorStop(0, 'rgba(224, 242, 254, 0.62)');
    haze.addColorStop(1, 'rgba(186, 230, 253, 0.48)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, this.w, this.h);

    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (let i = 0; i < (this.w * this.h) / 60; i++) {
      ctx.fillRect(rand() * this.w, rand() * this.h, 1, 1);
    }
    for (let i = 0; i < (this.w * this.h) / 2200; i++) {
      const x = rand() * this.w;
      const y = rand() * this.h;
      const r = 0.8 + rand() * 2.6;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  /** Build organic threshold, permanent heated-rim, and heater-thaw maps. */
  private ensureFrostMaps() {
    const size = this.introGrid;
    const total = size * size;

    if (!this.introMask || !this.introImg) {
      const mask = document.createElement('canvas');
      mask.width = size;
      mask.height = size;
      const mctx = mask.getContext('2d')!;
      this.introMask = mask;
      this.introImg = mctx.createImageData(size, size);
    }

    if (!this.refogMask || !this.refogImg) {
      const rmask = document.createElement('canvas');
      rmask.width = size;
      rmask.height = size;
      const rctx = rmask.getContext('2d')!;
      this.refogMask = rmask;
      this.refogImg = rctx.createImageData(size, size);
    }

    if (!this.frostAlphaGrid) {
      this.frostAlphaGrid = new Float32Array(total);
    }

    if (this.introMap && this.rimMap && this.thawMap) return;

    const introMap = new Float32Array(total);
    const rimMap = new Float32Array(total);
    const thawMap = new Float32Array(total);

    for (let y = 0; y < size; y++) {
      const ny = (y / (size - 1)) * 2 - 1;
      for (let x = 0; x < size; x++) {
        const nx = (x / (size - 1)) * 2 - 1;
        const idx = y * size + x;
        const cloud = fbm((x / size) * 4.2 + 3.1, (y / size) * 4.2 + 7.4);

        // Edge chill bias: corners/frame freeze first, center freezes last
        const edgeDist = 0.55 * Math.hypot(nx, ny) + 0.45 * Math.max(Math.abs(nx), Math.abs(ny));
        const edgeChill = 1 - Math.min(1, edgeDist);
        introMap[idx] = Math.min(0.96, Math.max(0.04, 0.62 * cloud + 0.38 * edgeChill));

        // Soft permanent icy rim when heater is ON: crystal-clear center, misty border
        const rimFactor = Math.max(0, Math.min(1, (Math.max(Math.abs(nx), Math.abs(ny)) - 0.58) / 0.42));
        const rimNoise = 0.72 + 0.28 * cloud;
        rimMap[idx] = Math.min(0.88, smooth(rimFactor) * rimNoise * 0.88);

        // Heater thaw spreads organically from bottom-right (+1, +1) across the glass
        const distFromHeater = Math.hypot(nx - 0.92, ny - 0.92) / 2.75;
        thawMap[idx] = Math.min(0.96, Math.max(0.04, 0.7 * distFromHeater + 0.3 * cloud));
      }
    }

    this.introMap = introMap;
    this.rimMap = rimMap;
    this.thawMap = thawMap;
  }

  /** Write a 0..1 frost opacity grid into `this.introMask` and remember `this.frostAlphaGrid`. */
  private writeFrostGrid(alphaFn: (i: number) => number) {
    if (!this.introMask || !this.introImg || !this.frostAlphaGrid) return;
    const data = this.introImg.data;
    for (let i = 0; i < this.frostAlphaGrid.length; i++) {
      const a = Math.min(1, Math.max(0, alphaFn(i)));
      this.frostAlphaGrid[i] = a;
      const idx = i * 4;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = Math.round(a * 255);
    }
    this.introMask.getContext('2d')!.putImageData(this.introImg, 0, 0);
  }

  /** Write organic refog growth (0..1) into `this.refogMask` using `this.introMap`. */
  private writeRefogMask(p: number) {
    if (!this.introMap || !this.refogMask || !this.refogImg) return;
    const data = this.refogImg.data;
    const band = 0.42;
    const baseHaze = smooth(p) * 0.22;
    for (let i = 0; i < this.introMap.length; i++) {
      const h = this.introMap[i];
      const local = Math.min(1, Math.max(0, (p * (1 + band) - h) / band));
      const alpha = Math.min(1, baseHaze + (1 - baseHaze) * smooth(local));
      const idx = i * 4;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = Math.round(alpha * 255);
    }
    this.refogMask.getContext('2d')!.putImageData(this.refogImg, 0, 0);
  }

  /** Composite `this.fog`, optional frost-density mask (`destination-in`), and optional wipe-clear mask (`destination-out`). */
  private compositeLayers(frostMask: HTMLCanvasElement | null, wipeMask: HTMLCanvasElement | null) {
    if (!this.fog) return;
    const ctx = this.ctx;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.drawImage(this.fog, 0, 0, this.w, this.h);
    if (frostMask) {
      ctx.globalCompositeOperation = 'destination-in';
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(frostMask, 0, 0, this.w, this.h);
    }
    if (wipeMask) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(wipeMask, 0, 0, this.w, this.h);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /** Organic gradual frost-up across the glass pane as `p` goes 0..1. */
  private drawFrostIntro(p: number) {
    if (!this.introMap) return;
    const band = 0.44;
    const baseHaze = smooth(p) * 0.28;
    this.writeFrostGrid((i) => {
      const h = this.introMap![i];
      const local = Math.min(1, Math.max(0, (p * (1 + band) - h) / band));
      return Math.min(1, baseHaze + (1 - baseHaze) * smooth(local));
    });
    this.compositeLayers(this.introMask, null);
  }

  /** Toggle heater defrost / refreeze with organic melt from the heater corner. */
  setHeater(on: boolean) {
    if (this.mode !== 'frost' || !this.fog || !this.mask) {
      this.setHeaterUiState(on);
      return;
    }

    cancelAnimationFrame(this.raf);
    this.ensureFrostMaps();
    this.setHeaterUiState(on);

    // Bake any partial refog into `this.mask` before starting transition
    if (this.refog > 0 && this.refogMask) {
      const m = this.mask.getContext('2d')!;
      m.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      m.globalCompositeOperation = 'destination-out';
      m.imageSmoothingEnabled = true;
      m.imageSmoothingQuality = 'high';
      m.drawImage(this.refogMask, 0, 0, this.w, this.h);
      m.globalCompositeOperation = 'source-over';
      this.refog = 0;
    }

    if (on) {
      if (reducedMotion()) {
        this.introDone = true;
        this.mask.getContext('2d')!.clearRect(0, 0, this.mask.width, this.mask.height);
        this.writeFrostGrid((i) => this.rimMap![i]);
        this.compositeLayers(this.introMask, null);
        return;
      }

      const startAlpha = Float32Array.from(this.frostAlphaGrid!);
      const start = performance.now();
      const band = 0.38;
      const stepThaw = (now: number) => {
        const t = Math.min(1, (now - start) / THAW_MS);
        const p = smooth(t);
        this.writeFrostGrid((i) => {
          const local = Math.min(1, Math.max(0, (p * (1 + band) - this.thawMap![i]) / band));
          const melt = smooth(local);
          return startAlpha[i] + (this.rimMap![i] - startAlpha[i]) * melt;
        });
        this.compositeLayers(this.introMask, this.mask);
        if (t < 1) {
          this.raf = requestAnimationFrame(stepThaw);
        } else {
          this.introDone = true;
          this.mask?.getContext('2d')!.clearRect(0, 0, this.mask.width, this.mask.height);
          this.writeFrostGrid((i) => this.rimMap![i]);
          this.compositeLayers(this.introMask, null);
        }
      };
      this.raf = requestAnimationFrame(stepThaw);
      return;
    }

    // Heater turned OFF: refreeze organically back to full frost
    this.mask.getContext('2d')!.clearRect(0, 0, this.mask.width, this.mask.height);
    if (reducedMotion()) {
      this.introDone = true;
      this.writeFrostGrid(() => 1);
      this.compositeLayers(null, null);
      return;
    }

    const startAlpha = Float32Array.from(this.frostAlphaGrid!);
    const start = performance.now();
    const band = 0.44;
    const stepFreeze = (now: number) => {
      const t = Math.min(1, (now - start) / REFREEZE_MS);
      const p = smooth(t);
      this.writeFrostGrid((i) => {
        const local = Math.min(1, Math.max(0, (p * (1 + band) - this.introMap![i]) / band));
        const grow = smooth(local);
        return startAlpha[i] + (1 - startAlpha[i]) * grow;
      });
      this.compositeLayers(this.introMask, null);
      if (t < 1) {
        this.raf = requestAnimationFrame(stepFreeze);
      } else {
        this.introDone = true;
        this.writeFrostGrid(() => 1);
        this.compositeLayers(null, null);
      }
    };
    this.raf = requestAnimationFrame(stepFreeze);
  }

  private onHeaterClick = () => {
    if (this.heaterBusy || this.mode !== 'frost' || !this.heaterBtn) return;
    const nextOn = this.heaterBtn.dataset.state !== 'on';
    const dogOn = document.documentElement.classList.contains('fx-dog-on');
    const cornerSprite = document.querySelector<HTMLElement>('[data-dog-sprite]');
    const cornerRect = cornerSprite?.getBoundingClientRect();
    const heaterRect = this.heaterBtn.getBoundingClientRect();
    const cornerSvg = cornerSprite?.querySelector<SVGElement>('svg') ?? null;

    if (dogOn && !reducedMotion() && cornerRect && cornerRect.width > 0 && heaterRect.width > 0 && cornerSvg) {
      this.heaterBusy = true;
      document.documentElement.classList.add('dog-heater-busy');
      const outfit = getWinterOutfit();
      const targetRect = new DOMRect(
        heaterRect.left - 8,
        heaterRect.top - 10,
        cornerRect.width,
        cornerRect.height,
      );

      animateDogLeap(cornerRect, targetRect, outfit, cornerSvg, () => {
        this.setHeater(nextOn);
        this.showHeaterEmote(nextOn);
        window.setTimeout(() => {
          const returnRect = cornerSprite?.getBoundingClientRect() ?? cornerRect;
          animateDogLeap(targetRect, returnRect, outfit, cornerSvg, () => {
            document.documentElement.classList.remove('dog-heater-busy');
            this.heaterBusy = false;
          });
        }, 200);
      });
      return;
    }

    this.setHeater(nextOn);
    this.showHeaterEmote(nextOn);
  };

  private onWinterShake = () => {
    if (this.mode !== 'frost' || this.heaterBusy) return;
    if (this.heaterBtn && !reducedMotion()) {
      this.heaterBtn.classList.remove('is-rattling');
      void this.heaterBtn.offsetWidth;
      this.heaterBtn.classList.add('is-rattling');
      window.clearTimeout(this.heaterRattleTimer);
      this.heaterRattleTimer = window.setTimeout(() => {
        this.heaterBtn?.classList.remove('is-rattling');
      }, 360);
    }

    if (this.heaterOn) {
      if (Math.random() < 0.65) {
        this.setHeater(false);
        this.showHeaterEmote(false);
      }
    } else if (Math.random() < 0.35) {
      this.setHeater(true);
      this.showHeaterEmote(true);
    }
  };

  private onMove = (e: PointerEvent) => {
    if (this.mode !== 'frost' || !this.mask) return;
    const rect = this.box.getBoundingClientRect();
    const p = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const from = this.last ?? p;
    const m = this.mask.getContext('2d')!;
    m.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (!this.introDone) {
      cancelAnimationFrame(this.raf);
      this.introDone = true;
      // Preserve still-unfrosted glass in `this.mask` so wiping mid-intro never snaps to 100% frost.
      if (this.introMask && !this.heaterOn) {
        m.globalCompositeOperation = 'source-over';
        m.globalAlpha = 1;
        m.fillStyle = '#000';
        m.fillRect(0, 0, this.w, this.h);
        m.globalCompositeOperation = 'destination-out';
        m.imageSmoothingEnabled = true;
        m.imageSmoothingQuality = 'high';
        m.drawImage(this.introMask, 0, 0, this.w, this.h);
        m.globalCompositeOperation = 'source-over';
        this.writeFrostGrid(() => 1);
      }
    }

    // Bake current organic refog mask into `this.mask` so old and new wipes refog together.
    if (this.refog > 0 && this.refogMask) {
      m.globalCompositeOperation = 'destination-out';
      m.imageSmoothingEnabled = true;
      m.imageSmoothingQuality = 'high';
      m.drawImage(this.refogMask, 0, 0, this.w, this.h);
      this.refog = 0;
    }

    m.globalCompositeOperation = 'source-over';
    const dist = Math.hypot(p.x - from.x, p.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / (BRUSH / 3)));
    for (let i = 1; i <= steps; i++) {
      const x = from.x + ((p.x - from.x) * i) / steps;
      const y = from.y + ((p.y - from.y) * i) / steps;
      const g = m.createRadialGradient(x, y, 0, x, y, BRUSH);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.72, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      m.fillStyle = g;
      m.fillRect(x - BRUSH, y - BRUSH, BRUSH * 2, BRUSH * 2);
    }
    this.last = p;
    this.lastWipe = performance.now();
    this.composite();
    this.scheduleRefog();
  };

  /** Frost frame = fog (trimmed by rim when heated) minus the wiped mask. */
  private composite() {
    if (!this.fog || !this.mask) return;
    const frostLayer = this.heaterOn ? this.introMask : null;

    if (this.refog > 0 && this.workMask && this.refogMask) {
      const wctx = this.workMask.getContext('2d')!;
      wctx.setTransform(1, 0, 0, 1, 0, 0);
      wctx.globalCompositeOperation = 'source-over';
      wctx.globalAlpha = 1;
      wctx.clearRect(0, 0, this.workMask.width, this.workMask.height);
      wctx.drawImage(this.mask, 0, 0);
      wctx.globalCompositeOperation = 'destination-out';
      wctx.imageSmoothingEnabled = true;
      wctx.imageSmoothingQuality = 'high';
      wctx.drawImage(this.refogMask, 0, 0, this.workMask.width, this.workMask.height);
      wctx.globalCompositeOperation = 'source-over';
      this.compositeLayers(frostLayer, this.workMask);
      return;
    }

    this.compositeLayers(frostLayer, this.mask);
  }

  private onDown = (e: PointerEvent) => {
    if (this.mode === 'frost') {
      this.onMove(e);
      return;
    }
    if (e.pointerType !== 'mouse') {
      this.box.classList.add('is-revealed');
    }
  };

  private onRelease = () => {
    this.last = null;
    this.box.classList.remove('is-revealed');
  };

  private onContextMenu = (e: MouseEvent) => {
    if (this.mode !== 'frost' && matchMedia('(hover: none)').matches) {
      e.preventDefault();
    }
  };

  /** After the pointer stops, organic frost clouds regrow across the wiped glass. */
  private scheduleRefog() {
    cancelAnimationFrame(this.raf);
    if (this.heaterOn) return;
    const tick = (now: number) => {
      if (this.mode !== 'frost' || !this.mask || this.heaterOn) return;
      const delay = reducedMotion() ? REFOG_REDUCED_DELAY_MS : REFOG_DELAY_MS;
      const idle = now - this.lastWipe - delay;
      if (idle < 0) {
        this.raf = requestAnimationFrame(tick);
        return;
      }
      if (reducedMotion()) {
        this.mask.getContext('2d')!.clearRect(0, 0, this.mask.width, this.mask.height);
        this.refog = 0;
        this.composite();
        return;
      }
      this.refog = Math.min(1, idle / REFOG_MS);
      this.writeRefogMask(smooth(this.refog));
      this.composite();
      if (this.refog < 1) {
        this.raf = requestAnimationFrame(tick);
        return;
      }
      this.mask.getContext('2d')!.clearRect(0, 0, this.mask.width, this.mask.height);
      this.refog = 0;
    };
    this.raf = requestAnimationFrame(tick);
  }
}

let active: AvatarFx[] = [];
let visibility: IntersectionObserver | null = null;

function destroyAll() {
  visibility?.disconnect();
  visibility = null;
  active.forEach((fx) => fx.destroy());
  active = [];
}

async function attach(box: HTMLElement) {
  const img = box.querySelector<HTMLImageElement>('img');
  const canvas = box.querySelector<HTMLCanvasElement>('canvas');
  if (!img || !canvas) return;
  const source = new Image();
  try {
    if (!img.complete) await img.decode();
    source.src = img.currentSrc || img.src;
    await source.decode();
  } catch {
    return;
  }
  if (box.isConnected) active.push(new AvatarFx(box, source, canvas));
}

function init() {
  destroyAll();
  if (document.documentElement.classList.contains('fx-no-avatar')) return;
  const boxes = document.querySelectorAll<HTMLElement>('[data-avatar-fx]');
  if (!('IntersectionObserver' in window)) {
    boxes.forEach((box) => void attach(box));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        void attach(entry.target as HTMLElement);
      }
    },
    { threshold: 0.25 },
  );
  visibility = io;
  boxes.forEach((box) => io.observe(box));
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', destroyAll);
document.addEventListener('kfolio:fx-change', (e) => {
  const key = (e as CustomEvent<{ key: string }>).detail?.key;
  if (key === 'avatar' || key === 'reduced') init();
});

export {};
