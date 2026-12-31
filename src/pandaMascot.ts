type PandaState = 'idle' | 'peek' | 'run' | 'jump' | 'flight' | 'land';

interface LandingSpot {
  id: string;
  sectionKey: string;
  selector: string;
  /** Exact text fragment to locate (case-insensitive) */
  word: string;
  /** Which character index inside `word` to land on (or 'last') */
  charIndex: number | 'last';
}

interface ActiveTarget {
  spot: LandingSpot;
  parent: HTMLElement;
  wordHolder: HTMLSpanElement;
  charSpan: HTMLSpanElement;
  bump: () => void;
  cleanup: () => void;
}

/**
 * Hardcoded, choreographed landing letters across every page & section:
 * - Hero:           "Great" -> G
 * - OrbitHero:      "Gokul" -> G, "Motion" -> M
 * - About Details:  "Designing" -> D, "move" -> m, "2+" -> 2
 * - Design Stack:   "FlutterFlow" -> w
 * - Work (Products):"alive" -> e
 * - Tools:          "Precision" -> P, "tools" -> s, "Built" -> B
 * - Hire Me:        "Let's" -> L, "ships" -> s
 * - Contact:        "Every" -> E
 */
const LANDING_SPOTS: LandingSpot[] = [
  { id: 'hero-g', sectionKey: 'hero', selector: '.hero-title', word: 'Great', charIndex: 0 },
  { id: 'orbit-g', sectionKey: 'orbit', selector: '#about h1, #about h2, .oh-title, .oh-s1', word: 'Gokul', charIndex: 0 },
  { id: 'orbit-m', sectionKey: 'orbit', selector: '#about h1, #about h2, .oh-title, .oh-s1', word: 'Motion', charIndex: 0 },
  { id: 'about-d', sectionKey: 'about', selector: '#about-details .ad-line-left', word: 'Designing', charIndex: 0 },
  { id: 'about-m', sectionKey: 'about', selector: '#about-details .ad-line-right', word: 'move', charIndex: 0 },
  { id: 'about-2', sectionKey: 'about', selector: '#about-details .ad-big-num', word: '2+', charIndex: 0 },
  { id: 'stack-w', sectionKey: 'stack', selector: '#about-details .ad-tools-flow', word: 'FlutterFlow', charIndex: 'last' },
  { id: 'work-e', sectionKey: 'work', selector: '#work .next-title', word: 'alive', charIndex: 'last' },
  { id: 'tools-p', sectionKey: 'tools', selector: '#tools .ts-title-left', word: 'Precision', charIndex: 0 },
  { id: 'tools-s', sectionKey: 'tools', selector: '#tools .ts-title-left', word: 'tools', charIndex: 'last' },
  { id: 'tools-b', sectionKey: 'tools', selector: '#tools .ts-title-right', word: 'Built', charIndex: 0 },
  { id: 'hire-l', sectionKey: 'hire', selector: '#hire .hr-title-left', word: "Let's", charIndex: 0 },
  { id: 'hire-s', sectionKey: 'hire', selector: '#hire .hr-title-right', word: 'ships', charIndex: 0 },
  { id: 'contact-e', sectionKey: 'contact', selector: '#contact .cw-title', word: 'Every', charIndex: 0 },
];

