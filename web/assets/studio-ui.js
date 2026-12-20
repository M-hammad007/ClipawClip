/* ================================================================
   ClipawClip Creative Studio UI & Liquid Glass Motion Engine
   Multi-model workspace + Honest Rollover Credits + Tools Drawer
   + Interactive Guided Tour + Global CC Motion Engine
   ================================================================ */
(function () {
  const ST = {
    catalog: null,
    wallet: null,
    gens: [],
    cast: [],
    poll: null,
    toolsOpen: false,
    cine: { model: "kling-2.6-pro", camera: "dolly_in", style: "anamorphic_35", aspect: "16:9", duration: 5, resolution: "720p", prompt: "" },
    prism: { model: "flux-pro-1.1", style: "golden_kodak", aspect: "3:4", resolution: "1K", prompt: "" },
    kinetic: { model: "kling-motion", camera: "handheld", style: "editorial", aspect: "9:16", duration: 5, resolution: "720p", prompt: "", charName: "", refName: "" },
    vox: { model: "sync-lipsync-2", aspect: "9:16", duration: 5, resolution: "1080p", prompt: "" },
    sb: { concept: "", style: "thriller", scenes: 6, selectedCast: ["@Kai", "@Aria"], plan: null, planning: false },
    libFilter: "all",
    billing: "annual",
    omni: { mode: "video", model: "kling-2.6-pro", aspect: "16:9", duration: 5, prompt: "", pop: "", search: "" },
  };

  const OMNI_MODES = {
    video: {
      label: "Video", cta: "Generate Video", ph: "Describe a cinema shot, camera movement, lighting, or @Character...",
      hints: ["@Kai", "@Aria", "#Dolly In", "#Orbit 360", "35mm anamorphic rain"],
      ratios: [["16:9", 16, 9], ["9:16", 9, 16], ["1:1", 12, 12], ["21:9", 18, 8]],
      models: [
        { id: "kling-2.6-pro", name: "Kling 2.6 Pro", sub: "5s-10s · 1080p Cinema", credits: 20, badge: "TOP", btype: "coral" },
        { id: "veo-3.1", name: "Google Veo 3.1", sub: "5s-8s · Native Audio + 4K", credits: 32, badge: "4K", btype: "cyan" },
        { id: "wan-2.5", name: "Wan 2.5", sub: "5s · Fast Stylized Motion", credits: 14, badge: "NEW", btype: "lime" },
        { id: "hailuo-02", name: "MiniMax Hailuo 02", sub: "5s · Expressive Drama", credits: 12, badge: "FAST", btype: "cyan" }
      ]
    },
    image: {
      label: "Image", cta: "Generate Image", ph: "Describe a 35mm photoreal still, lens, mood, or @Character...",
      hints: ["@Kai", "@Aria", "Kodak Portra 400", "85mm f/1.4", "Neo-noir rim light"],
      ratios: [["3:4", 10, 14], ["16:9", 16, 9], ["9:16", 9, 16], ["1:1", 12, 12], ["4:5", 11, 14]],
      models: [
        { id: "flux-pro-1.1", name: "FLUX Pro 1.1", sub: "Photoreal 35mm Stills", credits: 4, badge: "TOP", btype: "coral" },
        { id: "nano-banana", name: "Nano Banana", sub: "Ultra-fast Character Stills", credits: 4, badge: "NEW", btype: "lime" },
        { id: "gpt-image", name: "GPT Image 1", sub: "Precision Text & Layout", credits: 6, badge: "HD", btype: "cyan" }
      ]
    },
    motion: {
      label: "Motion", cta: "Transfer Motion", ph: "Describe the dance choreography, gesture, or camera path to transfer...",
      hints: ["Whip pan transition", "Handheld tracking", "Bullet-time orbit", "@Kai"],
      ratios: [["9:16", 9, 16], ["16:9", 16, 9], ["1:1", 12, 12]],
      models: [
        { id: "kling-motion", name: "Kling Motion Control", sub: "Full-body & Camera Path", credits: 18, badge: "TOP", btype: "coral" }
      ]
    },
    clip: {
      label: "Clip Link", cta: "Make Clips", ph: "Paste a YouTube, Twitch, or Kick video link to cut viral vertical shorts...",
      hints: ["YouTube VOD", "Twitch Stream", "Kick Replay"],
      ratios: [["9:16", 9, 16], ["1:1", 12, 12]],
      models: [
        { id: "clip-auto", name: "Balanced (Auto)", sub: "AI Viral Hook Detection", credits: 0, badge: "FREE", btype: "lime" },
        { id: "clip-viral", name: "Viral Trendsetter", sub: "Maximum Retention Hooks", credits: 0, badge: "TOP", btype: "coral" },
        { id: "clip-shock", name: "Shocking Reactions", sub: "Hype Spikes & Clutches", credits: 0, badge: "PRO", btype: "cyan" }
      ]
    },
    erase: {
      label: "Text Remove", cta: "Open GhostErase", ph: "Click Open GhostErase to drop a video and erase subtitles, dots, emojis & watermarks...",
      hints: ["Subtitles", "TikTok Watermark", "Chinese Captions"],
      ratios: [["Original", 14, 10]],
      models: [
        { id: "propainter-gpu", name: "ProPainter Local GPU", sub: "480p FP16 + NPU OCR", credits: 0, badge: "GPU", btype: "cyan" }
      ]
    }
  };

  const CAM_THUMBS = {
    dolly_in: "/assets/demos/tpl_portrait_still.png",
    dolly_out: "/assets/demos/cast_diner.png",
    crane_up: "/assets/demos/tpl_neon_sprint.png",
    fpv_dive: "/assets/demos/tpl_neon_sprint.png",
    bullet_time: "/assets/demos/tpl_bullet_car.png",
    orbit_360: "/assets/demos/tpl_luxury_perfume.png",
    whip_pan: "/assets/demos/tpl_dance_transfer.png",
    crash_zoom: "/assets/demos/cast_kai.png",
    handheld: "/assets/demos/tpl_dance_transfer.png",
    low_hero: "/assets/demos/tpl_bullet_car.png",
    overhead: "/assets/demos/hero_cinema.png",
    rack_focus: "/assets/demos/tpl_drama_betrayal.png",
  };

  const STUDIO_VIEWS = new Set(["hub", "cineforge", "prism", "kinetic", "storyboard", "cast", "studiolib", "voxsync", "pricing"]);

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ================================================================ Crisp Inline SVG Icons
  const SVG = {
    arrow: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10h11"/><path d="M10.5 4.5 16 10l-5.5 5.5"/></svg>`,
    play: `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.2 4.3a1 1 0 0 1 1.52-.85l8.35 5.2a1 1 0 0 1 0 1.7l-8.35 5.2A1 1 0 0 1 6.2 14.7V4.3Z"/></svg>`,
    wand: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 16.5 9.5-9.5"/><path d="M13 3.5v2.4M16.5 7h-2.4M10.6 7H8.2M13 9.4v2.4"/></svg>`,
    download: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5v9"/><path d="m6.5 9.5 3.5 3.5 3.5-3.5"/><path d="M4 15.5h12"/></svg>`,
    trash: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6h11"/><path d="M7.5 6V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V6"/><path d="M6 6l.8 9.5a1.2 1.2 0 0 0 1.2 1h4a1.2 1.2 0 0 0 1.2-1L14 6"/></svg>`,
    check: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:12px;height:12px;vertical-align:-2px"><path d="m3.5 8.5 3 3 6-6.5"/></svg>`,
    star4: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="ccStarGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="52%" stop-color="#C8FFAE"/><stop offset="100%" stop-color="#C8FF00"/></linearGradient></defs><path d="M12 1.8C12.75 7.45 16.55 11.25 22.2 12C16.55 12.75 12.75 16.55 12 22.2C11.25 16.55 7.45 12.75 1.8 12C7.45 11.25 11.25 7.45 12 1.8Z" fill="url(#ccStarGrad)"/></svg>`,
  };

  function ccAiStarHtml(size = "sm") {
    const cls = size ? ` ${size}` : "";
    return `<span class="cc-ai-star-orb${cls}" aria-hidden="true"><span class="cc-ai-star">${SVG.star4}</span></span>`;
  }

  function ccCreditIconHtml(size = 14) {
    return `<span class="cc-cr-ic" aria-hidden="true"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2.5 21.5 12 12 21.5 2.5 12 12 2.5" fill="currentColor" fill-opacity="0.16"/><polygon points="12 7.2 16.8 12 12 16.8 7.2 12 12 7.2" fill="currentColor" stroke="none"/></svg></span>`;
  }

  function ccThinkPillHtml(label = "Generating...", size = "sm") {
    return `<span class="cc-think-pill">${ccAiStarHtml(size)}<span class="cc-shimmer-txt">${esc(label)}</span></span>`;
  }

  function ccSkeletonCardHtml(count = 2) {
    let out = "";
    for (let i = 0; i < count; i++) {
      out += `<div class="cc-skel-card" aria-hidden="true">
        <div class="cc-skel cc-skel-media"></div>
        <div class="cc-skel-body">
          <div class="cc-skel cc-skel-line w-75"></div>
          <div class="cc-skel cc-skel-line w-55"></div>
          <div class="cc-skel-foot">
            <div class="cc-skel cc-skel-line w-40"></div>
            <div class="cc-skel cc-skel-pill"></div>
          </div>
        </div>
      </div>`;
    }
    return out;
  }

  // ================================================================ Global CC Motion Engine
  const motionState = {
    bound: false,
    observer: null,
    rafId: 0,
    reducedMotion: false,
  };

  function isReducedMotion() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function syncSeg(seg) {
    if (!seg || !seg.isConnected) return;
    let ind = seg.querySelector(":scope > .cc-seg-ind");
    if (!ind) {
      ind = document.createElement("span");
      ind.className = "cc-seg-ind";
      ind.setAttribute("aria-hidden", "true");
      seg.prepend(ind);
    }
    const active = seg.querySelector(":scope > button.on, :scope > button[aria-selected='true']") || seg.querySelector(":scope > button");
    if (!active) {
      ind.style.opacity = "0";
      return;
    }
    const left = active.offsetLeft;
    const width = active.offsetWidth;
    if (width > 0) {
      ind.style.width = `${width}px`;
      ind.style.transform = `translate3d(${left}px, 0, 0)`;
      ind.style.opacity = "1";
    }
  }

  function syncBubbleSlider(wrap) {
    if (!wrap || !wrap.isConnected) return;
    const inp = wrap.querySelector('input[type="range"]');
    if (!inp) return;
    let bubble = wrap.querySelector(".cc-slider-bubble");
    if (!bubble) {
      bubble = document.createElement("span");
      bubble.className = "cc-slider-bubble";
      bubble.setAttribute("aria-hidden", "true");
      wrap.appendChild(bubble);
    }
    const min = Number(inp.min === "" ? 0 : inp.min);
    const max = Number(inp.max === "" ? 100 : inp.max);
    const val = Number(inp.value === "" ? min : inp.value);
    const span = max - min || 1;
    const pct = clamp(((val - min) / span) * 100, 0, 100);
    wrap.style.setProperty("--cc-pct", `${pct.toFixed(2)}%`);
    const prefix = inp.dataset.prefix || wrap.dataset.prefix || "";
    const unit = inp.dataset.unit || wrap.dataset.unit || "";
    bubble.textContent = `${prefix}${inp.value}${unit}`;
  }

  function bindGlobalMotionEvents() {
    if (motionState.bound) return;
    motionState.bound = true;

    let activeMag = null;
    let activeTilt = null;

    document.addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      const reduced = isReducedMotion();

      // 05-B Stealth Frost Cursor Spotlight (zero hit-box jitter)
      const mag = e.target.closest(".cc-mag-btn, .btn-frost");
      if (activeMag && activeMag !== mag) {
        activeMag.classList.remove("cc-mag-active");
        activeMag = null;
      }
      if (mag && !mag.disabled) {
        const r = mag.getBoundingClientRect();
        const mx = e.clientX - r.left;
        const my = e.clientY - r.top;
        mag.style.setProperty("--mx", `${mx.toFixed(1)}px`);
        mag.style.setProperty("--my", `${my.toFixed(1)}px`);
        mag.classList.add("cc-mag-active");
        activeMag = mag;
      }

      // UI-3A 3D Tilt + Emerald Spotlight Card
      const tilt = e.target.closest(".cc-tilt-card");
      if (activeTilt && activeTilt !== tilt) {
        activeTilt.classList.remove("cc-tilt-active");
        activeTilt.style.transform = "";
        activeTilt = null;
      }
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const mx = e.clientX - r.left;
        const my = e.clientY - r.top;
        tilt.style.setProperty("--mx", `${mx.toFixed(1)}px`);
        tilt.style.setProperty("--my", `${my.toFixed(1)}px`);
        if (!reduced && r.width > 0 && r.height > 0) {
          const nx = clamp((mx / r.width) * 2 - 1, -1, 1);
          const ny = clamp((my / r.height) * 2 - 1, -1, 1);
          const rotY = nx * 7;
          const rotX = -ny * 7;
          tilt.classList.add("cc-tilt-active");
          tilt.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(0)`;
          activeTilt = tilt;
        }
      }
    }, { passive: true });

    const resetPointers = () => {
      if (activeMag) {
        activeMag.classList.remove("cc-mag-active");
        activeMag.style.transform = "";
        activeMag = null;
      }
      if (activeTilt) {
        activeTilt.classList.remove("cc-tilt-active");
        activeTilt.style.transform = "";
        activeTilt = null;
      }
    };
    document.addEventListener("pointerleave", resetPointers, { passive: true });
    window.addEventListener("blur", resetPointers, { passive: true });

    // UI-1A Sliding Liquid Glass Switcher click sync
    document.addEventListener("click", e => {
      const btn = e.target.closest(".cc-seg > button");
      if (!btn) return;
      const seg = btn.parentElement;
      if (!seg) return;
      // Slide immediately if caller manages classes or after microtask
      requestAnimationFrame(() => syncSeg(seg));
    });

    // UI-4A Floating Bubble iOS Slider live tracking
    document.addEventListener("input", e => {
      const wrap = e.target.closest?.(".cc-bubble-slider");
      if (wrap) syncBubbleSlider(wrap);
    });
    document.addEventListener("pointerdown", e => {
      const wrap = e.target.closest?.(".cc-bubble-slider");
      if (wrap) {
        wrap.classList.add("dragging");
        syncBubbleSlider(wrap);
      }
    });
    const endDrag = () => {
      document.querySelectorAll(".cc-bubble-slider.dragging").forEach(w => w.classList.remove("dragging"));
    };
    window.addEventListener("pointerup", endDrag, { passive: true });
    window.addEventListener("pointercancel", endDrag, { passive: true });

    // Keep segmented indicators aligned on viewport resize
    window.addEventListener("resize", () => {
      if (motionState.rafId) return;
      motionState.rafId = requestAnimationFrame(() => {
        motionState.rafId = 0;
        document.querySelectorAll(".cc-seg").forEach(syncSeg);
      });
    }, { passive: true });

    // Automatically initialize newly rendered .cc-seg & .cc-bubble-slider nodes
    if (typeof MutationObserver !== "undefined" && document.body) {
      let mutRaf = 0;
      motionState.observer = new MutationObserver(() => {
        if (mutRaf) return;
        mutRaf = requestAnimationFrame(() => {
          mutRaf = 0;
          document.querySelectorAll(".cc-seg").forEach(syncSeg);
          document.querySelectorAll(".cc-bubble-slider").forEach(syncBubbleSlider);
        });
      });
      motionState.observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  function initCCMotion(root = document) {
    bindGlobalMotionEvents();
    const scope = root && typeof root.querySelectorAll === "function" ? root : document;
    scope.querySelectorAll(".cc-seg").forEach(syncSeg);
    scope.querySelectorAll(".cc-bubble-slider").forEach(syncBubbleSlider);
    // Double-check after layout settles (fonts/modals)
    requestAnimationFrame(() => {
      scope.querySelectorAll(".cc-seg").forEach(syncSeg);
      scope.querySelectorAll(".cc-bubble-slider").forEach(syncBubbleSlider);
    });
  }

  window.initCCMotion = initCCMotion;
  window.ccAiStarHtml = ccAiStarHtml;
  window.ccCreditIconHtml = ccCreditIconHtml;
  window.ccThinkPillHtml = ccThinkPillHtml;
  window.ccSkeletonCardHtml = ccSkeletonCardHtml;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => initCCMotion(document));
  } else {
    initCCMotion(document);
  }

  // ================================================================ API Helpers
  async function stApi(url, opts = {}) {
    const r = await fetch(url, {
      credentials: "same-origin",
      headers: opts.body ? { "Content-Type": "application/json", ...(opts.headers || {}) } : (opts.headers || {}),
      ...opts,
    });
    const txt = await r.text();
    let data = {};
    try { data = txt ? JSON.parse(txt) : {}; } catch { data = { detail: txt }; }
    if (!r.ok) throw new Error(data.detail || data.error || `Request failed (${r.status})`);
    return data;
  }

  function notify(msg, kind = "ok") {
    if (typeof window.toast === "function") return window.toast(msg, kind);
    console.log(`[Studio ${kind}]`, msg);
  }

  function modelById(id) {
    return (ST.catalog?.models || []).find(m => m.id === id) || (ST.catalog?.models || [])[0] || { name: id, credits_base: 10, studio: "cineforge" };
  }

  function calcCost(modelId, duration = 5, resolution = "720p") {
    const m = modelById(modelId);
    let base = Number(m.credits_base || 10);
    let mult = 1;
    if ((m.studio === "cineforge" || m.studio === "kinetic") && Number(duration) >= 8) mult *= 1.75;
    if (resolution === "1080p" || resolution === "2K") mult *= 1.25;
    return Math.max(1, Math.round(base * mult));
  }

  async function ensureLoaded(force = false) {
    if (ST.catalog && !force) return;
    try {
      const [cat, gens, cast] = await Promise.all([
        stApi("/api/studio/catalog"),
        stApi("/api/studio/generations"),
        stApi("/api/studio/cast"),
      ]);
      ST.catalog = cat;
      ST.wallet = cat.wallet || gens.wallet;
      ST.gens = gens.items || [];
      ST.cast = cast.items || [];
      updateCreditPills();
      syncPoll();
    } catch (e) {
      console.warn("Studio load error:", e);
    }
  }

  function updateCreditPills() {
    const bal = ST.wallet ? Number(ST.wallet.balance).toLocaleString() : "...";
    document.querySelectorAll("[data-st-balance]").forEach(el => { el.textContent = bal; });
  }

  function syncPoll() {
    const hasRunning = ST.gens.some(g => g.status === "running");
    if (hasRunning && !ST.poll) {
      ST.poll = setInterval(async () => {
        try {
          const d = await stApi("/api/studio/generations");
          ST.gens = d.items || [];
          ST.wallet = d.wallet || ST.wallet;
          updateCreditPills();
          if (window.S && STUDIO_VIEWS.has(window.S.view)) renderStudioView(window.S.view);
          if (!ST.gens.some(g => g.status === "running")) {
            clearInterval(ST.poll);
            ST.poll = null;
          }
        } catch {}
      }, 900);
    } else if (!hasRunning && ST.poll) {
      clearInterval(ST.poll);
      ST.poll = null;
    }
  }

  // ================================================================ Tools Drawer
  function toggleToolsDrawer(anchorBtn) {
    const dr = document.getElementById("stToolsDrawer");
    if (!dr) return;
    ST.toolsOpen = !ST.toolsOpen;
    if (!ST.toolsOpen) {
      dr.hidden = true;
      anchorBtn?.classList.remove("open");
      return;
    }
    const cur = window.S?.view || "";
    const tools = [
      { v: "overview", name: "ClipStrike", sub: "AI viral clipper & auto-captions", ic: "scissors" },
      { v: "textremove", name: "GhostErase", sub: "ProPainter AI text & watermark remover", ic: "eraser" },
      { v: "library", name: "All Videos", sub: "Uploaded & clipped video history", ic: "film" },
      { v: "voxsync", name: "VoxSync", sub: "AI voiceover & character lipsync", ic: "radio" },
    ];
    const icFn = typeof window.ic === "function" ? window.ic : () => "";
    dr.innerHTML = `
      <div class="st-tools-head">
        <b>Agency Tools</b>
        <span>Post-production &amp; growth</span>
      </div>
      ${tools.map(t => `
        <button type="button" class="st-tool-item ${cur === t.v ? "on" : ""}" data-st-tool="${t.v}">
          <span class="st-tool-ic">${icFn(t.ic)}</span>
          <span><b>${t.name}</b><small>${t.sub}</small></span>
        </button>`).join("")}
    `;
    dr.hidden = false;
    anchorBtn?.classList.add("open");
    if (anchorBtn) {
      const r = anchorBtn.getBoundingClientRect();
      const left = Math.min(window.innerWidth - 332, r.right + 10);
      const top = Math.max(14, Math.min(window.innerHeight - dr.offsetHeight - 16, r.top - 10));
      dr.style.left = (window.innerWidth <= 900 ? 16 : left) + "px";
      dr.style.top = top + "px";
    }
  }

  function closeToolsDrawer() {
    ST.toolsOpen = false;
    const dr = document.getElementById("stToolsDrawer");
    if (dr) dr.hidden = true;
    document.querySelector(".st-tools-btn")?.classList.remove("open");
  }

  // ================================================================ Shared Generation Card
  function genCardHtml(g) {
    const running = g.status === "running";
    const isImg = g.kind === "image";
    let mediaHtml = "";
    if (running) {
      const pct = Math.max(6, Math.min(100, Number(g.progress || 8)));
      mediaHtml = `<div class="st-gen-prog">
        <span class="st-chip green">${esc(g.model_name)}</span>
        ${ccThinkPillHtml(g.stage || "Rendering shot...", "sm")}
        <div class="cc-liq-progress" style="width:84%"><i class="cc-liq-fill" style="width:${pct}%"></i></div>
        <button type="button" class="cc-mag-btn sm danger" data-st-act="cancel" data-id="${esc(g.id)}">Cancel &amp; refund ${g.credits} cr</button>
      </div>`;
    } else if (g.status === "done" && g.media_url) {
      mediaHtml = isImg
        ? `<img src="${esc(g.media_url)}" alt="${esc(g.prompt)}">`
        : `<video src="${esc(g.media_url)}" controls loop muted playsinline preload="metadata"></video>`;
    } else {
      mediaHtml = `<div class="st-gen-prog">
        <span class="st-chip">${esc(g.status)}</span>
        <small style="color:#A1A7A0">${esc(g.stage || g.error || "Credits refunded automatically")}</small>
      </div>`;
    }

    return `<article class="st-gen-card cc-tilt-card">
      <div class="st-gen-media">${mediaHtml}</div>
      <div class="st-gen-meta">
        <p title="${esc(g.prompt)}">${esc(g.prompt)}</p>
        <div class="st-gen-foot">
          <span>${esc(g.model_name)} · ${esc(g.aspect)} · <span style="display:inline-flex;align-items:center;gap:3px;vertical-align:middle">${ccCreditIconHtml(12)}${g.credits}</span></span>
          <div style="display:flex;gap:6px;align-items:center">
            ${g.status === "done" && isImg ? `<button type="button" class="cc-morph-pill sm" data-st-act="animate-img" data-id="${esc(g.id)}" title="Animate in CineForge"><span class="cc-morph-ic">${SVG.wand}</span><span class="cc-morph-lbl">Animate</span></button>` : ""}
            ${g.status === "done" && g.media_url ? `<a class="cc-morph-pill sm" href="${esc(g.media_url)}?download=1" download title="Download render"><span class="cc-morph-ic">${SVG.download}</span><span class="cc-morph-lbl">Save</span></a>` : ""}
            <button type="button" class="cc-morph-pill sm danger" data-st-act="del-gen" data-id="${esc(g.id)}" title="Remove render"><span class="cc-morph-ic">${SVG.trash}</span><span class="cc-morph-lbl">Remove</span></button>
          </div>
        </div>
      </div>
    </article>`;
  }

  function castChipsHtml(targetStudio) {
    if (!ST.cast.length) return "";
    return `<div class="st-cast-bar">${ST.cast.slice(0, 6).map(el =>
      `<button type="button" class="st-tag-btn" data-st-act="insert-tag" data-studio="${targetStudio}" data-tag="${esc(el.tag)}" title="${esc(el.desc)}">${esc(el.tag)}</button>`
    ).join("")}</div>`;
  }

  // ================================================================ Views
  function hubHtml() {
    const tpls = ST.catalog?.templates || [];
    const recent = ST.gens.slice(0, 4);
    const om = ST.omni;
    const cfg = OMNI_MODES[om.mode] || OMNI_MODES.video;
    const activeMod = cfg.models.find(m => m.id === om.model) || cfg.models[0];
    const cost = activeMod ? activeMod.credits : 0;
    const q = (om.search || "").trim().toLowerCase();
    const filteredMods = q ? cfg.models.filter(m => (m.name + " " + m.sub).toLowerCase().includes(q)) : cfg.models;
    const curRatio = cfg.ratios.find(r => r[0] === om.aspect) || cfg.ratios[0];
    const chev = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg>`;

    const modelPopHtml = om.pop === "model" ? `
      <div class="omni-pop" data-omni-pop>
        <input class="omni-pop-search" type="search" data-omni-search value="${esc(om.search)}" placeholder="Search models..." autofocus>
        <div class="omni-pop-list">
          ${filteredMods.map(m => `
            <button type="button" class="omni-pop-item ${m.id === activeMod.id ? "on" : ""}" data-omni-act="set-model" data-val="${esc(m.id)}">
              <div>
                <div style="display:flex;align-items:center;gap:6px">
                  <b>${esc(m.name)}</b>
                  <span class="cc-tag-${m.btype}">${esc(m.badge)}</span>
                </div>
                <small>${esc(m.sub)}</small>
              </div>
              <span style="display:inline-flex;align-items:center;gap:4px;font-weight:700;font-size:12px;color:${m.credits > 0 ? "#E2FF70" : "#7DD3FC"}">
                ${m.credits > 0 ? `${ccCreditIconHtml(12)}${m.credits}` : "Free"}
              </span>
            </button>`).join("")}
        </div>
      </div>` : "";

    const ratioPopHtml = om.pop === "ratio" ? `
      <div class="omni-pop ratio-pop" data-omni-pop style="left:140px">
        <div style="font-size:11px;font-weight:700;color:#7C848E;padding:2px 6px 4px;text-transform:uppercase;letter-spacing:.06em">Output Size</div>
        <div class="omni-pop-list">
          ${cfg.ratios.map(([lbl, rw, rh]) => `
            <button type="button" class="omni-pop-item ${lbl === curRatio[0] ? "on" : ""}" data-omni-act="set-ratio" data-val="${esc(lbl)}">
              <span style="display:inline-flex;align-items:center;gap:10px">
                <span style="display:inline-block;width:${rw}px;height:${rh}px;border:1.6px solid currentColor;border-radius:3px"></span>
                <b>${esc(lbl)}</b>
              </span>
              ${lbl === curRatio[0] ? `<span style="color:#E2FF70">${SVG.check}</span>` : ""}
            </button>`).join("")}
        </div>
      </div>` : "";

    return `<div class="st-wrap" style="gap:28px">
      <section class="omni-stage">
        <div class="omni-bg-clip" aria-hidden="true">
          <div class="omni-orb-a"></div>
          <div class="omni-orb-b"></div>
        </div>
        <div class="omni-inner">
          <div class="omni-head">
            <h2>What are you creating today?</h2>
            <p>Prompt cinema video, 35mm stills, motion transfers, viral clips, or clean text from one box.</p>
          </div>

          <div class="cc-seg" role="tablist">
            ${Object.entries(OMNI_MODES).map(([k, m]) =>
              `<button type="button" class="${om.mode === k ? "on" : ""}" data-omni-act="set-mode" data-val="${k}">${esc(m.label)}</button>`
            ).join("")}
          </div>

          <div class="omni-box">
            <textarea class="omni-ta" id="omniPrompt" rows="2" placeholder="${esc(cfg.ph)}">${esc(om.prompt)}</textarea>
            <div class="omni-hints">
              ${cfg.hints.map(h => `<button type="button" class="omni-hint-chip" data-omni-act="insert-hint" data-val="${esc(h)}">${esc(h)}</button>`).join("")}
            </div>
            <div class="omni-foot">
              <div class="omni-controls">
                <button type="button" class="omni-pill-btn" data-omni-act="toggle-pop" data-val="model">
                  <span>${esc(activeMod.name)}</span>
                  <span class="cc-tag-${activeMod.btype}">${esc(activeMod.badge)}</span>
                  ${chev}
                </button>
                <button type="button" class="omni-pill-btn" data-omni-act="toggle-pop" data-val="ratio">
                  <span style="display:inline-block;width:${curRatio[1]}px;height:${curRatio[2]}px;border:1.5px solid currentColor;border-radius:2px"></span>
                  <span>${esc(curRatio[0])}</span>
                  ${chev}
                </button>
                ${modelPopHtml}
                ${ratioPopHtml}
              </div>
              <button type="button" class="cc-laser-btn sm" data-omni-act="launch">
                ${ccAiStarHtml("sm")}
                <span style="display:inline-flex;align-items:center;gap:5px">
                  ${esc(cfg.cta)} · ${cost > 0 ? `${ccCreditIconHtml(13)}${cost}` : `<span style="color:#7DD3FC">Free</span>`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="omni-tool-grid">
        <button type="button" class="omni-tool-card" data-act="go" data-v="cineforge">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span class="cc-tool-pill-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg></span>
            <span class="cc-tag-coral">TOP</span>
          </div>
          <div><b>CineForge Video</b><small>Kling 2.6, Veo 3.1 &amp; 12 camera paths</small></div>
        </button>
        <button type="button" class="omni-tool-card" data-act="go" data-v="prism">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span class="cc-tool-pill-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg></span>
            <span class="cc-tag-cyan">4K</span>
          </div>
          <div><b>Prism Stills</b><small>35mm cinema stills with FLUX Pro</small></div>
        </button>
        <button type="button" class="omni-tool-card" data-act="go" data-v="overview">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span class="cc-tool-pill-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/></svg></span>
            <span class="cc-tag-lime">FREE</span>
          </div>
          <div><b>ClipStrike</b><small>AI viral short clipper &amp; auto-post</small></div>
        </button>
        <button type="button" class="omni-tool-card" data-act="go" data-v="textremove">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span class="cc-tool-pill-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/></svg></span>
            <span class="cc-tag-cyan">GPU NLE</span>
          </div>
          <div><b>GhostErase</b><small>ProPainter timeline text remover</small></div>
        </button>
      </section>

      <section>
        <div class="st-sec-head">
          <div><h3>Featured Cinema Presets</h3><p>Load any preset's camera path, lighting, and prompt straight into CineForge.</p></div>
        </div>
        <div class="st-tpl-grid">
          ${tpls.map(t => `
            <article class="st-tpl" data-cam="${esc(t.camera)}">
              <div class="st-tpl-vis">
                <img class="st-bg" src="${esc(t.thumb || "/assets/demos/hero_cinema.png")}" alt="${esc(t.title)}" loading="lazy">
                <span class="st-play-dot">${SVG.play}</span>
                <div class="badges">
                  <span class="st-chip">${esc(t.tag)}</span>
                  <span class="st-chip green" style="display:inline-flex;align-items:center;gap:4px">${ccCreditIconHtml(12)}${t.credits}</span>
                </div>
                <div class="vis-bot" style="display:flex;justify-content:space-between;align-items:center">
                  <span class="st-chip">${esc(t.aspect)}</span>
                  <span class="st-chip">${esc(t.camera.replace("_", " "))}</span>
                </div>
              </div>
              <div class="st-tpl-body">
                <b>${esc(t.title)}</b>
                <p>${esc(t.prompt)}</p>
                <div class="st-tpl-foot">
                  <span style="font-size:11.5px;color:#7D867C">${esc(modelById(t.model).name)}</span>
                  <button type="button" class="cc-mag-btn sm" data-st-act="remix" data-tpl="${esc(t.id)}">Remix</button>
                </div>
              </div>
            </article>`).join("")}
        </div>
      </section>

      ${recent.length ? `<section>
        <div class="st-sec-head">
          <div><h3>Recent Studio Renders</h3><p>Your latest CineForge, Prism, Kinetic &amp; Storyboard outputs.</p></div>
          <button type="button" class="cc-mag-btn" data-act="go" data-v="studiolib">Open Library</button>
        </div>
        <div class="st-gen-grid">${recent.map(genCardHtml).join("")}</div>
      </section>` : ""}

      <footer class="st-legal-foot">
        <span>ClipawClip Creative Studio · Honest Rollover Credits &amp; 100% Auto-Refund Guarantee</span>
        <div>
          <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>
          <a href="/terms" target="_blank" rel="noopener">Terms of Service</a>
          <a href="/acceptable-use" target="_blank" rel="noopener">Acceptable Use</a>
          <a href="/terms#refunds" target="_blank" rel="noopener">Refund Policy</a>
        </div>
      </footer>
    </div>`;
  }

  function cineforgeHtml() {
    const models = (ST.catalog?.models || []).filter(m => m.studio === "cineforge");
    const cams = ST.catalog?.cameras || [];
    const styles = ST.catalog?.styles || [];
    const st = ST.cine;
    const cost = calcCost(st.model, st.duration, st.resolution);
    const gens = ST.gens.filter(g => g.studio === "cineforge");

    return `<div class="st-wrap">
      <div class="st-studio">
        <div class="st-panel">
          <div class="st-field">
            <label><span>Video Model</span><span style="color:#E2FF70">${esc(modelById(st.model).eta || "~35s")}</span></label>
            <div class="st-models">
              ${models.map(m => `
                <button type="button" class="st-model-card ${st.model === m.id ? "on" : ""}" data-st-set="cine.model" data-val="${esc(m.id)}">
                  <div class="m-row"><b>${esc(m.name)}</b><span class="m-cr">${m.credits_base} cr</span></div>
                  <small>${esc(m.badge)}</small>
                </button>`).join("")}
            </div>
          </div>

          <div class="st-field">
            <label><span>Shot Prompt</span><span style="font-size:11px;color:#768076">Insert @Cast below</span></label>
            <textarea class="st-textarea" id="stCinePrompt" placeholder="Describe your scene, subject, lighting, and movement...">${esc(st.prompt)}</textarea>
            <div style="margin-top:6px">${castChipsHtml("cine")}</div>
          </div>

          <div class="st-field">
            <label><span>Camera Motion Preset (hover to preview)</span><span style="color:#E2FF70">${esc(st.camera.replace("_", " "))}</span></label>
            <div class="st-cams">
              ${cams.map(c => `
                <button type="button" class="st-cam ${st.camera === c.id ? "on" : ""}" data-cam-fx="${esc(c.id)}" data-st-set="cine.camera" data-val="${esc(c.id)}" title="${esc(c.desc)}">
                  <div class="st-cam-vis"><img src="${esc(CAM_THUMBS[c.id] || "/assets/demos/hero_cinema.png")}" alt="${esc(c.name)}" loading="lazy"></div>
                  <div class="st-cam-txt"><b>${esc(c.name)}</b><span>${esc(c.tag)}</span></div>
                </button>`).join("")}
            </div>
          </div>

          <div class="st-field">
            <label><span>Cinema Look</span></label>
            <select class="st-select" id="stCineStyle">
              ${styles.map(s => `<option value="${esc(s.id)}" ${st.style === s.id ? "selected" : ""}>${esc(s.name)} - ${esc(s.desc)}</option>`).join("")}
            </select>
          </div>

          <div class="st-field">
            <label><span>Aspect Ratio</span></label>
            <div class="cc-seg full">
              <span class="cc-seg-ind" aria-hidden="true"></span>
              ${["16:9", "9:16", "1:1"].map(a => `<button type="button" class="${st.aspect === a ? "on" : ""}" data-st-set="cine.aspect" data-val="${a}">${a}</button>`).join("")}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="st-field">
              <label><span>Duration</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${[5, 10].map(d => `<button type="button" class="${Number(st.duration) === d ? "on" : ""}" data-st-set="cine.duration" data-val="${d}">${d}s</button>`).join("")}
              </div>
            </div>
            <div class="st-field">
              <label><span>Quality</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${["720p", "1080p"].map(q => `<button type="button" class="${st.resolution === q ? "on" : ""}" data-st-set="cine.resolution" data-val="${q}">${q}</button>`).join("")}
              </div>
            </div>
          </div>

          <button type="button" class="cc-laser-btn block" data-st-act="gen-cine">
            ${ccAiStarHtml("sm")}
            <span style="display:inline-flex;align-items:center;gap:5px">Generate Cinema Shot · ${ccCreditIconHtml(14)}${cost}</span>
          </button>
          <small style="text-align:center;color:#7C847B;font-size:11px">100% auto-refund if cancelled or failed. Credits never expire.</small>
        </div>

        <div class="st-stage">
          <div class="st-sec-head" style="margin:0">
            <div><h3>CineForge Output Stage</h3><p>${gens.length ? `${gens.length} shot${gens.length === 1 ? "" : "s"} rendered` : "Pick a model, choose a camera motion, and hit Generate."}</p></div>
            <span class="st-chip green">${ST.catalog?.mode === "live" ? "Live API" : "Preview Mode"}</span>
          </div>
          ${gens.length
            ? `<div class="st-gen-grid">${gens.map(genCardHtml).join("")}</div>`
            : `<div style="margin:auto;text-align:center;padding:48px 20px;max-width:420px">
                 <div style="margin-bottom:14px">${ccAiStarHtml("lg")}</div>
                 <b style="font-family:'Archivo',sans-serif;font-size:17px;color:#F5F7F4">Your cinema canvas is ready</b>
                 <p style="font-size:13px;color:#8A9289;margin:8px 0 18px">Try a prompt on the left or remix a featured camera preset from Studio Hub.</p>
                 <button type="button" class="cc-mag-btn" data-st-act="fill-sample" data-studio="cine">Fill Sample Cinema Prompt</button>
               </div>`}
        </div>
      </div>
    </div>`;
  }

  function prismHtml() {
    const models = (ST.catalog?.models || []).filter(m => m.studio === "prism");
    const styles = ST.catalog?.styles || [];
    const st = ST.prism;
    const cost = calcCost(st.model, 0, st.resolution);
    const gens = ST.gens.filter(g => g.studio === "prism");

    return `<div class="st-wrap">
      <div class="st-studio">
        <div class="st-panel">
          <div class="st-field">
            <label><span>Image Model</span></label>
            <div class="st-models">
              ${models.map(m => `
                <button type="button" class="st-model-card ${st.model === m.id ? "on" : ""}" data-st-set="prism.model" data-val="${esc(m.id)}">
                  <div class="m-row"><b>${esc(m.name)}</b><span class="m-cr">${m.credits_base} cr</span></div>
                  <small>${esc(m.badge)}</small>
                </button>`).join("")}
            </div>
          </div>

          <div class="st-field">
            <label><span>Still Frame Prompt</span></label>
            <textarea class="st-textarea" id="stPrismPrompt" placeholder="35mm cinema still, lighting, lens, subject...">${esc(st.prompt)}</textarea>
            <div style="margin-top:6px">${castChipsHtml("prism")}</div>
          </div>

          <div class="st-field">
            <label><span>Film Look &amp; Lighting</span></label>
            <select class="st-select" id="stPrismStyle">
              ${styles.map(s => `<option value="${esc(s.id)}" ${st.style === s.id ? "selected" : ""}>${esc(s.name)} - ${esc(s.desc)}</option>`).join("")}
            </select>
          </div>

          <div class="st-field">
            <label><span>Aspect Ratio</span></label>
            <div class="cc-seg full">
              <span class="cc-seg-ind" aria-hidden="true"></span>
              ${["3:4", "16:9", "9:16", "1:1"].map(a => `<button type="button" class="${st.aspect === a ? "on" : ""}" data-st-set="prism.aspect" data-val="${a}">${a}</button>`).join("")}
            </div>
          </div>

          <div class="st-field">
            <label><span>Resolution</span></label>
            <div class="cc-seg full">
              <span class="cc-seg-ind" aria-hidden="true"></span>
              ${["1K", "2K"].map(q => `<button type="button" class="${st.resolution === q ? "on" : ""}" data-st-set="prism.resolution" data-val="${q}">${q} Still</button>`).join("")}
            </div>
          </div>

          <button type="button" class="cc-laser-btn block" data-st-act="gen-prism">
            ${ccAiStarHtml("sm")}
            <span style="display:inline-flex;align-items:center;gap:5px">Generate Cinema Still · ${ccCreditIconHtml(14)}${cost}</span>
          </button>
        </div>

        <div class="st-stage">
          <div class="st-sec-head" style="margin:0">
            <div><h3>Prism Gallery</h3><p>Click "Animate" on any still to send it directly into CineForge.</p></div>
          </div>
          ${gens.length
            ? `<div class="st-gen-grid">${gens.map(genCardHtml).join("")}</div>`
            : `<div style="margin:auto;text-align:center;padding:48px 20px;max-width:420px">
                 <div style="margin-bottom:14px">${ccAiStarHtml("lg")}</div>
                 <b style="font-family:'Archivo',sans-serif;font-size:17px;color:#F5F7F4">Generate photoreal cinema stills</b>
                 <p style="font-size:13px;color:#8A9289;margin:8px 0 18px">Build character keyframes first, then animate them with 1 click.</p>
                 <button type="button" class="cc-mag-btn" data-st-act="fill-sample" data-studio="prism">Fill Sample Still Prompt</button>
               </div>`}
        </div>
      </div>
    </div>`;
  }

  function kineticHtml() {
    const models = (ST.catalog?.models || []).filter(m => m.studio === "kinetic");
    const st = ST.kinetic;
    const cost = calcCost(st.model, st.duration, st.resolution);
    const gens = ST.gens.filter(g => g.studio === "kinetic");

    return `<div class="st-wrap">
      <div class="st-guide-strip">
        <div class="st-guide-step"><span class="n">1</span><div><b>Pick Target Character</b><small>Select a @Character from Cast Vault or upload a portrait.</small></div></div>
        <div class="st-guide-step"><span class="n">2</span><div><b>Add Motion Reference</b><small>Drop any dance, action, or gesture video clip.</small></div></div>
        <div class="st-guide-step"><span class="n">3</span><div><b>Transfer Motion</b><small>Kinetic locks character identity while copying exact movement.</small></div></div>
      </div>

      <div class="st-studio">
        <div class="st-panel">
          <div class="st-field">
            <label><span>Motion Transfer Engine</span></label>
            <div class="st-models">
              ${models.map(m => `
                <button type="button" class="st-model-card ${st.model === m.id ? "on" : ""}" data-st-set="kinetic.model" data-val="${esc(m.id)}">
                  <div class="m-row"><b>${esc(m.name)}</b><span class="m-cr">${m.credits_base} cr</span></div>
                  <small>${esc(m.badge)}</small>
                </button>`).join("")}
            </div>
          </div>

          <div class="st-field">
            <label><span>Scene &amp; Character Direction</span></label>
            <textarea class="st-textarea" id="stKineticPrompt" placeholder="Describe the environment, outfit, and motion energy...">${esc(st.prompt)}</textarea>
            <div style="margin-top:6px">${castChipsHtml("kinetic")}</div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="st-field">
              <label><span>Aspect</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${["9:16", "16:9"].map(a => `<button type="button" class="${st.aspect === a ? "on" : ""}" data-st-set="kinetic.aspect" data-val="${a}">${a}</button>`).join("")}
              </div>
            </div>
            <div class="st-field">
              <label><span>Duration</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${[5, 10].map(d => `<button type="button" class="${Number(st.duration) === d ? "on" : ""}" data-st-set="kinetic.duration" data-val="${d}">${d}s</button>`).join("")}
              </div>
            </div>
          </div>

          <button type="button" class="cc-laser-btn block" data-st-act="gen-kinetic">
            ${ccAiStarHtml("sm")}
            <span style="display:inline-flex;align-items:center;gap:5px">Transfer Motion · ${ccCreditIconHtml(14)}${cost}</span>
          </button>
        </div>

        <div class="st-stage">
          <div class="st-sec-head" style="margin:0">
            <div><h3>Kinetic Motion Renders</h3><p>Precision body, gesture, and camera motion transfer.</p></div>
          </div>
          ${gens.length
            ? `<div class="st-gen-grid">${gens.map(genCardHtml).join("")}</div>`
            : `<div style="margin:auto;text-align:center;padding:48px 20px;max-width:420px">
                 <div style="margin-bottom:14px">${ccAiStarHtml("lg")}</div>
                 <b style="font-family:'Archivo',sans-serif;font-size:17px;color:#F5F7F4">Ready for motion transfer</b>
                 <p style="font-size:13px;color:#8A9289;margin:8px 0 18px">Load a sample streetwear choreography prompt to test Kinetic right away.</p>
                 <button type="button" class="cc-mag-btn" data-st-act="fill-sample" data-studio="kinetic">Fill Sample Motion Prompt</button>
               </div>`}
        </div>
      </div>
    </div>`;
  }

  function storyboardHtml() {
    const sb = ST.sb;
    const plan = sb.plan;
    const gens = ST.gens.filter(g => g.studio === "storyboard");

    return `<div class="st-wrap">
      <div class="st-guide-strip">
        <div class="st-guide-step"><span class="n">1</span><div><b>Pitch 1 Idea</b><small>Write a 1-sentence short drama or ad story and select your @Cast.</small></div></div>
        <div class="st-guide-step"><span class="n">2</span><div><b>Generate 6-Shot Storyboard</b><small>ClipawClip maps hooks, camera angles, and emotional beats automatically.</small></div></div>
        <div class="st-guide-step"><span class="n">3</span><div><b>Animate Shots</b><small>Render individual shots or animate the full drama sequence in parallel.</small></div></div>
      </div>

      <div class="st-panel">
        <div style="display:grid;grid-template-columns:1fr auto;gap:12px;align-items:end">
          <div class="st-field" style="margin:0">
            <label><span>Short Drama Concept</span><span>Lock Cast Elements below</span></label>
            <input class="st-input" id="stSbConcept" value="${esc(sb.concept)}" placeholder="e.g. Two estranged siblings meet in a midnight diner to uncover a hidden family secret...">
          </div>
          <button type="button" class="cc-laser-btn" data-st-act="sb-plan" ${sb.planning ? "disabled" : ""}>
            ${ccAiStarHtml("sm")}
            <span>${sb.planning ? "Building Storyboard..." : "Build 6-Shot Storyboard"}</span>
          </button>
        </div>
        <div class="st-cast-bar">
          ${ST.cast.map(el => `
            <button type="button" class="st-tag-btn ${sb.selectedCast.includes(el.tag) ? "on" : ""}" data-st-act="sb-toggle-cast" data-tag="${esc(el.tag)}">${esc(el.tag)} · ${esc(el.kind)}</button>
          `).join("")}
        </div>
      </div>

      ${sb.planning ? `<section>
        <div style="margin-bottom:14px">${ccThinkPillHtml("Directing 6-shot drama sequence & camera paths...", "sm")}</div>
        <div class="st-sb-grid">${ccSkeletonCardHtml(3)}</div>
      </section>` : ""}

      ${plan && !sb.planning ? `<section>
        <div class="st-sec-head">
          <div><h3>${plan.shots.length}-Shot Drama Sequence</h3><p>Total batch cost: ${plan.total_credits} credits · Edit any shot or animate individually.</p></div>
          <button type="button" class="cc-laser-btn" data-st-act="sb-animate-all">
            ${ccAiStarHtml("sm")}
            <span style="display:inline-flex;align-items:center;gap:5px">Animate All ${plan.shots.length} Shots · ${ccCreditIconHtml(14)}${plan.total_credits}</span>
          </button>
        </div>
        <div class="st-sb-grid">
          ${plan.shots.map(sh => `
            <div class="st-shot cc-tilt-card">
              <div class="st-shot-top">
                <span class="st-shot-num">Shot ${sh.idx} · ${esc(sh.title)}</span>
                <span class="st-chip">${esc(sh.camera.replace("_", " "))}</span>
              </div>
              <small style="color:#8A9289;font-size:11.5px">${esc(sh.note)}</small>
              <p style="font-size:12px;color:#D8DFD7;margin:0;line-height:1.45">${esc(sh.prompt)}</p>
              <div class="st-gen-foot" style="margin-top:auto;padding-top:6px">
                <span>${esc(modelById(sh.model).name)} · ${sh.duration}s</span>
                <button type="button" class="cc-mag-btn sm" data-st-act="sb-animate-one" data-idx="${sh.idx - 1}">Animate · ${calcCost(sh.model, sh.duration, "720p")} cr</button>
              </div>
            </div>`).join("")}
        </div>
      </section>` : ""}

      ${gens.length ? `<section>
        <div class="st-sec-head"><div><h3>Rendered Drama Shots</h3><p>Ready to download or send to GhostErase / ClipStrike.</p></div></div>
        <div class="st-gen-grid">${gens.map(genCardHtml).join("")}</div>
      </section>` : ""}
    </div>`;
  }

  function castVaultHtml() {
    return `<div class="st-wrap">
      <div class="st-panel">
        <div class="st-sec-head" style="margin:0">
          <div><h3>Add to Cast &amp; Elements Vault</h3><p>Reuse @Character, @Location, and @Prop tags across CineForge, Prism, and Storyboard.</p></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 140px 160px auto;gap:10px;align-items:end">
          <div class="st-field" style="margin:0"><label><span>Name</span></label><input class="st-input" id="stCastName" placeholder="e.g. Elena Park"></div>
          <div class="st-field" style="margin:0"><label><span>Type</span></label>
            <select class="st-select" id="stCastKind">
              <option value="character">Character</option>
              <option value="location">Location</option>
              <option value="prop">Prop</option>
            </select>
          </div>
          <div class="st-field" style="margin:0"><label><span>@Tag</span></label><input class="st-input" id="stCastTag" placeholder="Elena"></div>
          <button type="button" class="cc-glide-btn sm" data-st-act="cast-add">
            <span class="cc-glide-label">Save Element</span>
            <span class="cc-glide-orb">${SVG.arrow}</span>
          </button>
        </div>
        <div class="st-field" style="margin:0">
          <label><span>Visual Identity Description</span></label>
          <input class="st-input" id="stCastDesc" placeholder="Age, wardrobe, lighting style, distinguishing look for multi-scene consistency...">
        </div>
      </div>

      <div class="st-tpl-grid">
        ${ST.cast.map(el => `
          <article class="st-tpl cc-tilt-card">
            <div class="st-cast-thumb">
              <img src="${esc(el.thumb || (el.kind === "location" ? "/assets/demos/cast_diner.png" : "/assets/demos/cast_kai.png"))}" alt="${esc(el.name)}" loading="lazy">
            </div>
            <div class="st-tpl-body">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="st-chip green">${esc(el.tag)}</span>
                <span class="st-chip">${esc(el.kind)}</span>
              </div>
              <b>${esc(el.name)}</b>
              <p style="-webkit-line-clamp:3">${esc(el.desc || "No description yet.")}</p>
              <div class="st-tpl-foot">
                <button type="button" class="cc-mag-btn sm" data-st-act="use-cast-cine" data-tag="${esc(el.tag)}">Use in CineForge</button>
                <button type="button" class="cc-mag-btn sm danger" data-st-act="cast-del" data-id="${esc(el.id)}">Delete</button>
              </div>
            </div>
          </article>`).join("")}
      </div>
    </div>`;
  }

  function studioLibHtml() {
    const f = ST.libFilter;
    const list = f === "all" ? ST.gens : ST.gens.filter(g => g.studio === f);
    return `<div class="st-wrap">
      <div class="st-sec-head" style="margin:0">
        <div><h3>Studio Media Library</h3><p>Every generated video, cinema still, motion render, and short drama shot.</p></div>
        <div class="cc-seg" style="max-width:460px">
          <span class="cc-seg-ind" aria-hidden="true"></span>
          ${[["all", "All"], ["cineforge", "Video"], ["prism", "Images"], ["kinetic", "Motion"], ["storyboard", "Drama"]].map(([k, lbl]) =>
            `<button type="button" class="${f === k ? "on" : ""}" data-st-act="lib-filter" data-val="${k}">${lbl}</button>`
          ).join("")}
        </div>
      </div>
      ${list.length
        ? `<div class="st-gen-grid">${list.map(genCardHtml).join("")}</div>`
        : `<div class="st-panel" style="text-align:center;padding:48px 20px;align-items:center">
             ${ccAiStarHtml("lg")}
             <b style="font-family:'Archivo',sans-serif;font-size:16px;color:#F5F7F4">No studio renders yet</b>
             <p style="font-size:13px;color:#8A9289;margin:0 0 8px">Create your first video in CineForge or still in Prism to populate your library.</p>
             <button type="button" class="cc-glide-btn" data-act="go" data-v="cineforge">
               <span class="cc-glide-label">Open CineForge</span>
               <span class="cc-glide-orb">${SVG.arrow}</span>
             </button>
           </div>`}
    </div>`;
  }

  function voxSyncHtml() {
    const models = (ST.catalog?.models || []).filter(m => m.studio === "voxsync");
    const st = ST.vox;
    const cost = calcCost(st.model, st.duration, st.resolution);
    const gens = ST.gens.filter(g => g.studio === "voxsync");
    return `<div class="st-wrap">
      <div class="st-studio">
        <div class="st-panel">
          <div class="st-field">
            <label><span>Audio &amp; Lipsync Engine</span></label>
            <div class="st-models">
              ${models.map(m => `
                <button type="button" class="st-model-card ${st.model === m.id ? "on" : ""}" data-st-set="vox.model" data-val="${esc(m.id)}">
                  <div class="m-row"><b>${esc(m.name)}</b><span class="m-cr">${m.credits_base} cr</span></div>
                  <small>${esc(m.badge)}</small>
                </button>`).join("")}
            </div>
          </div>
          <div class="st-field">
            <label><span>Dialogue Script / Voice Direction</span></label>
            <textarea class="st-textarea" id="stVoxPrompt" placeholder="Enter character dialogue or narration lines to sync...">${esc(st.prompt)}</textarea>
          </div>
          <button type="button" class="cc-laser-btn block" data-st-act="gen-vox">
            ${ccAiStarHtml("sm")}
            <span style="display:inline-flex;align-items:center;gap:5px">Run VoxSync · ${ccCreditIconHtml(14)}${cost}</span>
          </button>
        </div>
        <div class="st-stage">
          <div class="st-sec-head" style="margin:0"><div><h3>VoxSync Output</h3><p>Studio dialogue, dubbing, and frame-accurate character lipsync.</p></div></div>
          ${gens.length ? `<div class="st-gen-grid">${gens.map(genCardHtml).join("")}</div>` : `<div style="margin:auto;text-align:center;color:#8A9289;font-size:13px"><div style="margin-bottom:12px">${ccAiStarHtml("lg")}</div>Enter a dialogue line on the left to generate a VoxSync preview.</div>`}
        </div>
      </div>
    </div>`;
  }

  // ================================================================ Dedicated Full-Page Pricing & Credits View
  function pricingPageHtml() {
    const w = ST.wallet || { balance: 150, plan: "starter", plans: [], packs: [], ledger: [] };
    const provs = Object.values(ST.catalog?.providers || {});
    const annual = ST.billing === "annual";
    const chk = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>`;

    return `<div class="pr-page">
      <div class="pr-hero">
        <h2>Simple, honest credits.</h2>
        <p>Unused credits roll over forever. 100% automatic refund if any generation is cancelled or fails.</p>
        <div class="pr-controls">
          <div class="cc-seg">
            <span class="cc-seg-ind" aria-hidden="true"></span>
            <button type="button" class="${!annual ? "on" : ""}" data-st-act="bill-cycle" data-val="monthly">Monthly</button>
            <button type="button" class="${annual ? "on" : ""}" data-st-act="bill-cycle" data-val="annual">Annual · Save 25%</button>
          </div>
          <div class="pr-bal-pill">
            <span>Balance</span>
            ${ccCreditIconHtml(14)}
            <b data-st-balance>${Number(w.balance || 0).toLocaleString()}</b>
          </div>
        </div>
      </div>

      <div class="pr-grid">
        ${(w.plans || []).map(p => {
          const price = p.price_mo === 0 ? 0 : (annual ? Math.round(p.price_mo * 0.75) : p.price_mo);
          const featured = p.id === "studio";
          const current = w.plan === p.id;
          return `<div class="pr-card ${featured ? "featured" : ""}">
            <div class="pr-card-top">
              <h3>${esc(p.name)}</h3>
              <span class="pr-badge">${esc(p.badge)}</span>
            </div>
            <div class="pr-price-row">
              <span class="pr-price">$${price}</span>
              <span class="pr-per">/mo${annual && price > 0 ? " billed yearly" : ""}</span>
            </div>
            <div class="pr-cred-line">${ccCreditIconHtml(14)}<span>${p.credits_mo.toLocaleString()} / mo rollover</span></div>
            <button type="button" class="pr-cta" data-st-act="buy-plan" data-id="${esc(p.id)}">
              <span>${current ? "Current Plan" : `Choose ${esc(p.name)}`}</span>
              ${featured && annual && !current ? `<span class="pr-cta-save">-25%</span>` : ""}
            </button>
            <ul class="pr-feats">
              ${(p.perks || []).slice(0, 5).map(x => `<li>${chk}<span>${esc(x)}</span></li>`).join("")}
            </ul>
          </div>`;
        }).join("")}
      </div>

      <div class="pr-trust">
        <div class="pr-trust-item"><b>100% Auto-Refund</b><span>Failed or cancelled renders never cost a credit.</span></div>
        <div class="pr-trust-item"><b>Rollover Forever</b><span>Unused monthly credits stay in your balance.</span></div>
        <div class="pr-trust-item"><b>Commercial Rights</b><span>Full ownership of every video, clip, and still.</span></div>
        <div class="pr-trust-item"><b>1-Click Cancel</b><span>No lock-in, no hidden retention hoops.</span></div>
      </div>

      <section>
        <div class="st-sec-head" style="margin-bottom:14px">
          <div><h3>One-Time Credit Packs</h3><p>Never expire. Stack on top of any plan whenever you need extra render power.</p></div>
        </div>
        <div class="pr-packs">
          ${(w.packs || []).map(pk => `<button type="button" class="pr-pack" data-st-act="buy-pack" data-id="${esc(pk.id)}">
            <div>
              <div style="display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:15px">${ccCreditIconHtml(15)}${esc(pk.label)}</div>
              <div style="font-size:12px;color:#8E978D;margin-top:3px">${esc(pk.tag)}</div>
            </div>
            <span style="font-family:'Archivo',sans-serif;font-size:18px;font-weight:700;color:#E2FF70">$${pk.price}</span>
          </button>`).join("")}
        </div>
      </section>

      <details class="pr-byok">
        <summary>
          <span>Connect Your Own API Keys (Optional BYOK)</span>
          <span style="font-size:12px;color:#8E978D">fal.ai · Replicate · Kling · Runway</span>
        </summary>
        <p style="font-size:12px;color:#8E978D;margin:10px 0 12px">Keys are encrypted at rest with HMAC-authenticated AES keystream and never sent back to the browser.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">
          ${provs.map(pr => `
            <div style="display:flex;gap:8px;align-items:center;padding:12px;border:1px solid rgba(255,255,255,0.08);border-radius:14px;background:rgba(12,16,12,0.72)">
              <div style="flex:1;min-width:0">
                <b style="font-size:12.5px;color:#F5F7F4">${esc(pr.name)}</b> ${pr.connected ? `<span style="color:#E2FF70;font-size:10.5px">${SVG.check} ${esc(pr.masked)}</span>` : `<span style="color:#768076;font-size:10.5px">Preview mode</span>`}
                <input class="st-input" style="margin-top:6px;padding:7px 10px;font-size:12px" type="password" placeholder="Paste ${esc(pr.name)} API key..." data-prov-inp="${esc(pr.id)}">
              </div>
              <button type="button" class="cc-mag-btn sm" data-st-act="save-prov" data-id="${esc(pr.id)}">Save</button>
            </div>`).join("")}
        </div>
      </details>

      ${(w.ledger || []).length ? `<details class="pr-byok">
        <summary>
          <span>Recent Credit Ledger</span>
          <span style="font-size:12px;color:#8E978D">${w.ledger.length} entries</span>
        </summary>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:12px">
          ${w.ledger.slice(0, 10).map(e => `
            <div style="display:flex;justify-content:space-between;font-size:12px;color:#A1A7A0;padding:7px 12px;background:rgba(12,16,12,0.72);border-radius:10px">
              <span>${esc(e.reason)}</span>
              <b style="color:${e.delta >= 0 ? "#E2FF70" : "#FCA5A5"}">${e.delta >= 0 ? "+" : ""}${e.delta}</b>
            </div>`).join("")}
        </div>
      </details>` : ""}

      <footer class="st-legal-foot">
        <span>By purchasing, you agree to ClipawClip's honest billing policies.</span>
        <div>
          <a href="/terms" target="_blank" rel="noopener">Terms</a>
          <a href="/privacy" target="_blank" rel="noopener">Privacy</a>
          <a href="/acceptable-use" target="_blank" rel="noopener">Acceptable Use</a>
          <a href="/terms#refunds" target="_blank" rel="noopener">Refund Policy</a>
        </div>
      </footer>
    </div>`;
  }

  async function openCreditsModal() {
    document.getElementById("formdlg")?.close?.();
    if (typeof window.go === "function") window.go("pricing");
  }

  // ================================================================ Interactive Guided Tour
  function startStudioTour() {
    const steps = [
      {
        badge: "Step 1 of 5 · Studio Hub",
        title: "Welcome to ClipawClip Studio",
        body: "Everything you need to create, direct, clean, and clip viral content lives in one dark cinema workspace. Browse featured presets here and click Remix Look to load any camera setup in one click.",
        view: "hub",
      },
      {
        badge: "Step 2 of 5 · CineForge & Prism",
        title: "Multi-Model Video & Image Direction",
        body: "Switch freely between Kling 2.6 Pro, Google Veo 3.1, Wan 2.5, Seedance 2.0, Hailuo, and FLUX Pro. Every Generate button shows the exact credit cost upfront before you click.",
        view: "cineforge",
      },
      {
        badge: "Step 3 of 5 · Storyboard & Cast Vault",
        title: "1 Idea to a 6-Scene Short Drama",
        body: "Save reusable @Characters and @Locations in Cast Vault, then pitch a 1-sentence concept in Storyboard to generate a cohesive 6-shot short drama ready for batch animation.",
        view: "storyboard",
      },
      {
        badge: "Step 4 of 5 · Agency Tools Drawer",
        title: "Your Built-In Post-Production Suite",
        body: "Click the green Tools button in the sidebar anytime to launch ClipStrike (AI Viral Clipper), GhostErase (ProPainter Text & Watermark Remover), and VoxSync (Voice & Lipsync).",
        view: "hub",
      },
      {
        badge: "Step 5 of 5 · Honest Rollover Credits",
        title: "Zero Billing Traps, 100% Auto-Refund",
        body: "Unlike competitors that wipe credits or charge for failed renders, ClipawClip rolls over unused credits and automatically refunds 100% of credits if a render fails or you hit Cancel.",
        view: "hub",
      },
    ];

    let idx = 0;
    const overlay = document.createElement("div");
    overlay.className = "st-tour-bg";

    function drawStep() {
      const s = steps[idx];
      if (typeof window.go === "function" && window.S?.view !== s.view) window.go(s.view);
      overlay.innerHTML = `<div class="st-tour-card" role="dialog" aria-label="Studio Tour">
        <div style="display:flex;align-items:center;gap:8px">
          ${ccAiStarHtml("sm")}
          <span class="st-chip green">${esc(s.badge)}</span>
        </div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.body)}</p>
        <div class="st-tour-foot">
          <button type="button" class="cc-mag-btn sm" data-tr="skip">Skip tour</button>
          <div style="display:flex;gap:8px;align-items:center">
            ${idx > 0 ? `<button type="button" class="cc-mag-btn sm" data-tr="prev">Back</button>` : ""}
            <button type="button" class="cc-glide-btn sm" data-tr="next">
              <span class="cc-glide-label">${idx === steps.length - 1 ? "Start Creating" : "Next"}</span>
              <span class="cc-glide-orb">${SVG.arrow}</span>
            </button>
          </div>
        </div>
      </div>`;
      initCCMotion(overlay);
    }

    overlay.addEventListener("click", e => {
      const b = e.target.closest("[data-tr]");
      if (!b) return;
      const a = b.dataset.tr;
      if (a === "skip" || (a === "next" && idx === steps.length - 1)) {
        try { localStorage.setItem("clipawclip_studio_tour_done", "1"); } catch {}
        overlay.remove();
        return;
      }
      idx += (a === "next" ? 1 : -1);
      drawStep();
    });

    document.body.appendChild(overlay);
    drawStep();
  }

  // ================================================================ Main Render Entry
  async function renderStudioView(v) {
    const slot = document.getElementById("stView");
    if (!slot) return;
    if (!ST.catalog) {
      slot.innerHTML = `<div class="st-wrap">
        <div style="display:flex;align-items:center;justify-content:space-between">${ccThinkPillHtml("Loading ClipawClip Studio...", "sm")}</div>
        <div class="st-tpl-grid">${ccSkeletonCardHtml(3)}</div>
      </div>`;
    }
    await ensureLoaded(false);
    if (v === "hub") slot.innerHTML = hubHtml();
    else if (v === "cineforge") slot.innerHTML = cineforgeHtml();
    else if (v === "prism") slot.innerHTML = prismHtml();
    else if (v === "kinetic") slot.innerHTML = kineticHtml();
    else if (v === "storyboard") slot.innerHTML = storyboardHtml();
    else if (v === "cast") slot.innerHTML = castVaultHtml();
    else if (v === "studiolib") slot.innerHTML = studioLibHtml();
    else if (v === "voxsync") slot.innerHTML = voxSyncHtml();
    else if (v === "pricing") slot.innerHTML = pricingPageHtml();
    initCCMotion(slot);
  }

  // ================================================================ Global Event Delegation
  document.addEventListener("click", async e => {
    const toolBtn = e.target.closest("[data-st-tools-toggle]");
    if (toolBtn) { e.stopPropagation(); toggleToolsDrawer(toolBtn); return; }

    const toolItem = e.target.closest("[data-st-tool]");
    if (toolItem) {
      closeToolsDrawer();
      if (typeof window.go === "function") window.go(toolItem.dataset.stTool);
      return;
    }

    if (ST.toolsOpen && !e.target.closest("#stToolsDrawer")) closeToolsDrawer();
    if (ST.omni.pop && !e.target.closest("[data-omni-pop]") && !e.target.closest("[data-omni-act='toggle-pop']")) {
      ST.omni.pop = "";
      if (window.S?.view === "hub") renderStudioView("hub");
    }

    const omniEl = e.target.closest("[data-omni-act]");
    if (omniEl) {
      const oa = omniEl.dataset.omniAct;
      const ov = omniEl.dataset.val || "";
      const ta = document.getElementById("omniPrompt");
      if (ta) ST.omni.prompt = ta.value;
      if (oa === "set-mode") {
        const cfg = OMNI_MODES[ov] || OMNI_MODES.video;
        ST.omni.mode = ov;
        ST.omni.model = cfg.models[0].id;
        ST.omni.aspect = cfg.ratios[0][0];
        ST.omni.pop = "";
        ST.omni.search = "";
        return renderStudioView("hub");
      }
      if (oa === "toggle-pop") {
        closeF7Flyout(0);
        ST.omni.pop = ST.omni.pop === ov ? "" : ov;
        ST.omni.search = "";
        return renderStudioView("hub");
      }
      if (oa === "set-model") {
        ST.omni.model = ov;
        ST.omni.pop = "";
        return renderStudioView("hub");
      }
      if (oa === "set-ratio") {
        ST.omni.aspect = ov;
        ST.omni.pop = "";
        return renderStudioView("hub");
      }
      if (oa === "insert-hint") {
        ST.omni.prompt = ST.omni.prompt ? `${ST.omni.prompt.trim()} ${ov}` : ov;
        return renderStudioView("hub");
      }
      if (oa === "launch") {
        const m = ST.omni.mode;
        const text = (ST.omni.prompt || "").trim();
        ST.omni.pop = "";
        if (m === "video") {
          Object.assign(ST.cine, { model: ST.omni.model, aspect: ST.omni.aspect, prompt: text || ST.cine.prompt });
          return window.go?.("cineforge");
        }
        if (m === "image") {
          Object.assign(ST.prism, { model: ST.omni.model, aspect: ST.omni.aspect, prompt: text || ST.prism.prompt });
          return window.go?.("prism");
        }
        if (m === "motion") {
          Object.assign(ST.kinetic, { model: ST.omni.model, aspect: ST.omni.aspect, prompt: text || ST.kinetic.prompt });
          return window.go?.("kinetic");
        }
        if (m === "clip") {
          window.go?.("overview");
          if (text) {
            setTimeout(() => {
              const u = document.getElementById("url");
              if (u) { u.value = text; u.dispatchEvent(new Event("input", { bubbles: true })); u.focus(); }
            }, 120);
          }
          return;
        }
        if (m === "erase") return window.go?.("textremove");
      }
      return;
    }

    const setEl = e.target.closest("[data-st-set]");
    if (setEl) {
      const [ns, key] = setEl.dataset.stSet.split(".");
      if (ST[ns]) {
        ST[ns][key] = key === "duration" ? Number(setEl.dataset.val) : setEl.dataset.val;
        renderStudioView(window.S.view);
      }
      return;
    }

    const actEl = e.target.closest("[data-st-act]");
    if (!actEl) return;
    const act = actEl.dataset.stAct;

    try {
      if (act === "open-credits") return openCreditsModal();
      if (act === "bill-cycle") { ST.billing = actEl.dataset.val; return renderStudioView("pricing"); }
      if (act === "close-dlg") { document.getElementById("formdlg")?.close(); return; }
      if (act === "tour") return startStudioTour();

      if (act === "remix") {
        const tpl = (ST.catalog?.templates || []).find(t => t.id === actEl.dataset.tpl);
        if (!tpl) return;
        if (tpl.studio === "cineforge") {
          Object.assign(ST.cine, { model: tpl.model, camera: tpl.camera, style: tpl.style, aspect: tpl.aspect, prompt: tpl.prompt });
          window.go("cineforge");
        } else if (tpl.studio === "prism") {
          Object.assign(ST.prism, { model: tpl.model, style: tpl.style, aspect: tpl.aspect, prompt: tpl.prompt });
          window.go("prism");
        } else if (tpl.studio === "kinetic") {
          Object.assign(ST.kinetic, { model: tpl.model, style: tpl.style, aspect: tpl.aspect, prompt: tpl.prompt });
          window.go("kinetic");
        } else if (tpl.studio === "storyboard") {
          ST.sb.concept = tpl.prompt;
          window.go("storyboard");
        }
        notify(`Loaded "${tpl.title}" preset`, "ok");
        return;
      }

      if (act === "fill-sample") {
        const s = actEl.dataset.studio;
        if (s === "cine") ST.cine.prompt = "A matte emerald supercar drifting along a rain-slicked neon mountain pass at midnight, 35mm anamorphic lens flares, volumetric mist.";
        if (s === "prism") ST.prism.prompt = "Close-up 35mm cinema portrait of @Kai standing under neon rain in @MidnightDiner, Kodak Portra grain, shallow depth of field.";
        if (s === "kinetic") ST.kinetic.prompt = "Transfer sharp freestyle dance choreography onto @Aria inside a concrete brutalist gallery with dramatic top skylight.";
        renderStudioView(window.S.view);
        return;
      }

      if (act === "insert-tag") {
        const ns = actEl.dataset.studio;
        const tag = actEl.dataset.tag;
        const cur = (ST[ns]?.prompt || "").trim();
        ST[ns].prompt = cur ? `${cur} ${tag}` : tag;
        renderStudioView(window.S.view);
        return;
      }

      if (act === "gen-cine" || act === "gen-prism" || act === "gen-kinetic" || act === "gen-vox") {
        const map = { "gen-cine": ["cineforge", "cine", "#stCinePrompt", "#stCineStyle"], "gen-prism": ["prism", "prism", "#stPrismPrompt", "#stPrismStyle"], "gen-kinetic": ["kinetic", "kinetic", "#stKineticPrompt", null], "gen-vox": ["voxsync", "vox", "#stVoxPrompt", null] };
        const [studio, ns, pSel, sSel] = map[act];
        const pInp = document.querySelector(pSel);
        if (pInp) ST[ns].prompt = pInp.value;
        if (sSel && document.querySelector(sSel)) ST[ns].style = document.querySelector(sSel).value;
        const payload = { studio, ...ST[ns], idempotency_key: `${studio}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` };
        const res = await stApi("/api/studio/generate", { method: "POST", body: JSON.stringify(payload) });
        ST.gens.unshift(res.item);
        ST.wallet = res.wallet;
        updateCreditPills();
        syncPoll();
        renderStudioView(window.S.view);
        notify(`Started ${res.item.model_name} (-${res.item.credits} credits)`, "ok");
        return;
      }

      if (act === "cancel") {
        const res = await stApi(`/api/studio/generations/${actEl.dataset.id}/cancel`, { method: "POST" });
        const i = ST.gens.findIndex(x => x.id === actEl.dataset.id);
        if (i >= 0) ST.gens[i] = res.item;
        ST.wallet = res.wallet;
        updateCreditPills();
        renderStudioView(window.S.view);
        notify("Cancelled. 100% of credits refunded automatically.", "ok");
        return;
      }

      if (act === "del-gen") {
        await stApi(`/api/studio/generations/${actEl.dataset.id}`, { method: "DELETE" });
        ST.gens = ST.gens.filter(x => x.id !== actEl.dataset.id);
        renderStudioView(window.S.view);
        return;
      }

      if (act === "animate-img") {
        const g = ST.gens.find(x => x.id === actEl.dataset.id);
        if (!g) return;
        ST.cine.prompt = g.prompt;
        ST.cine.aspect = g.aspect === "3:4" ? "9:16" : g.aspect;
        window.go("cineforge");
        notify("Loaded still prompt into CineForge", "ok");
        return;
      }

      if (act === "sb-toggle-cast") {
        const t = actEl.dataset.tag;
        if (ST.sb.selectedCast.includes(t)) ST.sb.selectedCast = ST.sb.selectedCast.filter(x => x !== t);
        else ST.sb.selectedCast.push(t);
        renderStudioView("storyboard");
        return;
      }

      if (act === "sb-plan") {
        const inp = document.getElementById("stSbConcept");
        if (inp) ST.sb.concept = inp.value;
        ST.sb.planning = true;
        renderStudioView("storyboard");
        try {
          ST.sb.plan = await stApi("/api/studio/storyboard/plan", {
            method: "POST",
            body: JSON.stringify({ concept: ST.sb.concept, cast: ST.sb.selectedCast, style: ST.sb.style, scenes: ST.sb.scenes }),
          });
        } finally {
          ST.sb.planning = false;
          renderStudioView("storyboard");
        }
        return;
      }

      if (act === "sb-animate-one" || act === "sb-animate-all") {
        if (!ST.sb.plan?.shots?.length) return;
        const shots = act === "sb-animate-all" ? ST.sb.plan.shots : [ST.sb.plan.shots[Number(actEl.dataset.idx)]];
        for (const sh of shots) {
          if (!sh) continue;
          const res = await stApi("/api/studio/generate", {
            method: "POST",
            body: JSON.stringify({
              studio: "storyboard",
              model: sh.model,
              prompt: sh.prompt,
              camera: sh.camera,
              style: ST.sb.style,
              aspect: "9:16",
              duration: sh.duration,
              resolution: "720p",
              idempotency_key: `sb_${sh.idx}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            }),
          });
          ST.gens.unshift(res.item);
          ST.wallet = res.wallet;
        }
        updateCreditPills();
        syncPoll();
        renderStudioView("storyboard");
        notify(`Queued ${shots.length} drama shot${shots.length === 1 ? "" : "s"}`, "ok");
        return;
      }

      if (act === "cast-add") {
        const name = document.getElementById("stCastName")?.value || "";
        const kind = document.getElementById("stCastKind")?.value || "character";
        const tag = document.getElementById("stCastTag")?.value || "";
        const desc = document.getElementById("stCastDesc")?.value || "";
        const res = await stApi("/api/studio/cast", { method: "POST", body: JSON.stringify({ name, kind, tag, desc }) });
        ST.cast.unshift(res.item);
        renderStudioView("cast");
        notify(`Saved ${res.item.tag} to Cast Vault`, "ok");
        return;
      }

      if (act === "cast-del") {
        await stApi(`/api/studio/cast/${actEl.dataset.id}`, { method: "DELETE" });
        ST.cast = ST.cast.filter(x => x.id !== actEl.dataset.id);
        renderStudioView("cast");
        return;
      }

      if (act === "use-cast-cine") {
        const tag = actEl.dataset.tag;
        ST.cine.prompt = ST.cine.prompt ? `${ST.cine.prompt} ${tag}` : `${tag} walking through cinematic neon rain, 35mm anamorphic`;
        window.go("cineforge");
        return;
      }

      if (act === "lib-filter") {
        ST.libFilter = actEl.dataset.val;
        renderStudioView("studiolib");
        return;
      }

      if (act === "buy-plan" || act === "buy-pack") {
        const body = act === "buy-plan" ? { plan_id: actEl.dataset.id } : { pack_id: actEl.dataset.id };
        ST.wallet = await stApi("/api/studio/credits/topup", { method: "POST", body: JSON.stringify(body) });
        updateCreditPills();
        notify("Credits added to your rollover balance!", "ok");
        openCreditsModal();
        return;
      }

      if (act === "save-prov") {
        const pid = actEl.dataset.id;
        const inp = document.querySelector(`[data-prov-inp="${pid}"]`);
        const res = await stApi("/api/studio/providers", { method: "POST", body: JSON.stringify({ provider: pid, key: inp?.value || "" }) });
        if (ST.catalog) {
          ST.catalog.providers = res.providers;
          ST.catalog.mode = Object.values(res.providers).some(p => p.connected) ? "live" : "demo";
        }
        notify(`Saved ${pid} key encrypted in vault.`, "ok");
        openCreditsModal();
        return;
      }
    } catch (err) {
      notify(err.message || "Action failed", "bad");
    }
  });

  // Persist textarea edits live
  document.addEventListener("input", e => {
    if (e.target.matches?.("[data-omni-search]")) {
      ST.omni.search = e.target.value;
      renderStudioView("hub");
      setTimeout(() => {
        const inp = document.querySelector("[data-omni-search]");
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }, 0);
      return;
    }
    if (e.target.id === "omniPrompt") ST.omni.prompt = e.target.value;
    if (e.target.id === "stCinePrompt") ST.cine.prompt = e.target.value;
    if (e.target.id === "stPrismPrompt") ST.prism.prompt = e.target.value;
    if (e.target.id === "stKineticPrompt") ST.kinetic.prompt = e.target.value;
    if (e.target.id === "stVoxPrompt") ST.vox.prompt = e.target.value;
    if (e.target.id === "stSbConcept") ST.sb.concept = e.target.value;
  });

  // ================================================================ F7 Spatial Rail & Flyout Engine
  let f7Bound = false;
  let f7Timer = null;
  function getF7Flyout() {
    let el = document.getElementById("ccRailFlyout");
    if (!el) {
      el = document.createElement("div");
      el.id = "ccRailFlyout";
      el.className = "cc-rail-flyout";
      document.body.appendChild(el);
    }
    return el;
  }

  function buildF7Menu(group) {
    const S = window.S || {};
    const v = S.view || "hub";
    const creators = S.creators || [];
    const ai = S.status?.ai;
    const bal = ST.wallet ? Number(ST.wallet.balance) : null;
    const cr = ccCreditIconHtml(13);

    if (group === "studio") {
      return {
        title: "AI Studio", badge: "5 tools",
        items: [
          { v: "hub", label: "Studio Hub", desc: "Overview & cinema presets" },
          { v: "cineforge", label: "CineForge", desc: "AI Cinema Video Studio" },
          { v: "prism", label: "Prism", desc: "35mm Photoreal Image Studio" },
          { v: "kinetic", label: "Kinetic", desc: "Motion & camera control" },
          { v: "storyboard", label: "Storyboard", desc: "6-Shot Short Drama" }
        ],
        cta: { v: "cineforge", label: "+ New Cinema Video", right: `${cr}30` }
      };
    }
    if (group === "clipstrike") {
      const crItems = creators.slice(0, 6).map(c => ({
        v: "c:" + c.id,
        label: c.name,
        desc: c.live_job ? "Recording live now" : "LivePulse Creator",
        live: !!c.live_job
      }));
      return {
        title: "ClipStrike", badge: creators.length ? `${creators.length} creators` : "Clipper",
        items: [
          { v: "overview", label: "ClipStrike Home", desc: "Paste links & make viral clips" },
          { v: "library", label: "All Videos", desc: "Uploads & generated clips" },
          ...(crItems.length ? [{ divider: "Creators" }, ...crItems] : [])
        ],
        cta: { act: "newcreator", label: "+ New Creator", right: "" }
      };
    }
    if (group === "ghosterase") {
      return {
        title: "Pro Tools", badge: "NLE",
        items: [
          { v: "textremove", label: "GhostErase", desc: "ProPainter NLE Text Remover" },
          { v: "voxsync", label: "VoxSync", desc: "AI Voiceover & Lipsync" }
        ],
        cta: null
      };
    }
    if (group === "vault") {
      return {
        title: "Vault & Assets", badge: "Library",
        items: [
          { v: "cast", label: "Cast Vault", desc: "@Kai, @Aria & reusable sets" },
          { v: "studiolib", label: "Studio Library", desc: "All renders & exports" }
        ],
        cta: { v: "cast", label: "+ Add Identity", right: "" }
      };
    }
    return {
      title: "Workspace", badge: ai?.ready ? (ai.provider || "Ready") : "Setup",
      items: [
        { v: "settings", label: "Settings", desc: "AI keys, apps & storage" },
        { v: "usage", label: "AI Usage", desc: `${(ai?.today_calls || 0).toLocaleString()} calls today` },
        { act: "bell", label: "Notifications", desc: S.status?.unread ? `${S.status.unread} unread alerts` : "All caught up" },
        { act: "tour", label: "Guided Tour", desc: "5-step Studio walkthrough" }
      ],
      cta: { v: "pricing", label: "Credits & Plans", right: bal !== null ? `${cr}${bal.toLocaleString()}` : `${cr}`, laser: true }
    };
  }

  function showF7Flyout(btn) {
    clearTimeout(f7Timer);
    const group = btn.dataset.f7;
    if (!group) return;
    const fly = getF7Flyout();
    const m = buildF7Menu(group);
    const curV = window.S?.view || "hub";
    const ctaAttr = m.cta ? (m.cta.v ? `data-f7-go="${esc(m.cta.v)}"` : `data-f7-act="${esc(m.cta.act)}"`) : "";
    const ctaHtml = !m.cta ? "" : m.cta.laser
      ? `<button type="button" class="cc-laser-btn sm block" style="margin-top:8px;justify-content:space-between" ${ctaAttr}>
          <span>${esc(m.cta.label)}</span>
          ${m.cta.right ? `<span style="display:inline-flex;align-items:center;gap:4px">${m.cta.right}</span>` : ""}
        </button>`
      : `<button type="button" class="cc-fly-cta" ${ctaAttr}>
          <span>${esc(m.cta.label)}</span>
          ${m.cta.right ? `<span style="display:inline-flex;align-items:center;gap:4px">${m.cta.right}</span>` : ""}
        </button>`;
    fly.innerHTML = `
      <div class="cc-fly-head"><span>${esc(m.title)}</span><span class="cc-fly-badge">${esc(m.badge)}</span></div>
      <div class="cc-fly-list">
        ${m.items.map(it => {
          if (it.divider) return `<div style="font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#747E73;padding:9px 10px 4px;margin-top:4px;border-top:1px solid rgba(255,255,255,0.07)">${esc(it.divider)}</div>`;
          const on = it.v && it.v === curV;
          const attr = it.v ? `data-f7-go="${esc(it.v)}"` : `data-f7-act="${esc(it.act)}"`;
          return `<button type="button" class="cc-fly-item ${on ? "on" : ""}" ${attr}>
            <div>${esc(it.label)}<small>${esc(it.desc)}</small></div>
            ${it.live ? `<span style="width:7px;height:7px;border-radius:50%;background:#F43F5E;box-shadow:0 0 8px #F43F5E;flex-shrink:0"></span>` : ""}
          </button>`;
        }).join("")}
      </div>
      ${ctaHtml}
    `;
    const r = btn.getBoundingClientRect();
    const idealTop = Math.max(14, Math.min(window.innerHeight - 340, r.top - 24));
    fly.style.top = `${idealTop}px`;
    fly.classList.add("open");
  }

  function closeF7Flyout(delay = 190) {
    clearTimeout(f7Timer);
    f7Timer = setTimeout(() => {
      document.getElementById("ccRailFlyout")?.classList.remove("open");
    }, delay);
  }

  function initF7Rail() {
    if (f7Bound) return;
    f7Bound = true;

    document.addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      const fi = e.target.closest?.(".cc-fly-item");
      if (fi) {
        const r = fi.getBoundingClientRect();
        fi.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
        fi.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
      }
    }, { passive: true });

    document.addEventListener("pointerover", e => {
      const rBtn = e.target.closest?.(".cc-rail-btn[data-f7]");
      if (rBtn) { showF7Flyout(rBtn); return; }
      if (e.target.closest?.("#ccRailFlyout")) clearTimeout(f7Timer);
    });

    document.addEventListener("pointerout", e => {
      const rBtn = e.target.closest?.(".cc-rail-btn[data-f7]");
      if (rBtn && !rBtn.contains(e.relatedTarget)) {
        rBtn.style.transform = "";
        if (!e.relatedTarget?.closest?.("#ccRailFlyout") && !e.relatedTarget?.closest?.(".cc-rail-btn[data-f7]")) {
          closeF7Flyout(200);
        }
      }
      const fly = e.target.closest?.("#ccRailFlyout");
      if (fly && !fly.contains(e.relatedTarget) && !e.relatedTarget?.closest?.(".cc-rail-btn[data-f7]")) {
        closeF7Flyout(180);
      }
    });

    document.addEventListener("click", e => {
      const rBtn = e.target.closest?.(".cc-rail-btn[data-f7]");
      if (rBtn) {
        showF7Flyout(rBtn);
        return;
      }
      const goBtn = e.target.closest?.("[data-f7-go]");
      if (goBtn) {
        const v = goBtn.dataset.f7Go;
        closeF7Flyout(0);
        if (window.go) window.go(v);
        return;
      }
      const actBtn = e.target.closest?.("[data-f7-act]");
      if (actBtn) {
        const a = actBtn.dataset.f7Act;
        closeF7Flyout(0);
        if (a === "open-credits") return openCreditsModal();
        if (a === "tour") return startStudioTour();
        const proxy = document.querySelector(`[data-act="${a}"]`);
        if (proxy) proxy.click();
      }
    });
  }

  initF7Rail();

  window.ClipawStudio = {
    VIEWS: STUDIO_VIEWS,
    render: renderStudioView,
    ensureLoaded,
    openCreditsModal,
    startStudioTour,
    initCCMotion,
    initF7Rail,
    aiStarHtml: ccAiStarHtml,
    creditIconHtml: ccCreditIconHtml,
    thinkPillHtml: ccThinkPillHtml,
    skeletonCardHtml: ccSkeletonCardHtml,
    getBalance: () => (ST.wallet ? Number(ST.wallet.balance) : null),
  };
})();
