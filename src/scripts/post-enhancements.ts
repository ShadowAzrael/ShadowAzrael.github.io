/* Article Detail Enhancements: Heading Anchors, Code Copy, Table Scroll Wrapper, Reading Progress, TOC ScrollSpy, Back-to-Top */

function enhanceHeadingAnchors(): void {
  const headings = document.querySelectorAll<HTMLElement>('.prose h2[id], .prose h3[id]');
  for (const heading of headings) {
    if (heading.querySelector('.heading-anchor')) {
      continue;
    }
    const anchor = document.createElement('a');
    anchor.className = 'heading-anchor';
    anchor.href = `#${heading.id}`;
    anchor.textContent = '#';
    anchor.setAttribute('aria-label', '链接至此小节');
    heading.appendChild(anchor);
  }
}

function enhanceCodeBlocks(): void {
  const blocks = document.querySelectorAll<HTMLPreElement>('.prose pre.astro-code');
  for (const pre of blocks) {
    if (pre.parentElement?.classList.contains('code-block-shell')) {
      continue;
    }
    const shell = document.createElement('div');
    shell.className = 'code-block-shell';

    const bar = document.createElement('div');
    bar.className = 'code-block-bar';

    const lang = document.createElement('span');
    lang.className = 'code-lang';
    lang.textContent = pre.dataset.language || 'text';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-copy-btn';
    copyBtn.textContent = '复制';
    copyBtn.setAttribute('aria-label', '复制代码');

    let resetTimer = 0;
    copyBtn.addEventListener('click', async () => {
      const text = pre.textContent ?? '';
      let copied = false;
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
        copyBtn.textContent = '已选中';
      } else {
        copyBtn.textContent = '已复制';
        copyBtn.dataset.copied = 'true';
      }

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyBtn.textContent = '复制';
        copyBtn.dataset.copied = 'false';
      }, 1800);
    });

    bar.appendChild(lang);
    bar.appendChild(copyBtn);

    pre.replaceWith(shell);
    shell.appendChild(bar);
    shell.appendChild(pre);
  }
}

function wrapTables(): void {
  const tables = document.querySelectorAll<HTMLTableElement>('.prose table');
  for (const table of tables) {
    if (table.parentElement?.classList.contains('table-scroll')) {
      continue;
    }
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    table.replaceWith(wrap);
    wrap.appendChild(table);
  }
}

function initReadingProgressAndToc(): void {
  const article = document.querySelector<HTMLElement>('[data-article-body]');
  const progressBar = document.getElementById('reading-progress-fill');
  const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
  const backToTop = document.getElementById('back-to-top');

  const headings = tocLinks
    .map((link) => {
      const id = link.dataset.tocLink;
      return id ? document.getElementById(id) : null;
    })
    .filter((el): el is HTMLElement => el !== null);

  const update = () => {
    if (article && progressBar) {
      const rect = article.getBoundingClientRect();
      const total = Math.max(1, article.offsetHeight - window.innerHeight * 0.6);
      const passed = Math.min(Math.max(-rect.top, 0), total);
      const ratio = passed / total;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (backToTop) {
      backToTop.dataset.visible = window.scrollY > 420 ? 'true' : 'false';
    }

    if (headings.length > 0) {
      let activeId = headings[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= 140) {
          activeId = h.id;
        } else {
          break;
        }
      }
      for (const link of tocLinks) {
        const isActive = link.dataset.tocLink === activeId;
        link.dataset.active = isActive ? 'true' : 'false';
        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
  };

  if (backToTop && backToTop.dataset.bound !== '1') {
    backToTop.dataset.bound = '1';
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

export function initPostEnhancements(): void {
  enhanceHeadingAnchors();
  enhanceCodeBlocks();
  wrapTables();
  initReadingProgressAndToc();
}
