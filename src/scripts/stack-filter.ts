const ALIASES: Record<string, string[]> = {
  'c# / .net 8-10': ['.net', 'c#', 'wpf', 'avaloniaui', 'maui', 'blazor'],
  '.net': ['c# / .net 8-10', '.net', 'wpf', 'avaloniaui', 'maui'],
  'avaloniaui (ursa)': ['avaloniaui'],
  'vue3 (options api)': ['vue3'],
  'pwsh / bash': ['pwsh', 'powershell', 'bash', 'git bash'],
  'powershell': ['pwsh / bash', 'pwsh', 'powershell'],
  'pwsh': ['pwsh / bash', 'powershell', 'pwsh'],
  'bash': ['pwsh / bash', 'git bash', 'bash'],
  'greenpak designer (cmic)': ['greenpak', 'greenpak (cmic)'],
  'greenpak (cmic)': ['greenpak', 'greenpak designer (cmic)'],
  'greenpak': ['greenpak (cmic)', 'greenpak designer (cmic)'],
  'git / ci/cd': ['git', 'ci/cd', 'gitlab', 'git bash'],
  'linux': ['linux', 'linux server admin', 'адміністрування linux-серверів', 'wsl'],
  'linux server admin': ['linux', 'devops', 'caddy', 'zerotier', 'netbird'],
  'адміністрування linux-серверів': ['linux', 'devops', 'caddy', 'zerotier', 'netbird'],
  'caddy (reverse proxy)': ['caddy'],
  'windows 11': ['windows', 'wsl', 'windows server'],
  'windows server': ['windows server', 'system administration'],
  'hyper-v': ['hyper-v', 'virtualization'],
  'proxmox ve': ['virtualization', 'linux'],
  'docker': ['virtualization', 'devops'],
  'claude': ['gpt', 'llm', 'ai'],
  'openai / gpt': ['gpt', 'llm', 'ai'],
  'gemini': ['gemini', 'llm', 'ai'],
  'llama': ['codellama', 'llm', 'ai'],
};

function expandTerms(rawTag: string): string[] {
  const norm = rawTag.trim().toLowerCase();
  const extra = ALIASES[norm] ?? [];
  // Also include first token before parenthesis or slash
  const base = norm.split(/[/(]/)[0]?.trim();
  const terms = new Set([norm, ...extra]);
  if (base && base.length >= 2) terms.add(base);
  return Array.from(terms);
}

function setupStackFilter() {
  const expSection = document.querySelector('.experience-card');
  const filterBar = document.getElementById('stack-filter-bar');
  const filterTagLabel = document.getElementById('stack-filter-tag');
  const filterCountLabel = document.getElementById('stack-filter-count');
  const clearBtn = document.getElementById('btn-clear-stack-filter');

  if (!expSection || !filterBar || !filterTagLabel || !filterCountLabel || !clearBtn) return;

  const jobs = Array.from(expSection.querySelectorAll<HTMLDetailsElement>('.job-collapsible'));
  const allTags = Array.from(document.querySelectorAll<HTMLElement>('.toolsets-card .tag[data-tag], .experience-card .tag[data-tag]'));

  let activeTag: string | null = null;
  let savedOpenStates: boolean[] = [];

  const applyFilter = (tag: string | null, fromToolsets = false) => {
    if (tag === activeTag) {
      tag = null;
    }

    if (tag && activeTag === null) {
      savedOpenStates = jobs.map((j) => j.open);
    }

    activeTag = tag;

    allTags.forEach((el) => {
      const val = el.getAttribute('data-tag');
      el.classList.toggle('is-filter-active', Boolean(tag && val === tag));
    });

    if (!tag) {
      filterBar.hidden = true;
      jobs.forEach((job, idx) => {
        job.classList.remove('is-filter-match', 'is-filter-dimmed');
        if (savedOpenStates[idx] !== undefined && !document.documentElement.classList.contains('mode-full-reading')) {
          job.open = savedOpenStates[idx];
        }
      });
      return;
    }

    const terms = expandTerms(tag);
    let matches = 0;

    jobs.forEach((job) => {
      const jobTags = Array.from(job.querySelectorAll<HTMLElement>('.tag[data-tag]')).map((t) =>
        (t.getAttribute('data-tag') || '').toLowerCase()
      );
      const jobText = (job.textContent || '').toLowerCase();

      const matched = terms.some(
        (term) =>
          jobTags.some((jt) => jt === term || jt.includes(term) || term.includes(jt)) ||
          (term.length >= 3 && jobText.includes(term))
      );

      job.classList.toggle('is-filter-match', matched);
      job.classList.toggle('is-filter-dimmed', !matched);
      if (matched) {
        matches += 1;
        job.open = true;
      } else {
        job.open = false;
      }
    });

    filterTagLabel.textContent = tag;
    const tmpl = filterBar.getAttribute('data-matches-tmpl') || '{count}';
    const noneText = filterBar.getAttribute('data-no-matches') || '0';
    filterCountLabel.textContent = matches > 0 ? tmpl.replace('{count}', String(matches)) : noneText;
    filterBar.hidden = false;

    if (fromToolsets) {
      expSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  allTags.forEach((tagEl) => {
    if (tagEl.dataset.filterBound) return;
    tagEl.dataset.filterBound = 'true';
    tagEl.setAttribute('role', 'button');
    tagEl.setAttribute('tabindex', '0');

    const trigger = (e: Event) => {
      // Do not toggle <details> when clicking a tag inside <summary>
      e.preventDefault();
      e.stopPropagation();
      const val = tagEl.getAttribute('data-tag');
      if (val) {
        applyFilter(val, Boolean(tagEl.closest('.toolsets-card')));
      }
    };

    tagEl.addEventListener('click', trigger);
    tagEl.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        trigger(e);
      }
    });
  });

  if (!clearBtn.dataset.bound) {
    clearBtn.dataset.bound = 'true';
    clearBtn.addEventListener('click', () => applyFilter(null));
  }
}

setupStackFilter();
document.addEventListener('astro:page-load', setupStackFilter);
