import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { initShaderLight, type LightMode } from './shaderLight';
import { createSoundEngine } from './soundEngine';
import { WorkFolders } from '@/components/WorkFolders';
import { OrbitHero } from '@/components/ui/orbit-cards-hero';
import { AboutDetails } from '@/components/AboutDetails';
import { ToolsShowcase } from '@/components/ToolsShowcase';
import { HireSection } from '@/components/HireSection';
import { ContactWheel } from '@/components/ContactWheel';
import { SwarmAgent } from '@/components/SwarmAgent';
import { initPandaMascot } from './pandaMascot';
import { initLetterHover } from './letterHover';
import { ProjectCaseStudyPage } from '@/components/ProjectCaseStudyPage';
import { SHOWCASE_PROJECTS } from '@/data/projects';

const headerInner = document.querySelector<HTMLElement>('.header-inner');
const shaderCanvas = document.getElementById('shader-light-canvas') as HTMLCanvasElement | null;
const shaderLight = shaderCanvas ? initShaderLight(shaderCanvas) : null;
const sound = createSoundEngine();
const centerLightTrigger = document.getElementById('center-light-trigger') as HTMLButtonElement | null;
const headerSoundBtn = document.getElementById('header-sound-btn') as HTMLButtonElement | null;
const headerAiVoiceBtn = document.getElementById('header-ai-voice-btn') as HTMLButtonElement | null;
const mobileMenuBtn = document.getElementById('mobile-menu-btn') as HTMLButtonElement | null;
const mobileNav = document.getElementById('mobile-nav');
const leftSidebar = document.querySelector<HTMLElement>('.left-sidebar');
const sidebarThemeBtn = document.getElementById('sidebar-theme-btn') as HTMLButtonElement | null;
const sidebarAgentBtn = document.getElementById('sidebar-agent-btn') as HTMLButtonElement | null;

// Cinematic Word-by-Word UI/UX Preloader
const preloader = document.getElementById('preloader');
const preloaderWord = document.getElementById('preloader-word');
const preloaderSub = document.getElementById('preloader-sub');
const preloaderStep = document.getElementById('preloader-step');
const preloaderTrackFill = document.getElementById('preloader-track-fill');
const preloaderSkip = document.getElementById('preloader-skip');

if (preloader && preloaderWord) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dismissed = false;

  const dismissPreloader = () => {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('is-done');
    window.setTimeout(() => {
      preloader.remove();
      runAutoHelloGreeting();
    }, 750);
  };

  preloaderSkip?.addEventListener('click', dismissPreloader);

  const sequence: { text: string; sub: string; hold: number; isBrand?: boolean }[] = [
    { text: 'Empathy.', sub: 'Understanding people before pixels', hold: 1050 },
    { text: 'Craft.', sub: 'Scalable systems built in Figma', hold: 1050 },
    { text: 'Motion.', sub: 'Interfaces that feel alive in 3D', hold: 1050 },
    { text: 'vgr', sub: 'UI/UX Designer · Portfolio & CV', hold: 1300, isBrand: true },
  ];

  const totalDuration = sequence.reduce(
    (sum, item, idx) => sum + item.hold + (idx < sequence.length - 1 ? 420 : 0),
    0
  );

  const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

  // Continuous 60fps progress bar across the full cinematic sequence
  if (!reducedMotion && preloaderTrackFill) {
    const startTime = performance.now();
    const tickBar = (now: number) => {
      if (dismissed) return;
      const progress = Math.min(1, (now - startTime) / totalDuration);
      preloaderTrackFill.style.transform = `scaleX(${progress})`;
      if (progress < 1) {
        requestAnimationFrame(tickBar);
      }
    };
    requestAnimationFrame(tickBar);
  }

  const runSequence = async () => {
    if (reducedMotion) {
      preloaderWord.classList.add('is-brand', 'is-visible');
      preloaderWord.innerHTML = 'vgr<span class="wordmark-dot">.</span>';
      if (preloaderSub) {
        preloaderSub.textContent = 'UI/UX Designer · Portfolio & CV';
        preloaderSub.classList.add('is-visible');
      }
      if (preloaderTrackFill) preloaderTrackFill.style.transform = 'scaleX(1)';
      await sleep(500);
      dismissPreloader();
      return;
    }

    for (let i = 0; i < sequence.length; i++) {
      if (dismissed) return;
      const item = sequence[i];

      if (preloaderStep) {
        preloaderStep.textContent = `0${i + 1} / 0${sequence.length}`;
      }

      preloaderWord.classList.remove('is-visible', 'is-exit', 'is-brand');
      preloaderSub?.classList.remove('is-visible', 'is-exit');

      if (item.isBrand) {
        preloaderWord.classList.add('is-brand');
        preloaderWord.innerHTML = 'vgr<span class="wordmark-dot">.</span>';
      } else {
        preloaderWord.textContent = item.text;
      }
      if (preloaderSub) {
        preloaderSub.textContent = item.sub;
      }

      // Force reflow so transition plays cleanly for every word
      void preloaderWord.offsetWidth;
      preloaderWord.classList.add('is-visible');
      preloaderSub?.classList.add('is-visible');
      await sleep(item.hold);

      if (dismissed) return;
      if (!item.isBrand) {
        preloaderWord.classList.remove('is-visible');
        preloaderWord.classList.add('is-exit');
        preloaderSub?.classList.remove('is-visible');
        preloaderSub?.classList.add('is-exit');
        await sleep(420);
      }
    }

    dismissPreloader();
  };

  void runSequence();
}

