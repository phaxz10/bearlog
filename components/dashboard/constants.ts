export type CssTemplate = {
  id: string;
  name: string;
  description: string;
  palette: string[];
  css: string;
};

export const widgetCssTemplates: CssTemplate[] = [
  {
    id: "neon-adaptive",
    name: "Neon Adaptive",
    description: "Cyan and magenta glow with dark-aware variables.",
    palette: ["#00d4ff", "#ff2bd6", "#9dff00", "#0b1120"],
    css: `:root {
  --bl-neon-cyan: #00d4ff;
  --bl-neon-pink: #ff2bd6;
  --bl-neon-lime: #9dff00;
  --bl-bg: #f5fbff;
  --bl-surface: #ffffff;
  --bl-text: #0f172a;
  --bl-muted: #475569;
  --bl-border: rgba(15, 23, 42, 0.14);
}

:root[data-theme="dark"],
html.dark {
  --bl-bg: #060a14;
  --bl-surface: #0b1120;
  --bl-text: #e6f7ff;
  --bl-muted: #93a8c8;
  --bl-border: rgba(0, 212, 255, 0.28);
}

#bearlog-widget-button {
  background: linear-gradient(135deg, var(--bl-neon-cyan), var(--bl-neon-pink));
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.24);
  box-shadow: 0 8px 24px rgba(0, 212, 255, 0.32), 0 0 24px rgba(255, 43, 214, 0.34);
}

#bearlog-widget-modal {
  background: radial-gradient(circle at 8% 0%, rgba(0, 212, 255, 0.14), transparent 40%), var(--bl-surface);
  color: var(--bl-text);
  border: 1px solid var(--bl-border);
}

.bearlog-widget-header:hover { background: rgba(0, 212, 255, 0.08); }
.bearlog-widget-header--open { background: rgba(255, 43, 214, 0.08); }
.bearlog-widget-title { color: var(--bl-text); }
.bearlog-widget-chevron { color: var(--bl-neon-cyan); }
.bearlog-widget-body,
.bearlog-widget-body p,
.bearlog-widget-date,
.bearlog-widget-footer { color: var(--bl-muted); }
.bearlog-widget-see-all a { color: var(--bl-neon-cyan); }
.bearlog-widget-body a { color: var(--bl-neon-cyan); }
.bearlog-widget-body h1,
.bearlog-widget-body h2,
.bearlog-widget-body h3,
.bearlog-widget-body h4,
.bearlog-widget-body h5,
.bearlog-widget-body h6,
.bearlog-widget-body strong { color: var(--bl-text); }
.bearlog-widget-body h1 a,
.bearlog-widget-body h2 a,
.bearlog-widget-body h3 a,
.bearlog-widget-body h4 a,
.bearlog-widget-body h5 a,
.bearlog-widget-body h6 a { color: var(--bl-text); text-decoration-color: currentColor; }
.bearlog-widget-body ul,
.bearlog-widget-body ol,
.bearlog-widget-body blockquote { color: var(--bl-muted); }
.bearlog-widget-body hr { border-top-color: var(--bl-border); }
.bearlog-widget-body blockquote {
  background: rgba(0, 212, 255, 0.08);
  border-left-color: rgba(255, 43, 214, 0.45);
}
.bearlog-widget-body pre,
.bearlog-widget-body code { background: rgba(15, 23, 42, 0.08); color: var(--bl-text); }
`,
  },
  {
    id: "matrix-terminal",
    name: "Matrix Terminal",
    description: "Monochrome terminal vibe with green accents.",
    palette: ["#89ff6d", "#3ddc97", "#0a0f0a", "#d6ffd0"],
    css: `#bearlog-widget-button {
  background: #0f1a0f;
  color: #89ff6d;
  border: 1px solid #3ddc97;
  box-shadow: 0 0 0 1px rgba(137, 255, 109, 0.25) inset, 0 0 18px rgba(61, 220, 151, 0.28);
}

#bearlog-widget-modal {
  background: #0a0f0a;
  color: #d6ffd0;
  border: 1px solid rgba(61, 220, 151, 0.35);
}

.bearlog-widget-header { border-bottom: 1px solid rgba(61, 220, 151, 0.22); }
.bearlog-widget-header:hover,
.bearlog-widget-header--open { background: rgba(61, 220, 151, 0.08); }
.bearlog-widget-title { color: #e8ffe4; }
.bearlog-widget-chevron,
.bearlog-widget-see-all a { color: #89ff6d; }
.bearlog-widget-body a { color: #89ff6d; }
.bearlog-widget-body,
.bearlog-widget-body p,
.bearlog-widget-date,
.bearlog-widget-footer { color: #9fcca0; }
.bearlog-widget-category {
  background: rgba(137, 255, 109, 0.14);
  border: 1px solid rgba(137, 255, 109, 0.42);
  color: #c9ffbf;
}
.bearlog-widget-body h1,
.bearlog-widget-body h2,
.bearlog-widget-body h3,
.bearlog-widget-body h4,
.bearlog-widget-body h5,
.bearlog-widget-body h6,
.bearlog-widget-body strong { color: #e8ffe4; }
.bearlog-widget-body h1 a,
.bearlog-widget-body h2 a,
.bearlog-widget-body h3 a,
.bearlog-widget-body h4 a,
.bearlog-widget-body h5 a,
.bearlog-widget-body h6 a { color: #e8ffe4; text-decoration-color: currentColor; }
.bearlog-widget-body ul,
.bearlog-widget-body ol,
.bearlog-widget-body blockquote { color: #9fcca0; }
.bearlog-widget-body hr { border-top-color: rgba(61, 220, 151, 0.35); }
.bearlog-widget-body blockquote {
  background: rgba(61, 220, 151, 0.08);
  border-left-color: rgba(137, 255, 109, 0.55);
}
.bearlog-widget-body pre,
.bearlog-widget-body code { background: rgba(15, 26, 15, 0.9); color: #c9ffbf; }
`,
  },
  {
    id: "glass-ice",
    name: "Glass Ice",
    description: "Icy glass card with subtle neon edge highlights.",
    palette: ["#59d0ff", "#9ae6ff", "#ffffff", "#10243d"],
    css: `#bearlog-widget-button {
  background: linear-gradient(120deg, #59d0ff, #9ae6ff);
  color: #08213d;
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow: 0 10px 26px rgba(16, 36, 61, 0.28);
}

#bearlog-widget-modal {
  background: rgba(255, 255, 255, 0.84);
  color: #10243d;
  border: 1px solid rgba(89, 208, 255, 0.35);
  backdrop-filter: blur(10px);
}

:root[data-theme="dark"] #bearlog-widget-modal,
html.dark #bearlog-widget-modal {
  background: rgba(10, 20, 36, 0.88);
  color: #dbf4ff;
  border-color: rgba(89, 208, 255, 0.45);
}
.bearlog-widget-header--open { background: rgba(89, 208, 255, 0.12); }
.bearlog-widget-header:hover { background: rgba(89, 208, 255, 0.09); }
.bearlog-widget-title { color: inherit; }
.bearlog-widget-body a { color: #0a6fa4; }
.bearlog-widget-body,
.bearlog-widget-body p,
.bearlog-widget-date,
.bearlog-widget-footer { color: #2f4f75; }
.bearlog-widget-body h1,
.bearlog-widget-body h2,
.bearlog-widget-body h3,
.bearlog-widget-body h4,
.bearlog-widget-body h5,
.bearlog-widget-body h6,
.bearlog-widget-body strong { color: #10243d; }
.bearlog-widget-body h1 a,
.bearlog-widget-body h2 a,
.bearlog-widget-body h3 a,
.bearlog-widget-body h4 a,
.bearlog-widget-body h5 a,
.bearlog-widget-body h6 a { color: #10243d; text-decoration-color: currentColor; }
.bearlog-widget-body ul,
.bearlog-widget-body ol,
.bearlog-widget-body blockquote { color: #2f4f75; }
.bearlog-widget-body hr { border-top-color: rgba(89, 208, 255, 0.35); }
.bearlog-widget-body blockquote {
  background: rgba(89, 208, 255, 0.12);
  border-left-color: rgba(16, 36, 61, 0.35);
}
.bearlog-widget-body pre,
.bearlog-widget-body code { background: rgba(255, 255, 255, 0.72); color: #10243d; }

:root[data-theme="dark"] .bearlog-widget-body,
:root[data-theme="dark"] .bearlog-widget-body p,
:root[data-theme="dark"] .bearlog-widget-date,
:root[data-theme="dark"] .bearlog-widget-footer,
html.dark .bearlog-widget-body,
html.dark .bearlog-widget-body p,
html.dark .bearlog-widget-date,
html.dark .bearlog-widget-footer {
  color: #9ec7e5;
}

:root[data-theme="dark"] .bearlog-widget-body a,
html.dark .bearlog-widget-body a {
  color: #9ae6ff;
}

:root[data-theme="dark"] .bearlog-widget-body h1,
:root[data-theme="dark"] .bearlog-widget-body h2,
:root[data-theme="dark"] .bearlog-widget-body h3,
:root[data-theme="dark"] .bearlog-widget-body h4,
:root[data-theme="dark"] .bearlog-widget-body h5,
:root[data-theme="dark"] .bearlog-widget-body h6,
:root[data-theme="dark"] .bearlog-widget-body strong,
html.dark .bearlog-widget-body h1,
html.dark .bearlog-widget-body h2,
html.dark .bearlog-widget-body h3,
html.dark .bearlog-widget-body h4,
html.dark .bearlog-widget-body h5,
html.dark .bearlog-widget-body h6,
html.dark .bearlog-widget-body strong {
  color: #dbf4ff;
}

:root[data-theme="dark"] .bearlog-widget-body h1 a,
:root[data-theme="dark"] .bearlog-widget-body h2 a,
:root[data-theme="dark"] .bearlog-widget-body h3 a,
:root[data-theme="dark"] .bearlog-widget-body h4 a,
:root[data-theme="dark"] .bearlog-widget-body h5 a,
:root[data-theme="dark"] .bearlog-widget-body h6 a,
html.dark .bearlog-widget-body h1 a,
html.dark .bearlog-widget-body h2 a,
html.dark .bearlog-widget-body h3 a,
html.dark .bearlog-widget-body h4 a,
html.dark .bearlog-widget-body h5 a,
html.dark .bearlog-widget-body h6 a {
  color: #dbf4ff;
  text-decoration-color: currentColor;
}

:root[data-theme="dark"] .bearlog-widget-body ul,
:root[data-theme="dark"] .bearlog-widget-body ol,
:root[data-theme="dark"] .bearlog-widget-body blockquote,
html.dark .bearlog-widget-body ul,
html.dark .bearlog-widget-body ol,
html.dark .bearlog-widget-body blockquote {
  color: #9ec7e5;
}

:root[data-theme="dark"] .bearlog-widget-body hr,
html.dark .bearlog-widget-body hr {
  border-top-color: rgba(89, 208, 255, 0.45);
}

:root[data-theme="dark"] .bearlog-widget-body blockquote,
html.dark .bearlog-widget-body blockquote {
  background: rgba(89, 208, 255, 0.14);
  border-left-color: rgba(154, 230, 255, 0.55);
}

:root[data-theme="dark"] .bearlog-widget-body pre,
:root[data-theme="dark"] .bearlog-widget-body code,
html.dark .bearlog-widget-body pre,
html.dark .bearlog-widget-body code {
  background: rgba(10, 20, 36, 0.72);
  color: #dbf4ff;
}
`,
  },
  {
    id: "sunset-plasma",
    name: "Sunset Plasma",
    description: "Warm orange-red plasma with bold contrast.",
    palette: ["#ff8a00", "#ff3d5a", "#1b1020", "#ffd2a3"],
    css: `#bearlog-widget-button {
  background: linear-gradient(135deg, #ff8a00, #ff3d5a);
  color: #ffffff;
  border: none;
  box-shadow: 0 10px 28px rgba(255, 61, 90, 0.35);
}

#bearlog-widget-modal {
  background: #1b1020;
  color: #ffd2a3;
  border: 1px solid rgba(255, 138, 0, 0.35);
}

.bearlog-widget-header { border-bottom: 1px solid rgba(255, 138, 0, 0.24); }
.bearlog-widget-header:hover,
.bearlog-widget-header--open { background: rgba(255, 61, 90, 0.12); }
.bearlog-widget-title { color: #ffe4c9; }
.bearlog-widget-chevron,
.bearlog-widget-see-all a { color: #ff8a00; }
.bearlog-widget-body a { color: #ff9f43; }
.bearlog-widget-body,
.bearlog-widget-body p,
.bearlog-widget-date,
.bearlog-widget-footer { color: #ffc089; }
.bearlog-widget-body h1,
.bearlog-widget-body h2,
.bearlog-widget-body h3,
.bearlog-widget-body h4,
.bearlog-widget-body h5,
.bearlog-widget-body h6,
.bearlog-widget-body strong { color: #ffe4c9; }
.bearlog-widget-body h1 a,
.bearlog-widget-body h2 a,
.bearlog-widget-body h3 a,
.bearlog-widget-body h4 a,
.bearlog-widget-body h5 a,
.bearlog-widget-body h6 a { color: #ffe4c9; text-decoration-color: currentColor; }
.bearlog-widget-body ul,
.bearlog-widget-body ol,
.bearlog-widget-body blockquote { color: #ffc089; }
.bearlog-widget-body hr { border-top-color: rgba(255, 138, 0, 0.35); }
.bearlog-widget-body blockquote {
  background: rgba(255, 138, 0, 0.12);
  border-left-color: rgba(255, 61, 90, 0.45);
}
.bearlog-widget-body pre,
.bearlog-widget-body code { background: rgba(255, 255, 255, 0.08); color: #ffd2a3; }
`,
  },
];

