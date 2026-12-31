export interface ProjectScreen {
  id: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  previewHtml: string;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  folder: string;
  platform: string;
  year: string;
  role: string;
  accent: string;
  summary: string;
  problem: string;
  tools: string[];
  metrics: { value: string; label: string }[];
  screens: ProjectScreen[];
}

const iphoneFrame = (body: string) => `
  <div class="mk-iphone">
    <div class="mk-iphone-screen">
      <div class="mk-status">
        <span>9:41</span>
        <div class="mk-island"></div>
        <div class="mk-status-icons"><i></i><i></i></div>
      </div>
      <div class="mk-iphone-body">${body}</div>
      <div class="mk-home-bar"></div>
    </div>
  </div>`;

const browserFrame = (url: string, body: string) => `
  <div class="mk-browser">
    <div class="mk-browser-chrome">
      <div class="mk-traffic"><i></i><i></i><i></i></div>
      <div class="mk-address"><span class="mk-lock"></span>${url}</div>
      <div class="mk-chrome-spacer"></div>
    </div>
    <div class="mk-browser-viewport">${body}</div>
  </div>`;

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'dating-app',
    title: 'Dating App UI/UX',
    folder: 'Mobile Apps',
    platform: 'iOS & Android',
    year: '2026',
    role: 'Lead UI/UX Designer',
    accent: '#7C5A48',
    summary:
      'An editorial, high-trust dating app crafted with warm neutral surfaces, structured profile cards, photo progress indicators, and subtle spring interactions — completely free of loud neon UI.',
    problem:
      'Most dating apps overwhelm users with flashing badges, aggressive gradients, and dense forms before a single genuine conversation happens.',
    tools: ['Figma', 'FlutterFlow', 'Framer'],
    metrics: [
      { value: '4 Steps', label: 'Onboarding' },
      { value: '60fps', label: 'Card Motion' },
      { value: 'iOS + And', label: 'Dual Kit' },
    ],
    screens: [
      {
        id: 'dating-discover',
        tag: '01 · Discovery Feed',
        title: 'Production Profile Card & Photo Rail',
        description:
          'Top story-style photo segments, a subtle verified badge, scannable bio details, and balanced circular action controls sit comfortably inside the natural iPhone thumb zone.',
        highlights: ['4-segment photo indicator pinned inside card top', 'Verified identity & compatibility pills on soft scrim', 'Balanced Pass · Super · Like circular action dock'],
        previewHtml: iphoneFrame(`
          <div class="mk-app-nav">
            <strong>Discover</strong>
            <span class="mk-nav-pill">Chennai · 5km</span>
          </div>
          <div class="mk-dt-card">
            <div class="mk-dt-photo">
              <div class="mk-photo-steps"><i class="is-on"></i><i></i><i></i><i></i></div>
              <div class="mk-dt-top-badges">
                <span class="mk-dt-match">94% match</span>
                <span class="mk-dt-ver">✓ Verified</span>
              </div>
              <div class="mk-dt-silhouette"></div>
              <div class="mk-dt-meta">
                <strong>Aarav, 24</strong>
                <span>Product Designer · B.Des</span>
                <small>Speaks English, Tamil · 2.4 km away</small>
              </div>
            </div>
            <div class="mk-dt-tags">
              <span>Architecture</span><span>Pour-over</span><span>35mm Film</span>
            </div>
          </div>
          <div class="mk-dt-actions">
            <span class="mk-circle-btn" aria-label="Pass">✕</span>
            <span class="mk-circle-btn mk-circle-mid" aria-label="Bookmark">★</span>
            <span class="mk-circle-btn mk-circle-dark" aria-label="Like">♥</span>
          </div>
        `),
      },
      {
        id: 'dating-profile',
        tag: '02 · Prompt & Match Detail',
        title: 'Editorial Prompts & Quick Reply Flow',
        description:
          'Replaces walls of bio text with crisp conversational prompt cards and a direct Reply action that launches a lightweight message sheet.',
        highlights: ['Single-tap prompt reply reduces blank-message drop-off', 'Clear section spacing modeled on iOS Human Interface Guidelines', 'Consistent 4-tab bottom navigation bar'],
        previewHtml: iphoneFrame(`
          <div class="mk-app-nav">
            <strong>Aarav, 24</strong>
            <span class="mk-muted-text">Active today</span>
          </div>
          <div class="mk-dt-prompt">
            <span class="mk-micro-label">My ideal Sunday</span>
            <p>“Slow pour-over coffee, a quiet sketchbook, and a sunset ride along ECR.”</p>
            <div class="mk-prompt-foot">
              <span class="mk-text-action">Send a reply →</span>
              <span class="mk-prompt-heart">♡</span>
            </div>
          </div>
          <div class="mk-dt-prompt mk-dt-prompt-soft">
            <span class="mk-micro-label">Quick details</span>
            <div class="mk-dt-kv">
              <span>Work</span><strong>UI/UX Studio</strong>
              <span>Goal</span><strong>Long-term</strong>
            </div>
          </div>
          <div class="mk-tabbar">
            <span class="is-on">Feed</span><span>Likes</span><span>Chat</span><span>Profile</span>
          </div>
        `),
      },
    ],
  },
  {
    id: 'chat-app',
    title: 'Real-Time Chat App',
    folder: 'Mobile Apps',
    platform: 'iOS & Android',
    year: '2026',
    role: 'UI/UX & Motion Designer',
    accent: '#475569',
    summary:
      'A calm, production-grade messaging app featuring tight bubble grouping, timestamps, read receipts (`✓✓`), inline voice waveform playback, emoji reaction pills, and a clean searchable inbox.',
    problem:
      'Busy team and personal chats feel exhausting when bright colors, oversized media boxes, and repeated metadata compete on screen.',
    tools: ['Figma', 'Framer', 'FlutterFlow'],
    metrics: [
      { value: '1-Tap', label: 'Quick Reply' },
      { value: 'Voice', label: 'Waveform UI' },
      { value: 'WCAG AA', label: 'Contrast' },
    ],
    screens: [
      {
        id: 'chat-conversation',
        tag: '01 · Thread Screen',
        title: 'Production Thread with Receipts & Reactions',
        description:
          'Balances soft neutral incoming bubbles against crisp charcoal outgoing messages — keeping timestamps, read receipts, and reaction pills legible without clutter.',
        highlights: ['Real timestamps and double-check read indicators', 'Inline emoji reaction badge under key replies', 'Interactive-style voice note scrubber & duration'],
        previewHtml: iphoneFrame(`
          <div class="mk-chat-header">
            <span class="mk-avatar-sm">DS</span>
            <div class="mk-chat-hmeta"><strong>Design Team</strong><span>3 members · Online</span></div>
            <span class="mk-h-action">•••</span>
          </div>
          <div class="mk-chat-list">
            <div class="mk-date-chip">Today</div>
            <div class="mk-msg mk-msg-in">
              Uploaded the updated iOS checkout screens to Figma.
              <small class="mk-msg-time">9:38 AM</small>
            </div>
            <div class="mk-msg mk-msg-out">
              Reviewed — spacing and contrast look production-ready.
              <small class="mk-msg-time">9:39 AM ✓✓</small>
              <span class="mk-react-badge">👍 2</span>
            </div>
            <div class="mk-msg mk-msg-in mk-voice-note">
              <span class="mk-play">▶</span>
              <span class="mk-bars-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
              <small>0:18</small>
            </div>
            <div class="mk-msg mk-msg-in mk-typing-pill"><i></i><i></i><i></i></div>
          </div>
          <div class="mk-chat-input">
            <span>Write a message…</span>
            <span class="mk-send-circle">↑</span>
          </div>
        `),
      },
      {
        id: 'chat-inbox',
        tag: '02 · Inbox View',
        title: 'Organized Inbox with Filter Pills & Unreads',
        description:
          'Single-line previews, subtle filter chips (`All`, `Unread`, `Groups`), and crisp hairline dividers make scanning 20+ chats effortless.',
        highlights: ['Compact top filter pills eliminate nested folders', 'Clean initials avatars in muted studio tones', 'Clear unread count badges aligned to right grid'],
        previewHtml: iphoneFrame(`
          <div class="mk-app-nav"><strong>Messages</strong><span class="mk-muted-text">Edit</span></div>
          <div class="mk-search-box">Search conversations…</div>
          <div class="mk-filter-row"><span class="is-on">All</span><span>Unread</span><span>Groups</span></div>
          <div class="mk-inbox-list">
            <div class="mk-inbox-row">
              <span class="mk-avatar-sm">AK</span>
              <div class="mk-inbox-meta"><strong>Ananya K</strong><span>Shared 3 design frames</span></div>
              <div class="mk-inbox-end"><small>9:40</small><span class="mk-unread">2</span></div>
            </div>
            <div class="mk-inbox-row">
              <span class="mk-avatar-sm mk-av-warm">RV</span>
              <div class="mk-inbox-meta"><strong>Rahul V</strong><span>Call at 4:30 PM works</span></div>
              <div class="mk-inbox-end"><small>9:12</small></div>
            </div>
            <div class="mk-inbox-row">
              <span class="mk-avatar-sm mk-av-sage">UX</span>
              <div class="mk-inbox-meta"><strong>Product Ops</strong><span>Sprint notes pinned</span></div>
              <div class="mk-inbox-end"><small>8:05</small></div>
            </div>
          </div>
          <div class="mk-tabbar">
            <span class="is-on">Chats</span><span>Calls</span><span>Files</span><span>You</span>
          </div>
        `),
      },
    ],
  },
  {
    id: 'habit-app',
    title: 'Daily Focus & Habit App',
    folder: 'Mobile Apps',
    platform: 'iOS & Android',
    year: '2025',
    role: 'UI/UX Designer',
    accent: '#4F6F52',
    summary:
      'A serene daily routine and Pomodoro focus companion built with muted sage progress cues, clean time-blocked tasks, and effortless two-tap completion.',
    problem:
      'Dense enterprise task managers overwhelm individuals who simply want to see today’s top priorities and keep their streak alive.',
    tools: ['Figma', 'FlutterFlow'],
    metrics: [
      { value: '14 Days', label: 'Streak Card' },
      { value: '2 Taps', label: 'Check-In' },
      { value: 'Adaptive', label: 'Dark & Light' },
    ],
    screens: [
      {
        id: 'habit-overview',
        tag: '01 · Today & Focus Timer',
        title: 'Live Deep-Work Card & Time-Blocked Schedule',
        description:
          'Pairs a calm 25-minute focus session card right above today’s time-blocked checklist so planning and execution happen on one screen.',
        highlights: ['Clean Pomodoro timer block with active status', 'Muted sage completion states for zero visual stress', 'Scheduled time tags aligned consistently right'],
        previewHtml: iphoneFrame(`
          <div class="mk-app-nav">
            <strong>Today</strong>
            <span class="mk-sage-pill">14d streak</span>
          </div>
          <div class="mk-focus-card">
            <div><span class="mk-micro-label">Deep Work</span><strong>25:00</strong></div>
            <span class="mk-focus-btn">Start</span>
          </div>
          <div class="mk-hb-summary">
            <div class="mk-hb-top"><span>Daily progress</span><strong>4 / 6 completed</strong></div>
            <div class="mk-hb-track"><i style="width:67%"></i></div>
          </div>
          <div class="mk-hb-list">
            <div class="mk-hb-row is-done"><i>✓</i><span>Morning reading</span><small>8:30 AM</small></div>
            <div class="mk-hb-row is-done"><i>✓</i><span>Wireframe sprint</span><small>10:00 AM</small></div>
            <div class="mk-hb-row"><i></i><span>Export UI tokens</span><small>2:00 PM</small></div>
          </div>
          <div class="mk-tabbar">
            <span class="is-on">Today</span><span>Stats</span><span>Focus</span><span>Prefs</span>
          </div>
        `),
      },
    ],
  },
  {
    id: 'browser-ui',
    title: 'Modern Browser UI',
    folder: 'Desktop & OS',
    platform: 'macOS · Windows · iOS',
    year: '2026',
    role: 'Product & UI/UX Designer',
    accent: '#334155',
    summary:
      'A production-ready spatial browser concept for macOS, Windows, and iOS featuring a vertical workspace sidebar, real split-pane web rendering, pinned favicons, and Cmd+K search.',
    problem:
      'Classic horizontal tab strips break down after 15+ open research tabs, hiding page titles and slowing context switching.',
    tools: ['Figma', 'Framer', 'Blender'],
    metrics: [
      { value: '3 OS', label: 'Cross-Platform' },
      { value: 'Split', label: 'Dual Canvas' },
      { value: 'Cmd+K', label: 'Command Bar' },
    ],
    screens: [
      {
        id: 'browser-desktop',
        tag: '01 · Full Browser Chrome',
        title: 'Vertical Spaces Rail & Real Dual-Pane Split',
        description:
          'Groups pinned tools and active tabs vertically by workspace while rendering two live views side-by-side — zero wasted chrome, crisp document readability.',
        highlights: ['Real pinned workspace switcher (`Studio`, `Client`)', 'Active SSL address pill with Cmd+K hint', 'Actual typographic spec & token preview in split panes'],
        previewHtml: browserFrame('vgr.studio / design-system', `
          <div class="mk-arc-layout">
            <aside class="mk-arc-rail">
              <div class="mk-arc-cmd">Search · ⌘K</div>
              <div class="mk-arc-space">Studio</div>
              <div class="mk-arc-tab is-active">Design System</div>
              <div class="mk-arc-tab">Typography Refs</div>
              <div class="mk-arc-tab">Motion Spec</div>
              <div class="mk-arc-space">Client</div>
              <div class="mk-arc-tab">Brief & Notes</div>
            </aside>
            <div class="mk-arc-canvas">
              <div class="mk-arc-pane">
                <span class="mk-micro-label">Spec · Tokens v2.4</span>
                <strong>Elevation & Radii</strong>
                <p class="mk-real-copy">Use subtle 1px hairlines and soft neutral shadows across cards, popovers, and dialogs.</p>
                <div class="mk-mini-spec-row"><span>Card</span><strong>16px</strong></div>
                <div class="mk-mini-spec-row"><span>Button</span><strong>999px</strong></div>
              </div>
              <div class="mk-arc-pane mk-arc-pane-tinted">
                <span class="mk-micro-label">Preview · Palette</span>
                <strong>Neutral Surface</strong>
                <div class="mk-swatch-grid">
                  <span style="background:#18181b" title="Ink"></span>
                  <span style="background:#52525b" title="Slate"></span>
                  <span style="background:#8b5e4b" title="Clay"></span>
                  <span style="background:#4f6f52" title="Sage"></span>
                  <span style="background:#e4e4e7" title="Line"></span>
                  <span style="background:#fafafa;border:1px solid #d4d4d8" title="Canvas"></span>
                </div>
                <span class="mk-real-badge">WCAG AA Verified</span>
              </div>
            </div>
          </div>
        `),
      },
    ],
  },
  {
    id: 'windows-shell',
    title: 'Windows Workspace UI',
    folder: 'Desktop & OS',
    platform: 'Windows',
    year: '2025',
    role: 'UI/UX Designer',
    accent: '#475569',
    summary:
      'A matte desktop shell concept for Windows featuring clean snapped productivity apps, live inspector details, and a minimal centered dock with running indicators.',
    problem:
      'Heavy window borders, loud wallpapers, and cluttered taskbars drain focus during multi-window design and engineering sessions.',
    tools: ['Figma', 'Blender'],
    metrics: [
      { value: 'Matte', label: 'Mica Layers' },
      { value: '2–4x', label: 'Window Snap' },
      { value: 'Clean', label: 'Focus Dock' },
    ],
    screens: [
      {
        id: 'windows-desktop',
        tag: '01 · Snapped Productivity Pair',
        title: 'Design Inspector + Sprint Board Above Minimal Dock',
        description:
          'Demonstrates real multitasking ergonomics: a component inspector on the left paired with an active task board on the right, grounded by a clean floating dock.',
        highlights: ['Real spacing/radius properties inside left inspector', 'Actionable sprint task rows with muted status pills', 'Centered taskbar dock with subtle active dot indicators'],
        previewHtml: browserFrame('windows-workspace / dual-snap', `
          <div class="mk-win-desk">
            <div class="mk-win-pair">
              <div class="mk-win-tile">
                <div class="mk-win-titlebar"><strong>Inspector</strong><span>Card / Default</span></div>
                <div class="mk-prop-row"><span>Width</span><strong>320 px</strong></div>
                <div class="mk-prop-row"><span>Radius</span><strong>20 px</strong></div>
                <div class="mk-prop-row"><span>Padding</span><strong>16 px</strong></div>
                <div class="mk-prop-row"><span>Fill</span><strong>#FFFFFF</strong></div>
              </div>
              <div class="mk-win-tile">
                <div class="mk-win-titlebar"><strong>Sprint Tasks</strong><span>3 open</span></div>
                <div class="mk-task-line"><span>Finalize modal flow</span><small class="mk-pill-sage">Done</small></div>
                <div class="mk-task-line"><span>QA mobile breakpoints</span><small class="mk-pill-amber">Review</small></div>
                <div class="mk-task-line"><span>Ship v2 token sheet</span><small>Next</small></div>
              </div>
            </div>
            <div class="mk-win-dock">
              <span class="is-run"><i></i></span>
              <span class="is-run"><i></i></span>
              <span><i></i></span>
              <span><i></i></span>
              <span><i></i></span>
            </div>
          </div>
        `),
      },
    ],
  },
  {
    id: 'macos-utility',
    title: 'macOS Menu Utility',
    folder: 'Desktop & OS',
    platform: 'macOS',
    year: '2025',
    role: 'UI/UX Designer',
    accent: '#52525B',
    summary:
      'A native-feeling macOS menu-bar popover built for instant Focus toggles, recent clipboard snippets, and zero-friction keyboard shortcuts.',
    problem:
      'Navigating deep into System Settings for everyday toggles breaks creative concentration.',
    tools: ['Figma', 'Framer'],
    metrics: [
      { value: '0.2s', label: 'Menu Open' },
      { value: 'Native', label: 'macOS Feel' },
      { value: '⌘⇧V', label: 'Quick Paste' },
    ],
    screens: [
      {
        id: 'macos-menu',
        tag: '01 · Popover Panel',
        title: 'Quick Controls & Recent Clipboard History',
        description:
          'Crisp single-row matte switches sit directly above timestamped clipboard entries with inline keyboard shortcut hints.',
        highlights: ['Clean top macOS menu bar context', 'Clear active/inactive toggle contrast', 'Timestamped snippet rows with shortcut badge'],
        previewHtml: browserFrame('macos / menu-bar-utility', `
          <div class="mk-mac-stage">
            <div class="mk-mac-strip">
              <strong>vgr.</strong><span>File</span><span>Edit</span><span>View</span>
              <span class="mk-mac-right">⌘⇧V · 9:41 AM</span>
            </div>
            <div class="mk-mac-popover">
              <div class="mk-mac-row"><span>Focus Mode</span><i class="mk-toggle is-on"></i></div>
              <div class="mk-mac-row"><span>Clipboard Sync</span><i class="mk-toggle is-on"></i></div>
              <div class="mk-mac-row"><span>Mute Alerts</span><i class="mk-toggle"></i></div>
              <div class="mk-mac-divider"></div>
              <span class="mk-micro-label">Recent Clipboard</span>
              <div class="mk-mac-clip-row"><strong>rajgokul204@gmail.com</strong><small>2m</small></div>
              <div class="mk-mac-clip-row"><strong>vgr.link/ux26</strong><small>14m</small></div>
            </div>
          </div>
        `),
      },
    ],
  },
  {
    id: 'url-shortener',
    title: 'URL Shortener Web App',
    folder: 'Websites & SaaS',
    platform: 'Web App',
    year: '2026',
    role: 'UI/UX & Web Designer',
    accent: '#3F6212',
    summary:
      'A crisp, ad-free URL shortener web app with instant link shortening, custom alias editing, 7-day traffic analytics, and one-click copy/QR sharing.',
    problem:
      'Existing link shorteners bury a simple paste-and-shorten flow under noisy banner ads, popups, and confusing settings.',
    tools: ['Figma', 'Framer', 'FlutterFlow'],
    metrics: [
      { value: '1-Click', label: 'Shorten + Copy' },
      { value: 'QR', label: 'Share Card' },
      { value: 'Live', label: 'Click Stats' },
    ],
    screens: [
      {
        id: 'url-dashboard',
        tag: '01 · SaaS Dashboard',
        title: 'Shorten Input, KPI Deltas & Traffic Table',
        description:
          'Puts the destination input and Shorten action directly at top above clean KPI cards (`+18%`), a minimalist 7-day bar chart, and an actionable link ledger.',
        highlights: ['Clean custom slug preview (`vgr.link/ux26`)', 'Readable KPI trend tags without loud neon colors', 'Direct Copy & QR actions on every table row'],
        previewHtml: browserFrame('vgr.link / dashboard', `
          <div class="mk-saas-wrap">
            <div class="mk-url-form">
              <span class="mk-url-input">https://gokulraj.design/case-study/browser-ui</span>
              <span class="mk-url-cta">Shorten</span>
            </div>
            <div class="mk-url-metrics">
              <div><span>Active Links</span><strong>28 <em class="mk-delta">+4</em></strong></div>
              <div><span>Total Clicks</span><strong>4,912 <em class="mk-delta">+18%</em></strong></div>
              <div><span>Top Referrer</span><strong>LinkedIn</strong></div>
            </div>
            <div class="mk-chart-row">
              <span class="mk-micro-label">Last 7 days</span>
              <div class="mk-mini-bars">
                <i style="height:36%"></i><i style="height:58%"></i><i style="height:44%"></i>
                <i style="height:72%"></i><i style="height:64%"></i><i style="height:92%"></i><i style="height:78%"></i>
              </div>
            </div>
            <div class="mk-url-table">
              <div class="mk-url-row"><strong>vgr.link/ux26</strong><span>1,248 clicks</span><small>Copy</small><small>QR</small></div>
              <div class="mk-url-row"><strong>vgr.link/work</strong><span>842 clicks</span><small>Copy</small><small>QR</small></div>
            </div>
          </div>
        `),
      },
    ],
  },
  {
    id: 'kot-billing',
    title: 'KOT & Billing SaaS',
    folder: 'Websites & SaaS',
    platform: 'Web SaaS · POS',
    year: '2026',
    role: 'Lead UI/UX Designer',
    accent: '#9A6732',
    summary:
      'Production restaurant Kitchen Order Ticket (KOT) and GST billing software UI featuring live floor table boards, guest counts, itemized tax breakdowns, and print-ready invoice actions.',
    problem:
      'Cashiers and kitchen teams struggled with cramped buttons and confusing neon dashboards during busy dinner rushes.',
    tools: ['Figma', 'Framer'],
    metrics: [
      { value: '2x', label: 'Faster Billing' },
      { value: 'Live', label: 'KOT Queue' },
      { value: 'GST', label: 'Ready Invoice' },
    ],
    screens: [
      {
        id: 'kot-pos',
        tag: '01 · Live POS & Billing',
        title: 'Floor Table Status & Itemized GST Invoice',
        description:
          'Pairs high-contrast muted table cards (guest count + elapsed prep time) with a live right-hand KOT drawer including CGST/SGST breakdown and instant Settle trigger.',
        highlights: ['Muted amber (Preparing) & sage (Ready) status system', 'Guest count and elapsed timer right on each tile', 'Complete subtotal, CGST/SGST & Settle Bill controls'],
        previewHtml: browserFrame('servebill.app / pos · Dinner Service', `
          <div class="mk-pos-layout">
            <div class="mk-pos-left">
              <div class="mk-pos-subhead"><strong>Floor Plan</strong><span>14 active tables</span></div>
              <div class="mk-pos-tables">
                <div class="mk-tbl is-prep"><strong>T-04</strong><span>Preparing · 12m</span><small>4 guests</small></div>
                <div class="mk-tbl is-ready"><strong>T-07</strong><span>Ready to serve</span><small>2 guests</small></div>
                <div class="mk-tbl"><strong>T-09</strong><span>Available</span><small>6 seats</small></div>
                <div class="mk-tbl is-prep"><strong>T-12</strong><span>Preparing · 6m</span><small>3 guests</small></div>
              </div>
            </div>
            <div class="mk-pos-bill">
              <div class="mk-bill-head"><strong>KOT #248</strong><span>Table 04</span></div>
              <div class="mk-bill-line"><span>2× Masala Dosa</span><span>₹240</span></div>
              <div class="mk-bill-line"><span>1× Paneer Roast</span><span>₹180</span></div>
              <div class="mk-bill-line"><span>2× Filter Coffee</span><span>₹100</span></div>
              <div class="mk-bill-line mk-bill-muted"><span>CGST + SGST (5%)</span><span>₹26</span></div>
              <div class="mk-bill-total"><span>Total</span><strong>₹546</strong></div>
              <div class="mk-bill-actions">
                <span class="mk-btn-ghost">Print KOT</span>
                <span class="mk-btn-solid">Settle</span>
              </div>
            </div>
          </div>
        `),
      },
    ],
  },
  {
    id: 'gas-warehouse',
    title: 'Gas Agency Warehouse Web',
    folder: 'Websites & SaaS',
    platform: 'Web Ops Platform',
    year: '2025',
    role: 'UI/UX Designer',
    accent: '#7C3E3E',
    summary:
      'A warehouse management platform for a gas agency tracking filled and empty cylinders by type (`14.2kg`, `19kg`, `5kg`), vehicle dispatches, dealer returns, and low-stock zone warnings.',
    problem:
      'Paper logbooks created frequent mismatches between filled cylinders dispatched and empty cylinders returned by delivery trucks.',
    tools: ['Figma', 'FlutterFlow'],
    metrics: [
      { value: '342', label: 'Filled Stock' },
      { value: 'Zero', label: 'Lost Ledgers' },
      { value: 'Alerts', label: 'Low Stock UI' },
    ],
    screens: [
      {
        id: 'gas-inventory',
        tag: '01 · Operations Console',
        title: 'Stock Breakdown, Alert Tile & Dispatch Log',
        description:
          'Gives warehouse supervisors live counts across domestic and commercial cylinders, a muted terracotta low-stock alert, and clear truck dispatch status rows.',
        highlights: ['Real cylinder breakdown (14.2kg · 19kg · 5kg)', 'Unmistakable yet calm low-stock warning tile', 'Trackable driver & route dispatch ledger rows'],
        previewHtml: browserFrame('flameops.app / warehouse-console', `
          <div class="mk-saas-wrap">
            <div class="mk-url-metrics">
              <div><span>14.2kg Domestic</span><strong>342</strong></div>
              <div><span>19kg Commercial</span><strong>88</strong></div>
              <div class="mk-kpi-warn"><span>Low Stock</span><strong>2 Zones</strong></div>
            </div>
            <div class="mk-cap-wrap">
              <div class="mk-hb-top"><span>Warehouse Fill Capacity</span><strong>76% · 430 / 565</strong></div>
              <div class="mk-hb-track"><i style="width:76%;background:#7c5a48"></i></div>
            </div>
            <div class="mk-url-table">
              <div class="mk-url-row"><strong>TN-37-B-4410 · North Route</strong><span>64 filled out</span><small class="mk-pill-amber">In Transit</small></div>
              <div class="mk-url-row"><strong>Dealer West Zone · Return</strong><span>40 empty in</span><small class="mk-pill-sage">Verified</small></div>
            </div>
          </div>
        `),
      },
    ],
  },
];
