const SKIP_SELECTOR =
  'input, textarea, select, button, svg, script, style, noscript, .preloader, .swarm-agent, .panda-track, .panda-world-layer, .panda-bump-word, .panda-bump-char, .oh-studio-type, .scroll-word-mask, [aria-hidden="true"]';

const ALLOWED_TAGS =
  'h1, h2, h3, h4, h5, h6, p, a, li, span, strong, em, b, small, .hero-display, .ad-big-num';

interface CaretResult {
  node: Node;
  offset: number;
}

function getCaretAtPoint(x: number, y: number): CaretResult | null {
  const doc = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  if (doc.caretRangeFromPoint) {
    const r = doc.caretRangeFromPoint(x, y);
    if (r) return { node: r.startContainer, offset: r.startOffset };
  }
  if (doc.caretPositionFromPoint) {
    const p = doc.caretPositionFromPoint(x, y);
    if (p) return { node: p.offsetNode, offset: p.offset };
  }
  return null;
}

/**
 * Lightweight, DOM-safe global letter-hover motion.
 * Uses caret hit-testing on pointer move so EVERY visible word across the site
 * responds with a playful spring lift, micro-tilt, and neighbor ripple on hover,
 * then restores the original plain text node cleanly once the animation settles.
 */
export function initLetterHover(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(hover: none)').matches) return;

  let rafPending = false;
  let lastX = 0;
  let lastY = 0;
  let lastKey = '';

  const activeWords = new WeakMap<HTMLElement, { timer: number; cleanup: () => void }>();

  const scheduleCleanup = (holder: HTMLElement, text: string, parent: Node) => {
    const prev = activeWords.get(holder);
    if (prev) window.clearTimeout(prev.timer);

    const cleanup = () => {
      if (!holder.isConnected) return;
      holder.replaceWith(document.createTextNode(text));
      parent.normalize();
      activeWords.delete(holder);
    };
    const timer = window.setTimeout(cleanup, 780);
    activeWords.set(holder, { timer, cleanup });
  };

  const triggerAt = (x: number, y: number) => {
    const caret = getCaretAtPoint(x, y);
    if (!caret || caret.node.nodeType !== Node.TEXT_NODE) {
      lastKey = '';
      return;
    }

    const textNode = caret.node as Text;
    const parent = textNode.parentElement;
    if (!parent || parent.closest(SKIP_SELECTOR) || !parent.closest(ALLOWED_TAGS)) {
      lastKey = '';
      return;
    }

    // Already inside an animated word wrapper — animate the hovered char directly
    if (parent.classList.contains('lh-char')) {
      const charKey = `span:${parent.dataset.lhId || ''}`;
      if (charKey === lastKey) return;
      lastKey = charKey;

      const holder = parent.parentElement;
      if (holder && holder.classList.contains('lh-word')) {
        const chars = Array.from(holder.children) as HTMLElement[];
        const idx = chars.indexOf(parent);
        if (idx !== -1) {
          parent.classList.remove('lh-hit');
          void parent.offsetWidth;
          parent.classList.add('lh-hit');

          const prev = chars[idx - 1];
          const next = chars[idx + 1];
          if (prev) {
            prev.classList.remove('lh-near');
            void prev.offsetWidth;
            prev.classList.add('lh-near');
          }
          if (next) {
            next.classList.remove('lh-near');
            void next.offsetWidth;
            next.classList.add('lh-near');
          }

          const wordText = holder.dataset.lhText || chars.map((c) => c.textContent || '').join('');
          if (holder.parentNode) scheduleCleanup(holder, wordText, holder.parentNode);
        }
      }
      return;
    }

    const raw = textNode.nodeValue || '';
    const offset = caret.offset;
    if (offset < 0 || offset >= raw.length) {
      lastKey = '';
      return;
    }

    // Ignore spaces/punctuation
    const ch = raw[offset];
    if (!/[A-Za-z0-9]/.test(ch)) {
      lastKey = '';
      return;
    }

    // Confirm pointer is genuinely over this text character rect (not blank padding)
    const testRange = document.createRange();
    testRange.setStart(textNode, offset);
    testRange.setEnd(textNode, offset + 1);
    const r = testRange.getBoundingClientRect();
    if (
      r.width < 2 ||
      r.height < 6 ||
      x < r.left - 3 ||
      x > r.right + 3 ||
      y < r.top - 3 ||
      y > r.bottom + 3
    ) {
      lastKey = '';
      return;
    }

    // Find the bounds of the word containing `offset`
    let start = offset;
    let end = offset + 1;
    while (start > 0 && /[A-Za-z0-9'’+-]/.test(raw[start - 1])) start--;
    while (end < raw.length && /[A-Za-z0-9'’+-]/.test(raw[end])) end++;
    if (end - start < 1 || end - start > 32) return;

    const wordKey = `${start}:${end}:${offset}:${raw.slice(start, end)}`;
    if (wordKey === lastKey) return;
    lastKey = wordKey;

    const wordText = raw.slice(start, end);
    const hitIndex = offset - start;

    const frag = document.createDocumentFragment();
    const beforeText = raw.slice(0, start);
    const afterText = raw.slice(end);
    if (beforeText) frag.appendChild(document.createTextNode(beforeText));

    const holder = document.createElement('span');
    holder.className = 'lh-word';
    holder.dataset.lhText = wordText;
    const stamp = Math.random().toString(36).slice(2, 7);

    const charSpans: HTMLSpanElement[] = [];
    for (let i = 0; i < wordText.length; i++) {
      const span = document.createElement('span');
      span.className = 'lh-char';
      span.dataset.lhId = `${stamp}-${i}`;
      span.textContent = wordText[i];
      holder.appendChild(span);
      charSpans.push(span);
    }

    frag.appendChild(holder);
    if (afterText) frag.appendChild(document.createTextNode(afterText));

    try {
      parent.replaceChild(frag, textNode);
    } catch {
      return;
    }

    const hit = charSpans[hitIndex];
    if (hit) {
      hit.classList.add('lh-hit');
      charSpans[hitIndex - 1]?.classList.add('lh-near');
      charSpans[hitIndex + 1]?.classList.add('lh-near');
    }

    scheduleCleanup(holder, wordText, parent);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        triggerAt(lastX, lastY);
      });
    },
    { passive: true },
  );
}