export function initPandaMascot(): void {
  const mover = document.querySelector<HTMLElement>('.panda-mover');
  const track = document.querySelector<HTMLElement>('.panda-track');
  if (!mover || !track) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mover.style.left = '14%';
    mover.dataset.state = 'idle';
    return;
  }

  const worldLayer = document.createElement('div');
  worldLayer.className = 'panda-world-layer';
  worldLayer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(worldLayer);

  const PANDA_W = 34;
  const PANDA_H = 34;
  const SAFE_TOP = 92;
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  const safeBottom = () => window.innerHeight - 84;
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  let currentBarX = 12;
  let facing: 1 | -1 = 1;
  let barTimer = 0;
  let pauseHopTimer = 0;
  let scrollIdleTimer = 0;
  let flightRaf = 0;
  let followRaf = 0;

  let mode: 'bar' | 'flying' | 'perched' = 'bar';
  let worldX = 0;
  let worldY = 0;
  let activeTarget: ActiveTarget | null = null;
  let currentSectionKey = '';
  let lastSpotId = '';
  let lastScrollY = window.scrollY;
  let scrollDir: 1 | -1 = 1;

  const setState = (state: PandaState) => {
    mover.dataset.state = state;
    mover.dataset.dir = facing === 1 ? 'right' : 'left';
  };

  const setWorldPos = (x: number, y: number) => {
    worldX = x;
    worldY = y;
    mover.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const clearWorldTimers = () => {
    window.clearTimeout(pauseHopTimer);
    window.clearTimeout(scrollIdleTimer);
    cancelAnimationFrame(flightRaf);
    cancelAnimationFrame(followRaf);
  };

  const releaseTarget = (delayMs = 0) => {
    const target = activeTarget;
    if (!target) return;
    activeTarget = null;
    if (delayMs <= 0) {
      target.cleanup();
    } else {
      window.setTimeout(target.cleanup, delayMs);
    }
  };

  // --- Header bar idle routine (when scrollY <= 18) ---
  const scheduleBarNext = (delayMs: number) => {
    window.clearTimeout(barTimer);
    if (mode !== 'bar') return;
    barTimer = window.setTimeout(pickBarMove, delayMs);
  };

  const pickBarMove = () => {
    if (mode !== 'bar') return;
    const roll = Math.random();

    if (roll < 0.36) {
      let targetX = rand(6, 86);
      if (Math.abs(targetX - currentBarX) < 18) {
        targetX = currentBarX > 46 ? rand(6, 30) : rand(62, 86);
      }
      const dist = Math.abs(targetX - currentBarX);
      const durationMs = Math.round(900 + dist * 24);
      facing = targetX >= currentBarX ? 1 : -1;

      mover.style.transition = `left ${durationMs}ms linear`;
      setState('run');
      currentBarX = targetX;
      mover.style.left = `${currentBarX.toFixed(1)}%`;

      barTimer = window.setTimeout(() => {
        if (mode !== 'bar') return;
        setState('idle');
        scheduleBarNext(rand(2800, 6200));
      }, durationMs + 60);
      return;
    }

    if (roll < 0.62) {
      setState('peek');
      scheduleBarNext(rand(2600, 5200));
      return;
    }

    if (roll < 0.80) {
      setState('jump');
      barTimer = window.setTimeout(() => {
        if (mode !== 'bar') return;
        setState('idle');
        scheduleBarNext(rand(3000, 6500));
      }, 620);
      return;
    }

    setState('idle');
    scheduleBarNext(rand(3200, 7000));
  };

  const enterWorldLayer = () => {
    if (mover.parentElement === worldLayer) return;
    const rect = mover.getBoundingClientRect();
    mover.style.transition = 'none';
    mover.style.left = '0';
    mover.style.top = '0';
    worldLayer.appendChild(mover);
    setWorldPos(rect.left, rect.top);
  };

  const dockOnBar = () => {
    window.clearTimeout(barTimer);
    clearWorldTimers();
    releaseTarget(100);
    currentSectionKey = '';
    lastSpotId = '';
    mode = 'bar';
    mover.style.transform = '';
    mover.style.top = '';
    mover.style.transition = 'none';
    mover.style.left = `${currentBarX.toFixed(1)}%`;
    track.appendChild(mover);
    setState('land');
    barTimer = window.setTimeout(() => {
      if (mode !== 'bar') return;
      setState('idle');
      scheduleBarNext(rand(2400, 5200));
    }, 380);
  };

  // --- Visibility helpers for exact hardcoded spots ---
  const isAncestorVisible = (el: HTMLElement): boolean => {
    let cur: HTMLElement | null = el;
    while (cur && cur !== document.body) {
      const style = window.getComputedStyle(cur);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) < 0.65) {
        return false;
      }
      cur = cur.parentElement;
    }
    return true;
  };

  const locateSpotRect = (spot: LandingSpot): { node: Text; start: number; end: number; rect: DOMRect } | null => {
    const hosts = Array.from(document.querySelectorAll<HTMLElement>(spot.selector));
    const needle = spot.word.toLowerCase();
    const range = document.createRange();

    for (const host of hosts) {
      if (!isAncestorVisible(host)) continue;

      const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const textNode = node as Text;
        const parent = textNode.parentElement;
        if (parent && !parent.classList.contains('panda-bump-char')) {
          const val = textNode.nodeValue || '';
          const idx = val.toLowerCase().indexOf(needle);
          if (idx !== -1) {
            range.setStart(textNode, idx);
            range.setEnd(textNode, idx + spot.word.length);
            const r = range.getBoundingClientRect();
            if (
              r.width >= 4 &&
              r.height >= 8 &&
              r.bottom > SAFE_TOP - 20 &&
              r.top < window.innerHeight + 20 &&
              r.right > 10 &&
              r.left < window.innerWidth - 10
            ) {
              return { node: textNode, start: idx, end: idx + spot.word.length, rect: r };
            }
          }
        }
        node = walker.nextNode();
      }
    }
    return null;
  };

  const getVisibleSpots = (): Array<{ spot: LandingSpot; found: NonNullable<ReturnType<typeof locateSpotRect>> }> => {
    const visible: Array<{ spot: LandingSpot; found: NonNullable<ReturnType<typeof locateSpotRect>> }> = [];
    for (const spot of LANDING_SPOTS) {
      const found = locateSpotRect(spot);
      if (found) visible.push({ spot, found });
    }
    return visible;
  };

  // Temporarily wrap ONLY the exact target word so the chosen letter + neighbors can bounce cleanly
  const mountTarget = (
    spot: LandingSpot,
    found: NonNullable<ReturnType<typeof locateSpotRect>>,
  ): ActiveTarget | null => {
    const parent = found.node.parentElement;
    if (!parent) return null;

    const raw = found.node.nodeValue || '';
    const beforeText = raw.slice(0, found.start);
    const wordText = raw.slice(found.start, found.end);
    const afterText = raw.slice(found.end);

    const frag = document.createDocumentFragment();
    if (beforeText) frag.appendChild(document.createTextNode(beforeText));

    const wordHolder = document.createElement('span');
    wordHolder.className = 'panda-bump-word';
    wordHolder.style.display = 'inline';

    const charSpans: HTMLSpanElement[] = [];
    for (let i = 0; i < wordText.length; i++) {
      const ch = document.createElement('span');
      ch.className = 'panda-bump-char';
      ch.textContent = wordText[i];
      wordHolder.appendChild(ch);
      charSpans.push(ch);
    }

    frag.appendChild(wordHolder);
    if (afterText) frag.appendChild(document.createTextNode(afterText));

    try {
      parent.replaceChild(frag, found.node);
    } catch {
      return null;
    }

    const hitIndex =
      spot.charIndex === 'last'
        ? charSpans.length - 1
        : Math.min(Math.max(0, spot.charIndex), charSpans.length - 1);
    const charSpan = charSpans[hitIndex];

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      if (!wordHolder.isConnected) return;
      wordHolder.replaceWith(document.createTextNode(wordText));
      parent.normalize();
    };

    const bump = () => {
      charSpan.classList.remove('panda-bump-hit');
      void charSpan.offsetWidth;
      charSpan.classList.add('panda-bump-hit');

      const prev = charSpans[hitIndex - 1];
      const next = charSpans[hitIndex + 1];
      if (prev) {
        prev.classList.remove('panda-bump-neighbor');
        void prev.offsetWidth;
        prev.classList.add('panda-bump-neighbor');
      }
      if (next) {
        next.classList.remove('panda-bump-neighbor');
        void next.offsetWidth;
        next.classList.add('panda-bump-neighbor');
      }
    };

    return { spot, parent, wordHolder, charSpan, bump, cleanup };
  };

  // --- Choose the next visible hardcoded spot AHEAD in the scroll direction ---
  const pickSpotForScroll = (): { spot: LandingSpot; found: NonNullable<ReturnType<typeof locateSpotRect>> } | null => {
    const visible = getVisibleSpots();
    if (!visible.length) return null;

    // Bias target slightly ahead of center based on scroll direction so the panda LEADS the user
    const targetY = scrollDir === 1 ? window.innerHeight * 0.56 : window.innerHeight * 0.34;
    const ahead = visible.filter((v) => v.spot.id !== lastSpotId);
    const pool = ahead.length ? ahead : visible;

    // If scrolling down, prefer spots below the current panda; if up, prefer spots above
    const directional = pool.filter((v) => {
      const cy = v.found.rect.top;
      return scrollDir === 1 ? cy > window.innerHeight * 0.24 : cy < window.innerHeight * 0.72;
    });
    const finalPool = directional.length ? directional : pool;

    finalPool.sort((a, b) => {
      const da = Math.abs((a.found.rect.top + a.found.rect.bottom) * 0.5 - targetY);
      const db = Math.abs((b.found.rect.top + b.found.rect.bottom) * 0.5 - targetY);
      return da - db;
    });
    return finalPool[0];
  };

  const pickNextPauseSpot = (): { spot: LandingSpot; found: NonNullable<ReturnType<typeof locateSpotRect>> } | null => {
    const visible = getVisibleSpots();
    if (visible.length < 2) return null;
    // Prefer another hardcoded letter in the SAME section first
    const sameSection = visible.filter(
      (v) => v.spot.sectionKey === currentSectionKey && v.spot.id !== lastSpotId,
    );
    const pool = sameSection.length ? sameSection : visible.filter((v) => v.spot.id !== lastSpotId);
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  // --- Ride on the exact letter & eagerly jump AHEAD before it gets dragged to the edge ---
  const startFollowLoop = () => {
    cancelAnimationFrame(followRaf);
    const tick = () => {
      if (mode !== 'perched' || !activeTarget || !activeTarget.charSpan.isConnected) return;
      const r = activeTarget.charSpan.getBoundingClientRect();
      const px = r.left + r.width / 2 - PANDA_W / 2;
      const py = r.top - PANDA_H + 3;
      setWorldPos(px, py);

      // Jump early — before the letter ever gets close to dragging off the edge!
      const leavingTop = scrollDir === 1 && r.top < window.innerHeight * 0.20;
      const leavingBottom = scrollDir === -1 && r.bottom > window.innerHeight * 0.80;
      const hardOut = r.top < SAFE_TOP - 10 || r.bottom > window.innerHeight - 10 || r.width < 2;

      if (leavingTop || leavingBottom || hardOut) {
        const next = pickSpotForScroll();
        if (next && next.spot.id !== activeTarget.spot.id) {
          jumpToSpot(next.spot, next.found, true, false);
          return;
        }
      }

      followRaf = requestAnimationFrame(tick);
    };
    followRaf = requestAnimationFrame(tick);
  };

  const flyTo = (
    getTargetPos: () => { x: number; y: number } | null,
    durationMs: number,
    onArrive: () => void,
    onAbort: () => void,
  ) => {
    cancelAnimationFrame(flightRaf);
    cancelAnimationFrame(followRaf);
    const startX = worldX;
    const startY = worldY;
    const initial = getTargetPos();
    if (!initial) {
      onAbort();
      return;
    }

    const dx = initial.x - startX;
    const dy = initial.y - startY;
    const dist = Math.hypot(dx, dy);
    const arcHeight = Math.min(110, Math.max(44, dist * 0.26));
    facing = dx >= 0 ? 1 : -1;
    mode = 'flying';
    setState('flight');

    const startTime = performance.now();
    const step = (now: number) => {
      const targetNow = getTargetPos();
      if (!targetNow) {
        onAbort();
        return;
      }
      const rawT = Math.min(1, (now - startTime) / durationMs);
      const t = easeInOut(rawT);
      const x = clamp(lerp(startX, targetNow.x, t), 12, window.innerWidth - PANDA_W - 12);
      const rawY = lerp(startY, targetNow.y, t) - 4 * arcHeight * t * (1 - t);
      setWorldPos(x, clamp(rawY, SAFE_TOP - 18, safeBottom() + 18));

      if (rawT < 1) {
        flightRaf = requestAnimationFrame(step);
      } else {
        onArrive();
      }
    };
    flightRaf = requestAnimationFrame(step);
  };

  const jumpBackToBar = () => {
    if (mode === 'bar') return;
    clearWorldTimers();
    releaseTarget(100);
    enterWorldLayer();

    const getBarTarget = () => {
      const tr = track.getBoundingClientRect();
      return {
        x: tr.left + (currentBarX / 100) * tr.width,
        y: tr.top + tr.height - PANDA_H,
      };
    };

    flyTo(getBarTarget, 460, dockOnBar, dockOnBar);
  };

  const schedulePauseHop = (remaining: number) => {
    window.clearTimeout(pauseHopTimer);
    if (remaining <= 0 || window.scrollY <= 18) return;

    pauseHopTimer = window.setTimeout(() => {
      if (window.scrollY <= 18) {
        jumpBackToBar();
        return;
      }
      if (mode !== 'perched') return;
      const next = pickNextPauseSpot();
      if (!next) return;
      jumpToSpot(next.spot, next.found, false, true, remaining - 1);
    }, rand(1200, 2000));
  };

  const jumpToSpot = (
    spot: LandingSpot,
    found: NonNullable<ReturnType<typeof locateSpotRect>>,
    fast: boolean,
    fromPause: boolean,
    pauseRemaining = 0,
  ) => {
    if (window.scrollY <= 18) {
      jumpBackToBar();
      return;
    }

    const nextTarget = mountTarget(spot, found);
    if (!nextTarget) return;

    releaseTarget(fast ? 380 : 760);
    activeTarget = nextTarget;
    currentSectionKey = spot.sectionKey;
    lastSpotId = spot.id;
    enterWorldLayer();

    const getLetterTop = () => {
      if (!nextTarget.charSpan.isConnected) return null;
      const r = nextTarget.charSpan.getBoundingClientRect();
      if (r.width < 2 || r.height < 6) return null;
      return {
        x: r.left + r.width / 2 - PANDA_W / 2,
        y: r.top - PANDA_H + 3,
      };
    };

    const p = getLetterTop();
    const dist = p ? Math.hypot(p.x - worldX, p.y - worldY) : 180;
    const durationMs = fast
      ? Math.round(Math.min(320, Math.max(200, 160 + dist * 0.22)))
      : Math.round(Math.min(540, Math.max(360, 280 + dist * 0.36)));

    flyTo(
      getLetterTop,
      durationMs,
      () => {
        mode = 'perched';
        setState('land');
        nextTarget.bump();

        window.setTimeout(() => {
          if (mode === 'perched' && activeTarget === nextTarget) {
            setState('idle');
          }
        }, 360);

        startFollowLoop();

        if (fromPause) {
          schedulePauseHop(pauseRemaining);
        }
      },
      () => {
        releaseTarget(0);
        mode = window.scrollY <= 18 ? 'bar' : 'perched';
        if (window.scrollY <= 18) jumpBackToBar();
      },
    );
  };

  // --- Scroll listener: exact choreographed letters + instant fast-scroll catch-up ---
  const onScroll = () => {
    const sy = window.scrollY;
    const rawDelta = sy - lastScrollY;
    if (Math.abs(rawDelta) > 1) {
      scrollDir = rawDelta > 0 ? 1 : -1;
    }
    const delta = Math.abs(rawDelta);
    lastScrollY = sy;

    if (sy <= 18) {
      if (mode !== 'bar') jumpBackToBar();
      return;
    }

    window.clearTimeout(pauseHopTimer);
    window.clearTimeout(scrollIdleTimer);

    const isFast = delta > 45;

    // Ride naturally with the exact letter (no artificial edge clamping/dragging!)
    if (mode === 'perched' && activeTarget?.charSpan.isConnected) {
      const r = activeTarget.charSpan.getBoundingClientRect();
      setWorldPos(r.left + r.width / 2 - PANDA_W / 2, r.top - PANDA_H + 3);
    }

    const best = pickSpotForScroll();

    if (mode === 'bar') {
      window.clearTimeout(barTimer);
      if (best) jumpToSpot(best.spot, best.found, isFast, false);
    } else if (best && best.spot.sectionKey !== currentSectionKey) {
      // Proactively jump to the next section's letter as soon as it enters view!
      jumpToSpot(best.spot, best.found, isFast, false);
    } else if (best && activeTarget?.charSpan.isConnected) {
      const r = activeTarget.charSpan.getBoundingClientRect();
      const leavingEarly =
        (scrollDir === 1 && r.top < window.innerHeight * 0.22) ||
        (scrollDir === -1 && r.bottom > window.innerHeight * 0.78);
      if (leavingEarly && best.spot.id !== activeTarget.spot.id) {
        jumpToSpot(best.spot, best.found, true, false);
      }
    }

    // When the user pauses scrolling (~1.0s), hop across the other hardcoded letters on this section!
    scrollIdleTimer = window.setTimeout(() => {
      if (window.scrollY <= 18) return;
      schedulePauseHop(3);
    }, 1000);
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  // Initial docked state on the menu bar
  mover.style.left = `${currentBarX}%`;
  setState('idle');
  scheduleBarNext(rand(2200, 3800));
}
