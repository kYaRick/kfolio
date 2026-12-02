export const DOG_OUTFIT_KEY = 'kfolio_dog_winter_outfit';

export function getWinterOutfit(): string {
  try {
    return sessionStorage.getItem(DOG_OUTFIT_KEY) || 'hat-socks';
  } catch {
    return 'hat-socks';
  }
}

export function animateDogLeap(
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
  courier.className = 'wizard-dog-courier dog-leap-courier';
  courier.setAttribute('data-winter-outfit', outfit);

  const dx = toRect.left - fromRect.left;
  const dy = toRect.top - fromRect.top;
  courier.setAttribute('data-dir', dx >= 0 ? '1' : '-1');
  courier.style.left = `${fromRect.left}px`;
  courier.style.top = `${fromRect.top}px`;
  courier.style.width = `${fromRect.width}px`;
  courier.style.height = `${fromRect.height}px`;

  const clone = templateSvg.cloneNode(true) as SVGElement;
  clone.classList.add('wizard-dog-svg');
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
