/**
 * Winter season decorator, full-width footer snow mountains, & stocking yank/drag controller:
 * - Generates varied multi-scale upward snow drifts (5 distinct archetypes) on header/card/avatar borders.
 * - Renders randomized, slowly growing full-width 3-layer snow mountains below the footer.
 * - Re-randomizes snow caps, badge ornaments, and heater snow mound on yank.
 * - Randomizes stocking colorway once on page load and supports horizontal sliding + pull-down snow yank.
 */

const STOCKING_X_KEY = 'kfolio_stocking_x';
const STOCKING_STYLES = 5;

const isReducedMotion = () =>
  document.documentElement.classList.contains('fx-reduced') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isWinter = () => document.documentElement.getAttribute('data-theme') === 'seasonal-winter';

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function makeDriftMound(
  x0: number,
  x1: number,
  peak: number,
  baseY: number,
  overhang: number,
  rand: () => number,
  multiHump: boolean,
): string {
  const len = x1 - x0;
  const f = (n: number) => n.toFixed(1);

  let topD: string;
  if (multiHump && len > 110) {
    // Broad double/triple-humped drift with asymmetric peaks and a natural saddle
    const p1x = x0 + len * (0.24 + rand() * 0.1);
    const p1y = baseY - peak * (0.8 + rand() * 0.2);
    const dipX = x0 + len * (0.48 + rand() * 0.08);
    const dipY = baseY - peak * (0.48 + rand() * 0.18);
    const p2x = x0 + len * (0.74 + rand() * 0.1);
    const p2y = baseY - peak * (0.65 + rand() * 0.35);
    topD =
      `M${f(x0)},${f(baseY)} ` +
      `C${f(x0 + len * 0.08)},${f(baseY - peak * 0.35)} ${f(p1x - len * 0.1)},${f(p1y)} ${f(p1x)},${f(p1y)} ` +
      `C${f(p1x + len * 0.09)},${f(p1y)} ${f(dipX - len * 0.07)},${f(dipY)} ${f(dipX)},${f(dipY)} ` +
      `C${f(dipX + len * 0.08)},${f(dipY)} ${f(p2x - len * 0.09)},${f(p2y)} ${f(p2x)},${f(p2y)} ` +
      `C${f(p2x + len * 0.1)},${f(p2y)} ${f(x1 - len * 0.07)},${f(baseY - peak * 0.28)} ${f(x1)},${f(baseY)}`;
  } else {
    // Smooth asymmetric single drift
    const peakBias = 0.32 + rand() * 0.36;
    const px = x0 + len * peakBias;
    const py = baseY - peak;
    topD =
      `M${f(x0)},${f(baseY)} ` +
      `C${f(x0 + len * 0.14)},${f(baseY - peak * 0.55)} ${f(px - len * 0.14)},${f(py)} ${f(px)},${f(py)} ` +
      `C${f(px + len * 0.14)},${f(py)} ${f(x1 - len * 0.12)},${f(baseY - peak * 0.48)} ${f(x1)},${f(baseY)}`;
  }

  // Soft snow lip slightly hanging over the border at the center of thicker mounds
  const lipX = x0 + len * (0.38 + rand() * 0.24);
  const lipY = baseY + overhang;
  const fullD = `${topD} Q${f(lipX)},${f(lipY)} ${f(x0)},${f(baseY)} Z`;

  // Lower icy shadow band along the border contact line
  const rimPeakY = baseY - Math.max(1.8, peak * 0.24);
  const rimD =
    `M${f(x0 + 3)},${f(baseY)} ` +
    `Q${f(x0 + len * 0.5)},${f(rimPeakY)} ${f(x1 - 3)},${f(baseY)} ` +
    `Q${f(lipX)},${f(Math.min(17.8, lipY))} ${f(x0 + 3)},${f(baseY)} Z`;

  return (
    `<path d="${fullD}" fill="#f8fafc" fill-opacity="0.94"/>` +
    `<path d="${rimD}" fill="#bae6fd" fill-opacity="0.5"/>`
  );
}

/**
 * Build an organic snow-drift SVG using 5 varied multi-scale archetypes
 * so adjacent cards look distinct (large sweeping heaps vs small quiet mounds).
 */