// Split nav & button text into staggered wave-char spans while preserving accessible names
function applyWaveText(el: HTMLElement, text: string): void {
  el.classList.add('wave-target');
  el.setAttribute('aria-label', text);
  el.replaceChildren();

  [...text].forEach((char, idx) => {
    const span = document.createElement('span');
    span.className = 'wave-char';
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--i', String(idx));
    span.textContent = char;
    el.appendChild(span);
  });
}

document
  .querySelectorAll<HTMLElement>('.primary-nav a, .mobile-nav a, .btn-cta, .btn-glass')
  .forEach((el) => {
    const label = el.textContent?.trim();
    if (label) {
      applyWaveText(el, label);
    }
  });

// Interactive specular sheen on left-sidebar
if (leftSidebar && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  leftSidebar.addEventListener('pointermove', (e) => {
    const rect = leftSidebar.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 100;
    const ny = ((e.clientY - rect.top) / rect.height) * 100;
    leftSidebar.style.setProperty('--dmx', `${nx.toFixed(1)}%`);
    leftSidebar.style.setProperty('--dmy', `${ny.toFixed(1)}%`);
  });
}

// Left Sidebar: Dark / Light Mode toggle
sidebarThemeBtn?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  sidebarThemeBtn.setAttribute(
    'aria-label',
    next === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
  );
  sidebarThemeBtn.setAttribute('title', next === 'light' ? 'Dark Mode' : 'Light Mode');
  shaderLight?.setTheme(next);
  currentTheme = next;
  const aboutOrbitContainer = document.getElementById('about-orbit-root');
if (aboutOrbitContainer) {
  createRoot(aboutOrbitContainer).render(
    React.createElement(OrbitHero, {
      hideNav: true,
      portraitSrc: '/gokul-raj.png',
      titleLine1: 'Gokul Raj V',
      titleLine2: 'UI/UX & 3D Motion.',
      subtitle:
        '2+ years freelance crafting intuitive interfaces in Figma.\nMBA Systems & Ops · B.Sc. Computer Technology.',
      primaryCta: 'Explore Work',
      secondaryCta: 'Tools & Skills',
      primaryHref: '#work',
      secondaryHref: '#tools',
    })
  );
}

renderWorkFolders();

const aboutDetailsContainer = document.getElementById('about-details-root');
if (aboutDetailsContainer) {
  createRoot(aboutDetailsContainer).render(React.createElement(AboutDetails));
}

const toolsShowcaseContainer = document.getElementById('tools-showcase-root');
if (toolsShowcaseContainer) {
  createRoot(toolsShowcaseContainer).render(React.createElement(ToolsShowcase));
}

const hireSectionContainer = document.getElementById('hire-section-root');
if (hireSectionContainer) {
  createRoot(hireSectionContainer).render(React.createElement(HireSection));
}

const contactWheelContainer = document.getElementById('contact-wheel-root');
if (contactWheelContainer) {
  createRoot(contactWheelContainer).render(React.createElement(ContactWheel));
}
});

// Header: Black Sound On/Off Toggle Button
headerSoundBtn?.addEventListener('click', () => {
  const next = !sound.isEnabled();
  sound.setEnabled(next);
  headerSoundBtn.classList.toggle('is-muted', !next);
  headerSoundBtn.setAttribute('aria-pressed', String(next));
  headerSoundBtn.setAttribute('aria-label', next ? 'Turn sound off' : 'Turn sound on');
  headerSoundBtn.setAttribute('title', next ? 'Sound On' : 'Sound Off');
  const labelEl = headerSoundBtn.querySelector('.header-sound-label');
  if (labelEl) {
    labelEl.textContent = next ? 'Sound On' : 'Sound Off';
  }
});

