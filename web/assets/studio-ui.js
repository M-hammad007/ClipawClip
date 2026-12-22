/* ================================================================
   Kinopyx Creative Studio UI & Liquid Glass Motion Engine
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
    promoDismissed: (() => { try { return localStorage.getItem("kinopyx_promo_dismissed") === "1"; } catch { return false; } })(),
    hubCat: "All",
    arenaVotes: {},
    cine: {
      mode: "create",
      model: "kling-2.6-pro",
      camera: "dolly_in",
      camMoves: ["dolly_in"],
      camBody: "35mm Film",
      camLens: "Vintage Anamorphic",
      camAperture: "f/1.4",
      camModalOpen: false,
      camModalTab: "setup",
      modelPickerOpen: false,
      stageTab: "guide",
      audio: true,
      style: "anamorphic_35",
      aspect: "16:9",
      duration: 5,
      resolution: "1080p",
      prompt: "",
      startFrameUrl: "",
      startFrameName: "",
      endFrameUrl: "",
      endFrameName: "",
    },
    effects: {
      selected: "fx_bullet_time",
      cat: "All",
      aspect: "9:16",
      prompt: "",
      startFrameUrl: "",
      startFrameName: "",
    },
    prism: {
      mode: "create",
      model: "flux-pro-1.1",
      style: "golden_kodak",
      aspect: "3:4",
      resolution: "2K",
      batch: 1,
      prompt: "",
      sourceImgUrl: "",
      sourceImgName: "",
    },
    kinetic: {
      mode: "transfer",
      model: "kling-motion",
      camera: "handheld",
      style: "editorial",
      aspect: "9:16",
      duration: 5,
      resolution: "720p",
      prompt: "",
      charName: "",
      charUrl: "",
      refName: "",
      refUrl: "",
      selectedMotion: "",
    },
    vox: { model: "sync-lipsync-2", aspect: "9:16", duration: 5, resolution: "1080p", prompt: "" },
    sb: { concept: "", style: "thriller", scenes: 6, selectedCast: ["@Kai", "@Aria"], plan: null, planning: false },
    libFilter: "all",
    billing: "annual",
    planAudience: "individual",
    calc: { workflow: "cinema", volume: "pro", team: "solo" },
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
        { id: "nano-banana-pro", name: "Nano Banana Pro", sub: "Ultra-fast Character Stills", credits: 5, badge: "NEW", btype: "lime" },
        { id: "gpt-image-1", name: "GPT Image 1", sub: "Precision Text & Layout", credits: 6, badge: "HD", btype: "cyan" }
      ]
    },
    effects: {
      label: "Effects", cta: "Apply Effect", ph: "Pick a cinema VFX preset or describe the transition, morph, or stylized look...",
      hints: ["Bullet Time 360", "Liquid Chrome", "VHS Glitch Slice", "Earth Zoom Out", "@Kai"],
      ratios: [["9:16", 9, 16], ["16:9", 16, 9], ["1:1", 12, 12]],
      models: [
        { id: "kling-2.6-pro", name: "Kinopyx VFX Engine", sub: "12 Cinema VFX & Transitions", credits: 16, badge: "NEW", btype: "lime" },
        { id: "veo-3.1", name: "Veo 3.1 Cinema FX", sub: "4K Native Audio + VFX", credits: 28, badge: "4K", btype: "cyan" }
      ]
    },
    motion: {
      label: "Motion", cta: "Transfer Motion", ph: "Describe the dance choreography, gesture, or camera path to transfer...",
      hints: ["Whip pan transition", "Handheld tracking", "Bullet-time orbit", "@Kai"],
      ratios: [["9:16", 9, 16], ["16:9", 16, 9], ["1:1", 12, 12]],
      models: [
        { id: "kling-motion", name: "Kling Motion Control", sub: "Full-body & Camera Path", credits: 24, badge: "TOP", btype: "coral" },
        { id: "wan-motion", name: "Wan Motion Sync", sub: "Fast Pose & Lighting Lock", credits: 16, badge: "FAST", btype: "cyan" }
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

  const FALLBACK_LAUNCHES = [
    { id: "ln_cine4", title: "Cinema Studio 4.0", sub: "Start/End frames, lens rig & 4K audio", badge: "NEW", btype: "lime", target: "cineforge", thumb: "/assets/demos/hero_cinema.png" },
    { id: "ln_vfx12", title: "12 Cinema VFX Suite", sub: "Bullet time, liquid chrome & match cuts", badge: "TOP", btype: "coral", target: "effects", thumb: "/assets/demos/tpl_bullet_car.png" },
    { id: "ln_veo31", title: "Google Veo 3.1 4K", sub: "Native synchronized sound & cinema light", badge: "4K", btype: "cyan", target: "cineforge", model: "veo-3.1", thumb: "/assets/demos/tpl_luxury_perfume.png" },
    { id: "ln_ghost", title: "GhostErase GPU NLE", sub: "ProPainter timeline subtitle & logo erase", badge: "GPU", btype: "cyan", target: "textremove", thumb: "/assets/demos/tpl_neon_sprint.png" },
    { id: "ln_prism4k", title: "Prism 4K & Inpaint", sub: "Batch 4x stills, edit & 4K film upscale", badge: "4K", btype: "lime", target: "prism", thumb: "/assets/demos/tpl_portrait_still.png" },
    { id: "ln_kinetic", title: "Kinetic Pose Lock", sub: "Motion transfer, object swap & choreography", badge: "NEW", btype: "coral", target: "kinetic", thumb: "/assets/demos/tpl_dance_transfer.png" },
  ];

  const FALLBACK_EFFECTS = [
    { id: "fx_bullet_time", name: "Bullet Time 360", category: "Action", credits: 16, badge: "TOP", thumb: "/assets/demos/tpl_bullet_car.png", desc: "Freeze the frame mid-motion and orbit 180 degrees with crisp sparks.", prompt: "Bullet-time frozen moment with sweeping 180 degree camera orbit, razor-sharp motion particles." },
    { id: "fx_earth_zoom", name: "Earth Zoom Out", category: "Cinema", credits: 18, badge: "4K", thumb: "/assets/demos/hero_cinema.png", desc: "Continuous hyper-pullback from close-up subject into high-altitude clouds.", prompt: "Seamless continuous hyper-zoom pullback from subject through clouds into orbital twilight." },
    { id: "fx_liquid_metal", name: "Liquid Chrome Morph", category: "VFX", credits: 16, badge: "NEW", thumb: "/assets/demos/tpl_luxury_perfume.png", desc: "Subject surface ripples into specular mercury chrome and reforms cleanly.", prompt: "Specular liquid mercury chrome wave sweeping across subject with studio rim reflections." },
    { id: "fx_fpv_crash", name: "FPV Crash Through", category: "Action", credits: 15, badge: "HOT", thumb: "/assets/demos/tpl_neon_sprint.png", desc: "High-velocity FPV drone dive slicing through neon mist and foregrounds.", prompt: "High-speed FPV drone dive accelerating through rain-lit neon signage and tight corridors." },
    { id: "fx_cyber_glitch", name: "VHS Glitch Slice", category: "Stylized", credits: 12, badge: "FAST", thumb: "/assets/demos/tpl_dance_transfer.png", desc: "Chromatic scanline tear and analog tape stutter for high-retention hooks.", prompt: "Analog VHS tracking distortion with sharp RGB chromatic split and clean snap recovery." },
    { id: "fx_disintegrate", name: "Ember Disintegrate", category: "VFX", credits: 16, badge: "VFX", thumb: "/assets/demos/cast_kai.png", desc: "Subject dissolves into glowing chartreuse and amber cinema embers on wind.", prompt: "Subject dissolving into glowing cinematic embers drifting across dark volumetric air." },
    { id: "fx_anamorphic_flare", name: "Anamorphic Lens Burn", category: "Cinema", credits: 12, badge: "35MM", thumb: "/assets/demos/cast_diner.png", desc: "Organic horizontal blue-lime CinemaScope flare sweep across wet glass.", prompt: "Authentic 35mm anamorphic streak flare washing across dark midnight reflections." },
    { id: "fx_whip_match", name: "Whip-Pan Match Cut", category: "Action", credits: 14, badge: "CUT", thumb: "/assets/demos/tpl_neon_sprint.png", desc: "Kinetic horizontal motion-blur snap linking two scenes seamlessly.", prompt: "High-energy whip-pan motion blur snap cut transitioning seamlessly into action." },
    { id: "fx_anime_shift", name: "Cel-Shade Anime Shift", category: "Stylized", credits: 14, badge: "ART", thumb: "/assets/demos/cast_aria.png", desc: "Live-action footage morphs into hand-painted sakuga cinema anime frames.", prompt: "Live-action frame transforming smoothly into detailed cel-shaded sakuga cinema anime." },
    { id: "fx_time_freeze", name: "Raindrop Time Freeze", category: "VFX", credits: 18, badge: "PRO", thumb: "/assets/demos/tpl_drama_betrayal.png", desc: "Suspend falling rain and atmosphere while camera glides through still air.", prompt: "Suspended rain droplets frozen mid-air while camera pushes smoothly through neon mist." },
    { id: "fx_dolly_vertigo", name: "Vertigo Dolly Zoom", category: "Cinema", credits: 15, badge: "FILM", thumb: "/assets/demos/tpl_portrait_still.png", desc: "Classic Hitchcock push-pull perspective warp isolating the lead actor.", prompt: "Dramatic vertigo dolly zoom warping background depth while keeping subject locked in center." },
    { id: "fx_neon_bloom", name: "Halation Neon Bloom", category: "Stylized", credits: 12, badge: "LOOK", thumb: "/assets/demos/tpl_luxury_perfume.png", desc: "Rich 35mm film halation glow around highlights with deep OLED blacks.", prompt: "Rich 35mm photochemical halation bloom around specular highlights on pure black shadow base." },
  ];

  const FALLBACK_ARENA = [
    { id: "kling-2.6-pro", name: "Kling 2.6 Pro", specialty: "Cinema Physics & Faces", elo: 1318, win_rate: 71, credits: 20, studio: "cineforge", badge: "TOP" },
    { id: "veo-3.1", name: "Google Veo 3.1", specialty: "Native Audio + 4K Film", elo: 1304, win_rate: 68, credits: 32, studio: "cineforge", badge: "4K" },
    { id: "flux-pro-1.1", name: "FLUX 1.1 Pro Ultra", specialty: "35mm Photoreal Stills", elo: 1289, win_rate: 66, credits: 4, studio: "prism", badge: "STILL" },
    { id: "seedance-2", name: "Seedance 2.0", specialty: "High-Energy Action", elo: 1271, win_rate: 62, credits: 15, studio: "cineforge", badge: "FAST" },
    { id: "wan-2.5", name: "Wan 2.5 Turbo", specialty: "Rapid Drama Iteration", elo: 1248, win_rate: 58, credits: 12, studio: "cineforge", badge: "VALUE" },
  ];

  const FALLBACK_MOTION_LIB = [
    { id: "mot_street_dance", title: "Streetwear Choreography", tag: "Dance", duration: 5, aspect: "9:16", thumb: "/assets/demos/tpl_dance_transfer.png", prompt: "Sharp freestyle streetwear dance choreography inside a concrete brutalist gallery with overhead skylight." },
    { id: "mot_parkour_vault", title: "Rooftop Parkour Vault", tag: "Action", duration: 5, aspect: "9:16", thumb: "/assets/demos/tpl_neon_sprint.png", prompt: "Agile rooftop sprint and concrete vault over wet neon ledge with handheld tracking camera." },
    { id: "mot_runway_walk", title: "Editorial Runway Turn", tag: "Fashion", duration: 5, aspect: "9:16", thumb: "/assets/demos/cast_aria.png", prompt: "Confident luxury editorial runway walk with sharp shoulder turn and subtle coat flow." },
    { id: "mot_hero_orbit", title: "Hero Low-Angle Orbit", tag: "Camera", duration: 5, aspect: "16:9", thumb: "/assets/demos/tpl_bullet_car.png", prompt: "Sweeping low-angle hero orbit around subject as dust and rim light streak across frame." },
    { id: "mot_product_spin", title: "Luxury 360 Product Spin", tag: "Commercial", duration: 5, aspect: "16:9", thumb: "/assets/demos/tpl_luxury_perfume.png", prompt: "Precision 360 degree turntable orbit over dark obsidian water ripples with crisp emerald rim light." },
    { id: "mot_dialogue_gest", title: "Actor Dialogue Gesture", tag: "Drama", duration: 5, aspect: "9:16", thumb: "/assets/demos/cast_kai.png", prompt: "Natural expressive hand gestures and subtle head turn during intense midnight confrontation." },
  ];

  const CAM_BODIES = [
    { id: "35mm Film", sub: "Kodak Vision3 · organic grain" },
    { id: "IMAX 70mm", sub: "Ultra-wide epic scale" },
    { id: "Anamorphic Digital", sub: "Crisp 2.39:1 flares" },
    { id: "8mm Vintage", sub: "Nostalgic soft halation" },
  ];
  const CAM_LENSES = [
    { id: "Vintage Anamorphic", sub: "Oval bokeh & streaks" },
    { id: "Halation 50mm", sub: "Natural human eye" },
    { id: "85mm Portrait", sub: "Creamy subject separation" },
    { id: "24mm Wide", sub: "Dynamic spatial depth" },
  ];
  const CAM_APERTURES = ["f/1.4", "f/2.8", "f/11"];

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

  const STUDIO_VIEWS = new Set([
    "hub", "cineforge", "effects", "prism", "kinetic", "storyboard", "cast", "studiolib", "voxsync", "pricing",
    "mcp", "agentic", "studios", "community", "contests", "arena", "learn"
  ]);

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

  function syncSeg() {
    // Active pill state is handled purely via CSS (.cc-seg > button.on)
    // to prevent gliders from resetting to position 0 on view re-renders.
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
    const runSync = () => {
      scope.querySelectorAll(".cc-seg").forEach(syncSeg);
      scope.querySelectorAll(".cc-bubble-slider").forEach(syncBubbleSlider);
    };
    runSync();
    // Double-check after layout & webfont metrics settle
    requestAnimationFrame(() => requestAnimationFrame(runSync));
    setTimeout(runSync, 75);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runSync).catch(() => {});
    }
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

  function calcCost(modelId, duration = 5, resolution = "720p", count = 1) {
    const m = modelById(modelId);
    let base = Number(m.credits_base || 10);
    let mult = 1;
    if ((m.studio === "cineforge" || m.studio === "kinetic") && Number(duration) >= 8) mult *= 1.75;
    if (resolution === "1080p" || resolution === "2K") mult *= 1.25;
    if (resolution === "4K") mult *= 1.5;
    return Math.max(1, Math.round(base * mult) * Math.max(1, Math.min(4, Number(count) || 1)));
  }

  function getLaunches() {
    return (ST.catalog?.launches && ST.catalog.launches.length) ? ST.catalog.launches : FALLBACK_LAUNCHES;
  }

  function getEffects() {
    const raw = (ST.catalog?.effects && ST.catalog.effects.length) ? ST.catalog.effects : FALLBACK_EFFECTS;
    return raw.map(fx => ({
      ...fx,
      name: fx.name || fx.title || "Cinema VFX",
      category: fx.category || fx.tag || "VFX",
      desc: fx.desc || fx.prompt || "",
    }));
  }

  function getArena() {
    const list = (ST.catalog?.arena && ST.catalog.arena.length) ? ST.catalog.arena : FALLBACK_ARENA;
    return list.map(row => {
      const bonus = ST.arenaVotes[row.id] ? 1 : 0;
      return { ...row, elo: Number(row.elo || 1250) + bonus, voted: !!ST.arenaVotes[row.id] };
    });
  }

  function getMotionLibrary() {
    return (ST.catalog?.motion_library && ST.catalog.motion_library.length) ? ST.catalog.motion_library : FALLBACK_MOTION_LIB;
  }

  let _loadPromise = null;
  async function ensureLoaded(force = false) {
    if (ST.catalog && !force) return;
    if (_loadPromise && !force) return _loadPromise;
    _loadPromise = (async () => {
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
      } finally {
        _loadPromise = null;
      }
    })();
    return _loadPromise;
  }

  function updateCreditPills() {
    const bal = ST.wallet ? Number(ST.wallet.balance).toLocaleString() : "...";
    document.querySelectorAll("[data-st-balance]").forEach(el => { el.textContent = bal; });
    if (window.KinopyxHF?.renderHeader) window.KinopyxHF.renderHeader();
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
  function tplCategoryOf(t) {
    const raw = String(t.tag || "").toLowerCase();
    if (raw.includes("action") || raw.includes("viral")) return "Action";
    if (raw.includes("ad")) return "Ad Creative";
    if (raw.includes("drama")) return "Short Drama";
    if (raw.includes("motion")) return "Motion";
    if (raw.includes("still") || raw.includes("portrait")) return "Portrait";
    return "Action";
  }

  function hubHtml() {
    const allTpls = ST.catalog?.templates || [];
    const hubCats = ["All", "Action", "Ad Creative", "Short Drama", "Motion", "Portrait"];
    const tpls = ST.hubCat === "All" ? allTpls : allTpls.filter(t => tplCategoryOf(t) === ST.hubCat);
    const launches = getLaunches();
    const arena = getArena();
    const recent = ST.gens.slice(0, 4);
    const om = ST.omni;
    const cfg = OMNI_MODES[om.mode] || OMNI_MODES.video;
    const activeMod = cfg.models.find(m => m.id === om.model) || cfg.models[0];
    const cost = activeMod ? activeMod.credits : 0;
    const q = (om.search || "").trim().toLowerCase();
    const filteredMods = q ? cfg.models.filter(m => (m.name + " " + m.sub).toLowerCase().includes(q)) : cfg.models;
    const curRatio = cfg.ratios.find(r => r[0] === om.aspect) || cfg.ratios[0];
    const chev = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg>`;

    const promoBarHtml = ST.promoDismissed ? "" : `
      <div class="kx-promo-bar" role="region" aria-label="Kinopyx release notice">
        <span class="kx-promo-dot" aria-hidden="true"></span>
        <span><b>Kinopyx v0.2.0</b> · Honest Rollover Credits · 100% Auto-Refund on Failed Renders</span>
        <button type="button" class="kx-promo-x" data-st-act="dismiss-promo" aria-label="Dismiss announcement">&times;</button>
      </div>`;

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

    const toolCards = [
      { v: "cineforge", name: "CineForge Video", sub: "Kling 2.6, Veo 3.1 & 4K audio", badge: "TOP", btype: "coral", ic: `<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>` },
      { v: "effects", name: "Video Effects", sub: "12 Cinema VFX & transitions", badge: "NEW", btype: "lime", ic: `<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/>` },
      { v: "prism", name: "Prism Stills", sub: "35mm stills, inpaint & 4K upscale", badge: "4K", btype: "cyan", ic: `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>` },
      { v: "kinetic", name: "Kinetic Motion", sub: "Motion transfer & pose lock", badge: "POSE", btype: "coral", ic: `<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>` },
      { v: "overview", name: "ClipStrike", sub: "AI viral short clipper & hooks", badge: "FREE", btype: "lime", ic: `<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/>` },
      { v: "textremove", name: "GhostErase", sub: "ProPainter GPU text remover", badge: "GPU", btype: "cyan", ic: `<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/>` },
      { v: "storyboard", name: "Storyboard", sub: "1 idea to 6-shot short drama", badge: "6-SHOT", btype: "lime", ic: `<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>` },
      { v: "voxsync", name: "VoxSync", sub: "AI dialogue & frame lipsync", badge: "AUDIO", btype: "cyan", ic: `<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/>` },
    ];

    return `<div class="st-wrap" style="gap:24px">
      ${promoBarHtml}

      <section class="omni-stage">
        <div class="omni-bg-clip" aria-hidden="true">
          <div class="omni-orb-a"></div>
          <div class="omni-orb-b"></div>
        </div>
        <div class="omni-inner">
          <div class="omni-head">
            <h2>What are you creating today?</h2>
            <p>Direct cinema video, 12 VFX presets, 35mm stills, motion transfer, viral clips, or clean text from one box.</p>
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

      <section>
        <div class="st-sec-head">
          <div><h3>New Launches</h3><p>Latest cinema models, VFX engines, and GPU post-production upgrades.</p></div>
        </div>
        <div class="kx-launch-track">
          ${launches.map(ln => `
            <button type="button" class="kx-launch-card" data-st-act="open-launch" data-target="${esc(ln.target || "cineforge")}" data-model="${esc(ln.model || "")}">
              <div class="kx-launch-vis">
                <img src="${esc(ln.thumb || "/assets/demos/hero_cinema.png")}" alt="${esc(ln.title)}" loading="lazy">
                <span class="cc-tag-${esc(ln.btype || "lime")}">${esc(ln.badge || "NEW")}</span>
              </div>
              <div class="kx-launch-body">
                <b>${esc(ln.title)}</b>
                <small>${esc(ln.sub || ln.desc || "")}</small>
              </div>
            </button>`).join("")}
        </div>
      </section>

      <section>
        <div class="st-sec-head">
          <div><h3>Creative Suite</h3><p>Eight specialized studios connected by one rollover credit balance.</p></div>
        </div>
        <div class="omni-tool-grid">
          ${toolCards.map(tc => `
            <button type="button" class="omni-tool-card" data-act="go" data-v="${esc(tc.v)}">
              <div style="display:flex;align-items:center;justify-content:space-between">
                <span class="cc-tool-pill-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${tc.ic}</svg></span>
                <span class="cc-tag-${tc.btype}">${esc(tc.badge)}</span>
              </div>
              <div><b>${esc(tc.name)}</b><small>${esc(tc.sub)}</small></div>
            </button>`).join("")}
        </div>
      </section>

      <section>
        <div class="st-sec-head">
          <div><h3>Model Arena Benchmarks</h3><p>Community ELO rankings across cinema physics, native audio, and photoreal stills.</p></div>
          <span class="st-chip green">Live ELO</span>
        </div>
        <div class="kx-arena-list">
          ${arena.map((row, idx) => {
            const pct = Math.max(48, Math.min(100, Math.round(((Number(row.elo || 1250) - 1150) / 200) * 100)));
            return `<div class="kx-arena-row">
              <div class="kx-arena-rank">#${idx + 1}</div>
              <div class="kx-arena-info">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
                  <b>${esc(row.name)}</b>
                  <span class="cc-tag-${idx === 0 ? "coral" : idx === 1 ? "cyan" : "lime"}">${esc(row.badge || "PRO")}</span>
                </div>
                <small>${esc(row.specialty || row.desc || "")}</small>
              </div>
              <div class="kx-arena-bar-wrap">
                <div class="kx-arena-metrics">
                  <b>${Number(row.elo || 1250)} ELO</b>
                  <span>${Number(row.win_rate || 60)}% win</span>
                </div>
                <div class="kx-arena-bar"><i style="width:${pct}%"></i></div>
              </div>
              <div class="kx-arena-acts">
                <button type="button" class="cc-mag-btn sm ${row.voted ? "on" : ""}" data-st-act="arena-vote" data-id="${esc(row.id)}">
                  ${row.voted ? `${SVG.check} Voted` : "Vote +1"}
                </button>
                <button type="button" class="cc-mag-btn sm" data-st-act="arena-try" data-id="${esc(row.id)}" data-studio="${esc(row.studio || "cineforge")}">
                  Try · ${ccCreditIconHtml(11)}${Number(row.credits || 12)}
                </button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </section>

      <section>
        <div class="st-sec-head">
          <div><h3>Cinema &amp; Community Presets</h3><p>Filter by genre and remix any camera path, lighting look, and prompt in one click.</p></div>
          <div class="kx-cat-pills" role="tablist">
            ${hubCats.map(c => `<button type="button" class="kx-cat-pill ${ST.hubCat === c ? "on" : ""}" data-st-act="hub-cat" data-val="${esc(c)}">${esc(c)}</button>`).join("")}
          </div>
        </div>
        <div class="st-tpl-grid kx-tpl-4col">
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
          <div><h3>Recent Studio Renders</h3><p>Your latest CineForge, Effects, Prism, Kinetic &amp; Storyboard outputs.</p></div>
          <button type="button" class="cc-mag-btn" data-act="go" data-v="studiolib">Open Library</button>
        </div>
        <div class="st-gen-grid">${recent.map(genCardHtml).join("")}</div>
      </section>` : ""}

      <footer class="st-legal-foot">
        <span>Kinopyx Creative Studio · Honest Rollover Credits &amp; 100% Auto-Refund Guarantee</span>
        <div>
          <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>
          <a href="/terms" target="_blank" rel="noopener">Terms of Service</a>
          <a href="/acceptable-use" target="_blank" rel="noopener">Acceptable Use</a>
          <a href="/terms#refunds" target="_blank" rel="noopener">Refund Policy</a>
        </div>
      </footer>
    </div>`;
  }

  function cineCamModalHtml(cams) {
    const st = ST.cine;
    if (!st.camModalOpen) return "";
    const moves = st.camMoves || [st.camera];
    return `<div class="kx-modal-bg" data-st-act="close-cam-modal">
      <div class="kx-modal" role="dialog" aria-label="Camera Setup and Movement" data-kx-modal-inner>
        <div class="kx-modal-head">
          <div>
            <h3>Camera Setup &amp; Movement</h3>
            <p>Configure optical rig, lens glass, aperture, and stack up to 3 camera paths.</p>
          </div>
          <button type="button" class="kx-modal-x" data-st-act="close-cam-modal" aria-label="Close modal">&times;</button>
        </div>

        <div class="cc-seg full" role="tablist">
          <span class="cc-seg-ind" aria-hidden="true"></span>
          <button type="button" class="${st.camModalTab === "setup" ? "on" : ""}" data-st-set="cine.camModalTab" data-val="setup">Setup</button>
          <button type="button" class="${st.camModalTab === "movement" ? "on" : ""}" data-st-set="cine.camModalTab" data-val="movement">Movement (${moves.length}/3)</button>
        </div>

        ${st.camModalTab === "setup" ? `
          <div class="kx-modal-body">
            <div class="st-field">
              <label><span>Camera Body</span><span style="color:#E2FF70">${esc(st.camBody)}</span></label>
              <div class="kx-rig-grid">
                ${CAM_BODIES.map(b => `
                  <button type="button" class="kx-rig-card ${st.camBody === b.id ? "on" : ""}" data-st-set="cine.camBody" data-val="${esc(b.id)}">
                    <b>${esc(b.id)}</b>
                    <small>${esc(b.sub)}</small>
                  </button>`).join("")}
              </div>
            </div>
            <div class="st-field">
              <label><span>Lens Glass</span><span style="color:#E2FF70">${esc(st.camLens)}</span></label>
              <div class="kx-rig-grid">
                ${CAM_LENSES.map(l => `
                  <button type="button" class="kx-rig-card ${st.camLens === l.id ? "on" : ""}" data-st-set="cine.camLens" data-val="${esc(l.id)}">
                    <b>${esc(l.id)}</b>
                    <small>${esc(l.sub)}</small>
                  </button>`).join("")}
              </div>
            </div>
            <div class="st-field">
              <label><span>Aperture</span><span style="color:#E2FF70">${esc(st.camAperture)}</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${CAM_APERTURES.map(ap => `<button type="button" class="${st.camAperture === ap ? "on" : ""}" data-st-set="cine.camAperture" data-val="${esc(ap)}">${esc(ap)}</button>`).join("")}
              </div>
            </div>
          </div>
        ` : `
          <div class="kx-modal-body">
            <div class="st-field">
              <label><span>Stack Camera Movements (up to 3)</span><span style="color:#E2FF70">${moves.map(m => m.replace("_", " ")).join(" + ")}</span></label>
              <div class="st-cams kx-modal-cams">
                ${cams.map(c => {
                  const active = moves.includes(c.id);
                  return `<button type="button" class="st-cam ${active ? "on" : ""}" data-cam-fx="${esc(c.id)}" data-st-act="toggle-cam-move" data-val="${esc(c.id)}" title="${esc(c.desc)}">
                    <div class="st-cam-vis"><img src="${esc(CAM_THUMBS[c.id] || "/assets/demos/hero_cinema.png")}" alt="${esc(c.name)}" loading="lazy"></div>
                    <div class="st-cam-txt"><b>${esc(c.name)}</b><span>${esc(c.tag)}</span></div>
                  </button>`;
                }).join("")}
              </div>
            </div>
          </div>
        `}

        <div class="kx-modal-foot">
          <span class="kx-rig-summary">${esc(st.camBody)} · ${esc(st.camLens)} · ${esc(st.camAperture)}</span>
          <div style="display:flex;gap:8px;align-items:center">
            <button type="button" class="cc-mag-btn sm" data-st-act="close-cam-modal">Done</button>
            <button type="button" class="cc-laser-btn sm" data-st-act="apply-cam-rig">
              ${ccAiStarHtml("sm")}
              <span>Apply Rig to Prompt</span>
            </button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function cineforgeHtml() {
    const models = (ST.catalog?.models || []).filter(m => m.studio === "cineforge");
    const cams = ST.catalog?.cameras || [];
    const styles = ST.catalog?.styles || [];
    const st = ST.cine;
    const cost = calcCost(st.model, st.duration, st.resolution);
    const gens = ST.gens.filter(g => g.studio === "cineforge");
    const movesLabel = (st.camMoves && st.camMoves.length ? st.camMoves : [st.camera]).map(m => m.replace("_", " ")).join(" + ");
    const curModel = models.find(m => m.id === st.model) || models[0] || { id: st.model, name: st.model, badge: "Flagship", desc: "Cinema video model", credits_base: 20, eta: "~40s" };
    const modelThumbMap = {
      "kling-2.6-pro": "/assets/demos/hero_cinema.png",
      "veo-3.1": "/assets/demos/tpl_neon_sprint.png",
      "wan-2.5": "/assets/demos/studio_anime.jpg",
      "seedance-2": "/assets/demos/tpl_bullet_car.png",
      "hailuo-02": "/assets/demos/tpl_drama_betrayal.png",
    };
    const showGuide = st.stageTab === "guide" || gens.length === 0;

    return `<div class="st-wrap">
      <div class="st-studio">
        <div class="st-panel">
          <div class="cc-seg full" role="tablist">
            <button type="button" class="${st.mode === "create" ? "on" : ""}" data-st-set="cine.mode" data-val="create">Create video</button>
            <button type="button" class="${st.mode === "edit" ? "on" : ""}" data-st-set="cine.mode" data-val="edit">Edit video</button>
            <button type="button" data-act="go" data-v="effects">Effects</button>
          </div>

          <div class="hf-vid-model-card">
            <div class="hf-vid-model-banner">
              <img src="${esc(modelThumbMap[curModel.id] || "/assets/demos/hero_cinema.png")}" alt="${esc(curModel.name)}">
              <div class="hf-vid-model-ov">
                <b>${esc(curModel.name)}</b>
                <small>${esc(curModel.desc || "Create cinematic videos with locked camera physics")}</small>
              </div>
            </div>
            <button type="button" class="hf-vid-model-row" data-st-act="toggle-cine-models">
              <div>
                <small>Model · ${esc(curModel.eta || "~40s")}</small>
                <b>${esc(curModel.name)}</b>
              </div>
              <span style="color:#A1A6AE;font-size:18px;line-height:1">${st.modelPickerOpen ? "⌄" : "›"}</span>
            </button>
            ${st.modelPickerOpen ? `<div class="hf-vid-model-list">
              ${models.map(m => `
                <button type="button" class="hf-vid-model-opt ${st.model === m.id ? "on" : ""}" data-st-act="pick-cine-model" data-val="${esc(m.id)}">
                  <div><b style="font-size:12.5px;display:block">${esc(m.name)}</b><small style="font-size:11px;color:#8B929A">${esc(m.badge)}</small></div>
                  <span style="font-size:11.5px;font-weight:600;color:#D4FF00;white-space:nowrap">${m.credits_base} cr</span>
                </button>`).join("")}
            </div>` : ""}
          </div>

          <div class="st-field">
            <label><span>References (Start &amp; End)</span><span style="font-size:11px;color:#6E737B">Optional</span></label>
            <div class="kx-frame-slots">
              <div class="kx-drop-slot ${st.startFrameUrl ? "filled" : ""}" data-st-pick="cine-start">
                <input type="file" accept="image/*" hidden data-st-file="cine.startFrame">
                ${st.startFrameUrl
                  ? `<img src="${esc(st.startFrameUrl)}" alt="Start frame"><span class="kx-drop-tag">Start</span><button type="button" class="kx-drop-clr" data-st-act="clear-file" data-target="cine.startFrame" aria-label="Remove start frame">&times;</button>`
                  : `<span class="kx-drop-plus">+</span><b>Start frame</b><small>Click to add</small>`}
              </div>
              <div class="kx-drop-slot ${st.endFrameUrl ? "filled" : ""}" data-st-pick="cine-end">
                <input type="file" accept="image/*" hidden data-st-file="cine.endFrame">
                ${st.endFrameUrl
                  ? `<img src="${esc(st.endFrameUrl)}" alt="End frame"><span class="kx-drop-tag">End</span><button type="button" class="kx-drop-clr" data-st-act="clear-file" data-target="cine.endFrame" aria-label="Remove end frame">&times;</button>`
                  : `<span class="kx-drop-plus">+</span><b>End frame</b><small>Click to add</small>`}
              </div>
            </div>
          </div>

          <div class="st-field">
            <label><span>${st.mode === "edit" ? "Edit direction" : "Prompt"}</span><span style="font-size:11px;color:#6E737B">@Cast tags</span></label>
            <textarea class="st-textarea" id="stCinePrompt" placeholder="${st.mode === "edit" ? "Describe the lighting change, wardrobe swap, or camera restyle..." : "Describe your scene, subject, lighting, and movement..."}">${esc(st.prompt)}</textarea>
            <div style="margin-top:6px">${castChipsHtml("cine")}</div>
          </div>

          <div class="st-field">
            <label><span>Camera setup &amp; movement</span><button type="button" class="kx-inline-link" data-st-act="open-cam-modal">Configure</button></label>
            <button type="button" class="kx-cam-trigger" data-st-act="open-cam-modal">
              <div>
                <b>${esc(st.camBody)} · ${esc(st.camLens)} · ${esc(st.camAperture)}</b>
                <small>Moves: ${esc(movesLabel)}</small>
              </div>
              <span class="hf-badge-new">RIG</span>
            </button>
          </div>

          <div class="st-field">
            <label><span>Cinema look</span></label>
            <select class="st-select" id="stCineStyle">
              ${styles.map(s => `<option value="${esc(s.id)}" ${st.style === s.id ? "selected" : ""}>${esc(s.name)} · ${esc(String(s.desc || "").split(",")[0])}</option>`).join("")}
            </select>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="st-field" style="margin:0">
              <label><span>Aspect ratio</span></label>
              <div class="cc-seg full">
                ${["16:9", "9:16", "1:1"].map(a => `<button type="button" class="${st.aspect === a ? "on" : ""}" data-st-set="cine.aspect" data-val="${a}">${a}</button>`).join("")}
              </div>
            </div>
            <div class="st-field" style="margin:0">
              <label><span>Resolution</span></label>
              <div class="cc-seg full">
                ${["720p", "1080p", "4K"].map(q => `<button type="button" class="${st.resolution === q ? "on" : ""}" data-st-set="cine.resolution" data-val="${q}">${q}</button>`).join("")}
              </div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:end">
            <div class="st-field" style="margin:0">
              <label><span>Duration</span></label>
              <div class="cc-seg full">
                ${[5, 10].map(d => `<button type="button" class="${Number(st.duration) === d ? "on" : ""}" data-st-set="cine.duration" data-val="${d}">${d}s</button>`).join("")}
              </div>
            </div>
            <button type="button" class="kx-toggle-pill ${st.audio ? "on" : ""}" data-st-act="toggle-cine-audio">
              <span>Native audio</span>
              <span class="kx-switch-dot"></span>
            </button>
          </div>

          <button type="button" class="hf-btn-lime" style="width:100%;height:44px" data-st-act="gen-cine">
            <span>${st.mode === "edit" ? "Render edit" : "Generate"} · ${cost} cr</span>
          </button>
          <small style="text-align:center;color:#6E737B;font-size:11px">100% auto-refund if cancelled or failed</small>
        </div>

        <div class="st-stage">
          <div class="st-sec-head" style="margin:0">
            <div class="hf-pills">
              <button type="button" class="hf-pill-tab ${!showGuide ? "on" : ""}" data-st-set="cine.stageTab" data-val="gens">My generations (${gens.length})</button>
              <button type="button" class="hf-pill-tab ${showGuide ? "on" : ""}" data-st-set="cine.stageTab" data-val="guide">How it works</button>
            </div>
            <span class="st-chip green">${ST.catalog?.mode === "live" ? "Live API" : "Preview Mode"}</span>
          </div>

          ${!showGuide
            ? `<div class="st-gen-grid">${gens.map(genCardHtml).join("")}</div>`
            : `<div class="hf-3step-wrap">
                 <div class="hf-3step-head">
                   <h3>Make your AI video in three steps</h3>
                   <p>From references to a finished cinema shot</p>
                 </div>
                 <div class="hf-3step-grid">
                   <div class="hf-3step-card">
                     <div class="hf-3step-vis"><img src="/assets/demos/cast_aria.png" alt="Add references" loading="lazy"></div>
                     <span class="hf-3step-num">1</span>
                     <b>Add references</b>
                     <small>Drop start/end frames or tag @Cast identities for consistent faces and locations.</small>
                   </div>
                   <div class="hf-3step-card">
                     <div class="hf-3step-vis"><img src="/assets/demos/studio_editroom.jpg" alt="Prompt and adjust" loading="lazy"></div>
                     <span class="hf-3step-num">2</span>
                     <b>Prompt and adjust</b>
                     <small>Describe the shot, configure 35mm lens glass and camera moves, then pick 720p to 4K.</small>
                   </div>
                   <div class="hf-3step-card">
                     <div class="hf-3step-vis"><img src="/assets/demos/tpl_neon_sprint.png" alt="Generate and export" loading="lazy"></div>
                     <span class="hf-3step-num">3</span>
                     <b>Generate and export</b>
                     <small>Download the best take or send it straight into GhostErase and ClipStrike.</small>
                   </div>
                 </div>
                 <div class="hf-academy-bar">
                   <div>
                     <b style="display:block;font-size:13.5px;color:#FFFFFF">Don't know where to start?</b>
                     <small style="color:#A1A6AE;font-size:12px">Load a cinema prompt or open the Kinopyx Academy for guided lessons.</small>
                   </div>
                   <div style="display:flex;gap:8px;flex-wrap:wrap">
                     <button type="button" class="cc-mag-btn sm" data-st-act="fill-sample" data-studio="cine">Fill sample prompt</button>
                     <button type="button" class="hf-btn-lime" style="height:34px;font-size:12.5px" data-act="go" data-v="learn">Open Academy</button>
                   </div>
                 </div>
               </div>`}
        </div>
      </div>
      ${cineCamModalHtml(cams)}
    </div>`;
  }

  function effectsHtml() {
    const allFx = getEffects();
    const st = ST.effects;
    const cats = ["All", "Action", "VFX", "Cinema", "Stylized"];
    const list = st.cat === "All" ? allFx : allFx.filter(fx => String(fx.category || "VFX") === st.cat);
    const activeFx = allFx.find(fx => fx.id === st.selected) || allFx[0];
    const cost = Number(activeFx?.credits || 16);
    const gens = ST.gens.filter(g => g.studio === "effects" || String(g.prompt || "").startsWith("[VFX:"));

    return `<div class="st-wrap">
      <div class="st-studio kx-fx-layout">
        <div class="st-panel">
          <div class="kx-fx-preview">
            <img src="${esc(activeFx.thumb || "/assets/demos/tpl_bullet_car.png")}" alt="${esc(activeFx.name)}">
            <div class="kx-fx-preview-ov">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                <span class="cc-tag-lime">${esc(activeFx.category || "VFX")}</span>
                <span class="st-chip green">${ccCreditIconHtml(11)}${cost}</span>
              </div>
              <div>
                <b>${esc(activeFx.name)}</b>
                <small>${esc(activeFx.desc || "")}</small>
              </div>
            </div>
          </div>

          <div class="st-field">
            <label><span>Start Frame</span><span style="font-size:11px;color:#768076">Anchor image</span></label>
            <div class="kx-drop-slot tall ${st.startFrameUrl ? "filled" : ""}" data-st-pick="fx-start">
              <input type="file" accept="image/*" hidden data-st-file="effects.startFrame">
              ${st.startFrameUrl
                ? `<img src="${esc(st.startFrameUrl)}" alt="Effect start frame"><span class="kx-drop-tag">${esc(st.startFrameName || "Start Frame")}</span><button type="button" class="kx-drop-clr" data-st-act="clear-file" data-target="effects.startFrame" aria-label="Remove frame">&times;</button>`
                : `<span class="kx-drop-plus">+</span><b>Drop Start Frame</b><small>PNG, JPG or WebP still to animate</small>`}
            </div>
          </div>

          <div class="st-field">
            <label><span>Optional Prompt Direction</span></label>
            <textarea class="st-textarea" id="stFxPrompt" placeholder="Add subject details, @Character, or lighting intensity...">${esc(st.prompt)}</textarea>
            <div style="margin-top:6px">${castChipsHtml("effects")}</div>
          </div>

          <div class="st-field">
            <label><span>Aspect Ratio</span></label>
            <div class="cc-seg full">
              <span class="cc-seg-ind" aria-hidden="true"></span>
              ${["9:16", "16:9", "1:1"].map(a => `<button type="button" class="${st.aspect === a ? "on" : ""}" data-st-set="effects.aspect" data-val="${a}">${a}</button>`).join("")}
            </div>
          </div>

          <button type="button" class="cc-laser-btn block" data-st-act="gen-effects">
            ${ccAiStarHtml("sm")}
            <span style="display:inline-flex;align-items:center;gap:5px">Apply Effect · ${ccCreditIconHtml(14)}${cost}</span>
          </button>
          <small style="text-align:center;color:#7C847B;font-size:11px">100% auto-refund if cancelled or failed.</small>
        </div>

        <div class="st-stage">
          <div class="st-sec-head" style="margin:0">
            <div><h3>Video Effects Studio</h3><p>12 cinema-grade VFX presets and transitions ready to apply to any shot.</p></div>
            <div class="kx-cat-pills" role="tablist">
              ${cats.map(c => `<button type="button" class="kx-cat-pill ${st.cat === c ? "on" : ""}" data-st-set="effects.cat" data-val="${esc(c)}">${esc(c)}</button>`).join("")}
            </div>
          </div>

          <div class="kx-fx-grid">
            ${list.map(fx => `
              <button type="button" class="kx-fx-card ${activeFx.id === fx.id ? "on" : ""}" data-st-set="effects.selected" data-val="${esc(fx.id)}">
                <div class="kx-fx-vis">
                  <img src="${esc(fx.thumb || "/assets/demos/hero_cinema.png")}" alt="${esc(fx.name)}" loading="lazy">
                  <div class="kx-fx-top">
                    <span class="st-chip">${esc(fx.category || "VFX")}</span>
                    <span class="st-chip green">${ccCreditIconHtml(10)}${Number(fx.credits || 16)}</span>
                  </div>
                </div>
                <div class="kx-fx-body">
                  <b>${esc(fx.name)}</b>
                  <small>${esc(fx.desc || "")}</small>
                </div>
              </button>`).join("")}
          </div>

          ${gens.length ? `<div style="margin-top:10px">
            <div class="st-sec-head" style="margin-bottom:10px"><div><h3>Recent VFX Renders</h3></div></div>
            <div class="st-gen-grid">${gens.map(genCardHtml).join("")}</div>
          </div>` : ""}
        </div>
      </div>
    </div>`;
  }

  function prismHtml() {
    const models = (ST.catalog?.models || []).filter(m => m.studio === "prism");
    const styles = ST.catalog?.styles || [];
    const st = ST.prism;
    const effRes = st.mode === "upscale" ? "4K" : st.resolution;
    const batch = Math.max(1, Math.min(4, Number(st.batch) || 1));
    const cost = calcCost(st.model, 0, effRes, batch);
    const gens = ST.gens.filter(g => g.studio === "prism");
    const ctaLabel = st.mode === "edit" ? "Render Inpaint Edit" : st.mode === "upscale" ? "Upscale to 4K" : `Generate ${batch > 1 ? `${batch}x ` : ""}Cinema Still`;

    return `<div class="st-wrap">
      <div class="st-studio">
        <div class="st-panel">
          <div class="cc-seg full" role="tablist">
            <span class="cc-seg-ind" aria-hidden="true"></span>
            <button type="button" class="${st.mode === "create" ? "on" : ""}" data-st-set="prism.mode" data-val="create">Create Image</button>
            <button type="button" class="${st.mode === "edit" ? "on" : ""}" data-st-set="prism.mode" data-val="edit">Inpaint / Edit</button>
            <button type="button" class="${st.mode === "upscale" ? "on" : ""}" data-st-set="prism.mode" data-val="upscale">Upscale 4K</button>
          </div>

          ${st.mode !== "create" ? `
            <div class="st-field">
              <label><span>Source Frame</span><span style="font-size:11px;color:#768076">${st.mode === "upscale" ? "Image to upscale 4K" : "Image to edit"}</span></label>
              <div class="kx-drop-slot tall ${st.sourceImgUrl ? "filled" : ""}" data-st-pick="prism-src">
                <input type="file" accept="image/*" hidden data-st-file="prism.sourceImg">
                ${st.sourceImgUrl
                  ? `<img src="${esc(st.sourceImgUrl)}" alt="Source still"><span class="kx-drop-tag">${esc(st.sourceImgName || "Source")}</span><button type="button" class="kx-drop-clr" data-st-act="clear-file" data-target="prism.sourceImg" aria-label="Remove source">&times;</button>`
                  : `<span class="kx-drop-plus">+</span><b>Drop Source Image</b><small>Click to load PNG, JPG or WebP</small>`}
              </div>
            </div>` : ""}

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
            <label><span>${st.mode === "edit" ? "Inpaint / Edit Direction" : st.mode === "upscale" ? "Detail Preservation Notes" : "Still Frame Prompt"}</span></label>
            <textarea class="st-textarea" id="stPrismPrompt" placeholder="${st.mode === "edit" ? "Describe what to replace, relight, or add in the frame..." : st.mode === "upscale" ? "Optional texture notes (e.g. crisp 35mm skin pores, preserve Kodak grain)..." : "35mm cinema still, lighting, lens, subject..."}">${esc(st.prompt)}</textarea>
            <div style="margin-top:6px">${castChipsHtml("prism")}</div>
          </div>

          <div class="st-field">
            <label><span>Style Preset</span></label>
            <div class="kx-style-chips">
              ${styles.map(s => `<button type="button" class="kx-cat-pill ${st.style === s.id ? "on" : ""}" data-st-set="prism.style" data-val="${esc(s.id)}">${esc(s.name)}</button>`).join("")}
            </div>
          </div>

          <div class="st-field">
            <label><span>Aspect Ratio</span></label>
            <div class="cc-seg full">
              <span class="cc-seg-ind" aria-hidden="true"></span>
              ${["3:4", "16:9", "9:16", "1:1"].map(a => `<button type="button" class="${st.aspect === a ? "on" : ""}" data-st-set="prism.aspect" data-val="${a}">${a}</button>`).join("")}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="st-field" style="margin:0">
              <label><span>Resolution</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${["1K", "2K", "4K"].map(q => `<button type="button" class="${effRes === q ? "on" : ""}" data-st-set="prism.resolution" data-val="${q}">${q}</button>`).join("")}
              </div>
            </div>
            <div class="st-field" style="margin:0">
              <label><span>Batch Count</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${[1, 2, 4].map(n => `<button type="button" class="${batch === n ? "on" : ""}" data-st-set="prism.batch" data-val="${n}">${n}x</button>`).join("")}
              </div>
            </div>
          </div>

          <button type="button" class="cc-laser-btn block" data-st-act="gen-prism">
            ${ccAiStarHtml("sm")}
            <span style="display:inline-flex;align-items:center;gap:5px">${esc(ctaLabel)} · ${ccCreditIconHtml(14)}${cost}</span>
          </button>
        </div>

        <div class="st-stage">
          <div class="st-sec-head" style="margin:0">
            <div><h3>Prism Image Studio</h3><p>Generate 1x-4x batches, inpaint edits, or upscale to 4K. Click "Animate" to send any still into CineForge.</p></div>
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
    const motionLib = getMotionLibrary();
    const st = ST.kinetic;
    const cost = calcCost(st.model, st.duration, st.resolution);
    const gens = ST.gens.filter(g => g.studio === "kinetic");
    const modeCta = st.mode === "swap" ? "Run Object Swap" : st.mode === "pose" ? "Render Pose Lock" : "Transfer Motion";

    return `<div class="st-wrap">
      <div class="st-studio">
        <div class="st-panel">
          <div class="cc-seg full" role="tablist">
            <span class="cc-seg-ind" aria-hidden="true"></span>
            <button type="button" class="${st.mode === "transfer" ? "on" : ""}" data-st-set="kinetic.mode" data-val="transfer">Motion Transfer</button>
            <button type="button" class="${st.mode === "swap" ? "on" : ""}" data-st-set="kinetic.mode" data-val="swap">Object Swap</button>
            <button type="button" class="${st.mode === "pose" ? "on" : ""}" data-st-set="kinetic.mode" data-val="pose">Pose Lock</button>
          </div>

          <div class="st-field">
            <label><span>Dual Reference Inputs</span><span style="font-size:11px;color:#768076">Motion + Target</span></label>
            <div class="kx-frame-slots">
              <div class="kx-drop-slot ${st.refUrl || st.refName ? "filled" : ""}" data-st-pick="kin-ref">
                <input type="file" accept="video/*,image/*" hidden data-st-file="kinetic.ref">
                ${st.refUrl
                  ? `<img src="${esc(st.refUrl)}" alt="Reference motion"><span class="kx-drop-tag">${esc(st.refName || "Motion Ref")}</span><button type="button" class="kx-drop-clr" data-st-act="clear-file" data-target="kinetic.ref" aria-label="Remove reference">&times;</button>`
                  : st.refName
                    ? `<span class="kx-drop-plus">&#9654;</span><b>${esc(st.refName)}</b><small>Loaded reference</small><button type="button" class="kx-drop-clr" data-st-act="clear-file" data-target="kinetic.ref" aria-label="Remove reference">&times;</button>`
                    : `<span class="kx-drop-plus">+</span><b>Reference Motion Video</b><small>MP4 / MOV or pick library</small>`}
              </div>
              <div class="kx-drop-slot ${st.charUrl || st.charName ? "filled" : ""}" data-st-pick="kin-char">
                <input type="file" accept="image/*" hidden data-st-file="kinetic.char">
                ${st.charUrl
                  ? `<img src="${esc(st.charUrl)}" alt="Target character"><span class="kx-drop-tag">${esc(st.charName || "Target")}</span><button type="button" class="kx-drop-clr" data-st-act="clear-file" data-target="kinetic.char" aria-label="Remove target">&times;</button>`
                  : `<span class="kx-drop-plus">+</span><b>Target Character / Scene</b><small>Portrait or @Cast</small>`}
              </div>
            </div>
          </div>

          <div class="st-field">
            <label><span>Motion Control Engine</span></label>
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
            <div class="st-field" style="margin:0">
              <label><span>Aspect</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${["9:16", "16:9"].map(a => `<button type="button" class="${st.aspect === a ? "on" : ""}" data-st-set="kinetic.aspect" data-val="${a}">${a}</button>`).join("")}
              </div>
            </div>
            <div class="st-field" style="margin:0">
              <label><span>Duration</span></label>
              <div class="cc-seg full">
                <span class="cc-seg-ind" aria-hidden="true"></span>
                ${[5, 10].map(d => `<button type="button" class="${Number(st.duration) === d ? "on" : ""}" data-st-set="kinetic.duration" data-val="${d}">${d}s</button>`).join("")}
              </div>
            </div>
          </div>

          <button type="button" class="cc-laser-btn block" data-st-act="gen-kinetic">
            ${ccAiStarHtml("sm")}
            <span style="display:inline-flex;align-items:center;gap:5px">${esc(modeCta)} · ${ccCreditIconHtml(14)}${cost}</span>
          </button>
        </div>

        <div class="st-stage">
          <div class="st-sec-head" style="margin:0">
            <div><h3>Motion Library</h3><p>Click any choreography or camera path below to preload it into your reference slot.</p></div>
            <span class="st-chip green">${motionLib.length} presets</span>
          </div>
          <div class="kx-motion-grid">
            ${motionLib.map(ml => `
              <button type="button" class="kx-fx-card ${st.selectedMotion === ml.id ? "on" : ""}" data-st-act="pick-motion" data-id="${esc(ml.id)}">
                <div class="kx-fx-vis">
                  <img src="${esc(ml.thumb || "/assets/demos/tpl_dance_transfer.png")}" alt="${esc(ml.title)}" loading="lazy">
                  <div class="kx-fx-top">
                    <span class="st-chip">${esc(ml.tag || "Motion")}</span>
                    <span class="st-chip">${esc(ml.aspect || "9:16")} · ${Number(ml.duration || 5)}s</span>
                  </div>
                </div>
                <div class="kx-fx-body">
                  <b>${esc(ml.title)}</b>
                  <small>${esc(ml.prompt || "")}</small>
                </div>
              </button>`).join("")}
          </div>

          ${gens.length ? `<div style="margin-top:8px">
            <div class="st-sec-head" style="margin-bottom:10px"><div><h3>Kinetic Motion Renders</h3></div></div>
            <div class="st-gen-grid">${gens.map(genCardHtml).join("")}</div>
          </div>` : ""}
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
        <div class="st-guide-step"><span class="n">2</span><div><b>Generate 6-Shot Storyboard</b><small>Kinopyx maps hooks, camera angles, and emotional beats automatically.</small></div></div>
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
    const countOf = k => k === "all" ? ST.gens.length
      : k === "effects" ? ST.gens.filter(g => g.studio === "effects" || String(g.prompt || "").startsWith("[VFX:")).length
      : ST.gens.filter(g => g.studio === k).length;
    const list = f === "all"
      ? ST.gens
      : f === "effects"
        ? ST.gens.filter(g => g.studio === "effects" || String(g.prompt || "").startsWith("[VFX:"))
        : ST.gens.filter(g => g.studio === f);
    return `<div class="hf-assets-shell">
      <aside class="hf-assets-side">
        <button type="button" class="hf-assets-link ${f === "all" ? "on" : ""}" data-st-act="lib-filter" data-val="all"><span>Assets</span><small>${countOf("all")}</small></button>
        <button type="button" class="hf-assets-link" data-act="go" data-v="cast"><span>Elements (@Cast)</span><small>${ST.cast.length}</small></button>
        <button type="button" class="hf-assets-link" data-act="go" data-v="library"><span>Clipped Videos</span><small>Open</small></button>
        <div class="hf-mega-div" style="margin:8px 0"></div>
        <div class="hf-mega-col-title" style="padding:2px 10px 6px">Tools</div>
        ${[["prism", "Images"], ["cineforge", "Video"], ["effects", "Effects"], ["kinetic", "Motion"], ["voxsync", "Audio"], ["storyboard", "Short Drama"]].map(([k, lbl]) =>
          `<button type="button" class="hf-assets-link ${f === k ? "on" : ""}" data-st-act="lib-filter" data-val="${k}"><span>${lbl}</span><small>${countOf(k)}</small></button>`
        ).join("")}
      </aside>
      <section class="hf-assets-main">
        <div class="hf-sec-head" style="margin:0;flex-wrap:wrap">
          <div>
            <h2 style="font-size:22px">Assets</h2>
            <p>All your generations, effects, stills, and reusable elements in one place.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="cc-mag-btn sm" data-act="go" data-v="cast">Create element</button>
            <button type="button" class="hf-btn-lime" style="height:34px;font-size:12.5px" data-act="go" data-v="prism">Start generating</button>
          </div>
        </div>
        ${list.length
          ? `<div class="hf-grid-4">${list.map(genCardHtml).join("")}</div>`
          : `<div style="margin:auto;text-align:center;padding:48px 20px;max-width:460px">
               <b style="font-family:'Archivo',sans-serif;font-size:18px;color:#FFFFFF;display:block">Nothing here yet</b>
               <p style="font-size:13px;color:#A1A6AE;margin:6px 0 18px">Everything you generate in Image, Video, Audio, Effects, and Storyboard saves here automatically.</p>
               <button type="button" class="hf-btn-lime" data-act="go" data-v="prism">Start generating</button>
             </div>`}
      </section>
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
  function recommendPlanId(plans) {
    const c = ST.calc;
    const ids = (plans || []).map(p => p.id);
    const pick = (preferred, fallbackIdx) => ids.includes(preferred) ? preferred : (ids[fallbackIdx] || ids[0] || "studio");
    if (ST.planAudience === "business" || c.team === "team" || c.workflow === "agency") return pick("agency", Math.max(0, ids.length - 1));
    if (c.volume === "heavy") return pick("agency", Math.max(0, ids.length - 1));
    if (c.workflow === "cinema" || c.volume === "pro") return pick("studio", Math.min(2, Math.max(0, ids.length - 1)));
    if (c.workflow === "clipping" && c.volume === "light") return pick("creator", Math.min(1, Math.max(0, ids.length - 1)));
    return pick("studio", Math.min(2, Math.max(0, ids.length - 1)));
  }

  function pricingPageHtml() {
    const w = ST.wallet || { balance: 150, plan: "starter", plans: [], packs: [], ledger: [] };
    const provs = Object.values(ST.catalog?.providers || {});
    const annual = ST.billing === "annual";
    const isBiz = ST.planAudience === "business";
    const allPlans = w.plans || [];
    const plans = isBiz
      ? allPlans.filter(p => p.id !== "starter").slice(0, 4)
      : allPlans.filter(p => p.id !== "business").slice(0, 4);
    const recId = recommendPlanId(plans);
    const recPlan = plans.find(p => p.id === recId) || plans[0];
    const chk = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>`;

    const planCredits = p => (isBiz && p.price_mo > 0 && p.id !== "business") ? p.credits_mo * 2 : p.credits_mo;
    const planBaseMo = p => (isBiz && p.price_mo > 0 && p.id !== "business") ? Math.round(p.price_mo * 1.8) : p.price_mo;
    const planLabel = p => (isBiz && p.price_mo > 0 && p.id !== "business") ? `${p.name} Team` : p.name;
    const planSeats = p => {
      if (p.id === "business") return "Unlimited seats";
      if (isBiz) return p.id === "agency" ? "10 seats" : p.id === "studio" ? "5 seats" : "3 seats";
      return p.id === "agency" ? "5 seats" : "1 seat";
    };
    const planPerks = p => {
      const cr = planCredits(p);
      const raw = (p.perks || []).slice(0, 5);
      if (!isBiz || p.id === "business") return raw;
      const shots = Math.max(10, Math.round(cr / 20));
      return [
        `${cr.toLocaleString()} monthly team rollover credits (~${shots} cinema shots)`,
        `${planSeats(p)} + shared Cast Vault & brand kits`,
        ...raw.slice(1, 4).map(x => String(x).replace(/1080p watermark-free exports/i, "4K watermark-free team exports")),
      ];
    };

    const matrixRows = [
      ["Monthly Rollover Credits", p => `${Number(planCredits(p)).toLocaleString()} cr`],
      ["100% Auto-Refund on Failures", () => "Included"],
      ["Unused Credits Rollover", () => "Forever"],
      ["CineForge 4.0 + 12 VFX Suite", p => p.price_mo === 0 ? "Preview" : "Full Access"],
      ["4K Upscale & Native Audio", p => (isBiz || p.id === "studio" || p.id === "agency" || p.id === "business") ? "Included" : "1080p"],
      ["ClipStrike + GhostErase GPU", () => "Unlimited"],
      ["Team Seats & Shared Vault", p => planSeats(p)],
      ["Commercial Rights", () => "100% Yours"],
    ];

    const faqs = [
      {
        q: "Do my unused monthly credits really roll over forever?",
        a: "Yes. Every unused credit from your monthly plan or one-time pack stays in your balance with zero monthly wipeouts. Cancel anytime and keep what you paid for."
      },
      {
        q: "How does the 100% Auto-Refund guarantee work?",
        a: "If a video, VFX, or image render fails on a provider or if you hit Cancel while it is still queued or running, our ledger reverses the reservation automatically in seconds."
      },
      {
        q: "Do I own full commercial rights to every render and clip?",
        a: "Yes. All outputs created in CineForge, Video Effects, Prism, Kinetic, Storyboard, ClipStrike, and GhostErase are 100% yours for client ads, YouTube, TikTok, and commercial releases."
      },
      {
        q: "Can I bring my own fal.ai, Replicate, or Runway API keys (BYOK)?",
        a: "Yes. Expand the optional BYOK vault below to store encrypted keys with HMAC-authenticated AES keystream. Keys stay server-side and are never returned to the browser."
      }
    ];

    return `<div class="pr-page">
      <div class="pr-hero">
        <h2>Simple, honest credits.</h2>
        <p>Unused credits roll over forever. 100% automatic refund if any generation is cancelled or fails.</p>
        <div class="pr-controls">
          <div class="cc-seg" role="tablist">
            <span class="cc-seg-ind" aria-hidden="true"></span>
            <button type="button" class="${!isBiz ? "on" : ""}" data-st-act="plan-aud" data-val="individual">Individual</button>
            <button type="button" class="${isBiz ? "on" : ""}" data-st-act="plan-aud" data-val="business">Business</button>
          </div>
          <div class="cc-seg" role="tablist">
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

      <section class="kx-calc-box">
        <div class="kx-calc-head">
          <div>
            <h3>Pick Your Plan in 30 Seconds</h3>
            <p>Dial in your workflow and volume to highlight your best rollover tier.</p>
          </div>
          ${recPlan ? `<div class="kx-calc-rec">
            <span>Recommended: <b>${esc(recPlan.name)}</b></span>
            <button type="button" class="cc-mag-btn sm on" data-st-act="buy-plan" data-id="${esc(recPlan.id)}">Select ${esc(recPlan.name)}</button>
          </div>` : ""}
        </div>
        <div class="kx-calc-steps">
          <div class="kx-calc-step">
            <label>1. Primary Workflow</label>
            <div class="cc-seg full">
              <span class="cc-seg-ind" aria-hidden="true"></span>
              <button type="button" class="${ST.calc.workflow === "clipping" ? "on" : ""}" data-st-set="calc.workflow" data-val="clipping">Viral Clipping</button>
              <button type="button" class="${ST.calc.workflow === "cinema" ? "on" : ""}" data-st-set="calc.workflow" data-val="cinema">Cinema Video</button>
              <button type="button" class="${ST.calc.workflow === "agency" ? "on" : ""}" data-st-set="calc.workflow" data-val="agency">Full Agency</button>
            </div>
          </div>
          <div class="kx-calc-step">
            <label>2. Monthly Volume</label>
            <div class="cc-seg full">
              <span class="cc-seg-ind" aria-hidden="true"></span>
              <button type="button" class="${ST.calc.volume === "light" ? "on" : ""}" data-st-set="calc.volume" data-val="light">Light</button>
              <button type="button" class="${ST.calc.volume === "pro" ? "on" : ""}" data-st-set="calc.volume" data-val="pro">Pro</button>
              <button type="button" class="${ST.calc.volume === "heavy" ? "on" : ""}" data-st-set="calc.volume" data-val="heavy">Heavy</button>
            </div>
          </div>
          <div class="kx-calc-step">
            <label>3. 4K &amp; Team Seats</label>
            <div class="cc-seg full">
              <span class="cc-seg-ind" aria-hidden="true"></span>
              <button type="button" class="${ST.calc.team === "solo" ? "on" : ""}" data-st-set="calc.team" data-val="solo">Solo</button>
              <button type="button" class="${ST.calc.team === "team" ? "on" : ""}" data-st-set="calc.team" data-val="team">Team</button>
            </div>
          </div>
        </div>
      </section>

      <div class="pr-grid kx-pr-subgrid">
        ${plans.map(p => {
          const baseMo = planBaseMo(p);
          const price = baseMo === 0 ? 0 : (annual ? Math.round(baseMo * 0.75) : baseMo);
          const creditsMo = planCredits(p);
          const featured = p.id === recId;
          const current = w.plan === p.id;
          return `<div class="pr-card ${featured ? "featured" : ""}">
            <div class="pr-card-top">
              <h3>${esc(planLabel(p))}</h3>
              <span class="pr-badge">${featured ? "Best Match" : esc(p.badge)}</span>
            </div>
            <div class="pr-price-row">
              <span class="pr-price">$${price}</span>
              <span class="pr-per">/mo${annual && price > 0 ? " billed yearly" : ""}</span>
            </div>
            <div class="pr-cred-line">${ccCreditIconHtml(14)}<span>${creditsMo.toLocaleString()} / mo rollover</span></div>
            <button type="button" class="pr-cta" data-st-act="buy-plan" data-id="${esc(p.id)}">
              <span>${current ? "Current Plan" : `Choose ${esc(planLabel(p))}`}</span>
              ${annual && price > 0 && !current ? `<span class="pr-cta-save">-25%</span>` : ""}
            </button>
            <ul class="pr-feats">
              ${planPerks(p).map(x => `<li>${chk}<span>${esc(x)}</span></li>`).join("")}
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

      <details class="pr-byok">
        <summary>
          <span>Compare All Features Across Plans</span>
          <span style="font-size:12px;color:#8E978D">${plans.length} tiers · Expand matrix</span>
        </summary>
        <div class="kx-matrix-wrap">
          <table class="kx-matrix">
            <thead>
              <tr>
                <th>Feature</th>
                ${plans.map(p => `<th class="${p.id === recId ? "hi" : ""}">${esc(planLabel(p))}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${matrixRows.map(([label, fn]) => `
                <tr>
                  <td>${esc(label)}</td>
                  ${plans.map(p => `<td class="${p.id === recId ? "hi" : ""}">${esc(fn(p))}</td>`).join("")}
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </details>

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

      <section>
        <div class="st-sec-head" style="margin-bottom:12px">
          <div><h3>Honest Billing FAQ</h3><p>Straight answers on rollover credits, refunds, commercial rights, and API keys.</p></div>
        </div>
        <div class="kx-faq-list">
          ${faqs.map((f, i) => `
            <details class="kx-faq-item" ${i === 0 ? "open" : ""}>
              <summary><span>${esc(f.q)}</span><span class="kx-faq-plus">+</span></summary>
              <p>${esc(f.a)}</p>
            </details>`).join("")}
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
        <span>By purchasing, you agree to Kinopyx's honest billing policies.</span>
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
        title: "Welcome to Kinopyx Studio",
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
        body: "Unlike competitors that wipe credits or charge for failed renders, Kinopyx rolls over unused credits and automatically refunds 100% of credits if a render fails or you hit Cancel.",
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
        try { localStorage.setItem("kinopyx_studio_tour_done", "1"); } catch {}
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
        <div style="display:flex;align-items:center;justify-content:space-between">${ccThinkPillHtml("Loading Kinopyx Studio...", "sm")}</div>
        <div class="st-tpl-grid">${ccSkeletonCardHtml(3)}</div>
      </div>`;
    }
    await ensureLoaded(false);
    const hf = window.KinopyxHF;
    if (v === "hub") slot.innerHTML = hf ? hf.renderHome() : hubHtml();
    else if (v === "cineforge") slot.innerHTML = cineforgeHtml();
    else if (v === "effects") slot.innerHTML = effectsHtml();
    else if (v === "prism") {
      const pGens = ST.gens.filter(g => g.studio === "prism");
      slot.innerHTML = hf ? hf.renderImage(pGens.length ? `<div class="st-gen-grid">${pGens.map(genCardHtml).join("")}</div>` : "") : prismHtml();
    }
    else if (v === "kinetic") slot.innerHTML = kineticHtml();
    else if (v === "storyboard") slot.innerHTML = storyboardHtml();
    else if (v === "cast") slot.innerHTML = castVaultHtml();
    else if (v === "studiolib") slot.innerHTML = studioLibHtml();
    else if (v === "voxsync") {
      const aGens = ST.gens.filter(g => g.studio === "voxsync");
      slot.innerHTML = hf ? hf.renderAudio(aGens.length ? `<div class="st-gen-grid">${aGens.map(genCardHtml).join("")}</div>` : "") : voxSyncHtml();
    }
    else if (v === "pricing") slot.innerHTML = pricingPageHtml();
    else if (v === "mcp" && hf) slot.innerHTML = hf.renderMcp();
    else if (v === "agentic" && hf) slot.innerHTML = hf.renderAgentic();
    else if (v === "studios" && hf) slot.innerHTML = hf.renderStudios();
    else if (v === "community" && hf) slot.innerHTML = hf.renderCommunity();
    else if (v === "contests" && hf) slot.innerHTML = hf.renderContests();
    else if (v === "arena" && hf) slot.innerHTML = hf.renderArena(getArena());
    else if (v === "learn" && hf) slot.innerHTML = hf.renderLearn();
    initCCMotion(slot);
    if (hf?.renderHeader) hf.renderHeader();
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
        if (m === "effects") {
          Object.assign(ST.effects, { aspect: ST.omni.aspect, prompt: text || ST.effects.prompt });
          return window.go?.("effects");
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

    const pickSlot = e.target.closest("[data-st-pick]");
    if (pickSlot && !e.target.closest("[data-st-act='clear-file']") && !e.target.matches("input[type='file']")) {
      const inp = pickSlot.querySelector("input[type='file']");
      if (inp) inp.click();
      return;
    }

    const setEl = e.target.closest("[data-st-set]");
    if (setEl) {
      const [ns, key] = setEl.dataset.stSet.split(".");
      if (ST[ns]) {
        const val = (key === "duration" || key === "batch") ? Number(setEl.dataset.val) : setEl.dataset.val;
        ST[ns][key] = val;
        if (ns === "prism" && key === "mode" && val === "upscale") ST.prism.resolution = "4K";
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
      if (act === "plan-aud") { ST.planAudience = actEl.dataset.val; return renderStudioView("pricing"); }
      if (act === "close-dlg") { document.getElementById("formdlg")?.close(); return; }
      if (act === "tour") return startStudioTour();

      if (act === "dismiss-promo") {
        ST.promoDismissed = true;
        try { localStorage.setItem("kinopyx_promo_dismissed", "1"); } catch {}
        return renderStudioView("hub");
      }

      if (act === "hub-cat") {
        ST.hubCat = actEl.dataset.val || "All";
        return renderStudioView("hub");
      }

      if (act === "open-launch") {
        const target = actEl.dataset.target || "cineforge";
        const mid = actEl.dataset.model || "";
        if (mid && target === "cineforge") ST.cine.model = mid;
        if (mid && target === "prism") ST.prism.model = mid;
        if (mid && target === "kinetic") ST.kinetic.model = mid;
        return window.go?.(target);
      }

      if (act === "arena-vote") {
        const mid = actEl.dataset.id;
        if (!mid) return;
        ST.arenaVotes[mid] = true;
        try {
          await stApi("/api/studio/arena/vote", { method: "POST", body: JSON.stringify({ model_id: mid }) });
        } catch {}
        notify(`Voted for ${modelById(mid).name} in Model Arena`, "ok");
        return renderStudioView("hub");
      }

      if (act === "arena-try") {
        const mid = actEl.dataset.id;
        const studio = actEl.dataset.studio || "cineforge";
        if (studio === "prism") ST.prism.model = mid;
        else if (studio === "kinetic") ST.kinetic.model = mid;
        else ST.cine.model = mid;
        return window.go?.(studio);
      }

      if (act === "open-cam-modal") {
        ST.cine.camModalOpen = true;
        return renderStudioView("cineforge");
      }

      if (act === "close-cam-modal") {
        if (actEl.classList.contains("kx-modal-bg") && e.target !== actEl) return;
        ST.cine.camModalOpen = false;
        return renderStudioView("cineforge");
      }

      if (act === "toggle-cam-move") {
        const mv = actEl.dataset.val;
        if (!mv) return;
        let list = Array.isArray(ST.cine.camMoves) ? [...ST.cine.camMoves] : [ST.cine.camera];
        if (list.includes(mv)) {
          if (list.length > 1) list = list.filter(x => x !== mv);
        } else {
          if (list.length >= 3) list.shift();
          list.push(mv);
        }
        ST.cine.camMoves = list;
        ST.cine.camera = list[0];
        return renderStudioView("cineforge");
      }

      if (act === "apply-cam-rig") {
        const movesTxt = (ST.cine.camMoves || [ST.cine.camera]).map(m => m.replace("_", " ")).join(" + ");
        const rigTag = `[${ST.cine.camBody}, ${ST.cine.camLens}, ${ST.cine.camAperture}, ${movesTxt}]`;
        const clean = (ST.cine.prompt || "").replace(/\s*\[[^\]]*f\/[0-9.]+[^\]]*\]\s*/g, " ").trim();
        ST.cine.prompt = clean ? `${clean} ${rigTag}` : rigTag;
        ST.cine.camModalOpen = false;
        notify("Applied camera rig & movements to prompt", "ok");
        return renderStudioView("cineforge");
      }

      if (act === "toggle-cine-audio") {
        ST.cine.audio = !ST.cine.audio;
        return renderStudioView("cineforge");
      }

      if (act === "toggle-cine-models") {
        ST.cine.modelPickerOpen = !ST.cine.modelPickerOpen;
        return renderStudioView("cineforge");
      }

      if (act === "pick-cine-model") {
        ST.cine.model = actEl.dataset.val;
        ST.cine.modelPickerOpen = false;
        return renderStudioView("cineforge");
      }

      if (act === "clear-file") {
        e.stopPropagation();
        const t = actEl.dataset.target || "";
        if (t === "cine.startFrame") { ST.cine.startFrameUrl = ""; ST.cine.startFrameName = ""; }
        if (t === "cine.endFrame") { ST.cine.endFrameUrl = ""; ST.cine.endFrameName = ""; }
        if (t === "effects.startFrame") { ST.effects.startFrameUrl = ""; ST.effects.startFrameName = ""; }
        if (t === "prism.sourceImg") { ST.prism.sourceImgUrl = ""; ST.prism.sourceImgName = ""; }
        if (t === "kinetic.ref") { ST.kinetic.refUrl = ""; ST.kinetic.refName = ""; ST.kinetic.selectedMotion = ""; }
        if (t === "kinetic.char") { ST.kinetic.charUrl = ""; ST.kinetic.charName = ""; }
        return renderStudioView(window.S.view);
      }

      if (act === "pick-motion") {
        const ml = getMotionLibrary().find(x => x.id === actEl.dataset.id);
        if (!ml) return;
        ST.kinetic.selectedMotion = ml.id;
        ST.kinetic.refName = ml.title;
        ST.kinetic.refUrl = ml.thumb || "";
        ST.kinetic.aspect = ml.aspect || "9:16";
        ST.kinetic.duration = Number(ml.duration || 5);
        ST.kinetic.prompt = ml.prompt || ST.kinetic.prompt;
        notify(`Loaded "${ml.title}" motion preset`, "ok");
        return renderStudioView("kinetic");
      }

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

      if (act === "gen-effects") {
        const pInp = document.querySelector("#stFxPrompt");
        if (pInp) ST.effects.prompt = pInp.value;
        const allFx = getEffects();
        const fx = allFx.find(x => x.id === ST.effects.selected) || allFx[0];
        const combined = `[VFX: ${fx.name}] ${(ST.effects.prompt || fx.prompt || fx.desc || fx.name).trim()}`;
        const basePayload = {
          model: "kling-2.6-pro",
          prompt: combined,
          camera: "bullet_time",
          style: "anamorphic_35",
          aspect: ST.effects.aspect,
          duration: 5,
          resolution: "1080p",
          effect_id: fx.id,
          idempotency_key: `fx_${fx.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        };
        let res;
        try {
          res = await stApi("/api/studio/generate", { method: "POST", body: JSON.stringify({ studio: "effects", ...basePayload }) });
        } catch {
          res = await stApi("/api/studio/generate", { method: "POST", body: JSON.stringify({ studio: "cineforge", ...basePayload }) });
        }
        ST.gens.unshift(res.item);
        ST.wallet = res.wallet;
        updateCreditPills();
        syncPoll();
        renderStudioView(window.S.view);
        notify(`Applied "${fx.name}" VFX (-${res.item.credits} credits)`, "ok");
        return;
      }

      if (act === "gen-cine" || act === "gen-prism" || act === "gen-kinetic" || act === "gen-vox") {
        const map = { "gen-cine": ["cineforge", "cine", "#stCinePrompt", "#stCineStyle"], "gen-prism": ["prism", "prism", "#stPrismPrompt", null], "gen-kinetic": ["kinetic", "kinetic", "#stKineticPrompt", null], "gen-vox": ["voxsync", "vox", "#stVoxPrompt", null] };
        const [studio, ns, pSel, sSel] = map[act];
        const pInp = document.querySelector(pSel);
        if (pInp) ST[ns].prompt = pInp.value;
        if (sSel && document.querySelector(sSel)) ST[ns].style = document.querySelector(sSel).value;
        const count = act === "gen-prism" ? Math.max(1, Math.min(4, Number(ST.prism.batch) || 1)) : 1;
        let totalCost = 0;
        let lastItem = null;
        for (let i = 0; i < count; i++) {
          const payload = { studio, ...ST[ns], idempotency_key: `${studio}_${i}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` };
          const res = await stApi("/api/studio/generate", { method: "POST", body: JSON.stringify(payload) });
          ST.gens.unshift(res.item);
          ST.wallet = res.wallet;
          totalCost += Number(res.item.credits || 0);
          lastItem = res.item;
        }
        updateCreditPills();
        syncPoll();
        renderStudioView(window.S.view);
        notify(`Started ${count > 1 ? `${count}x ` : ""}${lastItem?.model_name || studio} (-${totalCost} credits)`, "ok");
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
      const listEl = e.target.closest("[data-omni-pop]")?.querySelector(".omni-pop-list");
      if (listEl) {
        const cfg = OMNI_MODES[ST.omni.mode] || OMNI_MODES.video;
        const activeMod = cfg.models.find(m => m.id === ST.omni.model) || cfg.models[0];
        const q = (ST.omni.search || "").trim().toLowerCase();
        const filteredMods = q ? cfg.models.filter(m => (m.name + " " + m.sub).toLowerCase().includes(q)) : cfg.models;
        listEl.innerHTML = filteredMods.length ? filteredMods.map(m => `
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
          </button>`).join("") : `<div style="padding:12px;text-align:center;font-size:12px;color:#7C848E">No models match "${esc(ST.omni.search)}"</div>`;
        return;
      }
      renderStudioView("hub");
      return;
    }
    if (e.target.id === "omniPrompt") ST.omni.prompt = e.target.value;
    if (e.target.id === "stCinePrompt") ST.cine.prompt = e.target.value;
    if (e.target.id === "stFxPrompt") ST.effects.prompt = e.target.value;
    if (e.target.id === "stPrismPrompt") ST.prism.prompt = e.target.value;
    if (e.target.id === "stKineticPrompt") ST.kinetic.prompt = e.target.value;
    if (e.target.id === "stVoxPrompt") ST.vox.prompt = e.target.value;
    if (e.target.id === "stSbConcept") ST.sb.concept = e.target.value;
  });

  document.addEventListener("change", e => {
    const inp = e.target.closest?.("[data-st-file]");
    if (!inp || !inp.files || !inp.files[0]) return;
    const f = inp.files[0];
    const target = inp.dataset.stFile;
    const isImg = f.type.startsWith("image/");
    const url = isImg ? URL.createObjectURL(f) : "";
    if (target === "cine.startFrame") { ST.cine.startFrameUrl = url; ST.cine.startFrameName = f.name; }
    else if (target === "cine.endFrame") { ST.cine.endFrameUrl = url; ST.cine.endFrameName = f.name; }
    else if (target === "effects.startFrame") { ST.effects.startFrameUrl = url; ST.effects.startFrameName = f.name; }
    else if (target === "prism.sourceImg") { ST.prism.sourceImgUrl = url; ST.prism.sourceImgName = f.name; }
    else if (target === "kinetic.ref") { ST.kinetic.refUrl = url; ST.kinetic.refName = f.name; ST.kinetic.selectedMotion = ""; }
    else if (target === "kinetic.char") { ST.kinetic.charUrl = url; ST.kinetic.charName = f.name; }
    notify(`Loaded ${f.name}`, "ok");
    if (window.S?.view && STUDIO_VIEWS.has(window.S.view)) renderStudioView(window.S.view);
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
        title: "AI Studio", badge: "6 tools",
        items: [
          { v: "hub", label: "Studio Hub", desc: "Overview & cinema presets" },
          { v: "cineforge", label: "CineForge", desc: "Cinema Studio 4.0 Video" },
          { v: "effects", label: "Effects", desc: "12 Cinema VFX & Transitions" },
          { v: "prism", label: "Prism", desc: "35mm Photoreal Image Studio" },
          { v: "kinetic", label: "Kinetic", desc: "Motion & camera control" },
          { v: "storyboard", label: "Storyboard", desc: "6-Shot Short Drama" }
        ],
        cta: { v: "cineforge", label: "+ New Cinema Video", right: `${cr}20` }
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

  async function quickGenerate(payload) {
    try {
      const res = await stApi("/api/studio/generate", {
        method: "POST",
        body: JSON.stringify({
          ...payload,
          idempotency_key: `hf_${payload.studio}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        }),
      });
      ST.gens.unshift(res.item);
      ST.wallet = res.wallet;
      updateCreditPills();
      syncPoll();
      if (window.S?.view) renderStudioView(window.S.view);
      notify(`Queued ${res.item.model_name} (${res.item.credits} cr)`, "ok");
    } catch (err) {
      notify(err.message || "Generation failed", "bad");
    }
  }

  window.KinopyxStudio = {
    VIEWS: STUDIO_VIEWS,
    render: renderStudioView,
    ensureLoaded,
    openCreditsModal,
    startStudioTour,
    initCCMotion,
    initF7Rail,
    quickGenerate,
    aiStarHtml: ccAiStarHtml,
    creditIconHtml: ccCreditIconHtml,
    thinkPillHtml: ccThinkPillHtml,
    skeletonCardHtml: ccSkeletonCardHtml,
    getBalance: () => (ST.wallet ? Number(ST.wallet.balance) : null),
  };
})();