function buildSnowCapUrl(seed: number, compact = false): string {
  const rand = mulberry32(seed);
  const w = 360;
  const h = 18;
  const baseY = 15;
  const archetype = compact ? Math.floor(rand() * 3) : Math.floor(rand() * 5);
  const parts: string[] = [];

  if (archetype === 0) {
    // Big asymmetric corner heap hugging left or right side
    const leftSide = rand() < 0.5;
    const len = Math.round((compact ? 150 : 175) + rand() * 65);
    const x0 = leftSide ? Math.round(6 + rand() * 18) : Math.round(w - len - 6 - rand() * 18);
    const peak = (compact ? 8.5 : 11.5) + rand() * 2.8;
    parts.push(makeDriftMound(x0, x0 + len, peak, baseY, compact ? 1.5 : 2.3, rand, true));
  } else if (archetype === 1) {
    // One large multi-humped drift + one small distant drift on opposite side
    const bigLeft = rand() < 0.5;
    const bigLen = Math.round(145 + rand() * 55);
    const smallLen = Math.round(48 + rand() * 36);
    const bigX0 = bigLeft ? Math.round(8 + rand() * 22) : Math.round(w - bigLen - 8 - rand() * 22);
    const smallX0 = bigLeft
      ? Math.round(w - smallLen - 10 - rand() * 32)
      : Math.round(10 + rand() * 32);
    parts.push(makeDriftMound(bigX0, bigX0 + bigLen, 10.5 + rand() * 3.2, baseY, 2.2, rand, true));
    parts.push(makeDriftMound(smallX0, smallX0 + smallLen, 4.2 + rand() * 2.5, baseY, 0.9, rand, false));
  } else if (archetype === 2) {
    // Wide wind-swept snow ridge spanning most of the card
    const len = Math.round((compact ? 190 : 225) + rand() * 65);
    const x0 = Math.round((w - len) * (0.25 + rand() * 0.5));
    const peak = (compact ? 7.5 : 10) + rand() * 3.5;
    parts.push(makeDriftMound(x0, x0 + len, peak, baseY, compact ? 1.4 : 2.0, rand, true));
  } else if (archetype === 3) {
    // Quiet minimalist single small/medium drift off-center
    const len = Math.round(75 + rand() * 48);
    const x0 = Math.round(24 + rand() * (w - len - 48));
    parts.push(makeDriftMound(x0, x0 + len, 5.2 + rand() * 3.0, baseY, 1.1, rand, false));
  } else {
    // Uneven twin corner banks (one tall, one low)
    const leftTall = rand() < 0.5;
    const lenL = Math.round(100 + rand() * 45);
    const lenR = Math.round(85 + rand() * 48);
    const peakL = leftTall ? 9.5 + rand() * 3.5 : 4.5 + rand() * 2.4;
    const peakR = leftTall ? 4.5 + rand() * 2.4 : 9.5 + rand() * 3.5;
    parts.push(makeDriftMound(10 + Math.round(rand() * 14), 10 + lenL, peakL, baseY, leftTall ? 2.0 : 1.0, rand, leftTall));
    parts.push(makeDriftMound(w - 10 - lenR - Math.round(rand() * 14), w - 10, peakR, baseY, leftTall ? 1.0 : 2.0, rand, !leftTall));
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${parts.join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Build a full-width 3-layer randomized winter mountain/snowbank silhouette for below the footer. */
function buildSnowMountainsSvg(seed: number): string {
  const rand = mulberry32(seed);
  const w = 1440;
  const h = 96;

  const makeRidge = (minY: number, maxY: number, minPeaks: number, maxPeaks: number) => {
    const peaks = minPeaks + Math.floor(rand() * (maxPeaks - minPeaks + 1));
    const step = w / peaks;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= peaks; i++) {
      const jitter = i === 0 || i === peaks ? 0 : (rand() - 0.5) * step * 0.35;
      const x = Math.round(Math.max(0, Math.min(w, i * step + jitter)));
      const y = i === 0 || i === peaks
        ? Math.round(maxY - rand() * 8)
        : Math.round(minY + rand() * (maxY - minY));
      pts.push({ x, y });
    }
    let d = `M0,${h} L0,${pts[0].y} `;
    for (let i = 0; i < pts.length - 1; i++) {
      const mx = ((pts[i].x + pts[i + 1].x) / 2).toFixed(1);
      const my = ((pts[i].y + pts[i + 1].y) / 2).toFixed(1);
      d += `Q${pts[i].x},${pts[i].y} ${mx},${my} `;
    }
    const last = pts[pts.length - 1];
    d += `L${last.x},${last.y} L${w},${h} Z`;
    return d;
  };

  const backD = makeRidge(10, 48, 6, 9);
  const midD = makeRidge(26, 64, 5, 8);
  const frontD = makeRidge(42, 76, 4, 7);

  const sparkles: string[] = [];
  for (let i = 0; i < 14; i++) {
    const sx = Math.round(40 + rand() * (w - 80));
    const sy = Math.round(54 + rand() * 32);
    sparkles.push(`<circle cx="${sx}" cy="${sy}" r="${rand() < 0.5 ? 1.2 : 1.9}" fill="#ffffff" fill-opacity="0.78"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="winter-mountains-svg" aria-hidden="true">` +
    `<path d="${backD}" fill="#7dd3fc" fill-opacity="0.22"/>` +
    `<path d="${midD}" fill="#bae6fd" fill-opacity="0.48"/>` +
    `<path d="${frontD}" fill="#f0f9ff" fill-opacity="0.93"/>` +
    sparkles.join('') +
    `</svg>`;
}

let snowGrowth = 0.44;
let mountainSeed = (Date.now() ^ 0x51a7) >>> 0;
let settleTimer = 0;
let growthTimer = 0;

function applySnowGrowth() {
  const el = document.querySelector<HTMLElement>('[data-winter-mountains]');
  if (!el) return;
  const val = isReducedMotion() ? 0.74 : Math.min(1, Math.max(0.25, snowGrowth));
  el.style.setProperty('--snow-growth', val.toFixed(3));
}

function renderMountains(regen = false) {
  const el = document.querySelector<HTMLElement>('[data-winter-mountains]');
  if (!el) return;
  if (regen || !el.firstElementChild) {
    mountainSeed = (mountainSeed + 0x9e3779b9) >>> 0;
    el.innerHTML = buildSnowMountainsSvg(mountainSeed);
  }
  applySnowGrowth();
}

export function randomizeWinterDecor(seedOffset = Math.floor(Math.random() * 100_000), smoothSettle = false) {
  if (!isWinter()) return;

  if (smoothSettle && !isReducedMotion()) {
    document.documentElement.classList.add('is-snow-settling');
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      document.documentElement.classList.remove('is-snow-settling');
    }, 180);
  }

  let seed = (Date.now() ^ seedOffset) >>> 0;
  const nextSeed = () => {
    seed = (seed + 0x9e3779b9) >>> 0;
    return seed;
  };

  const header = document.querySelector<HTMLElement>('.site-header');
  if (header) header.style.setProperty('--snow-cap-url', buildSnowCapUrl(nextSeed(), false));

  document.querySelectorAll<HTMLElement>('.card').forEach((card) => {
    card.style.setProperty('--snow-cap-url', buildSnowCapUrl(nextSeed(), false));
  });

  const avatarWrap = document.querySelector<HTMLElement>('.avatar-frame-wrap');
  if (avatarWrap) avatarWrap.style.setProperty('--snow-cap-url', buildSnowCapUrl(nextSeed(), true));

  // Re-roll ornaments across toolset badges (~22% chance, avoiding adjacent duplicate colors)
  const rand = mulberry32(nextSeed());
  const rows = document.querySelectorAll<HTMLElement>('.toolsets-card .tags-wrap');
  const allPlaced: HTMLElement[] = [];

  rows.forEach((row) => {
    let prev = -1;
    row.querySelectorAll<HTMLElement>('.tag[data-tag]').forEach((tag) => {
      if (rand() < 0.22) {
        let color = Math.floor(rand() * 4);
        if (color === prev) color = (color + 1) % 4;
        prev = color;
        tag.setAttribute('data-ornament', String(color));
        allPlaced.push(tag);
      } else {
        tag.removeAttribute('data-ornament');
      }
    });
  });

  if (allPlaced.length < 4) {
    const tags = Array.from(document.querySelectorAll<HTMLElement>('.toolsets-card .tag[data-tag]:not([data-ornament])'));
    while (allPlaced.length < 4 && tags.length > 0) {
      const idx = Math.floor(rand() * tags.length);
      const picked = tags.splice(idx, 1)[0];
      picked.setAttribute('data-ornament', String(Math.floor(rand() * 4)));
      allPlaced.push(picked);
    }
  }

  const mound = document.querySelector<HTMLElement>('[data-heater-snow]');
  if (mound) {
    mound.dataset.flip = rand() < 0.5 ? '1' : '0';
  }

  renderMountains(true);
}

function setStockingX(stocking: HTMLElement, rawX: number, persist = true) {
  const width = stocking.getBoundingClientRect().width || 38;
  const maxX = Math.max(8, window.innerWidth - width - 8);
  const clamped = Math.round(Math.max(8, Math.min(maxX, rawX)));
  stocking.style.setProperty('--stocking-x', `${clamped}px`);
  stocking.setAttribute('data-tooltip-side', clamped < window.innerWidth / 2 ? 'right' : 'left');
  if (persist) {
    try {
      sessionStorage.setItem(STOCKING_X_KEY, String(clamped));
    } catch {
      // Ignore storage failures
    }
  }
}

function pickRandomStockingStyle(stocking: HTMLElement) {
  stocking.dataset.stockingStyle = String(Math.floor(Math.random() * STOCKING_STYLES));
}

let yankTimer = 0;

function triggerWinterShake(stockingBtn: HTMLElement) {
  if (!isReducedMotion()) {
    stockingBtn.classList.remove('is-yanked');
    void stockingBtn.offsetWidth;
    stockingBtn.classList.add('is-yanked');
    window.clearTimeout(yankTimer);
    yankTimer = window.setTimeout(() => {
      stockingBtn.classList.remove('is-yanked');
    }, 580);
  }
  snowGrowth = Math.min(1, snowGrowth + 0.16);
  randomizeWinterDecor(undefined, true);
  document.dispatchEvent(new CustomEvent('kfolio:winter-shake'));
}

function bindStocking() {
  const stocking = document.querySelector<HTMLElement>('[data-winter-stocking]');
  if (!stocking) return;

  let savedX: number | null = null;
  try {
    const raw = sessionStorage.getItem(STOCKING_X_KEY);
    if (raw !== null && !Number.isNaN(Number(raw))) savedX = Number(raw);
  } catch {
    // Ignore storage failures
  }
  setStockingX(stocking, savedX ?? window.innerWidth - 52, false);

  // Randomize stocking colorway once per page load/refresh
  if (!stocking.dataset.stylePicked) {
    stocking.dataset.stylePicked = 'true';
    pickRandomStockingStyle(stocking);
  }

  if (stocking.dataset.bound) return;
  stocking.dataset.bound = 'true';

  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let mode: 'none' | 'slide' | 'pull' = 'none';
  let active = false;
  let pulled = false;
  let suppressNextClick = false;

  stocking.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    active = true;
    mode = 'none';
    pulled = false;
    startX = e.clientX;
    startY = e.clientY;
    origLeft = stocking.getBoundingClientRect().left;
    try {
      stocking.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  });

  stocking.addEventListener('pointermove', (e) => {
    if (!active) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (mode === 'none') {
      if (Math.hypot(dx, dy) < 6) return;
      mode = Math.abs(dx) > Math.abs(dy) ? 'slide' : 'pull';
      if (mode === 'slide') stocking.classList.add('is-dragging');
    }

    if (mode === 'slide') {
      setStockingX(stocking, origLeft + dx, false);
    } else if (mode === 'pull') {
      const pullY = Math.max(0, Math.min(18, dy));
      if (pullY >= 8) pulled = true;
      stocking.style.setProperty('--stocking-pull', `${pullY}px`);
    }
  });

  const endGesture = (commit: boolean) => {
    if (!active) return;
    active = false;
    stocking.classList.remove('is-dragging');
    stocking.style.removeProperty('--stocking-pull');

    if (mode === 'slide') {
      suppressNextClick = true;
      setStockingX(stocking, stocking.getBoundingClientRect().left, true);
    } else if (mode === 'pull' && commit && pulled) {
      suppressNextClick = true;
      triggerWinterShake(stocking);
    }
    mode = 'none';
  };

  stocking.addEventListener('pointerup', () => endGesture(true));
  stocking.addEventListener('pointercancel', () => endGesture(false));

  stocking.addEventListener('click', () => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    triggerWinterShake(stocking);
  });
}