// One-time automatic greeting: ring morphs -> "Hey there, / it's vgr." -> reforms to ring -> stops.
// Afterward, clicking the center light toggles it anytime.
let currentLightMode: LightMode = 'ring';
let autoDone = false;
let autoTimers: number[] = [];

function applyLightMode(mode: LightMode): void {
  currentLightMode = mode;
  shaderLight?.setMode(mode);
}

function runAutoHelloGreeting(): void {
  if (autoDone) return;
  autoDone = true;

  autoTimers.push(
    window.setTimeout(() => {
      applyLightMode('greeting');
    }, 500)
  );

  autoTimers.push(
    window.setTimeout(() => {
      applyLightMode('ring');
    }, 3900)
  );
}

centerLightTrigger?.addEventListener('click', () => {
  autoTimers.forEach((id) => window.clearTimeout(id));
  autoTimers = [];
  applyLightMode(currentLightMode === 'ring' ? 'greeting' : 'ring');
});

// Normal page scroll: fade the stationary hero light shader gently off screen (no zoom portal)
let scrollRaf = 0;

const updateHeroShaderScroll = () => {
  scrollRaf = 0;
  const vh = Math.max(window.innerHeight, 1);
  const fade = Math.max(0, 1 - window.scrollY / (vh * 0.72));
  if (shaderCanvas) {
    shaderCanvas.style.opacity = fade.toFixed(3);
  }
  // Keep shader ring stationary at 0 (no zoom-out portal expansion)
  shaderLight?.setScroll(0);
  if (centerLightTrigger) {
    centerLightTrigger.style.pointerEvents = window.scrollY > vh * 0.35 ? 'none' : 'auto';
  }
  if (window.scrollY > vh * 0.25 && currentLightMode === 'greeting') {
    applyLightMode('ring');
  }
};

const handleScrollDrop = () => {
  if (!scrollRaf) {
    scrollRaf = requestAnimationFrame(updateHeroShaderScroll);
  }
};

window.addEventListener('scroll', handleScrollDrop, { passive: true });
handleScrollDrop();

const workFoldersContainer = document.getElementById('work-folders-root');
const workFoldersRoot = workFoldersContainer ? createRoot(workFoldersContainer) : null;
const workDialog = document.getElementById('work-dialog') as HTMLDialogElement | null;
const workDialogClose = document.getElementById('work-dialog-close');

let currentTheme: 'light' | 'dark' =
  document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

workDialogClose?.addEventListener('click', () => workDialog?.close());

if (workDialog && !('closedBy' in HTMLDialogElement.prototype)) {
  workDialog.addEventListener('click', (event) => {
    if (event.target !== workDialog) return;
    const rect = workDialog.getBoundingClientRect();
    const isContent =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!isContent) workDialog.close();
  });
}

// Full-Page Case Study Router (#/project/<id>)
const caseStudyMount = document.createElement('div');
caseStudyMount.id = 'project-page-root';
document.body.appendChild(caseStudyMount);
const caseStudyRoot = createRoot(caseStudyMount);

function renderCaseStudyFromHash(): void {
  const match = window.location.hash.match(/^#\/project\/([a-z0-9-]+)$/i);
  const projectId = match?.[1];
  const project = projectId ? SHOWCASE_PROJECTS.find((p) => p.id === projectId) : undefined;

  if (!project) {
    caseStudyRoot.render(null);
    document.body.style.overflow = '';
    return;
  }

  document.body.style.overflow = 'hidden';
  caseStudyRoot.render(
    React.createElement(ProjectCaseStudyPage, {
      project,
      onBack: () => {
        window.location.hash = '#work';
      },
      onSelectProject: (nextId: string) => {
        window.location.hash = `#/project/${nextId}`;
        caseStudyMount.querySelector('.pcs-page')?.scrollTo({ top: 0, behavior: 'smooth' });
      },
    })
  );
}

window.addEventListener('hashchange', renderCaseStudyFromHash);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && window.location.hash.startsWith('#/project/')) {
    window.location.hash = '#work';
  }
});
renderCaseStudyFromHash();

function renderWorkFolders(): void {
  if (!workFoldersRoot) return;
  workFoldersRoot.render(
    React.createElement(WorkFolders, {
      filter: 'All',
      theme: currentTheme,
      onOpenCaseStudy: (projectId: string) => {
        window.location.hash = `#/project/${projectId}`;
      },
    })
  );
}

