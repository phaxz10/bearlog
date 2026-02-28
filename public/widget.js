(() => {
  const script = document.currentScript;
  if (!script) return;

  const projectSlug = script.getAttribute("data-project");
  if (!projectSlug) return;

  const apiBase = new URL(script.src, window.location.href).origin;

  const styleTag = document.createElement("style");
  document.head.appendChild(styleTag);

  const button = document.createElement("button");
  button.id = "bearlog-widget-button";
  button.type = "button";
  button.setAttribute("aria-label", "Open changelog");

  const buttonLabel = document.createElement("span");
  const unreadDot = document.createElement("span");
  unreadDot.className = "bearlog-widget-button-dot";
  unreadDot.setAttribute("aria-hidden", "true");
  button.appendChild(buttonLabel);
  button.appendChild(unreadDot);

  const modal = document.createElement("div");
  modal.id = "bearlog-widget-modal";
  modal.setAttribute("aria-hidden", "true");

  const loading = document.createElement("div");
  loading.textContent = "Loading updates...";
  loading.className = "bearlog-widget-loading";
  modal.appendChild(loading);

  let isOpen = false;
  let isLoaded = false;
  let latestPublishedAtMs = 0;
  let resizeFrameRequested = false;

  const config = {
    position: script.getAttribute("data-position") || "bottom-right",
    color: script.getAttribute("data-color") || "#1E40AF",
    text: script.getAttribute("data-text") || "What's New",
    mode: script.getAttribute("data-mode") || "floating",
    slotId: script.getAttribute("data-slot") || "bearlog-widget-slot",
    customCss: "",
    showBranding: true,
    showSubscribe: false,
    publicUrl: "",
  };

  const storageKey = `bearlog-widget-last-viewed:${projectSlug}`;

  const mountNodes = () => {
    if (button.isConnected && modal.isConnected) {
      return;
    }

    if (!document.body) {
      return;
    }

    if (config.mode === "slot") {
      const slot = document.getElementById(config.slotId);

      if (!slot) {
        console.warn(
          `[BearLog] Slot mode: could not find element with id="${config.slotId}". Add <div id="${config.slotId}"></div> and keep the script tag deferred. Falling back to floating mode.`,
        );
        config.mode = "floating";
        document.body.appendChild(button);
      } else {
        slot.innerHTML = "";
        slot.appendChild(button);
      }
    } else {
      document.body.appendChild(button);
    }

    document.body.appendChild(modal);
  };

  mountNodes();

  if (!document.body) {
    document.addEventListener("DOMContentLoaded", mountNodes, { once: true });
  }

  function toValidPosition(value) {
    if (
      value === "bottom-right" ||
      value === "bottom-left" ||
      value === "top-right" ||
      value === "top-left"
    ) {
      return value;
    }

    return "bottom-right";
  }

  function toValidColor(value) {
    if (typeof value !== "string") return "#1E40AF";
    return /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#1E40AF";
  }

  function readLastViewedAtMs() {
    try {
      const value = window.localStorage.getItem(storageKey);
      if (!value) return 0;
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    } catch (_error) {
      return 0;
    }
  }

  function writeLastViewedAtMs(value) {
    try {
      window.localStorage.setItem(storageKey, String(value));
    } catch (_error) {
      // noop
    }
  }

  function refreshUnreadIndicator() {
    const hasUnread =
      latestPublishedAtMs > 0 && readLastViewedAtMs() < latestPublishedAtMs;
    unreadDot.style.display = hasUnread ? "inline-block" : "none";
  }

  function markAsViewed() {
    if (latestPublishedAtMs <= 0) {
      return;
    }

    writeLastViewedAtMs(Math.max(Date.now(), latestPublishedAtMs));
    refreshUnreadIndicator();
  }

  function computeLatestPublishedAtMs(posts) {
    if (!Array.isArray(posts) || posts.length === 0) {
      return 0;
    }

    let latest = 0;

    for (let i = 0; i < posts.length; i += 1) {
      const raw =
        posts[i] && typeof posts[i].publishedAt === "string"
          ? posts[i].publishedAt
          : "";
      const ms = raw ? Date.parse(raw) : 0;
      if (!Number.isNaN(ms) && ms > latest) {
        latest = ms;
      }
    }

    return latest;
  }

  function applyStyles() {
    const isSlot = config.mode === "slot";

    let buttonCss = "";

    if (isSlot) {
      buttonCss =
        "#bearlog-widget-button{" +
        "display:inline-flex;" +
        "position:relative;" +
        "align-items:center;" +
        "gap:6px;" +
        `background:${config.color};` +
        "color:#fff;" +
        "border:none;" +
        "border-radius:999px;" +
        "padding:10px 16px;" +
        "font-size:13px;" +
        "font-weight:600;" +
        "line-height:1;" +
        "cursor:pointer;" +
        "white-space:nowrap;" +
        "box-shadow:0 4px 12px rgba(0,0,0,0.15);" +
        "}";
    } else {
      const sideRule =
        config.position.indexOf("right") >= 0 ? "right:24px;" : "left:24px;";
      const vertRule =
        config.position.indexOf("top") === 0 ? "top:24px;" : "bottom:24px;";

      buttonCss =
        "#bearlog-widget-button{" +
        "position:fixed;" +
        sideRule +
        vertRule +
        "z-index:9998;" +
        `background:${config.color};` +
        "color:#fff;" +
        "border:none;" +
        "border-radius:999px;" +
        "padding:10px 16px;" +
        "font-size:13px;" +
        "font-weight:600;" +
        "line-height:1;" +
        "cursor:pointer;" +
        "box-shadow:0 8px 22px rgba(0,0,0,0.2);" +
        "}";
    }

    const sideRule =
      config.position.indexOf("right") >= 0 ? "right:24px;" : "left:24px;";
    const modalVertRule =
      config.position.indexOf("top") === 0 ? "top:72px;" : "bottom:72px;";

    const modalCss =
      "#bearlog-widget-modal{" +
      "display:none;" +
      "position:fixed;" +
      (isSlot ? "top:0;left:0;" : sideRule + modalVertRule) +
      "z-index:9999;" +
      "width:min(420px,calc(100vw - 24px));" +
      "max-height:440px;" +
      "overflow:auto;" +
      "scrollbar-width:none;" +
      "-ms-overflow-style:none;" +
      "background:#fff;" +
      "color:#111827;" +
      "border:1px solid #e5e7eb;" +
      "border-radius:16px;" +
      "box-shadow:0 16px 40px rgba(15,23,42,0.25);" +
      "font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;" +
      "}" +
      "#bearlog-widget-modal.open{display:block;}" +
      "#bearlog-widget-modal::-webkit-scrollbar{display:none;}";

    const sharedCss =
      ".bearlog-widget-loading{padding:18px;text-align:center;font-size:12px;color:#6b7280;}" +
      ".bearlog-widget-button-dot{display:none;position:absolute;top:-2px;right:-2px;width:10px;height:10px;border-radius:999px;background:#ef4444;box-shadow:0 0 0 2px #fff;pointer-events:none;}" +
      ".bearlog-widget-list{margin:0;padding:0;list-style:none;}" +
      ".bearlog-widget-item{padding:0;border-bottom:none;}" +
      ".bearlog-widget-header{cursor:pointer;padding:14px 16px;border-bottom:1px solid #f1f5f9;}" +
      ".bearlog-widget-header:hover{background:#f8fafc;}" +
      ".bearlog-widget-header--open{background:#f8fafc;}" +
      ".bearlog-widget-category{display:inline-block;margin-bottom:8px;padding:2px 8px;border-radius:999px;font-size:10px;font-weight:600;text-transform:capitalize;background:#e2e8f0;color:#0f172a;}" +
      ".bearlog-widget-title-row{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px;}" +
      ".bearlog-widget-title{font-size:13px;line-height:1.4;font-weight:600;color:#111827;margin:0;}" +
      ".bearlog-widget-chevron{font-size:16px;line-height:1;color:#94a3b8;flex-shrink:0;margin-top:1px;transition:color 0.15s;}" +
      ".bearlog-widget-header--open .bearlog-widget-chevron{color:#64748b;}" +
      ".bearlog-widget-date{margin:6px 0 0;font-size:11px;color:#64748b;line-height:1.35;}" +
      ".bearlog-widget-body{display:none;padding:0 16px 16px 16px;}" +
      ".bearlog-widget-body[aria-hidden='false']{display:block;}" +
      ".bearlog-widget-body h1,.bearlog-widget-body h2,.bearlog-widget-body h3,.bearlog-widget-body h4,.bearlog-widget-body h5,.bearlog-widget-body h6{margin:0 0 10px;color:#0f172a;line-height:1.35;font-weight:650;}" +
      ".bearlog-widget-body h1{font-size:18px;}" +
      ".bearlog-widget-body h2{font-size:17px;}" +
      ".bearlog-widget-body h3{font-size:16px;}" +
      ".bearlog-widget-body h4,.bearlog-widget-body h5,.bearlog-widget-body h6{font-size:15px;}" +
      ".bearlog-widget-body p{font-size:12px;color:#374151;line-height:1.7;margin:0 0 10px;}" +
      ".bearlog-widget-body p:last-child{margin-bottom:0;}" +
      ".bearlog-widget-body ul,.bearlog-widget-body ol{font-size:12px;color:#374151;line-height:1.7;padding-left:18px;margin:0 0 10px;}" +
      ".bearlog-widget-body li{margin-bottom:4px;}" +
      ".bearlog-widget-body hr{border:0;border-top:1px solid #e2e8f0;margin:16px 0 16px;}" +
      ".bearlog-widget-body blockquote{margin:0 0 10px;padding:8px 10px;border-left:3px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:12px;line-height:1.65;border-radius:6px;}" +
      ".bearlog-widget-body code{font-size:11px;background:#f1f5f9;padding:1px 5px;border-radius:4px;font-family:monospace;}" +
      ".bearlog-widget-body pre{background:#f1f5f9;padding:10px;border-radius:8px;overflow-x:auto;margin:0 0 10px;}" +
      ".bearlog-widget-body pre code{background:none;padding:0;}" +
      ".bearlog-widget-body pre code.hljs{display:block;background:transparent;color:#334155;}" +
      ".bearlog-widget-body .hljs-comment,.bearlog-widget-body .hljs-quote{color:#64748b;}" +
      ".bearlog-widget-body .hljs-keyword,.bearlog-widget-body .hljs-selector-tag,.bearlog-widget-body .hljs-type,.bearlog-widget-body .hljs-literal,.bearlog-widget-body .hljs-name,.bearlog-widget-body .hljs-section,.bearlog-widget-body .hljs-link{color:#7c3aed;}" +
      ".bearlog-widget-body .hljs-string,.bearlog-widget-body .hljs-title,.bearlog-widget-body .hljs-built_in,.bearlog-widget-body .hljs-bullet,.bearlog-widget-body .hljs-symbol,.bearlog-widget-body .hljs-addition{color:#047857;}" +
      ".bearlog-widget-body .hljs-number,.bearlog-widget-body .hljs-variable,.bearlog-widget-body .hljs-template-variable,.bearlog-widget-body .hljs-attr,.bearlog-widget-body .hljs-attribute,.bearlog-widget-body .hljs-meta,.bearlog-widget-body .hljs-regexp,.bearlog-widget-body .hljs-deletion{color:#b45309;}" +
      ".bearlog-widget-body .hljs-function,.bearlog-widget-body .hljs-title.function_,.bearlog-widget-body .hljs-title.class_,.bearlog-widget-body .hljs-class .hljs-title{color:#1d4ed8;}" +
      ".bearlog-widget-body strong{font-weight:600;color:#111827;}" +
      ".bearlog-widget-body a{color:#1d4ed8;text-decoration:underline;}" +
      ".bearlog-widget-body h1 a,.bearlog-widget-body h2 a,.bearlog-widget-body h3 a,.bearlog-widget-body h4 a,.bearlog-widget-body h5 a,.bearlog-widget-body h6 a{color:inherit;text-decoration-color:currentColor;}" +
      ".bearlog-widget-body img{max-width:100%;height:auto;border-radius:8px;margin-bottom:10px;}" +
      ".bearlog-widget-empty{padding:18px;font-size:12px;color:#6b7280;text-align:center;}" +
      ".bearlog-widget-see-all{padding:12px 16px;border-top:1px solid #f1f5f9;}" +
      ".bearlog-widget-see-all a{font-size:12px;color:#6b7280;text-decoration:none;font-weight:500;}" +
      ".bearlog-widget-see-all a:hover{color:#374151;}" +
      ".bearlog-widget-subscribe{padding:12px 16px;border-top:1px solid #f1f5f9;display:flex;flex-wrap:wrap;gap:8px;}" +
      ".bearlog-widget-sub-input{flex:1;min-width:0;padding:6px 10px;border:1px solid #e5e7eb;border-radius:8px;font-size:12px;outline:none;}" +
      ".bearlog-widget-sub-btn{padding:6px 12px;background:#8B5E3C;color:#fff;border:none;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;}" +
      ".bearlog-widget-sub-btn:disabled{opacity:0.7;cursor:not-allowed;}" +
      ".bearlog-widget-sub-msg{width:100%;margin:0;font-size:11px;}" +
      ".bearlog-widget-footer{padding:12px 16px;display:flex;align-items:center;gap:6px;font-size:11px;color:#94a3b8;border-top:1px solid #f1f5f9;}" +
      ".bearlog-widget-footer a{font-size:11px;color:#94a3b8;text-decoration:none;display:inline-flex;align-items:center;gap:3px;}" +
      ".bearlog-widget-footer a:hover{color:#64748b;}" +
      "@media (max-width:480px){#bearlog-widget-modal{width:calc(100vw - 16px);max-height:min(78vh,460px);border-radius:14px;}" +
      ".bearlog-widget-header{padding:12px 14px;}" +
      ".bearlog-widget-body{padding:0 14px 14px 14px;}" +
      ".bearlog-widget-body h1{font-size:17px;}" +
      ".bearlog-widget-body h2{font-size:16px;}" +
      ".bearlog-widget-body h3,.bearlog-widget-body h4,.bearlog-widget-body h5,.bearlog-widget-body h6{font-size:15px;}" +
      ".bearlog-widget-body p,.bearlog-widget-body ul,.bearlog-widget-body ol{font-size:12px;}}";

    styleTag.textContent =
      buttonCss + modalCss + sharedCss + (config.customCss || "");

    buttonLabel.textContent = config.text || "What's New";
  }

  function categoryColor(category) {
    if (category === "feature") return "background:#DBEAFE;color:#1E3A8A;";
    if (category === "fix") return "background:#FEE2E2;color:#991B1B;";
    if (category === "improvement") return "background:#DCFCE7;color:#166534;";
    return "background:#E2E8F0;color:#0F172A;";
  }

  function renderPosts(posts) {
    modal.innerHTML = "";

    if (!posts || posts.length === 0) {
      const empty = document.createElement("div");
      empty.className = "bearlog-widget-empty";
      empty.textContent = "No published updates yet.";
      modal.appendChild(empty);
      renderFooter();
      return;
    }

    const visible = posts.slice(0, 8);

    const list = document.createElement("ul");
    list.className = "bearlog-widget-list";

    for (let i = 0; i < visible.length; i += 1) {
      const post = visible[i];
      const item = document.createElement("li");
      item.className = "bearlog-widget-item";

      const header = document.createElement("div");
      header.className = "bearlog-widget-header";
      header.setAttribute("role", "button");
      header.setAttribute("aria-expanded", "false");
      header.setAttribute("aria-controls", `bearlog-body-${i}`);
      header.setAttribute("tabindex", "0");

      const category = document.createElement("span");
      category.className = "bearlog-widget-category";
      category.setAttribute("style", categoryColor(post.category));
      category.textContent = post.category || "other";

      const titleRow = document.createElement("div");
      titleRow.className = "bearlog-widget-title-row";

      const title = document.createElement("p");
      title.className = "bearlog-widget-title";
      title.textContent = post.title || "Update";

      const chevron = document.createElement("span");
      chevron.className = "bearlog-widget-chevron";
      chevron.textContent = "+";
      chevron.setAttribute("aria-hidden", "true");

      titleRow.appendChild(title);
      titleRow.appendChild(chevron);

      const date = document.createElement("p");
      date.className = "bearlog-widget-date";
      date.textContent = post.date || "";

      header.appendChild(category);
      header.appendChild(titleRow);
      header.appendChild(date);

      const body = document.createElement("div");
      body.className = "bearlog-widget-body";
      body.id = `bearlog-body-${i}`;
      body.setAttribute("aria-hidden", "true");

      if (post.bodyHtml) {
        body.innerHTML = post.bodyHtml;
      } else if (post.body) {
        const plain = document.createElement("p");
        plain.textContent = post.body;
        body.appendChild(plain);
      } else {
        body.style.display = "none";
      }

      item.appendChild(header);
      item.appendChild(body);
      list.appendChild(item);

      function toggle() {
        const isOpen = body.getAttribute("aria-hidden") === "false";
        const allBodies = list.querySelectorAll(".bearlog-widget-body");
        const allChevrons = list.querySelectorAll(".bearlog-widget-chevron");
        const allHeaders = list.querySelectorAll(".bearlog-widget-header");

        for (let j = 0; j < allBodies.length; j += 1) {
          allBodies[j].setAttribute("aria-hidden", "true");
          allChevrons[j].textContent = "+";
          allHeaders[j].setAttribute("aria-expanded", "false");
          allHeaders[j].classList.remove("bearlog-widget-header--open");
        }

        if (!isOpen) {
          body.setAttribute("aria-hidden", "false");
          chevron.textContent = "-";
          header.setAttribute("aria-expanded", "true");
          header.classList.add("bearlog-widget-header--open");
        }
      }

      header.addEventListener("click", toggle);
      header.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      });
    }

    modal.appendChild(list);

    const seeAll = document.createElement("div");
    seeAll.className = "bearlog-widget-see-all";

    const seeAllLink = document.createElement("a");
    seeAllLink.href = config.publicUrl || `${apiBase}/u/${projectSlug}`;
    seeAllLink.target = "_blank";
    seeAllLink.rel = "noreferrer";
    seeAllLink.textContent = "See all changes ->";

    seeAll.appendChild(seeAllLink);
    modal.appendChild(seeAll);

    if (config.showSubscribe) {
      const subForm = document.createElement("div");
      subForm.className = "bearlog-widget-subscribe";

      const subInput = document.createElement("input");
      subInput.type = "email";
      subInput.placeholder = "your@email.com";
      subInput.className = "bearlog-widget-sub-input";

      const subBtn = document.createElement("button");
      subBtn.type = "button";
      subBtn.textContent = "Notify me";
      subBtn.className = "bearlog-widget-sub-btn";

      const subMsg = document.createElement("p");
      subMsg.className = "bearlog-widget-sub-msg";
      subMsg.style.display = "none";

      subBtn.addEventListener("click", async () => {
        const email = subInput.value.trim();
        if (!email || email.indexOf("@") < 1) return;

        subBtn.textContent = "...";
        subBtn.disabled = true;

        try {
          const response = await fetch(
            `${apiBase}/api/subscribe/${encodeURIComponent(projectSlug)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email }),
            },
          );

          subMsg.style.display = "block";
          if (response.ok) {
            subMsg.textContent = "Check your email to confirm.";
            subMsg.style.color = "#16a34a";
            subInput.style.display = "none";
            subBtn.style.display = "none";
          } else {
            subMsg.textContent = "Could not subscribe. Try again.";
            subMsg.style.color = "#dc2626";
            subBtn.textContent = "Notify me";
            subBtn.disabled = false;
          }
        } catch (_error) {
          subMsg.style.display = "block";
          subMsg.textContent = "Network error. Try again.";
          subMsg.style.color = "#dc2626";
          subBtn.textContent = "Notify me";
          subBtn.disabled = false;
        }
      });

      subForm.appendChild(subInput);
      subForm.appendChild(subBtn);
      subForm.appendChild(subMsg);
      modal.appendChild(subForm);
    }

    renderFooter();
  }

  function renderFooter() {
    const footer = document.createElement("div");
    footer.className = "bearlog-widget-footer";

    const basePublicUrl = (
      config.publicUrl || `${apiBase}/u/${projectSlug}`
    ).replace(/\/$/, "");

    const rssLink = document.createElement("a");
    rssLink.href = `${basePublicUrl}/rss.xml`;
    rssLink.target = "_blank";
    rssLink.rel = "noreferrer";
    rssLink.title = "Subscribe via RSS";
    rssLink.innerHTML =
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="#f97316" aria-hidden="true">' +
      '<path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z"/></svg>' +
      "<span>RSS</span>";

    footer.appendChild(rssLink);

    if (config.showBranding) {
      const separator = document.createElement("span");
      separator.textContent = "·";
      separator.setAttribute("aria-hidden", "true");
      footer.appendChild(separator);

      const label = document.createElement("span");
      label.textContent = "Powered by";
      footer.appendChild(label);

      const link = document.createElement("a");
      link.href = apiBase;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = "BearLog";

      footer.appendChild(link);
    }

    modal.appendChild(footer);
  }

  async function loadData() {
    try {
      const response = await fetch(
        `${apiBase}/api/widget/${encodeURIComponent(projectSlug)}`,
      );
      if (!response.ok) {
        throw new Error("Failed to load widget data");
      }

      const payload = await response.json();
      const project = payload.project || {};

      config.mode =
        script.getAttribute("data-mode") ||
        (project.widgetMode === "slot" ? "slot" : "floating");
      config.position = toValidPosition(
        script.getAttribute("data-position") ||
          project.widgetPosition ||
          config.position,
      );
      config.color = toValidColor(
        script.getAttribute("data-color") ||
          project.widgetColor ||
          config.color,
      );
      config.text =
        script.getAttribute("data-text") ||
        project.widgetText ||
        config.text ||
        "What's New";
      config.customCss = project.widgetCustomCss || "";
      config.showBranding = payload.branding !== false;
      config.showSubscribe = payload.showSubscribe === true;
      config.publicUrl = payload.publicUrl || `${apiBase}/u/${projectSlug}`;

      applyStyles();
      renderPosts(payload.posts || []);
      latestPublishedAtMs = computeLatestPublishedAtMs(payload.posts || []);
      refreshUnreadIndicator();
      if (isOpen) {
        positionModal();
        markAsViewed();
      }
      isLoaded = true;
    } catch (_error) {
      modal.innerHTML =
        '<div class="bearlog-widget-empty">Could not load updates.</div>';
      isLoaded = true;
    }
  }

  function positionModal() {
    if (config.mode !== "slot") {
      return;
    }

    const rect = button.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 8;
    const edge = 8;

    modal.style.maxWidth = `${Math.max(220, vw - edge * 2)}px`;

    const modalRect = modal.getBoundingClientRect();
    const measuredWidth = modalRect.width || Math.min(420, vw - 24);
    const mw = Math.min(measuredWidth, vw - edge * 2);
    const mh = Math.min(modalRect.height || 440, vh - edge * 2);

    let left = rect.left;
    if (left + mw > vw - edge) left = vw - mw - edge;
    left = Math.max(edge, left);

    const spaceBelow = vh - rect.bottom - gap;
    const spaceAbove = rect.top - gap;
    const minUseful = 180;

    let top = "auto";
    let bottom = "auto";

    if (spaceBelow >= minUseful) {
      top = `${rect.bottom + gap}px`;
    } else if (spaceAbove >= minUseful) {
      bottom = `${vh - rect.top + gap}px`;
    } else {
      top = `${Math.max(16, (vh - mh) / 2)}px`;
    }

    modal.style.left = `${left}px`;
    modal.style.right = "auto";
    modal.style.top = top;
    modal.style.bottom = bottom;
  }

  function schedulePositionModal() {
    if (resizeFrameRequested) {
      return;
    }

    resizeFrameRequested = true;
    window.requestAnimationFrame(() => {
      resizeFrameRequested = false;
      if (isOpen) {
        positionModal();
      }
    });
  }

  button.addEventListener("click", () => {
    isOpen = !isOpen;
    modal.classList.toggle("open", isOpen);
    modal.setAttribute("aria-hidden", isOpen ? "false" : "true");

    if (isOpen) {
      positionModal();
      if (document.body) {
        document.body.style.overflow = "hidden";
      }
      if (!isLoaded) {
        loadData();
      } else {
        markAsViewed();
      }
    } else if (document.body) {
      document.body.style.overflow = "";
    }
  });

  document.addEventListener("click", (event) => {
    if (!isOpen) return;
    const target = event.target;
    if (
      target instanceof Node &&
      (modal.contains(target) || button.contains(target))
    ) {
      return;
    }

    isOpen = false;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (document.body) {
      document.body.style.overflow = "";
    }
  });

  if (config.mode === "slot") {
    window.addEventListener("resize", () => {
      if (isOpen) {
        schedulePositionModal();
      }
    });
  }

  applyStyles();
  loadData();
})();