function startSnowGrowthLoop() {
  if (growthTimer) return;
  growthTimer = window.setInterval(() => {
    if (!isWinter() || isReducedMotion() || document.hidden) return;
    if (localStorage.getItem('kfolio_bg_fx') === 'false') return;
    if (document.documentElement.classList.contains('fx-no-winter-decor')) return;
    const level = localStorage.getItem('kfolio_snow_level') || 'normal';
    const step = level === 'light' ? 0.012 : level === 'blizzard' ? 0.042 : 0.022;
    if (snowGrowth < 1) {
      snowGrowth = Math.min(1, snowGrowth + step);
      applySnowGrowth();
    }
  }, 2500);
}

let globalsBound = false;

function initWinterFx() {
  randomizeWinterDecor(undefined, false);
  bindStocking();
  startSnowGrowthLoop();

  if (!globalsBound) {
    globalsBound = true;

    new MutationObserver(() => {
      if (isWinter()) {
        randomizeWinterDecor(undefined, false);
      }
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.addEventListener('resize', () => {
      const stocking = document.querySelector<HTMLElement>('[data-winter-stocking]');
      if (stocking) setStockingX(stocking, stocking.getBoundingClientRect().left, false);
    }, { passive: true });

    document.addEventListener('kfolio:winter-shovel', () => {
      snowGrowth = 0.25;
      renderMountains(true);
    });

    (window as Window & { __winterShuffle?: () => void }).__winterShuffle = () => {
      snowGrowth = Math.min(1, snowGrowth + 0.16);
      randomizeWinterDecor(undefined, true);
    };
  }
}

initWinterFx();
document.addEventListener('astro:page-load', initWinterFx);