export const publicPageCssTemplates: CssTemplate[] = [
  {
    id: "neon-adaptive",
    name: "Neon Adaptive",
    description: "Cyan-magenta futurism with proper dark mode hook.",
    palette: ["#00d4ff", "#ff2bd6", "#b7ff3c", "#050814"],
    css: `.bl-page {
  --blp-neon-cyan: #00d4ff;
  --blp-neon-pink: #ff2bd6;
  --blp-neon-lime: #b7ff3c;
  --blp-bg: #f3f9ff;
  --blp-surface: #ffffff;
  --blp-surface-soft: #f8fcff;
  --blp-text: #0c1322;
  --blp-muted: #50627e;
  --blp-border: rgba(12, 19, 34, 0.15);
}

:root[data-theme="dark"] .bl-page,
html.dark .bl-page {
  --blp-bg: #050814;
  --blp-surface: #0b1020;
  --blp-surface-soft: #0f1629;
  --blp-text: #e7f6ff;
  --blp-muted: #93a8c8;
  --blp-border: rgba(0, 212, 255, 0.24);
}

.bl-page {
  background: radial-gradient(circle at 10% -10%, rgba(0, 212, 255, 0.12), transparent 35%), radial-gradient(circle at 100% 110%, rgba(255, 43, 214, 0.12), transparent 38%), var(--blp-bg);
  color: var(--blp-text);
}

.bl-divider,
.bl-post-item,
.bl-year-group,
.bl-empty-state { border-color: var(--blp-border) !important; }
.bl-year-group,
.bl-empty-state { background: var(--blp-surface) !important; }
.bl-project-title,
.bl-post-link { color: var(--blp-text) !important; }
.bl-post-date,
.bl-post-body,
.bl-branding { color: var(--blp-muted) !important; }

.bl-filter {
  border-color: var(--blp-border) !important;
  background: var(--blp-surface-soft) !important;
  color: var(--blp-muted) !important;
}

.bl-filter--active {
  border-color: rgba(0, 212, 255, 0.7) !important;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.16), rgba(255, 43, 214, 0.14)) !important;
  color: var(--blp-text) !important;
}
`,
  },
  {
    id: "blueprint-grid",
    name: "Blueprint Grid",
    description: "Electric blueprint look with grid-like structure.",
    palette: ["#6ee7ff", "#1d4ed8", "#0a1530", "#d6eeff"],
    css: `.bl-page {
  --bg: #eef7ff;
  --surface: #ffffff;
  --text: #0a1530;
  --muted: #3f5f86;
  --line: rgba(29, 78, 216, 0.24);
}

:root[data-theme="dark"] .bl-page,
html.dark .bl-page {
  --bg: #060f24;
  --surface: #0a1530;
  --text: #d6eeff;
  --muted: #8eb0d8;
  --line: rgba(110, 231, 255, 0.25);
}

.bl-page {
  background:
    linear-gradient(var(--line) 1px, transparent 1px),
    linear-gradient(90deg, var(--line) 1px, transparent 1px),
    var(--bg);
  background-size: 24px 24px, 24px 24px, auto;
}

.bl-year-group,
.bl-empty-state,
.bl-header { background: var(--surface) !important; border-color: var(--line) !important; }
.bl-project-title,
.bl-post-link { color: var(--text) !important; }
.bl-post-date,
.bl-post-body,
.bl-branding,
.bl-filter { color: var(--muted) !important; }
.bl-filter--active { background: rgba(110, 231, 255, 0.16) !important; border-color: #6ee7ff !important; color: var(--text) !important; }
`,
  },
  {
    id: "midnight-signal",
    name: "Midnight Signal",
    description: "Deep dark shell with magenta signal accents.",
    palette: ["#7c5cff", "#ff4fd8", "#0a0b16", "#f1ecff"],
    css: `.bl-page {
  --bg: #f8f4ff;
  --surface: #ffffff;
  --text: #251c38;
  --muted: #6d5d90;
  --line: rgba(124, 92, 255, 0.26);
}

:root[data-theme="dark"] .bl-page,
html.dark .bl-page {
  --bg: #0a0b16;
  --surface: #121428;
  --text: #f1ecff;
  --muted: #b8a8df;
  --line: rgba(255, 79, 216, 0.3);
}

.bl-page {
  background: radial-gradient(circle at 8% 0%, rgba(124, 92, 255, 0.18), transparent 32%), radial-gradient(circle at 92% 100%, rgba(255, 79, 216, 0.15), transparent 36%), var(--bg);
}

.bl-header,
.bl-year-group,
.bl-empty-state { background: var(--surface) !important; border-color: var(--line) !important; }
.bl-project-title,
.bl-post-link { color: var(--text) !important; }
.bl-post-date,
.bl-post-body,
.bl-branding { color: var(--muted) !important; }
.bl-filter { border-color: var(--line) !important; background: transparent !important; color: var(--muted) !important; }
.bl-filter--active { border-color: #ff4fd8 !important; background: rgba(255, 79, 216, 0.14) !important; color: var(--text) !important; }
`,
  },
  {
    id: "solar-neon",
    name: "Solar Neon",
    description: "Bright amber and cyan highlights with clear contrast.",
    palette: ["#ffb703", "#00c2ff", "#091a2d", "#fff4d2"],
    css: `.bl-page {
  --bg: #fffaf0;
  --surface: #ffffff;
  --text: #091a2d;
  --muted: #5b6e86;
  --line: rgba(9, 26, 45, 0.16);
}

:root[data-theme="dark"] .bl-page,
html.dark .bl-page {
  --bg: #091a2d;
  --surface: #10263f;
  --text: #fff4d2;
  --muted: #b7c7de;
  --line: rgba(0, 194, 255, 0.32);
}

.bl-page {
  background: radial-gradient(circle at 14% -10%, rgba(255, 183, 3, 0.2), transparent 35%), radial-gradient(circle at 100% 100%, rgba(0, 194, 255, 0.14), transparent 40%), var(--bg);
}

.bl-header,
.bl-year-group,
.bl-empty-state { background: var(--surface) !important; border-color: var(--line) !important; }
.bl-project-title,
.bl-post-link { color: var(--text) !important; }
.bl-post-date,
.bl-post-body,
.bl-branding { color: var(--muted) !important; }
.bl-filter { border-color: var(--line) !important; background: transparent !important; color: var(--muted) !important; }
.bl-filter--active { border-color: #00c2ff !important; background: rgba(0, 194, 255, 0.14) !important; color: var(--text) !important; }
`,
  },
];
