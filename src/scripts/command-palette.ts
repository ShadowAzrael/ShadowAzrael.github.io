interface SearchItem {
  title: string;
  href: string;
  kind: 'article' | 'note';
  kindLabel: string;
  date: string;
  tags: string[];
  summary: string;
  text: string;
}

const MAX_RESULTS = 12;

function scoreItem(item: SearchItem, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return 1;
  }
  const tokens = q.split(/\s+/).filter(Boolean);
  let total = 0;

  const title = item.title.toLowerCase();
  const tags = item.tags.join(' ').toLowerCase();
  const summary = item.summary.toLowerCase();
  const text = item.text.toLowerCase();

  for (const token of tokens) {
    let tokenScore = 0;
    if (title.includes(token)) {
      tokenScore += title.startsWith(token) ? 14 : 10;
    }
    if (tags.includes(token)) {
      tokenScore += 7;
    }
    if (summary.includes(token)) {
      tokenScore += 4;
    }
    if (text.includes(token)) {
      tokenScore += 2;
    }
    if (tokenScore === 0) {
      return 0;
    }
    total += tokenScore;
  }
  return total;
}

export function initCommandPalette(): void {
  const backdrop = document.getElementById('cmd-backdrop');
  const input = document.getElementById('cmd-input') as HTMLInputElement | null;
  const resultsEl = document.getElementById('cmd-results');
  if (!backdrop || !input || !resultsEl || backdrop.dataset.bound === '1') {
    return;
  }
  backdrop.dataset.bound = '1';

  let index: SearchItem[] | null = null;
  let loadPromise: Promise<SearchItem[]> | null = null;
  let currentItems: SearchItem[] = [];
  let activeIdx = 0;

  const loadIndex = async (): Promise<SearchItem[]> => {
    if (index) {
      return index;
    }
    if (!loadPromise) {
      loadPromise = fetch('/search-index.json')
        .then((res) => (res.ok ? res.json() : []))
        .then((data: SearchItem[]) => {
          index = Array.isArray(data) ? data : [];
          return index;
        })
        .catch(() => {
          index = [];
          return index;
        });
    }
    return loadPromise;
  };

  const updateSelection = () => {
    const nodes = resultsEl.querySelectorAll<HTMLElement>('.cmd-item');
    nodes.forEach((node, idx) => {
      const selected = idx === activeIdx;
      node.setAttribute('aria-selected', selected ? 'true' : 'false');
      if (selected) {
        node.scrollIntoView({ block: 'nearest' });
      }
    });
  };

  const render = (items: SearchItem[]) => {
    currentItems = items;
    activeIdx = 0;
    resultsEl.textContent = '';

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cmd-empty';
      empty.textContent = '无匹配结果';
      resultsEl.appendChild(empty);
      return;
    }

    items.forEach((item, idx) => {
      const link = document.createElement('a');
      link.className = 'cmd-item';
      link.href = item.href;
      link.setAttribute('role', 'option');
      link.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');

      const main = document.createElement('div');
      main.className = 'cmd-item-main';

      const title = document.createElement('div');
      title.className = 'cmd-item-title';
      title.textContent = item.title;

      const meta = document.createElement('div');
      meta.className = 'cmd-item-meta';
      const dateSpan = document.createElement('span');
      dateSpan.textContent = item.date;
      meta.appendChild(dateSpan);
      if (item.tags.length > 0) {
        const tagSpan = document.createElement('span');
        tagSpan.textContent = item.tags.slice(0, 3).map((t) => `#${t}`).join(' ');
        meta.appendChild(tagSpan);
      }

      main.appendChild(title);
      main.appendChild(meta);

      const badge = document.createElement('span');
      badge.className = 'cmd-item-kind';
      badge.textContent = item.kindLabel;

      link.appendChild(main);
      link.appendChild(badge);
      link.addEventListener('pointerenter', () => {
        activeIdx = idx;
        updateSelection();
      });
      link.addEventListener('click', () => {
        close();
      });

      resultsEl.appendChild(link);
    });
  };

  const refresh = async () => {
    const items = await loadIndex();
    const query = input.value;
    const ranked = items
      .map((item) => ({ item, score: scoreItem(item, query) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date))
      .slice(0, MAX_RESULTS)
      .map((entry) => entry.item);
    render(ranked);
  };

  const open = async () => {
    backdrop.dataset.open = 'true';
    backdrop.setAttribute('aria-hidden', 'false');
    input.value = '';
    await refresh();
    requestAnimationFrame(() => input.focus());
  };

  const close = () => {
    backdrop.dataset.open = 'false';
    backdrop.setAttribute('aria-hidden', 'true');
  };

  const triggers = document.querySelectorAll<HTMLElement>('[data-cmd-open]');
  for (const trigger of triggers) {
    trigger.addEventListener('click', () => {
      void open();
    });
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      close();
    }
  });

  input.addEventListener('input', () => {
    void refresh();
  });

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    const isOpen = backdrop.dataset.open === 'true';

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) {
        close();
      } else {
        void open();
      }
      return;
    }

    if (!isOpen) {
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (currentItems.length > 0) {
        activeIdx = (activeIdx + 1) % currentItems.length;
        updateSelection();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (currentItems.length > 0) {
        activeIdx = (activeIdx - 1 + currentItems.length) % currentItems.length;
        updateSelection();
      }
    } else if (e.key === 'Enter') {
      const target = currentItems[activeIdx];
      if (target) {
        e.preventDefault();
        close();
        window.location.href = target.href;
      }
    }
  });
}
