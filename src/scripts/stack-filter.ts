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
  const base = norm.split(/[/(]/)[0]?.trim();
  const terms = new Set([norm, ...extra]);
  if (base && base.length >= 2) terms.add(base);
  return Array.from(terms);
}

function tagMatchesTerms(jobTag: string, terms: string[]): boolean {
  const jt = jobTag.toLowerCase();
  return terms.some((term) => jt === term || jt.includes(term) || term.includes(jt));
}

function setupStackFilter() {
  const expSection = document.querySelector('.experience-card');
  const filterBar = document.getElementById('stack-filter-bar');
  const filterTagsWrap = document.getElementById('stack-filter-tags');
  const filterCountLabel = document.getElementById('stack-filter-count');
  const clearBtn = document.getElementById('btn-clear-stack-filter');

  if (!expSection || !filterBar || !filterTagsWrap || !filterCountLabel || !clearBtn) return;

  const jobs = Array.from(expSection.querySelectorAll<HTMLDetailsElement>('.job-collapsible'));
  const allTags = Array.from(
    document.querySelectorAll<HTMLElement>('.toolsets-card .tag[data-tag], .experience-card .tag[data-tag]'),
  );

  const activeTags = new Set<string>();
  let savedOpenStates: boolean[] = [];

  const renderFilterBar = () => {
    filterTagsWrap.replaceChildren();
    for (const tag of activeTags) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tag is-filter-active stack-filter-chip';
      chip.textContent = tag;
      const closeMark = document.createElement('span');
      closeMark.className = 'stack-filter-chip-x';
      closeMark.setAttribute('aria-hidden', 'true');
      closeMark.textContent = '×';
      chip.appendChild(closeMark);
      chip.addEventListener('click', () => toggleTag(tag, false));
      filterTagsWrap.appendChild(chip);
    }
  };

  const applyFilters = (shouldScroll = false) => {
    allTags.forEach((el) => {
      const val = el.getAttribute('data-tag') || '';
      el.classList.toggle('is-filter-active', activeTags.has(val));
      el.classList.remove('is-filter-hit');
    });

    if (activeTags.size === 0) {
      filterBar.hidden = true;
      filterTagsWrap.replaceChildren();
      jobs.forEach((job, idx) => {
        job.classList.remove('is-filter-match', 'is-filter-dimmed');
        if (savedOpenStates[idx] !== undefined && !document.documentElement.classList.contains('mode-full-reading')) {
          job.open = savedOpenStates[idx];
        }
      });
      return;
    }

    const activeTermGroups = Array.from(activeTags).map((t) => expandTerms(t));
    const allTerms = activeTermGroups.flat();
    let matches = 0;

    jobs.forEach((job) => {
      const jobTagEls = Array.from(job.querySelectorAll<HTMLElement>('.tag[data-tag]'));
      const jobTags = jobTagEls.map((t) => t.getAttribute('data-tag') || '');
      const jobText = (job.textContent || '').toLowerCase();

      const matched = activeTermGroups.some((terms) =>
        terms.some(
          (term) =>
            jobTags.some((jt) => tagMatchesTerms(jt, [term])) ||
            (term.length >= 3 && jobText.includes(term)),
        ),
      );

      job.classList.toggle('is-filter-match', matched);
      job.classList.toggle('is-filter-dimmed', !matched);

      if (matched) {
        matches += 1;
        job.open = true;
        jobTagEls.forEach((el) => {
          const val = el.getAttribute('data-tag') || '';
          if (!activeTags.has(val) && tagMatchesTerms(val, allTerms)) {
            el.classList.add('is-filter-hit');
          }
        });
      } else {
        job.open = false;
      }
    });

    renderFilterBar();
    const tmpl = filterBar.getAttribute('data-matches-tmpl') || '{count}';
    const noneText = filterBar.getAttribute('data-no-matches') || '0';
    filterCountLabel.textContent = matches > 0 ? tmpl.replace('{count}', String(matches)) : noneText;
    filterBar.hidden = false;

    if (shouldScroll) {
      expSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const toggleTag = (tag: string | null, fromToolsets = false) => {
    if (!tag) {
      activeTags.clear();
      applyFilters(false);
      return;
    }

    const wasEmpty = activeTags.size === 0;
    if (activeTags.has(tag)) {
      activeTags.delete(tag);
    } else {
      if (wasEmpty) {
        savedOpenStates = jobs.map((j) => j.open);
      }
      activeTags.add(tag);
    }

    applyFilters(wasEmpty && fromToolsets);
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
        toggleTag(val, Boolean(tagEl.closest('.toolsets-card')));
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
    clearBtn.addEventListener('click', () => toggleTag(null));
  }
}

setupStackFilter();
document.addEventListener('astro:page-load', setupStackFilter);
