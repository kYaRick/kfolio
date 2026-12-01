export {};

interface CmdItem {
  id: string;
  group: string;
  label: string;
  keywords?: string;
  shortcut?: string;
  action?: 'nav' | 'lang' | 'theme' | 'print' | 'ai-brief' | 'copy-email' | 'reading-mode' | 'toggle-dog' | 'external';
  href?: string;
  value?: string;
}

declare global {
  interface Window {
    __copyAiBrief?: () => Promise<boolean>;
    __showToast?: (message: string) => void;
    __setTheme?: (theme: string) => void;
    __fxGet?: (key: string) => boolean;
    __fxSet?: (key: string, on: boolean) => void;
  }
}

function initCommandPalette() {
  const modal = document.getElementById('modal-cmdk');
  const input = document.getElementById('cmdk-input') as HTMLInputElement | null;
  const listEl = document.getElementById('cmdk-list');
  if (!modal || !input || !listEl) return;

  const rawJson = modal.getAttribute('data-commands') || '[]';
  const emptyText = modal.getAttribute('data-empty') || 'No matching commands found.';
  let commands: CmdItem[] = [];
  try {
    commands = JSON.parse(rawJson) as CmdItem[];
  } catch {
    commands = [];
  }

  let filtered: CmdItem[] = [...commands];
  let activeIdx = 0;

  const closePalette = () => {
    modal.classList.remove('open');
  };

  const openPalette = () => {
    modal.classList.add('open');
    input.value = '';
    filtered = [...commands];
    activeIdx = 0;
    renderList();
    requestAnimationFrame(() => input.focus());
  };

  const executeItem = async (item: CmdItem) => {
    closePalette();
    switch (item.action) {
      case 'nav':
      case 'lang':
        if (item.action === 'lang' && item.value) {
          localStorage.setItem('kfolio_lang', item.value);
        }
        if (item.href) {
          window.location.href = item.href;
        }
        break;
      case 'external':
        if (item.href) {
          window.open(item.href, '_blank', 'noopener,noreferrer');
        }
        break;
      case 'theme':
        if (item.value) {
          const btn = document.querySelector<HTMLElement>(`.settings-theme-pill[data-theme="${item.value}"]`);
          if (btn) btn.click();
        }
        break;
      case 'print':
        if (document.body.classList.contains('page-cv')) {
          document.getElementById('btn-export-pdf')?.click();
        } else {
          const cvUrl = document.body.getAttribute('data-cv-url');
          if (cvUrl) {
            window.location.href = `${cvUrl}?export=1`;
          }
        }
        break;
      case 'ai-brief':
        if (typeof window.__copyAiBrief === 'function') {
          await window.__copyAiBrief();
        }
        break;
      case 'copy-email':
        if (item.value) {
          try {
            await navigator.clipboard.writeText(item.value);
            window.__showToast?.(modal.getAttribute('data-copied-toast') || 'Copied');
          } catch {
            // clipboard unavailable
          }
        }
        break;
      case 'reading-mode':
        document.getElementById('btn-toggle-reading-mode')?.click();
        break;
      case 'toggle-dog': {
        if (typeof window.__fxGet === 'function' && typeof window.__fxSet === 'function') {
          const next = !window.__fxGet('dog');
          window.__fxSet('dog', next);
          const inputToggle = document.querySelector<HTMLInputElement>('[data-fx-toggle="dog"]');
          if (inputToggle) inputToggle.checked = next;
        }
        break;
      }
    }
  };

  const renderList = () => {
    listEl.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cmdk-empty';
      empty.textContent = emptyText;
      listEl.appendChild(empty);
      return;
    }

    let lastGroup = '';
    filtered.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        const grp = document.createElement('div');
        grp.className = 'cmdk-group-label';
        grp.textContent = item.group;
        listEl.appendChild(grp);
      }

      const row = document.createElement('button');
      row.type = 'button';
      row.className = `cmdk-item${idx === activeIdx ? ' active' : ''}`;
      row.setAttribute('data-cmdk-idx', String(idx));

      const left = document.createElement('span');
      left.className = 'cmdk-item-label';
      left.textContent = item.label;
      row.appendChild(left);

      if (item.shortcut) {
        const kbd = document.createElement('kbd');
        kbd.className = 'cmdk-kbd';
        kbd.textContent = item.shortcut;
        row.appendChild(kbd);
      }

      row.addEventListener('mouseenter', () => {
        activeIdx = idx;
        listEl.querySelectorAll('.cmdk-item').forEach((el, i) => {
          el.classList.toggle('active', i === activeIdx);
        });
      });

      row.addEventListener('click', () => {
        void executeItem(item);
      });

      listEl.appendChild(row);
    });

    const activeRow = listEl.querySelector<HTMLElement>('.cmdk-item.active');
    activeRow?.scrollIntoView({ block: 'nearest' });
  };

  if (!input.dataset.bound) {
    input.dataset.bound = 'true';
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = q
        ? commands.filter((c) => {
            const hay = `${c.label} ${c.group} ${c.keywords ?? ''}`.toLowerCase();
            return hay.includes(q);
          })
        : [...commands];
      activeIdx = 0;
      renderList();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length > 0) {
          activeIdx = (activeIdx + 1) % filtered.length;
          renderList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length > 0) {
          activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
          renderList();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = filtered[activeIdx];
        if (chosen) void executeItem(chosen);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      }
    });
  }

  if (!modal.dataset.bound) {
    modal.dataset.bound = 'true';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePalette();
    });
  }

  // Expose open helper once on window for global delegated click/hotkey handlers
  (window as unknown as Record<string, unknown>).__openCmdk = openPalette;
  (window as unknown as Record<string, unknown>).__closeCmdk = closePalette;
}

if (!(window as unknown as Record<string, unknown>).__cmdkGlobalBound) {
  (window as unknown as Record<string, unknown>).__cmdkGlobalBound = true;

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('#btn-open-cmdk')) {
      const fn = (window as unknown as Record<string, unknown>).__openCmdk as (() => void) | undefined;
      fn?.();
    } else if (target?.closest('#close-cmdk-btn')) {
      const fn = (window as unknown as Record<string, unknown>).__closeCmdk as (() => void) | undefined;
      fn?.();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const modal = document.getElementById('modal-cmdk');
      if (modal?.classList.contains('open')) {
        const fn = (window as unknown as Record<string, unknown>).__closeCmdk as (() => void) | undefined;
        fn?.();
      } else {
        const fn = (window as unknown as Record<string, unknown>).__openCmdk as (() => void) | undefined;
        fn?.();
      }
    } else if (e.key === 'Escape') {
      const fn = (window as unknown as Record<string, unknown>).__closeCmdk as (() => void) | undefined;
      fn?.();
    }
  });
}

initCommandPalette();
document.addEventListener('astro:page-load', initCommandPalette);
