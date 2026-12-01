const DOG_OUTFIT_KEY = 'kfolio_dog_winter_outfit';

const isReducedMotion = () =>
  document.documentElement.classList.contains('fx-reduced') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function getWinterOutfit(): string {
  try {
    return sessionStorage.getItem(DOG_OUTFIT_KEY) || 'hat-socks';
  } catch {
    return 'hat-socks';
  }
}

function animateDogLeap(
  fromRect: DOMRect,
  toRect: DOMRect,
  outfit: string,
  templateSvg: SVGElement | null,
  onDone: () => void,
) {
  if (!templateSvg || fromRect.width <= 0 || toRect.width <= 0) {
    onDone();
    return;
  }

  const courier = document.createElement('div');
  courier.className = 'wizard-dog-courier';
  courier.setAttribute('data-winter-outfit', outfit);

  const dx = toRect.left - fromRect.left;
  const dy = toRect.top - fromRect.top;
  courier.setAttribute('data-dir', dx >= 0 ? '1' : '-1');
  courier.style.left = `${fromRect.left}px`;
  courier.style.top = `${fromRect.top}px`;
  courier.style.width = `${fromRect.width}px`;
  courier.style.height = `${fromRect.height}px`;

  const clone = templateSvg.cloneNode(true) as SVGElement;
  clone.setAttribute('width', String(Math.round(fromRect.width)));
  clone.setAttribute('height', String(Math.round(fromRect.height)));
  courier.appendChild(clone);
  document.body.appendChild(courier);

  const mx = dx * 0.5;
  const my = Math.min(0, dy) - 68;

  const anim = courier.animate(
    [
      { transform: 'translate(0px, 0px) scale(1)' },
      { transform: `translate(${mx}px, ${my}px) scale(1.16)`, offset: 0.48 },
      { transform: `translate(${dx}px, ${dy}px) scale(1)` },
    ],
    {
      duration: 440,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    },
  );

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    courier.remove();
    onDone();
  };
  anim.addEventListener('finish', finish, { once: true });
  anim.addEventListener('cancel', finish, { once: true });
  window.setTimeout(finish, 520);
}

