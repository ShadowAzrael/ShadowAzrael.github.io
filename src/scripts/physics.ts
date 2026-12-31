interface SpringState {
  value: number;
  velocity: number;
  target: number;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function stepSpring(state: SpringState, dt: number, stiffness = 360, damping = 28): boolean {
  const displacement = state.value - state.target;
  const springForce = -stiffness * displacement;
  const dampingForce = -damping * state.velocity;
  const accel = springForce + dampingForce;

  state.velocity += accel * dt;
  state.value += state.velocity * dt;

  if (Math.abs(state.velocity) < 0.08 && Math.abs(displacement) < 0.08) {
    state.value = state.target;
    state.velocity = 0;
    return false;
  }
  return true;
}

/* Pointer-tracking Fresnel glare on interactive glass surfaces */
export function initSpecularGlare(): void {
  const surfaces = document.querySelectorAll<HTMLElement>('.glass-interactive');
  if (prefersReducedMotion()) {
    return;
  }
  for (const el of surfaces) {
    if (el.dataset.glareBound === '1') {
      continue;
    }
    el.dataset.glareBound = '1';
    el.addEventListener(
      'pointermove',
      (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') {
          return;
        }
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      },
      { passive: true },
    );
  }
}

/* Scroll-reactive floating navbar capsule morph */
export function initHeaderMorph(): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) {
    return;
  }
  const update = () => {
    header.dataset.scrolled = window.scrollY > 28 ? 'true' : 'false';
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* Radial View-Transition Theme Toggle */
function applyTheme(next: 'dark' | 'light'): void {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // storage unavailable
  }
  document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
}

export function initThemeToggle(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
  for (const btn of buttons) {
    if (btn.dataset.themeBound === '1') {
      continue;
    }
    btn.dataset.themeBound = '1';
    btn.addEventListener('click', (event: MouseEvent) => {
      const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      const next: 'dark' | 'light' = current === 'dark' ? 'light' : 'dark';

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!doc.startViewTransition || prefersReducedMotion()) {
        applyTheme(next);
        return;
      }

      const rect = btn.getBoundingClientRect();
      const x = event.clientX || rect.left + rect.width / 2;
      const y = event.clientY || rect.top + rect.height / 2;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const transition = doc.startViewTransition(() => {
        applyTheme(next);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 460,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {
          // fallback already applied
        });
    });
  }
}

/* Physics-driven Segmented Control (全部 / 长文 / 短文) */
export function initSegmentedControls(): void {
  const controls = document.querySelectorAll<HTMLElement>('[data-segmented]');
  for (const control of controls) {
    if (control.dataset.segBound === '1') {
      continue;
    }
    control.dataset.segBound = '1';

    const thumb = control.querySelector<HTMLElement>('.segmented-thumb');
    const buttons = Array.from(control.querySelectorAll<HTMLButtonElement>('[data-filter-value]'));
    const targetListId = control.dataset.targetList;
    const listEl = targetListId ? document.getElementById(targetListId) : null;
    const emptyEl = control.dataset.emptyId ? document.getElementById(control.dataset.emptyId) : null;

    if (!thumb || buttons.length === 0) {
      continue;
    }

    const xSpring: SpringState = { value: 0, velocity: 0, target: 0 };
    const wSpring: SpringState = { value: 0, velocity: 0, target: 0 };
    let rafId = 0;
    let lastTime = 0;

    const renderThumb = () => {
      thumb.style.transform = `translate3d(${xSpring.value}px, 0, 0)`;
      thumb.style.width = `${wSpring.value}px`;
    };

    const moveTo = (btn: HTMLButtonElement, immediate = false) => {
      const targetX = btn.offsetLeft;
      const targetW = btn.offsetWidth;
      xSpring.target = targetX;
      wSpring.target = targetW;
      thumb.style.opacity = '1';

      if (immediate || prefersReducedMotion()) {
        xSpring.value = targetX;
        xSpring.velocity = 0;
        wSpring.value = targetW;
        wSpring.velocity = 0;
        renderThumb();
        return;
      }

      if (rafId) {
        return;
      }
      lastTime = performance.now();
      const tick = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.032);
        lastTime = now;
        const xActive = stepSpring(xSpring, dt, 390, 27);
        const wActive = stepSpring(wSpring, dt, 420, 30);
        renderThumb();
        if (xActive || wActive) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const applyFilter = (value: string) => {
      if (!listEl) {
        return;
      }
      const items = Array.from(listEl.querySelectorAll<HTMLElement>('[data-post-kind]'));
      let visible = 0;
      for (const item of items) {
        const match = value === 'all' || item.dataset.postKind === value;
        item.hidden = !match;
        if (match) {
          visible += 1;
          if (!prefersReducedMotion()) {
            item.animate(
              [
                { opacity: 0.4, transform: 'translateY(8px)' },
                { opacity: 1, transform: 'translateY(0)' },
              ],
              { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
            );
          }
        }
      }
      if (emptyEl) {
        emptyEl.hidden = visible > 0;
        const labelEl = emptyEl.querySelector<HTMLElement>('[data-empty-title]');
        if (labelEl) {
          labelEl.textContent = value === 'note' ? '暂无短文' : '暂无内容';
        }
      }
    };

    const initial =
      buttons.find((b) => b.getAttribute('aria-selected') === 'true') ?? buttons[0];
    requestAnimationFrame(() => moveTo(initial, true));

    for (const btn of buttons) {
      btn.addEventListener('click', () => {
        for (const other of buttons) {
          other.setAttribute('aria-selected', other === btn ? 'true' : 'false');
        }
        moveTo(btn, false);
        applyFilter(btn.dataset.filterValue ?? 'all');
      });
    }

    window.addEventListener(
      'resize',
      () => {
        const active =
          buttons.find((b) => b.getAttribute('aria-selected') === 'true') ?? buttons[0];
        moveTo(active, true);
      },
      { passive: true },
    );
  }
}

export function initPhysics(): void {
  initSpecularGlare();
  initHeaderMorph();
  initThemeToggle();
  initSegmentedControls();
}