const aboutOrbitContainer = document.getElementById('about-orbit-root');
if (aboutOrbitContainer) {
  createRoot(aboutOrbitContainer).render(
    React.createElement(OrbitHero, {
      hideNav: true,
      portraitSrc: '/gokul-raj.png',
      titleLine1: 'Gokul Raj V',
      titleLine2: 'UI/UX & 3D Motion.',
      subtitle:
        '2+ years freelance crafting intuitive interfaces in Figma.\nMBA Systems & Ops · B.Sc. Computer Technology.',
      primaryCta: 'Explore Work',
      secondaryCta: 'Tools & Skills',
      primaryHref: '#work',
      secondaryHref: '#tools',
    })
  );
}

renderWorkFolders();

const aboutDetailsContainer = document.getElementById('about-details-root');
if (aboutDetailsContainer) {
  createRoot(aboutDetailsContainer).render(React.createElement(AboutDetails));
}

const toolsShowcaseContainer = document.getElementById('tools-showcase-root');
if (toolsShowcaseContainer) {
  createRoot(toolsShowcaseContainer).render(React.createElement(ToolsShowcase));
}

const hireSectionContainer = document.getElementById('hire-section-root');
if (hireSectionContainer) {
  createRoot(hireSectionContainer).render(React.createElement(HireSection));
}

const contactWheelContainer = document.getElementById('contact-wheel-root');
if (contactWheelContainer) {
  createRoot(contactWheelContainer).render(React.createElement(ContactWheel));
}

// Left Sidebar: Floating AI Swarm Assistant Toggle + Header AI Voice Button
const swarmAgentContainer = document.getElementById('swarm-agent-root');
const swarmAgentRoot = swarmAgentContainer ? createRoot(swarmAgentContainer) : null;
let swarmOpen = false;
let aiVoiceEnabled = true;

function syncAiVoiceButton(): void {
  if (!headerAiVoiceBtn) return;
  headerAiVoiceBtn.hidden = !swarmOpen;
  headerAiVoiceBtn.classList.toggle('is-muted', !aiVoiceEnabled);
  headerAiVoiceBtn.setAttribute('aria-pressed', String(aiVoiceEnabled));
  headerAiVoiceBtn.setAttribute('aria-label', aiVoiceEnabled ? 'Turn AI voice off' : 'Turn AI voice on');
  headerAiVoiceBtn.setAttribute('title', aiVoiceEnabled ? 'AI Voice On' : 'AI Voice Off');
  const label = headerAiVoiceBtn.querySelector('.header-ai-voice-label');
  if (label) {
    label.textContent = aiVoiceEnabled ? 'Voice On' : 'Voice Off';
  }
}

function renderSwarmAgent(open: boolean): void {
  swarmOpen = open;
  sidebarAgentBtn?.setAttribute('aria-expanded', String(open));
  sidebarAgentBtn?.classList.toggle('is-active', open);
  syncAiVoiceButton();
  swarmAgentRoot?.render(
    React.createElement(SwarmAgent, {
      open,
      voiceEnabled: aiVoiceEnabled,
      onOpenChange: (next: boolean) => renderSwarmAgent(next),
    })
  );
}

renderSwarmAgent(false);
initPandaMascot();
initLetterHover();

sidebarAgentBtn?.addEventListener('click', () => {
  renderSwarmAgent(!swarmOpen);
});

headerAiVoiceBtn?.addEventListener('click', () => {
  aiVoiceEnabled = !aiVoiceEnabled;
  renderSwarmAgent(swarmOpen);
});

// Interactive specular light & subtle 3D bumpy tilt across the Liquid Glass header capsule
if (headerInner && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  headerInner.addEventListener('pointermove', (e) => {
    const rect = headerInner.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    headerInner.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    headerInner.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);

    const ry = ((nx - 0.5) * 3).toFixed(2);
    const rx = ((0.5 - ny) * 3).toFixed(2);
    headerInner.style.setProperty('--rx', `${rx}deg`);
    headerInner.style.setProperty('--ry', `${ry}deg`);
  });

  headerInner.addEventListener('pointerleave', () => {
    headerInner.style.setProperty('--rx', '0deg');
    headerInner.style.setProperty('--ry', '0deg');
  });
}

// Responsive Mobile Menu toggle
function setMobileMenu(open: boolean): void {
  if (!mobileMenuBtn || !mobileNav) return;
  mobileMenuBtn.setAttribute('aria-expanded', String(open));
  mobileMenuBtn.setAttribute(
    'aria-label',
    open ? 'Close navigation menu' : 'Open navigation menu'
  );
  mobileNav.hidden = !open;
}

mobileMenuBtn?.addEventListener('click', () => {
  const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
  setMobileMenu(!isOpen);
});

mobileNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMobileMenu(false));
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 860) {
    setMobileMenu(false);
  }
});