function setupWizardDog() {
  const modal = document.getElementById('modal-print-wizard');
  const stage = document.getElementById('wizard-dog-stage');
  const runner = document.getElementById('wizard-dog-runner');
  const sprite = document.getElementById('wizard-dog-sprite');
  const speech = document.getElementById('wizard-dog-speech');
  const emote = document.getElementById('wizard-dog-emote');
  if (!modal || !stage || !runner || !sprite || !speech || !emote) return;

  let currentX = 18;
  let walkTimer: number | undefined;
  let emoteTimer: number | undefined;

  const syncOutfit = () => {
    const outfit = getWinterOutfit();
    stage.setAttribute('data-winter-outfit', outfit);
    return outfit;
  };
  syncOutfit();

  const showEmote = (symbol: string) => {
    clearTimeout(emoteTimer);
    emote.textContent = symbol;
    runner.classList.add('show-emote');
    emoteTimer = window.setTimeout(() => {
      runner.classList.remove('show-emote');
    }, 1600);
  };

  const trotTo = (targetPct: number, animAfter: 'idle' | 'speak' = 'speak', symbol?: string) => {
    clearTimeout(walkTimer);
    const clamped = Math.max(6, Math.min(86, targetPct));
    const dir = clamped >= currentX ? 1 : -1;
    currentX = clamped;

    runner.style.setProperty('--wiz-dog-x', `${clamped}%`);
    sprite.setAttribute('data-dir', String(dir));
    sprite.setAttribute('data-anim', 'walk');

    walkTimer = window.setTimeout(() => {
      sprite.setAttribute('data-anim', animAfter);
      if (symbol) showEmote(symbol);
      if (animAfter !== 'idle') {
        walkTimer = window.setTimeout(() => {
          sprite.setAttribute('data-anim', 'idle');
        }, 650);
      }
    }, 460);
  };

  const setSpeech = (text: string) => {
    speech.textContent = text;
  };

  const handleOpen = () => {
    const outfit = syncOutfit();
    clearTimeout(walkTimer);
    currentX = 18;
    runner.style.setProperty('--wiz-dog-x', '18%');
    sprite.setAttribute('data-dir', '1');
    sprite.setAttribute('data-anim', 'idle');
    setSpeech(modal.getAttribute('data-dog-greeting') || '');

    const cornerSprite = document.querySelector<HTMLElement>('[data-dog-sprite]');
    const cornerRect = cornerSprite?.getBoundingClientRect();
    const dogOn = document.documentElement.classList.contains('fx-dog-on');

    document.documentElement.classList.add('wizard-dog-docked');

    if (dogOn && !isReducedMotion() && cornerRect && cornerRect.width > 0) {
      runner.style.opacity = '0';
      requestAnimationFrame(() => {
        const wizardRect = sprite.getBoundingClientRect();
        const svgEl = sprite.querySelector('svg');
        animateDogLeap(cornerRect, wizardRect, outfit, svgEl, () => {
          runner.style.opacity = '1';
          sprite.setAttribute('data-anim', 'speak');
          showEmote('PDF!');
          window.setTimeout(() => {
            sprite.setAttribute('data-anim', 'idle');
          }, 550);
        });
      });
    } else {
      runner.style.opacity = '1';
      if (dogOn) showEmote('PDF!');
    }
  };

  const handleClose = () => {
    const outfit = syncOutfit();
    const wizardRect = sprite.getBoundingClientRect();
    const svgEl = sprite.querySelector('svg');
    const dogOn = document.documentElement.classList.contains('fx-dog-on');

    requestAnimationFrame(() => {
      const cornerSprite = document.querySelector<HTMLElement>('[data-dog-sprite]');
      const cornerRect = cornerSprite?.getBoundingClientRect();
      if (dogOn && !isReducedMotion() && wizardRect.width > 0 && cornerRect && cornerRect.width > 0) {
        animateDogLeap(wizardRect, cornerRect, outfit, svgEl, () => {
          document.documentElement.classList.remove('wizard-dog-docked');
        });
      } else {
        document.documentElement.classList.remove('wizard-dog-docked');
      }
    });
  };

  if (!modal.dataset.dogBound) {
    modal.dataset.dogBound = 'true';

    modal.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      const presetCard = target?.closest<HTMLElement>('[data-preset-card]');
      if (presetCard) {
        const preset = presetCard.getAttribute('data-preset-card') || 'business';
        if (preset === 'business') {
          setSpeech(modal.getAttribute('data-dog-business') || '');
          trotTo(20, 'speak', 'PRO');
        } else if (preset === 'compact') {
          setSpeech(modal.getAttribute('data-dog-compact') || '');
          trotTo(54, 'speak', 'ATS');
        } else if (preset === 'full') {
          setSpeech(modal.getAttribute('data-dog-full') || '');
          trotTo(38, 'speak', 'HA!');
        } else if (preset === 'advanced') {
          setSpeech(modal.getAttribute('data-dog-advanced') || '');
          trotTo(82, 'speak', 'CFG');
        }
        return;
      }

      if (target?.closest('#wizard-dog-sprite')) {
        trotTo(Math.round(12 + Math.random() * 70), 'speak', 'WOOF');
      }
    });

    modal.addEventListener('change', (e) => {
      const input = e.target as HTMLInputElement | null;
      if (!input || input.type !== 'checkbox') return;
      const checks = Array.from(modal.querySelectorAll<HTMLInputElement>('#wizard-advanced-panel input[type="checkbox"]'));
      const idx = checks.indexOf(input);
      const itemLabel = input.closest('label')?.querySelector('span')?.textContent?.trim() || '';
      const tmpl = input.checked
        ? (modal.getAttribute('data-dog-check-on') || 'Checked {item}')
        : (modal.getAttribute('data-dog-check-off') || 'Unchecked {item}');
      setSpeech(tmpl.replace('{item}', itemLabel));
      const targetPct = checks.length > 1 ? 10 + Math.round((idx / (checks.length - 1)) * 74) : 50;
      trotTo(targetPct, 'speak', input.checked ? '✓' : '×');
    });
  }

  if (!(window as unknown as Record<string, unknown>).__wizardDogEventBound) {
    (window as unknown as Record<string, unknown>).__wizardDogEventBound = true;
    document.addEventListener('kfolio:wizard-open', () => {
      const fn = (window as unknown as Record<string, unknown>).__wizardDogOpen as (() => void) | undefined;
      fn?.();
    });
    document.addEventListener('kfolio:wizard-close', () => {
      const fn = (window as unknown as Record<string, unknown>).__wizardDogClose as (() => void) | undefined;
      fn?.();
    });
  }

  (window as unknown as Record<string, unknown>).__wizardDogOpen = handleOpen;
  (window as unknown as Record<string, unknown>).__wizardDogClose = handleClose;
}

setupWizardDog();
document.addEventListener('astro:page-load', setupWizardDog);
