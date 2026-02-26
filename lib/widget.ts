export const widgetModes = ["floating", "slot"] as const;
export type WidgetMode = (typeof widgetModes)[number];

export const widgetPositions = [
  "bottom-right",
  "bottom-left",
  "top-right",
  "top-left",
] as const;
export type WidgetPosition = (typeof widgetPositions)[number];

export const defaultWidgetSlotId = "bearlog-widget-slot";

export type WidgetConfig = {
  mode: WidgetMode;
  position: WidgetPosition;
  color: string;
  text: string;
  customCss: string;
};

const previewPosts = [
  {
    title: "Dark mode is here",
    category: "feature",
    date: "Jan 15, 2026",
    publishedAt: "2026-01-15T00:00:00.000Z",
  },
  {
    title: "Fixed login redirect bug",
    category: "fix",
    date: "Jan 10, 2026",
    publishedAt: "2026-01-10T00:00:00.000Z",
  },
  {
    title: "Faster widget load time",
    category: "improvement",
    date: "Jan 5, 2026",
    publishedAt: "2026-01-05T00:00:00.000Z",
  },
];

function escapeAttr(value: string) {
  return value.replace(/"/g, "&quot;");
}

export function generateEmbedCode(
  config: WidgetConfig,
  slug: string,
  origin: string,
) {
  const lines = [
    "<script",
    `  src="${origin}/widget.js"`,
    `  data-project="${slug}"`,
    `  data-mode="${config.mode}"`,
  ];

  if (config.mode === "floating") {
    lines.push(`  data-position="${config.position}"`);
  }

  lines.push(`  data-color="${config.color}"`);
  lines.push(`  data-text="${escapeAttr(config.text)}"`);
  lines.push("  defer");
  lines.push("></script>");

  return lines.join("\n");
}

export function buildWidgetPreviewDocument(
  config: WidgetConfig,
  projectSlug: string,
  origin: string,
) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { height: 100vh; background: #f8fafc; overflow: hidden; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    .nav { height: 52px; background: #1e293b; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; }
    .nav-left { display: flex; align-items: center; gap: 6px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #475569; }
    #${defaultWidgetSlotId} { display: flex; align-items: center; }
    .content { padding: 24px; display: flex; flex-direction: column; gap: 12px; }
    .line { height: 12px; border-radius: 4px; background: #e2e8f0; }
  </style>
</head>
<body>
  <div class="nav">
    <div class="nav-left">
      <div class="dot"></div><div class="dot"></div><div class="dot"></div>
    </div>
    ${config.mode === "slot" ? `<div id="${defaultWidgetSlotId}"></div>` : "<div></div>"}
  </div>
  <div class="content">
    <div class="line" style="width:65%"></div>
    <div class="line" style="width:80%"></div>
    <div class="line" style="width:50%"></div>
    <div class="line" style="width:70%"></div>
  </div>

  <script>
    window.fetch = function() {
      return Promise.resolve({
        ok: true,
        json: function() {
          return Promise.resolve({
            posts: ${JSON.stringify(previewPosts)},
            branding: true,
            project: {
              widgetMode: ${JSON.stringify(config.mode)},
              widgetPosition: ${JSON.stringify(config.position)},
              widgetColor: ${JSON.stringify(config.color)},
              widgetText: ${JSON.stringify(config.text)},
              widgetCustomCss: ${JSON.stringify(config.customCss || "")}
            }
          });
        }
      });
    };
  </script>

  <script
    src="${origin}/widget.js"
    data-project="${projectSlug}"
    data-mode="${config.mode}"
    data-position="${config.position}"
    data-color="${config.color}"
    data-text="${escapeAttr(config.text)}"
    defer
  ></script>
</body>
</html>`;
}
