/* ============================================================================
   Kinopyx Higgsfield-Grade Navigation, Mega-Dropdowns & Full Page Suite
   Matches Higgsfield's exact 52px top navbar, floating mega-menus, neutral
   obsidian surfaces, and zero-slop craft across every studio page.
   ============================================================================ */
(() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Crisp 16px-18px monochrome line icons (stroke 1.6)
  const IC = {
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
    folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" fill="none" stroke="#FF1E6E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><circle cx="7" cy="7" r="1.5" fill="#FF1E6E"/></svg>`,
    video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8Z"/></svg>`,
    image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/></svg>`,
    mic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2"/><path d="M12 19v3"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    cpu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>`,
    scissors: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/></svg>`,
    eraser: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21"/><path d="M22 21H7"/></svg>`,
    music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    megaphone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3Z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
    expand: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`,
    wave: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 12h2M6 8v8M10 5v14M14 9v6M18 7v10M22 12h-2"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/></svg>`,
    code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
    gamepad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  };

  // State for new Higgsfield pages
  const HF = {
    promoOpen: true,
    openMega: null,
    acctOpen: false,
    giftOpen: false,
    giftSeen: false,
    mobNavOpen: false,
    searchOpen: false,
    searchQ: "",
    audioTab: "tts",
    audioModel: "Seed Audio 1.5",
    audioScript: "",
    audioRightTab: "history",
    mcpTab: "claude",
    mcpSearch: "",
    agentCat: "All",
    agentPrompt: "",
    agentAskFirst: true,
    agentChats: [
      { id: "c1", title: "Launch trailer for streetwear drop" },
      { id: "c2", title: "6-shot cyberpunk short drama" },
      { id: "c3", title: "Product commercial packshot ads" },
    ],
    agentMsgs: [],
    arenaCat: "General",
    arenaMode: "video",
    arenaRound: 0,
    arenaVoted: false,
    arenaVotedId: "",
    commTab: "community",
    contestFilter: "All",
    learnTab: "Video",
    imgPrompt: "",
    imgModel: "flux-pro-1.1",
    imgAspect: "3:4",
    imgRes: "2K",
    imgBatch: 1,
    imgMode: "create",
  };

  const EXTRA_VIEWS = new Set(["mcp", "agentic", "studios", "community", "contests", "arena", "learn"]);

  // =========================================================================
  // 1. TOP NAVBAR & MEGA-DROPDOWNS (Matching Images 1-7)
  // =========================================================================
  const NAV_ITEMS = [
    { id: "hub", label: "Home", v: "hub" },
    { id: "image", label: "Image", v: "prism", mega: "image" },
    { id: "video", label: "Video", v: "cineforge", mega: "video" },
    { id: "audio", label: "Audio", v: "voxsync", mega: "audio" },
    { id: "mcp", label: "MCP", v: "mcp", mega: "mcp" },
    { id: "agentic", label: "Agentic", v: "agentic", mega: "agentic" },
    { id: "studios", label: "Studios", v: "studios", mega: "studios", collapse: true },
    { id: "community", label: "Community", v: "community", collapse: true },
    { id: "contests", label: "Contests", v: "contests", collapse: true },
    { id: "arena", label: "Arena", v: "arena", mega: "arena" },
    { id: "learn", label: "Learn", v: "learn", collapse: true },
    { id: "more", label: "More", mega: "more" },
  ];

  function activeNavId(v) {
    if (v === "hub") return "hub";
    if (v === "prism") return "image";
    if (["cineforge", "effects", "kinetic"].includes(v)) return "video";
    if (v === "voxsync") return "audio";
    if (v === "mcp") return "mcp";
    if (["agentic", "storyboard"].includes(v)) return "agentic";
    if (v === "studios") return "studios";
    if (v === "community") return "community";
    if (v === "contests") return "contests";
    if (v === "arena") return "arena";
    if (v === "learn") return "learn";
    if (["overview", "textremove", "library", "cast", "studiolib"].includes(v)) return "more";
    return "hub";
  }

  function badgeHtml(kind, label) {
    if (!kind) return "";
    if (kind === "new") return `<span class="hf-badge-new">${esc(label || "New")}</span>`;
    if (kind === "top") return `<span class="hf-badge-top">${esc(label || "Top")}</span>`;
    if (kind === "blue") return `<span class="hf-badge-blue">${esc(label || "API")}</span>`;
    return "";
  }

  function megaMenuHtml(key) {
    if (key === "image") {
      return `
        <div class="hf-mega-cards cols-4">
          <button type="button" class="hf-mega-card" data-hf-go="prism" data-hf-opt="create"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_portrait_still.png" alt="Create Image"></div><span class="hf-mc-title">Create Image</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="prism" data-hf-opt="edit"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_luxury_perfume.png" alt="Edit Image"></div><span class="hf-mc-title">Edit Image</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="cast"><div class="hf-mega-thumb"><img src="/assets/demos/cast_aria.png" alt="Soul ID Character"><div class="hf-mega-thumb-label">CAST ID</div></div><span class="hf-mc-title">Soul ID Character</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="cast"><div class="hf-mega-thumb"><img src="/assets/demos/cast_kai.png" alt="AI Influencer"><div class="hf-mega-thumb-label">INFLUENCER</div></div><span class="hf-mc-title">AI Influencer</span></button>
        </div>
        <div class="hf-mega-div"></div>
        <div class="hf-mega-cols">
          <div>
            <div class="hf-mega-col-title">Features</div>
            <div class="hf-mega-list">
              <button type="button" class="hf-mega-link" data-hf-go="prism" data-hf-opt="upscale">${IC.expand}<span>Upscale 4K</span></button>
              <button type="button" class="hf-mega-link" data-hf-go="prism" data-hf-opt="edit">${IC.layers}<span>Inpaint</span></button>
              <button type="button" class="hf-mega-link" data-hf-go="cast">${IC.grid}<span>Soul Moodboard</span></button>
              <button type="button" class="hf-mega-link" data-hf-go="prism">${IC.bolt}<span>Relight</span></button>
            </div>
          </div>
          <div>
            <div class="hf-mega-col-title">Models</div>
            <div class="hf-mega-list">
              <button type="button" class="hf-mega-link" data-hf-go="prism" data-hf-model="flux-pro-1.1">${IC.image}<span>FLUX Pro 1.1 Ultra</span>${badgeHtml("top", "Top")}</button>
              <button type="button" class="hf-mega-link" data-hf-go="prism" data-hf-model="nano-banana-pro">${IC.image}<span>Nano Banana 3</span>${badgeHtml("new", "New")}</button>
              <button type="button" class="hf-mega-link" data-hf-go="prism" data-hf-model="ideogram-3">${IC.image}<span>Ideogram 3 Typography</span></button>
              <button type="button" class="hf-mega-link" data-hf-go="prism" data-hf-model="gpt-image-1">${IC.image}<span>GPT Image 1</span></button>
            </div>
          </div>
        </div>`;
    }
    if (key === "video") {
      return `
        <div class="hf-mega-cards cols-4">
          <button type="button" class="hf-mega-card" data-hf-go="cineforge"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_neon_sprint.png" alt="Create Video"></div><span class="hf-mc-title">Create Video</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="cineforge" data-hf-opt="edit"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_drama_betrayal.png" alt="Edit Video"></div><span class="hf-mc-title">Edit Video</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="cineforge"><div class="hf-mega-thumb"><img src="/assets/demos/hero_cinema.png" alt="Cinema Studio"><div class="hf-mega-thumb-label">CINEMA STUDIO</div></div><span class="hf-mc-title">Cinema Studio</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="kinetic"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_dance_transfer.png" alt="Genjutsu"><div class="hf-mega-thumb-label">GENJUTSU</div></div><span class="hf-mc-title">Genjutsu</span></button>
        </div>
        <div class="hf-mega-div"></div>
        <div class="hf-mega-cols">
          <div>
            <div class="hf-mega-col-title">Features</div>
            <div class="hf-mega-list">
              <button type="button" class="hf-mega-link" data-hf-go="studios">${IC.video}<span>Anime Studio</span>${badgeHtml("new", "New")}</button>
              <button type="button" class="hf-mega-link" data-hf-go="textremove">${IC.eraser}<span>Editing Room (GhostErase)</span></button>
              <button type="button" class="hf-mega-link" data-hf-go="overview">${IC.scissors}<span>ClipStrike Viral Clipper</span></button>
              <button type="button" class="hf-mega-link" data-hf-go="effects">${IC.bolt}<span>Video Effects (12 VFX)</span></button>
              <button type="button" class="hf-mega-link" data-hf-go="studios">${IC.megaphone}<span>Click to Ad</span></button>
            </div>
          </div>
          <div>
            <div class="hf-mega-col-title">Models</div>
            <div class="hf-mega-list">
              <button type="button" class="hf-mega-link" data-hf-go="cineforge" data-hf-model="seedance-2">${IC.wave}<span>Seedance 2.6</span>${badgeHtml("new", "New")}</button>
              <button type="button" class="hf-mega-link" data-hf-go="cineforge" data-hf-model="kling-2.6-pro">${IC.wave}<span>Kling 2.6 Pro</span>${badgeHtml("top", "Top")}</button>
              <button type="button" class="hf-mega-link" data-hf-go="cineforge" data-hf-model="veo-3.1">${IC.video}<span>Google Veo 3.1 + Audio</span>${badgeHtml("new", "New")}</button>
              <button type="button" class="hf-mega-link" data-hf-go="cineforge" data-hf-model="wan-2.5">${IC.bolt}<span>Wan 2.5 Turbo</span></button>
              <button type="button" class="hf-mega-link" data-hf-go="cineforge" data-hf-model="hailuo-02">${IC.video}<span>MiniMax Hailuo 02</span></button>
            </div>
          </div>
        </div>`;
    }
    if (key === "audio") {
      return `
        <div class="hf-mega-cards cols-3">
          <button type="button" class="hf-mega-card" data-hf-go="voxsync" data-hf-audio="tts"><div class="hf-mega-thumb"><img src="/assets/demos/studio_audio.jpg" alt="Text to Speech"><div class="hf-mega-thumb-label">TEXT TO SPEECH</div></div><span class="hf-mc-title">Text to Speech</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="voxsync" data-hf-audio="voice"><div class="hf-mega-thumb"><img src="/assets/demos/cast_aria.png" alt="Voice Change"><div class="hf-mega-thumb-label">VOICE CHANGE</div></div><span class="hf-mc-title">Voice Change</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="voxsync" data-hf-audio="translate"><div class="hf-mega-thumb"><img src="/assets/demos/studio_editroom.jpg" alt="Translate"><div class="hf-mega-thumb-label">TRANSLATE</div></div><span class="hf-mc-title">Translate</span></button>
        </div>
        <div class="hf-mega-div"></div>
        <div class="hf-mega-col-title">Models</div>
        <div class="hf-mega-cols">
          <div class="hf-mega-list">
            <button type="button" class="hf-mega-link" data-hf-go="voxsync" data-hf-audio="tts">${IC.wave}<span>Seed Audio 1.5</span>${badgeHtml("new", "New")}</button>
            <button type="button" class="hf-mega-link" data-hf-go="voxsync" data-hf-audio="tts">${IC.wave}<span>Seed Audio 1.0</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="voxsync" data-hf-audio="tts">${IC.mic}<span>Eleven v4</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="voxsync" data-hf-audio="tts">${IC.mic}<span>Eleven v4 Turbo</span></button>
          </div>
          <div class="hf-mega-list">
            <button type="button" class="hf-mega-link" data-hf-go="voxsync" data-hf-audio="sfx">${IC.music}<span>Qwen Audio 3.0</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="voxsync" data-hf-audio="tts">${IC.wave}<span>MiniMax Speech 2.8 HD</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="voxsync" data-hf-audio="translate">${IC.wave}<span>Seed Speech</span></button>
          </div>
        </div>`;
    }
    if (key === "mcp") {
      const tiles = [
        { id: "chatgpt", name: "ChatGPT", bg: "#ECEEF2", fg: "#111317", txt: "GPT" },
        { id: "claude", name: "Claude", bg: "#D96B43", fg: "#FFFFFF", txt: "✳" },
        { id: "claudecode", name: "Claude Code", bg: "#D96B43", fg: "#FFFFFF", txt: ">_" },
        { id: "telegram", name: "Telegram", bg: "#29A9EB", fg: "#FFFFFF", txt: "TG" },
        { id: "cli", name: "CLI", bg: "#23262C", fg: "#FFFFFF", txt: "</>" },
      ];
      return `
        <div class="hf-mega-cards cols-5">
          ${tiles.map(t => `
            <button type="button" class="hf-mega-card" data-hf-go="mcp" data-hf-mcp="${t.id}">
              <div class="hf-mcp-tile"><span class="hf-mcp-app-ic" style="background:${t.bg};color:${t.fg}">${t.txt}</span></div>
              <span class="hf-mc-title">${esc(t.name)}</span>
            </button>`).join("")}
        </div>
        <div class="hf-mega-div"></div>
        <div class="hf-mega-col-title">Plugins</div>
        <div class="hf-mega-cols">
          <div class="hf-mega-list">
            <button type="button" class="hf-mega-link" data-hf-go="mcp" data-hf-mcp="plugins"><span class="hf-ml-ic">Ps</span><span>Adobe Photoshop</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="mcp" data-hf-mcp="plugins"><span class="hf-ml-ic">Ae</span><span>Adobe After Effects</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="mcp" data-hf-mcp="plugins"><span class="hf-ml-ic">Pr</span><span>Adobe Premiere Pro</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="mcp" data-hf-mcp="plugins"><span class="hf-ml-ic">DR</span><span>DaVinci Resolve</span></button>
          </div>
          <div class="hf-mega-list">
            <button type="button" class="hf-mega-link" data-hf-go="mcp" data-hf-mcp="plugins"><span class="hf-ml-ic">Fg</span><span>Figma</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="mcp" data-hf-mcp="plugins"><span class="hf-ml-ic">Bl</span><span>Blender</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="mcp" data-hf-mcp="plugins"><span class="hf-ml-ic">Mc</span><span>Minecraft</span></button>
          </div>
        </div>
        <button type="button" class="hf-mega-banner" data-hf-go="pricing">
          <span style="display:inline-flex;align-items:center;gap:10px">${badgeHtml("blue", "API")}<span>Get up to 20% cashback on Kinopyx API</span></span>
          <span style="color:var(--hf-text-2)">Integrate &rsaquo;</span>
        </button>`;
    }
    if (key === "agentic") {
      return `
        <div class="hf-mega-cards cols-4">
          <button type="button" class="hf-mega-card" data-hf-go="agentic"><div class="hf-mega-thumb"><img src="/assets/demos/studio_mcp.jpg" alt="Supercomputer"><div class="hf-mega-thumb-label" style="color:#D4FF00">SUPER<br>COMPUTER</div></div><span class="hf-mc-title">Supercomputer</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="storyboard"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_drama_betrayal.png" alt="Short Drama"><div class="hf-mega-thumb-label">SHORT<br>DRAMA</div></div><span class="hf-mc-title">Short Drama</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="agentic"><div class="hf-mega-thumb"><img src="/assets/demos/studio_editroom.jpg" alt="GPU"><div class="hf-mega-thumb-label">GPU</div></div><span class="hf-mc-title">GPU</span></button>
          <button type="button" class="hf-mega-card" data-hf-go="overview"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_dance_transfer.png" alt="Shorts Studio"><div class="hf-mega-thumb-label">SHORTS</div></div><span class="hf-mc-title">Shorts Studio</span></button>
        </div>
        <div class="hf-mega-div"></div>
        <div class="hf-mega-cols">
          <div class="hf-mega-list">
            <button type="button" class="hf-mega-link" data-hf-go="mcp">${IC.bolt}<span>Skills</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="agentic">${IC.grid}<span>Agentic Apps</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="agentic">${IC.gamepad}<span>Games</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="agentic">${IC.layers}<span>Agentic Canvas</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="studios">${IC.video}<span>Content Factory</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="studios">${IC.home}<span>Property Studio</span>${badgeHtml("new", "New")}</button>
          </div>
          <div class="hf-mega-list">
            <button type="button" class="hf-mega-link" data-hf-go="studios">${IC.megaphone}<span>Ads Studio</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="agentic">${IC.layers}<span>Ad Multiplier</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="studios">${IC.video}<span>Faceless Studio</span></button>
            <button type="button" class="hf-mega-link" data-hf-go="studios">${IC.music}<span>Musical cards</span>${badgeHtml("new", "New")}</button>
            <button type="button" class="hf-mega-link" data-hf-go="agentic">${IC.gamepad}<span>Playables</span></button>
          </div>
        </div>`;
    }
    if (key === "studios") {
      const list = [
        { name: "Cinema Studio", title: "CINEMA STUDIO", v: "cineforge", img: "/assets/demos/hero_cinema.png" },
        { name: "Anime Studio", title: "ANIME STUDIO", v: "cineforge", img: "/assets/demos/studio_anime.jpg", isNew: true },
        { name: "Short Drama", title: "SHORT DRAMA", v: "storyboard", img: "/assets/demos/tpl_drama_betrayal.png" },
        { name: "Shorts Studio", title: "SHORTS", v: "overview", img: "/assets/demos/tpl_dance_transfer.png" },
        { name: "Ads Studio", title: "ADS STUDIO", v: "cineforge", img: "/assets/demos/studio_ads.jpg" },
        { name: "Marketing Studio", title: "MARKETING", v: "agentic", img: "/assets/demos/tpl_luxury_perfume.png" },
        { name: "Musical cards", title: "MUSICAL CARDS", v: "voxsync", img: "/assets/demos/studio_audio.jpg" },
        { name: "Editing Room", title: "EDITING ROOM", v: "textremove", img: "/assets/demos/studio_editroom.jpg" },
        { name: "Property Studio", title: "PROPERTY", v: "prism", img: "/assets/demos/studio_property.jpg" },
        { name: "Content Factory", title: "CONTENT FACTORY", v: "agentic", img: "/assets/demos/studio_mcp.jpg" },
        { name: "Faceless Studio", title: "FACELESS", v: "overview", img: "/assets/demos/cast_kai.png" },
      ];
      return `<div class="hf-mega-cards cols-4">
        ${list.map(s => `
          <button type="button" class="hf-mega-card" data-hf-go="${s.v}">
            <div class="hf-mega-thumb">
              <img src="${s.img}" alt="${esc(s.name)}">
              ${s.isNew ? `<span class="hf-mega-thumb-badge">New</span>` : ""}
              <div class="hf-mega-thumb-label">${s.title}</div>
            </div>
            <span class="hf-mc-title">${esc(s.name)}</span>
          </button>`).join("")}
      </div>`;
    }
    if (key === "arena") {
      return `<div class="hf-mega-cards cols-3">
        <button type="button" class="hf-mega-card" data-hf-go="arena" data-hf-arena="video"><div class="hf-mega-thumb"><img src="/assets/demos/hero_cinema.png" alt="Arena"><div class="hf-mega-thumb-label">ARENA</div></div><span class="hf-mc-title">Arena</span></button>
        <button type="button" class="hf-mega-card" data-hf-go="arena" data-hf-arena="image"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_portrait_still.png" alt="Image test"><div class="hf-mega-thumb-label">IMAGE VS</div></div><span class="hf-mc-title">Image test</span></button>
        <button type="button" class="hf-mega-card" data-hf-go="arena" data-hf-arena="video"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_bullet_car.png" alt="Video test"><div class="hf-mega-thumb-label">VIDEO VS</div></div><span class="hf-mc-title">Video test</span></button>
      </div>`;
    }
    // More dropdown
    return `
      <div class="hf-mega-cards cols-4">
        <button type="button" class="hf-mega-card" data-hf-go="overview"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_dance_transfer.png" alt="ClipStrike"><div class="hf-mega-thumb-label">CLIPSTRIKE</div></div><span class="hf-mc-title">ClipStrike Clipper</span></button>
        <button type="button" class="hf-mega-card" data-hf-go="textremove"><div class="hf-mega-thumb"><img src="/assets/demos/cast_diner.png" alt="GhostErase"><div class="hf-mega-thumb-label">GHOSTERASE</div></div><span class="hf-mc-title">GhostErase GPU NLE</span></button>
        <button type="button" class="hf-mega-card" data-hf-go="pricing"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_luxury_perfume.png" alt="Team Plan"><div class="hf-mega-thumb-label">TEAM PLAN</div></div><span class="hf-mc-title">Team Plan</span></button>
        <button type="button" class="hf-mega-card" data-hf-go="mcp"><div class="hf-mega-thumb"><img src="/assets/demos/tpl_neon_sprint.png" alt="API"><div class="hf-mega-thumb-label">KINOPYX API</div></div><span class="hf-mc-title">API &amp; MCP</span></button>
      </div>
      <div class="hf-mega-div"></div>
      <div class="hf-mega-cols">
        <div class="hf-mega-list">
          <button type="button" class="hf-mega-link" data-hf-go="effects">${IC.bolt}<span>Effects (12 VFX)</span></button>
          <button type="button" class="hf-mega-link" data-hf-go="cast">${IC.grid}<span>Cast Vault</span></button>
          <button type="button" class="hf-mega-link" data-hf-go="library">${IC.folder}<span>All Clipped Videos</span></button>
        </div>
        <div class="hf-mega-list">
          <button type="button" class="hf-mega-link" data-hf-go="settings">${IC.sliders}<span>Settings &amp; API Keys</span></button>
          <button type="button" class="hf-mega-link" data-hf-go="usage">${IC.wave}<span>AI Usage</span></button>
          <button type="button" class="hf-mega-link" data-hf-go="agentic">${IC.cpu}<span>GPU Cloud</span>${badgeHtml("new", "New")}</button>
        </div>
      </div>`;
  }

  function renderHfHeader() {
    let host = document.getElementById("hfChrome");
    if (!host) {
      host = document.createElement("div");
      host.id = "hfChrome";
      document.body.prepend(host);
    }
    const curView = window.S?.view || "hub";
    const actNav = activeNavId(curView);
    const bal = window.KinopyxStudio?.getBalance?.();
    const user = window.S?.status?.user;
    const initials = (user?.name || "KP").slice(0, 2).toUpperCase();
    const unread = window.S?.status?.unread || 0;

    // Hide legacy .topbar on all non-creator views
    document.body.classList.toggle("hf-no-subbar", !curView.startsWith("c:"));

    const promoHtml = (HF.promoOpen && curView === "hub") ? `
      <div class="hf-promo-top">
        <span class="hf-promo-badge">Limited time offer</span>
        <span class="hf-promo-timer">02d 14h 38m</span>
        <span>Kinopyx v0.2.1 · Rollover credits + 100% auto-refund on failed renders</span>
        <button type="button" class="hf-promo-cta" data-hf-go="pricing">Get up to 25% off</button>
        <button type="button" class="hf-promo-close" data-hf-act="close-promo" aria-label="Close">&times;</button>
      </div>` : "";

    host.innerHTML = `
      ${promoHtml}
      <header class="hf-header" id="hfHeader">
        <div class="hf-nav-left">
          <button type="button" class="hf-logo-btn" data-hf-go="hub" title="Kinopyx Home" aria-label="Kinopyx Home">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v16"/><path d="M18 4 9 12l9 8"/></svg>
          </button>
          <button type="button" class="hf-icon-btn hf-mob-menu-btn" data-hf-act="toggle-mob-nav" title="Menu" aria-label="Open navigation menu">${IC.menu}</button>
          <nav class="hf-nav-links" aria-label="Main">
            ${NAV_ITEMS.map(it => `
              <button type="button"
                class="hf-nav-item ${actNav === it.id ? "on" : ""} ${HF.openMega === it.mega ? "open" : ""}"
                ${it.v ? `data-hf-go="${it.v}"` : ""}
                ${it.mega ? `data-hf-mega="${it.mega}"` : ""}
                ${it.collapse ? `data-hf-collapse="1"` : ""}>
                ${esc(it.label)}
              </button>`).join("")}
            <button type="button" class="hf-icon-btn" data-hf-act="open-search" title="Search (Ctrl+K)" aria-label="Search">${IC.search}</button>
          </nav>
        </div>

        <div class="hf-nav-right">
          <button type="button" class="hf-icon-btn hf-mob-search-btn" data-hf-act="open-search" title="Search" aria-label="Search">${IC.search}</button>
          <button type="button" class="hf-pill-dark hf-ent-btn" data-hf-go="pricing">Enterprise</button>
          <button type="button" class="hf-pill-dark" data-hf-go="pricing" style="margin-bottom:2px">
            ${IC.tag}<span>Pricing</span>
            <span class="hf-pricing-tag">25% OFF</span>
          </button>
          <button type="button" class="hf-icon-btn" data-hf-act="toggle-gift" title="Special offers" aria-label="${HF.giftSeen ? "Special offers" : "Special offers, new offers available"}">${IC.gift}${HF.giftSeen ? "" : `<span class="hf-dot-lime"></span>`}</button>
          <button type="button" class="hf-icon-btn" data-act="bell" title="Notifications" aria-label="Notifications">${IC.bell}${unread ? `<span class="hf-dot-lime"></span>` : ""}</button>
          <button type="button" class="hf-icon-btn" data-hf-go="studiolib" title="Assets" aria-label="Assets">${IC.folder}</button>
          <button type="button" class="hf-avatar-btn" data-hf-act="toggle-acct" title="Account & Credits" aria-label="Account">${esc(initials)}</button>
        </div>
      </header>
      <div class="hf-mega ${HF.openMega ? "open" : ""} ${HF.openMega === "studios" ? "wide" : HF.openMega === "arena" ? "compact" : ""}" id="hfMega">
        ${HF.openMega ? megaMenuHtml(HF.openMega) : ""}
      </div>
      <div class="hf-gift-pop ${HF.giftOpen ? "open" : ""}" id="hfGiftPop">
        <div class="hf-gift-sec">Special offers</div>
        <div class="hf-gift-row">
          <div>
            <b>Up to 25% OFF Annual</b>
            <small>Rollover credits + 100% auto-refund</small>
          </div>
          <button type="button" class="hf-btn-lime" style="height:30px;padding:0 12px;font-size:12px;white-space:nowrap" data-hf-go="pricing">See plans</button>
        </div>
        <div class="hf-gift-sec">Other</div>
        <div class="hf-gift-row">
          <div>
            <b>Kinopyx MCP &amp; CLI</b>
            <small>Generate content with AI agents</small>
          </div>
          <button type="button" class="hf-pill-dark" style="height:30px;padding:0 12px;font-size:12px;white-space:nowrap" data-hf-go="mcp">Try</button>
        </div>
      </div>
      <div class="hf-acct-pop ${HF.acctOpen ? "open" : ""}" id="hfAcctPop">
        <div class="hf-acct-head">
          <b>${esc(user?.name || "Kinopyx Creator")}</b>
          <small>${esc(user?.email || "Local Studio Workspace")}</small>
        </div>
        <div class="hf-acct-cred" style="flex-direction:column;align-items:stretch;gap:2px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span>Credits</span>
            <b data-st-balance>${bal !== null && bal !== undefined ? bal.toLocaleString() : "..."}</b>
          </div>
          <div class="hf-cred-dots" aria-hidden="true">
            ${Array.from({ length: 12 }, (_, i) => {
              const lit = Math.max(1, Math.min(12, Math.round(((bal ?? 120) / 150) * 12)));
              return `<i class="${i < lit ? "on" : ""}"></i>`;
            }).join("")}
          </div>
        </div>
        <button type="button" class="hf-btn-lime" style="width:100%;height:34px;margin-bottom:6px" data-hf-go="pricing">Upgrade</button>
        <button type="button" class="hf-mega-link" data-hf-go="studiolib">${IC.folder}<span>Assets &amp; Library</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="overview">${IC.scissors}<span>ClipStrike Clipper</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="textremove">${IC.eraser}<span>GhostErase GPU NLE</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="settings">${IC.sliders}<span>Settings &amp; API Keys</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="usage">${IC.wave}<span>AI Usage</span></button>
      </div>
      <div class="hf-search-bg ${HF.searchOpen ? "open" : ""}" id="hfSearchBg">
        <div class="hf-search-box" data-hf-search-inner>
          <input type="search" id="hfSearchInp" placeholder="Search studios, models, tools, MCP skills..." value="${esc(HF.searchQ)}">
          <div class="hf-search-res" id="hfSearchRes">${searchResultsHtml(HF.searchQ)}</div>
        </div>
      </div>
      <div class="hf-mob-nav-bg ${HF.mobNavOpen ? "open" : ""}" id="hfMobNavBg" data-hf-act="close-mob-nav">
        <nav class="hf-mob-nav" aria-label="Mobile navigation" data-hf-mob-inner>
          <div class="hf-mob-nav-head">
            <span style="display:inline-flex;align-items:center;gap:8px;font-family:'Archivo',sans-serif;font-weight:700;font-size:15px;color:#FFFFFF">
              <span class="hf-logo-btn" style="width:26px;height:26px;margin:0;border-radius:7px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v16"/><path d="M18 4 9 12l9 8"/></svg></span>
              Kinopyx <small style="color:var(--hf-text-3);font-weight:500;font-size:11px">v0.2.1</small>
            </span>
            <button type="button" class="hf-icon-btn" data-hf-act="close-mob-nav" aria-label="Close menu">${IC.close}</button>
          </div>
          <div class="hf-mob-nav-scroll">
            <div class="hf-mob-nav-grp">Create</div>
            <button type="button" class="hf-mob-nav-link ${curView === "hub" ? "on" : ""}" data-hf-go="hub">${IC.home}<span>Home</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "prism" ? "on" : ""}" data-hf-go="prism">${IC.image}<span>Image Studio</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "cineforge" ? "on" : ""}" data-hf-go="cineforge">${IC.video}<span>Video Studio</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "effects" ? "on" : ""}" data-hf-go="effects">${IC.bolt}<span>Video Effects</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "voxsync" ? "on" : ""}" data-hf-go="voxsync">${IC.mic}<span>Audio Studio</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "kinetic" ? "on" : ""}" data-hf-go="kinetic">${IC.wave}<span>Motion (Genjutsu)</span></button>

            <div class="hf-mob-nav-grp">Tools</div>
            <button type="button" class="hf-mob-nav-link ${curView === "textremove" ? "on" : ""}" data-hf-go="textremove">${IC.eraser}<span>GhostErase (Text Remover)</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "overview" ? "on" : ""}" data-hf-go="overview">${IC.scissors}<span>ClipStrike (Viral Clipper)</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "storyboard" ? "on" : ""}" data-hf-go="storyboard">${IC.layers}<span>Short Drama</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "agentic" ? "on" : ""}" data-hf-go="agentic">${IC.cpu}<span>Supercomputer (Agentic)</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "mcp" ? "on" : ""}" data-hf-go="mcp">${IC.code}<span>MCP Connectors</span></button>

            <div class="hf-mob-nav-grp">Workspace</div>
            <button type="button" class="hf-mob-nav-link ${curView === "studiolib" ? "on" : ""}" data-hf-go="studiolib">${IC.folder}<span>Assets &amp; Vault</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "studios" ? "on" : ""}" data-hf-go="studios">${IC.grid}<span>Studios Directory</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "arena" ? "on" : ""}" data-hf-go="arena">${IC.trophy}<span>Arena</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "community" ? "on" : ""}" data-hf-go="community">${IC.grid}<span>Community</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "contests" ? "on" : ""}" data-hf-go="contests">${IC.trophy}<span>Contests</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "learn" ? "on" : ""}" data-hf-go="learn">${IC.video}<span>Learn</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "pricing" ? "on" : ""}" data-hf-go="pricing">${IC.tag}<span>Pricing</span><span class="hf-badge-top" style="margin-left:auto">25% OFF</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "settings" ? "on" : ""}" data-hf-go="settings">${IC.sliders}<span>Settings</span></button>
            <button type="button" class="hf-mob-nav-link ${curView === "usage" ? "on" : ""}" data-hf-go="usage">${IC.wave}<span>AI Usage</span></button>
          </div>
        </nav>
      </div>
    `;
  }

  const SEARCH_INDEX = [
    { name: "Create Video (Cinema Studio)", sub: "Kling 2.6 Pro, Veo 3.1, Seedance 2.6, Camera Rig", v: "cineforge", ic: "video" },
    { name: "Create Image (Prism)", sub: "FLUX Pro 1.1, Nano Banana 3, 4K Upscale, Inpaint", v: "prism", ic: "image" },
    { name: "Video Effects (12 VFX)", sub: "Crash Zoom, Bullet Time, Earth Zoom, Time Freeze", v: "effects", ic: "bolt" },
    { name: "Audio Studio", sub: "Text to Speech, Voice Change, Translate, SFX", v: "voxsync", ic: "mic" },
    { name: "MCP Connectors & Plugins", sub: "Claude, ChatGPT, Claude Code, Telegram, CLI, Photoshop", v: "mcp", ic: "code" },
    { name: "Agentic Supercomputer", sub: "Autonomous creative chat, Skills, GPU, Ads Studio", v: "agentic", ic: "cpu" },
    { name: "Studios Directory", sub: "Cinema, Anime, Short Drama, Shorts, Ads, Editing Room", v: "studios", ic: "grid" },
    { name: "Model Arena", sub: "Live ELO Leaderboard and blind A vs B voting", v: "arena", ic: "trophy" },
    { name: "ClipStrike AI Clipper", sub: "Paste YouTube/Twitch/Kick links for viral shorts", v: "overview", ic: "scissors" },
    { name: "GhostErase GPU NLE", sub: "ProPainter GPU text and watermark remover", v: "textremove", ic: "eraser" },
    { name: "Short Drama Storyboard", sub: "1 idea to 6-scene short drama with @Cast", v: "storyboard", ic: "layers" },
    { name: "Kinetic Genjutsu Motion", sub: "Motion transfer, Object Swap, Pose Lock", v: "kinetic", ic: "bolt" },
    { name: "Community & Contests", sub: "Open projects, featured creators, prize challenges", v: "community", ic: "trophy" },
    { name: "Learn Academy", sub: "Structured cinema and AI video lessons", v: "learn", ic: "video" },
    { name: "Pricing & Rollover Credits", sub: "Individual & Business plans, 30s calculator, BYOK", v: "pricing", ic: "bolt" },
  ];

  function searchResultsHtml(q) {
    const s = (q || "").trim().toLowerCase();
    const list = s ? SEARCH_INDEX.filter(x => (x.name + " " + x.sub).toLowerCase().includes(s)) : SEARCH_INDEX.slice(0, 9);
    if (!list.length) return `<div style="padding:20px;text-align:center;font-size:13px;color:var(--hf-text-3)">No results for "${esc(q)}"</div>`;
    return list.map(x => `
      <button type="button" class="hf-mega-link" style="height:46px" data-hf-go="${x.v}">
        ${IC[x.ic] || IC.bolt}
        <div><div style="font-size:13.5px;color:#FFFFFF">${esc(x.name)}</div><div style="font-size:11.5px;color:var(--hf-text-3)">${esc(x.sub)}</div></div>
      </button>`).join("");
  }

  // =========================================================================
  // 2. REBUILT HIGGSFIELD HOME PAGE (Zero Slop)
  // =========================================================================
  function hfFooterHtml() {
    return `<footer class="hf-footer">
      <div class="hf-footer-in">
        <div class="hf-footer-top">
          <div>
            <h4>AI-native creative suite</h4>
            <p style="font-size:13px;color:#525866;margin:0;max-width:260px">Cinema video, 35mm stills, audio, MCP connectors, viral clipping, and ProPainter GPU cleanup in one workspace.</p>
          </div>
          <div class="hf-footer-col">
            <b>Create</b>
            <button type="button" data-hf-go="cineforge">Create Video</button>
            <button type="button" data-hf-go="prism">Create Image</button>
            <button type="button" data-hf-go="effects">Video Effects</button>
            <button type="button" data-hf-go="voxsync">Audio &amp; Voice</button>
            <button type="button" data-hf-go="kinetic">Genjutsu Motion</button>
          </div>
          <div class="hf-footer-col">
            <b>Studios</b>
            <button type="button" data-hf-go="studios">All Studios</button>
            <button type="button" data-hf-go="storyboard">Short Drama</button>
            <button type="button" data-hf-go="overview">ClipStrike Clipper</button>
            <button type="button" data-hf-go="textremove">GhostErase NLE</button>
            <button type="button" data-hf-go="agentic">Supercomputer</button>
          </div>
          <div class="hf-footer-col">
            <b>Platform</b>
            <button type="button" data-hf-go="mcp">MCP Connectors</button>
            <button type="button" data-hf-go="arena">Model Arena</button>
            <button type="button" data-hf-go="community">Community</button>
            <button type="button" data-hf-go="contests">Contests</button>
            <button type="button" data-hf-go="learn">Academy</button>
          </div>
          <div class="hf-footer-col">
            <b>Account &amp; Legal</b>
            <button type="button" data-hf-go="pricing">Pricing &amp; Plans</button>
            <button type="button" data-hf-go="settings">Settings &amp; BYOK</button>
            <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>
            <a href="/terms" target="_blank" rel="noopener">Terms of Service</a>
            <a href="/acceptable-use" target="_blank" rel="noopener">Acceptable Use</a>
          </div>
        </div>
        <div class="hf-footer-bot">
          <span>Kinopyx Creative Suite v0.2.1 · Honest rollover credits &amp; 100% auto-refund</span>
          <span>kinopyx.ai</span>
        </div>
      </div>
    </footer>`;
  }

  function renderHfHome() {
    const launches = [
      { title: "Kinopyx Cinema Studio 4.0", sub: "35mm film optics, camera rig presets, and multi-model shot continuity", badge: "New", img: "/assets/demos/hero_cinema.png", v: "cineforge" },
      { title: "Anime Sakuga Studio", sub: "High-framerate stylized action frames with locked character continuity", badge: "New", img: "/assets/demos/studio_anime.jpg", v: "cineforge" },
      { title: "Kinopyx MCP & GPU Cloud", sub: "Generate videos, stills, and edits directly inside Claude, ChatGPT & CLI", badge: "API", bkind: "blue", img: "/assets/demos/studio_mcp.jpg", v: "mcp" },
      { title: "GhostErase Editing Room", sub: "ProPainter GPU + NPU frame-accurate text and watermark removal NLE", badge: "GPU", bkind: "blue", img: "/assets/demos/studio_editroom.jpg", v: "textremove" },
      { title: "Seed Audio 1.5 + Voice Lab", sub: "Multi-voice dialogue, language dubbing, and isolated cinematic foley", badge: "Top", bkind: "top", img: "/assets/demos/studio_audio.jpg", v: "voxsync" },
    ];
    const quickTiles = [
      { name: "Seedance 2.6", sub: "Flagship cinema physics", badge: "New", bkind: "new", ic: "video", v: "cineforge" },
      { name: "FLUX Pro 1.1", sub: "35mm photoreal stills", badge: "4K", bkind: "blue", ic: "image", v: "prism" },
      { name: "Video Effects", sub: "12 cinema VFX presets", badge: "New", bkind: "new", ic: "bolt", v: "effects" },
      { name: "Kinopyx MCP", sub: "Claude, ChatGPT & CLI", badge: "API", bkind: "blue", ic: "code", v: "mcp" },
      { name: "ClipStrike", sub: "AI viral short clipper", badge: "Top", bkind: "top", ic: "scissors", v: "overview" },
      { name: "GhostErase", sub: "ProPainter GPU cleanup", badge: "GPU", bkind: "blue", ic: "eraser", v: "textremove" },
    ];
    const shelf916 = [
      { title: "Crash Zoom", sub: "Action VFX", img: "/assets/demos/tpl_neon_sprint.png", v: "effects" },
      { title: "Bullet Time", sub: "180° Orbit", img: "/assets/demos/tpl_bullet_car.png", v: "effects" },
      { title: "Streetwear Transfer", sub: "Genjutsu", img: "/assets/demos/tpl_dance_transfer.png", v: "kinetic" },
      { title: "Midnight Diner", sub: "Short Drama", img: "/assets/demos/tpl_drama_betrayal.png", v: "storyboard" },
      { title: "35mm Portrait", sub: "Prism Stills", img: "/assets/demos/tpl_portrait_still.png", v: "prism" },
      { title: "Obsidian Reveal", sub: "Ads Studio", img: "/assets/demos/tpl_luxury_perfume.png", v: "cineforge" },
    ];
    const commCards = [
      { title: "Neon Rooftop Chase", user: "@kenji_dir", av: "KD", views: "48.2K", img: "/assets/demos/tpl_neon_sprint.png", v: "cineforge" },
      { title: "Obsidian Commercial Reveal", user: "@atelier_vfx", av: "AV", views: "31.9K", img: "/assets/demos/tpl_luxury_perfume.png", v: "cineforge" },
      { title: "Midnight Diner Episode 1", user: "@aria_films", av: "AF", views: "27.4K", img: "/assets/demos/tpl_drama_betrayal.png", v: "storyboard" },
      { title: "Hypercar Desert Drift", user: "@frame_zero", av: "FZ", views: "64.1K", img: "/assets/demos/tpl_bullet_car.png", v: "effects" },
      { title: "Editorial Coastal 35mm", user: "@mira_stills", av: "MS", views: "19.8K", img: "/assets/demos/tpl_portrait_still.png", v: "prism" },
      { title: "Brutalist Atrium Dance", user: "@kinetic_lab", av: "KL", views: "42.5K", img: "/assets/demos/tpl_dance_transfer.png", v: "kinetic" },
      { title: "Anamorphic Stage Test", user: "@studio_k", av: "SK", views: "15.2K", img: "/assets/demos/hero_cinema.png", v: "cineforge" },
      { title: "Rainy Diner Clean Plate", user: "@nle_pro", av: "NP", views: "22.6K", img: "/assets/demos/cast_diner.png", v: "textremove" },
    ];

    return `
      <div class="hf-home">
        <section>
          <div class="hf-launch-rail">
            ${launches.map(l => `
              <button type="button" class="hf-launch-slide" data-hf-go="${l.v}">
                <img src="${l.img}" alt="${esc(l.title)}" loading="lazy">
                <div class="hf-launch-ov">
                  <div>${badgeHtml(l.bkind || "new", l.badge)}</div>
                  <div>
                    <h3>${esc(l.title)}</h3>
                    <p>${esc(l.sub)}</p>
                  </div>
                </div>
              </button>`).join("")}
          </div>
        </section>

        <section class="hf-split-top">
          <div class="hf-promo-card">
            <div>
              <span class="hf-promo-badge">Rollover Credits</span>
              <h2>Create cinema video, stills &amp; viral clips</h2>
              <p>Switch between Kling, Veo 3.1, Seedance, FLUX Pro, MCP agents, ClipStrike, and GhostErase with zero credit wipeouts.</p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button type="button" class="hf-btn-lime" data-hf-go="cineforge">Start Creating</button>
              <button type="button" class="hf-pill-dark" style="height:40px;padding:0 16px" data-hf-go="pricing">View Plans</button>
            </div>
          </div>
          <div class="hf-quick-grid">
            ${quickTiles.map(t => `
              <button type="button" class="hf-quick-tile" data-hf-go="${t.v}">
                <div class="hf-qt-top">
                  <span class="hf-qt-ic">${IC[t.ic]}</span>
                  ${badgeHtml(t.bkind, t.badge)}
                </div>
                <div>
                  <b>${esc(t.name)}</b>
                  <small>${esc(t.sub)}</small>
                </div>
              </button>`).join("")}
          </div>
        </section>

        <section>
          <div class="hf-sec-head">
            <div><h2>Trending Effects &amp; Studios</h2><p>Click any vertical look to load its exact camera path and VFX preset</p></div>
            <button type="button" class="hf-see-all" data-hf-go="effects">See all</button>
          </div>
          <div class="hf-shelf-916">
            ${shelf916.map(c => `
              <button type="button" class="hf-card-916" data-hf-go="${c.v}">
                <img src="${c.img}" alt="${esc(c.title)}" loading="lazy">
                <div class="hf-card-916-ov">
                  <span class="hf-badge-new" style="width:fit-content">9:16</span>
                  <div><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></div>
                </div>
              </button>`).join("")}
          </div>
        </section>

        <section>
          <div class="hf-sec-head">
            <div><h2>Featured Studios</h2><p>Asymmetric Bento showcase across cinema, ads, architecture, audio, and GPU cleanup</p></div>
            <button type="button" class="hf-see-all" data-hf-go="studios">All Studios</button>
          </div>
          <div class="hf-bento">
            <button type="button" class="hf-bento-card span-2" data-hf-go="cineforge">
              <img src="/assets/demos/studio_ads.jpg" alt="Ads & Commercial Studio" loading="lazy">
              <div class="hf-bento-ov">
                <span class="hf-badge-new" style="width:fit-content">Ads Studio</span>
                <div><b>Commercial Product Direction</b><small>Direct 4K luxury packshots, slow-motion macro reveals, and multi-angle ad variants.</small></div>
              </div>
            </button>
            <button type="button" class="hf-bento-card" data-hf-go="prism">
              <img src="/assets/demos/studio_property.jpg" alt="Property Studio" loading="lazy">
              <div class="hf-bento-ov">
                <span class="hf-badge-blue" style="width:fit-content">Property</span>
                <div><b>Architectural Twilight</b><small>35mm exterior &amp; interior staging</small></div>
              </div>
            </button>
            <button type="button" class="hf-bento-card" data-hf-go="voxsync">
              <img src="/assets/demos/studio_audio.jpg" alt="Audio Studio" loading="lazy">
              <div class="hf-bento-ov">
                <span class="hf-badge-new" style="width:fit-content">Seed Audio 1.5</span>
                <div><b>Voice, Dubbing &amp; SFX</b><small>Isolated speech &amp; foley stems</small></div>
              </div>
            </button>
            <button type="button" class="hf-bento-card" data-hf-go="mcp">
              <img src="/assets/demos/studio_mcp.jpg" alt="MCP Connectors" loading="lazy">
              <div class="hf-bento-ov">
                <span class="hf-badge-blue" style="width:fit-content">MCP + CLI</span>
                <div><b>Claude &amp; ChatGPT Agents</b><small>Render from any coding agent</small></div>
              </div>
            </button>
            <button type="button" class="hf-bento-card" data-hf-go="textremove">
              <img src="/assets/demos/studio_editroom.jpg" alt="Editing Room" loading="lazy">
              <div class="hf-bento-ov">
                <span class="hf-badge-top" style="width:fit-content">GPU NLE</span>
                <div><b>GhostErase Editing Room</b><small>ProPainter watermark &amp; text cleanup</small></div>
              </div>
            </button>
          </div>
        </section>

        <section>
          <div class="hf-sec-head">
            <div><h2>Explore Community Projects</h2><p>Recent shots, stills, and remixes built by creators on Kinopyx</p></div>
            <button type="button" class="hf-see-all" data-hf-go="community">View Community</button>
          </div>
          <div class="hf-grid-4">
            ${commCards.map(c => `
              <button type="button" class="hf-comm-card" data-hf-go="${c.v}">
                <div class="hf-comm-vis"><img src="${c.img}" alt="${esc(c.title)}" loading="lazy"></div>
                <div class="hf-comm-meta">
                  <div class="hf-comm-user">
                    <span class="hf-comm-av">${c.av}</span>
                    <b>${esc(c.title)}</b>
                  </div>
                  <span class="hf-comm-views">${c.views}</span>
                </div>
              </button>`).join("")}
          </div>
        </section>
      </div>
      ${hfFooterHtml()}
    `;
  }

  // =========================================================================
  // 3. REBUILT IMAGE PAGE (Bottom-Docked 880px Floating Composer)
  // =========================================================================
  function renderHfImage(gensHtml) {
    const models = [
      { id: "flux-pro-1.1", name: "FLUX Pro 1.1", cr: 4 },
      { id: "nano-banana-pro", name: "Nano Banana 3", cr: 5 },
      { id: "ideogram-3", name: "Ideogram 3", cr: 4 },
      { id: "gpt-image-1", name: "GPT Image 1", cr: 6 },
    ];
    const m = models.find(x => x.id === HF.imgModel) || models[0];
    const resMult = HF.imgRes === "4K" ? 1.5 : HF.imgRes === "2K" ? 1.25 : 1;
    const cost = Math.max(1, Math.round(m.cr * resMult) * HF.imgBatch);

    return `<div class="hf-img-stage">
      <div>
        <div class="hf-sec-head" style="margin-bottom:12px">
          <div>
            <h2>Image Studio</h2>
            <p>Photoreal 35mm stills, inpaint edits, and 4K mastering</p>
          </div>
          <div class="hf-pills">
            ${[["create", "Create Image"], ["edit", "Edit / Inpaint"], ["upscale", "Upscale 4K"]].map(([k, l]) =>
              `<button type="button" class="hf-pill-tab ${HF.imgMode === k ? "on" : ""}" data-hf-set="imgMode" data-val="${k}">${l}</button>`
            ).join("")}
          </div>
        </div>
        ${gensHtml || `
          <div class="hf-img-hero">
            <h1>Start creating with Kinopyx Soul Cinema</h1>
            <p>Describe any frame below. Switch models, aspect ratios, 1K-4K resolution, and 1x-4x batch size from the floating dock.</p>
          </div>`}
      </div>

      <div class="hf-dock-composer">
        <div class="hf-dock-left">
          <textarea id="hfImgPrompt" placeholder="Describe the scene you imagine...">${esc(HF.imgPrompt)}</textarea>
          <div class="hf-dock-pills">
            ${models.map(x => `<button type="button" class="hf-dock-pill ${HF.imgModel === x.id ? "on" : ""}" data-hf-set="imgModel" data-val="${x.id}">${esc(x.name)}</button>`).join("")}
            <span style="width:1px;height:18px;background:var(--hf-line);margin:0 2px"></span>
            ${["3:4", "16:9", "9:16", "1:1"].map(a => `<button type="button" class="hf-dock-pill ${HF.imgAspect === a ? "on" : ""}" data-hf-set="imgAspect" data-val="${a}">${a}</button>`).join("")}
            <span style="width:1px;height:18px;background:var(--hf-line);margin:0 2px"></span>
            ${["1K", "2K", "4K"].map(r => `<button type="button" class="hf-dock-pill ${HF.imgRes === r ? "on" : ""}" data-hf-set="imgRes" data-val="${r}">${r}</button>`).join("")}
            ${[1, 2, 4].map(b => `<button type="button" class="hf-dock-pill ${HF.imgBatch === b ? "on" : ""}" data-hf-set="imgBatch" data-val="${b}">${b}x</button>`).join("")}
          </div>
        </div>
        <button type="button" class="hf-dock-gen" data-hf-act="gen-img">
          <span>Generate</span>
          <small>${cost} cr</small>
        </button>
      </div>
    </div>`;
  }

  // =========================================================================
  // 4. REBUILT AUDIO STUDIO (380px Left Sidebar + 4 Underline Tabs)
  // =========================================================================
  function renderHfAudio(gensHtml) {
    const tabs = [["tts", "Text to Speech"], ["voice", "Voice Change"], ["translate", "Translate"], ["sfx", "SFX"]];
    const models = ["Seed Audio 1.5", "Eleven v4", "Eleven v4 Turbo", "Qwen Audio 3.0", "MiniMax Speech 2.8 HD"];
    return `<div class="hf-audio-wrap">
      <aside class="hf-audio-side">
        <div class="hf-utabs" role="tablist">
          ${tabs.map(([k, l]) => `<button type="button" class="hf-utab ${HF.audioTab === k ? "on" : ""}" data-hf-set="audioTab" data-val="${k}">${l}</button>`).join("")}
        </div>
        <div class="st-field">
          <label><span>${HF.audioTab === "tts" ? "Upload Voice Reference (Optional)" : HF.audioTab === "sfx" ? "Upload Video (Up to 10 min)" : "Upload Source Clip"}</span></label>
          <div class="kx-drop-slot" style="height:84px">
            <span class="kx-drop-plus">+</span>
            <b>Drop audio or video file</b>
            <small>MP3, WAV, MP4 up to 200 MB</small>
          </div>
        </div>
        <div class="st-field">
          <label><span>${HF.audioTab === "sfx" ? "Sound Effects & Ambience Prompt" : HF.audioTab === "translate" ? "Target Language & Notes" : "Dialogue Script"}</span></label>
          <textarea class="st-textarea" id="hfAudioScript" placeholder="${HF.audioTab === "sfx" ? "Heavy rain on neon asphalt, distant siren, crisp footsteps..." : "Write character dialogue, pacing notes, or narration..."}">${esc(HF.audioScript)}</textarea>
        </div>
        <div class="st-field">
          <label><span>Audio Model</span></label>
          <select class="st-select" id="hfAudioModel">
            ${models.map(m => `<option value="${esc(m)}" ${HF.audioModel === m ? "selected" : ""}>${esc(m)}</option>`).join("")}
          </select>
        </div>
        <button type="button" class="hf-btn-lime" style="width:100%;height:44px;margin-top:auto" data-hf-act="gen-audio">
          Generate Audio · 6 cr
        </button>
      </aside>
      <section class="hf-audio-main">
        <div class="hf-sec-head" style="margin:0">
          <div class="hf-utabs" style="border:0">
            <button type="button" class="hf-utab ${HF.audioRightTab === "history" ? "on" : ""}" data-hf-set="audioRightTab" data-val="history">History</button>
            <button type="button" class="hf-utab ${HF.audioRightTab === "guide" ? "on" : ""}" data-hf-set="audioRightTab" data-val="guide">How it works</button>
          </div>
          <span class="hf-badge-new">Seed Audio 1.5 Ready</span>
        </div>
        ${HF.audioRightTab === "guide" || !gensHtml ? `
          <div class="hf-grid-3" style="grid-template-columns:repeat(2,minmax(0,1fr))">
            <div class="hf-mcp-card">
              <b style="font-size:15px">1. Multi-Voice Dialogue &amp; Dubbing</b>
              <p style="font-size:13px;color:var(--hf-text-2);margin:0">Clone any reference voice, switch languages with lip-synced timing, or layer cinematic foley stems separately.</p>
            </div>
            <div class="hf-mcp-card">
              <b style="font-size:15px">2. Studio Mastering</b>
              <p style="font-size:13px;color:var(--hf-text-2);margin:0">Export clean WAV or synced MP4 directly into Cinema Studio, ClipStrike, or Adobe Premiere Pro via MCP.</p>
            </div>
          </div>` : gensHtml}
      </section>
    </div>`;
  }

  // =========================================================================
  // 5. MCP CONNECTORS & PLUGINS PAGE
  // =========================================================================
  const MCP_SKILLS = [
    { name: "Commercial Product Reveal", cat: "Marketing & UGC", prompt: "Use Kinopyx Cinema Studio to create a 5s 16:9 obsidian glass product reveal with 360 orbit and macro droplets." },
    { name: "Viral Stream Clipper", cat: "Motion design", prompt: "Run ClipStrike on this YouTube URL, find top 5 high-retention hooks, reframe to 9:16 with captions." },
    { name: "Watermark & Caption Clean", cat: "Cinematic", prompt: "Open GhostErase on the latest export, auto-detect burned-in subtitles, and inpaint cleanly with ProPainter GPU." },
    { name: "6-Shot Short Drama", cat: "Cinematic", prompt: "Generate a 6-shot cyberpunk short drama storyboard starring @Kai and @Aria with locked 35mm anamorphic lighting." },
  ];

  function mcpSkillsHtml(query) {
    const q = (query || "").trim().toLowerCase();
    const filt = q ? MCP_SKILLS.filter(s => (s.name + " " + s.prompt + " " + s.cat).toLowerCase().includes(q)) : MCP_SKILLS;
    if (!filt.length) return `<div style="grid-column:1/-1;padding:24px;text-align:center;color:var(--hf-text-3);font-size:13px">No skills match "${esc(query)}"</div>`;
    return filt.map(s => `
      <div class="hf-mcp-card" style="padding:16px;gap:10px;justify-content:space-between">
        <div>
          <span class="st-chip">${esc(s.cat)}</span>
          <b style="display:block;font-size:14px;margin-top:8px">${esc(s.name)}</b>
          <p style="font-size:12px;color:var(--hf-text-2);margin:6px 0 0;line-height:1.45">${esc(s.prompt)}</p>
        </div>
        <button type="button" class="hf-pill-dark" style="width:100%;justify-content:center" data-hf-copy="${esc(s.prompt)}">${IC.copy}<span>Copy prompt</span></button>
      </div>`).join("");
  }

  function renderHfMcp() {
    const tabs = [["claude", "Claude"], ["chatgpt", "ChatGPT"], ["claudecode", "Claude Code"], ["telegram", "Telegram"], ["cli", "CLI"], ["plugins", "Plugins"]];
    const cmdMap = {
      claude: "https://mcp.kinopyx.ai/mcp",
      chatgpt: "https://mcp.kinopyx.ai/mcp",
      claudecode: "claude mcp add kinopyx https://mcp.kinopyx.ai/mcp",
      telegram: "https://t.me/KinopyxStudioBot",
      cli: "npm i -g @kinopyx/cli && kinopyx login",
      plugins: "npx @kinopyx/plugins install",
    };
    const titleMap = {
      claude: "Generate images & videos inside Claude",
      chatgpt: "Direct Kinopyx shots inside ChatGPT",
      claudecode: "Ship video & image pipelines from Claude Code",
      telegram: "Render cinema shots straight from Telegram",
      cli: "Automate renders from the Kinopyx CLI",
      plugins: "Native plugins for Adobe, Figma & Blender",
    };
    const plugins = [
      { ic: "Ps", name: "Adobe Photoshop", desc: "Inpaint, relight, and generate 4K cinema layers directly on your canvas." },
      { ic: "Ae", name: "Adobe After Effects", desc: "Send comp frames to Kinopyx VFX and pull back clean motion passes." },
      { ic: "Pr", name: "Adobe Premiere Pro", desc: "Run GhostErase text removal and ClipStrike cuts inside your timeline." },
      { ic: "DR", name: "DaVinci Resolve", desc: "Generate B-roll extensions and clean plates without leaving Resolve." },
      { ic: "Fg", name: "Figma", desc: "Generate photoreal campaign photography directly into design frames." },
      { ic: "Bl", name: "Blender", desc: "Turn greybox 3D viewport renders into 35mm cinema shots." },
      { ic: "Mc", name: "Minecraft", desc: "Transform builds into cinematic animated trailers." },
    ];
    const cmd = cmdMap[HF.mcpTab] || cmdMap.claude;

    return `<div class="hf-page">
      <div class="hf-utabs" role="tablist">
        ${tabs.map(([k, l]) => `<button type="button" class="hf-utab ${HF.mcpTab === k ? "on" : ""}" data-hf-set="mcpTab" data-val="${k}">${l}</button>`).join("")}
      </div>

      <section class="hf-mcp-hero">
        <div class="hf-mcp-card">
          <h1>${esc(titleMap[HF.mcpTab] || titleMap.claude)}</h1>
          <div class="hf-step-row"><span class="hf-step-num">1</span><span>Copy the Kinopyx MCP endpoint or CLI install command below.</span></div>
          <div class="hf-code-bar">
            <code>${esc(cmd)}</code>
            <button type="button" class="hf-pill-dark" style="height:28px;padding:0 10px" data-hf-copy="${esc(cmd)}">${IC.copy}<span>Copy</span></button>
          </div>
          <div class="hf-step-row"><span class="hf-step-num">2</span><span>Authorize with your Kinopyx API key from Settings &amp; BYOK Vault.</span></div>
          <div class="hf-step-row"><span class="hf-step-num">3</span><span>Ask your agent to generate videos, stills, audio, or run GhostErase cleanup.</span></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px">
            <button type="button" class="hf-btn-white" data-hf-copy="${esc(cmd)}">Copy Connector URL</button>
            <button type="button" class="hf-pill-dark" style="height:40px;padding:0 16px" data-hf-go="pricing">Get API Key</button>
          </div>
        </div>
        <div class="hf-mcp-card" style="justify-content:space-between;background:#111316">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span class="hf-badge-blue">Live MCP Session</span>
            <span style="font-size:12px;color:var(--hf-text-3)">mcp.kinopyx.ai/mcp</span>
          </div>
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;line-height:1.65;color:#D4D8DF;background:#0B0C0E;padding:16px;border-radius:12px;border:1px solid var(--hf-line)">
            <div style="color:var(--hf-text-3)"># Prompt in ${esc(HF.mcpTab)}</div>
            <div>&gt; Generate a 5s 4K anamorphic tracking shot of a neon rain courier in Tokyo with Kling 2.6 Pro</div>
            <div style="color:var(--hf-lime);margin-top:10px">✓ Tool called: kinopyx.generate_video (20 cr)</div>
            <div style="color:#9CA3AF">✓ Render complete · saved to Assets Library</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="st-chip">generate_video</span>
            <span class="st-chip">generate_image</span>
            <span class="st-chip">apply_vfx</span>
            <span class="st-chip">ghosterase_clean</span>
            <span class="st-chip">clipstrike_cut</span>
          </div>
        </div>
      </section>

      <section>
        <div class="hf-sec-head"><div><h2>Creative Suite Plugins</h2><p>Direct bridges for desktop editors and 3D tools</p></div></div>
        <div class="hf-grid-4">
          ${plugins.map(p => `
            <div class="hf-mcp-card" style="padding:18px;gap:10px">
              <div style="display:flex;align-items:center;gap:10px">
                <span class="hf-qt-ic" style="font-weight:700;font-size:13px">${p.ic}</span>
                <b style="font-size:14px">${esc(p.name)}</b>
              </div>
              <p style="font-size:12.5px;color:var(--hf-text-2);margin:0;line-height:1.45">${esc(p.desc)}</p>
            </div>`).join("")}
        </div>
      </section>

      <section>
        <div class="hf-sec-head">
          <div><h2>Explore MCP Skills</h2><p>Copy ready-to-run agent prompts into Claude, ChatGPT, or Cursor</p></div>
          <input class="st-input" style="max-width:260px;height:34px" type="search" id="hfMcpSearch" placeholder="Search skills" value="${esc(HF.mcpSearch)}">
        </div>
        <div class="hf-grid-4" id="hfMcpSkillsGrid">
          ${mcpSkillsHtml(HF.mcpSearch)}
        </div>
      </section>
    </div>`;
  }

  // =========================================================================
  // 6. AGENTIC SUPERCOMPUTER PAGE
  // =========================================================================
  function renderHfAgentic() {
    const cats = ["All", "Marketing", "Short Drama", "Shorts", "Apps", "Games"];
    const cards = [
      { title: "Cloud Computer with GPU", cat: "Apps", sub: "Run ProPainter GPU, batch renders, and custom FFmpeg pipelines.", img: "/assets/demos/tpl_bullet_car.png", v: "textremove" },
      { title: "Ad Multiplier", cat: "Marketing", sub: "Generate 12 hook variations and aspect ratios from 1 product URL.", img: "/assets/demos/tpl_luxury_perfume.png", v: "cineforge" },
      { title: "Short Drama Director", cat: "Short Drama", sub: "Write scripts, lock @Characters, and render 6-scene episodes.", img: "/assets/demos/tpl_drama_betrayal.png", v: "storyboard" },
      { title: "Shorts Studio Factory", cat: "Shorts", sub: "Auto-clip long streams with ClipStrike and clean captions with GhostErase.", img: "/assets/demos/tpl_dance_transfer.png", v: "overview" },
      { title: "Faceless Channel Engine", cat: "Marketing", sub: "Voiceover + 35mm B-roll + synced subtitles from one brief.", img: "/assets/demos/tpl_neon_sprint.png", v: "voxsync" },
      { title: "Playable Trailer Builder", cat: "Games", sub: "Turn gameplay captures into 4K cinematic hype trailers.", img: "/assets/demos/hero_cinema.png", v: "effects" },
    ];
    const shown = HF.agentCat === "All" ? cards : cards.filter(c => c.cat === HF.agentCat);

    return `<div class="hf-agent-shell">
      <aside class="hf-agent-side">
        <div style="padding:6px 8px 12px;font-weight:600;font-size:14px;display:flex;align-items:center;justify-content:space-between">
          <span>Supercomputer</span>
          <span class="hf-badge-new">Agent</span>
        </div>
        <button type="button" class="hf-mega-link" data-hf-act="agent-new">${IC.plus}<span>New chat</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="studiolib">${IC.folder}<span>Projects</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="mcp">${IC.bolt}<span>Skills</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="studios">${IC.grid}<span>Tools</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="mcp">${IC.code}<span>Connectors</span></button>
        <button type="button" class="hf-mega-link" data-hf-go="textremove">${IC.cpu}<span>Deploy GPU</span></button>
        <div class="hf-mega-div" style="margin:10px 0"></div>
        <div class="hf-mega-col-title">Recent chats</div>
        ${HF.agentChats.map(c => `<button type="button" class="hf-mega-link" style="font-size:12.5px;color:var(--hf-text-2)" data-hf-act="agent-load" data-val="${esc(c.title)}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.title)}</span></button>`).join("")}
      </aside>
      <section class="hf-agent-main">
        <div class="hf-agent-hero">
          <span class="hf-logo-btn" style="width:40px;height:40px;border-radius:12px;cursor:default">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v16"/><path d="M18 4 9 12l9 8"/></svg>
          </span>
          <h1>What are we creating today?</h1>
          <div class="hf-agent-box">
            <textarea id="hfAgentPrompt" placeholder="Brief the agent: create a 30s luxury perfume ad, clip a Twitch VOD, or build a 6-shot short drama...">${esc(HF.agentPrompt)}</textarea>
            <div class="hf-agent-foot">
              <div class="hf-dock-pills">
                <button type="button" class="hf-dock-pill" data-hf-go="mcp">Skills</button>
                <button type="button" class="hf-dock-pill" data-hf-go="mcp">Connectors</button>
                <button type="button" class="hf-dock-pill ${HF.agentAskFirst ? "on" : ""}" data-hf-act="agent-toggle-ask">${HF.agentAskFirst ? "Ask before generating" : "Auto-execute"}</button>
              </div>
              <button type="button" class="hf-btn-lime" style="width:36px;height:36px;padding:0;border-radius:10px" data-hf-act="agent-send" aria-label="Send">${IC.send}</button>
            </div>
          </div>
        </div>

        ${HF.agentMsgs.length ? `
          <div style="display:flex;flex-direction:column;gap:10px;width:min(740px,100%);margin:0 auto">
            ${HF.agentMsgs.map(m => `
              <div class="hf-mcp-card" style="padding:14px 16px;gap:8px;background:${m.role === "user" ? "#1C1F24" : "#141619"}">
                <small style="color:var(--hf-text-3);font-weight:600">${m.role === "user" ? "You" : "Kinopyx Supercomputer"}</small>
                <div style="font-size:13.5px;line-height:1.5;color:#E5E7EB">${esc(m.text)}</div>
                ${m.action ? `<div><button type="button" class="hf-btn-lime" style="height:32px;font-size:12.5px" data-hf-go="${m.action.v}">${esc(m.action.label)}</button></div>` : ""}
              </div>`).join("")}
          </div>` : ""}

        <div>
          <div class="hf-sec-head">
            <div class="hf-pills">
              ${cats.map(c => `<button type="button" class="hf-pill-tab ${HF.agentCat === c ? "on" : ""}" data-hf-set="agentCat" data-val="${c}">${c}</button>`).join("")}
            </div>
          </div>
          <div class="hf-grid-3">
            ${shown.map(c => `
              <button type="button" class="hf-feat-card" data-hf-go="${c.v}">
                <img src="${c.img}" alt="${esc(c.title)}" loading="lazy">
                <div class="hf-feat-body"><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></div>
              </button>`).join("")}
          </div>
        </div>
      </section>
    </div>`;
  }

  // =========================================================================
  // 7. STUDIOS DIRECTORY, COMMUNITY, CONTESTS, ARENA & LEARN
  // =========================================================================
  function renderHfStudios() {
    const items = [
      { name: "Cinema Studio", title: "CINEMA STUDIO", sub: "Multi-model video + 35mm camera rigs", img: "/assets/demos/hero_cinema.png", v: "cineforge" },
      { name: "Anime Studio", title: "ANIME STUDIO", sub: "Stylized sakuga motion and frames", img: "/assets/demos/studio_anime.jpg", v: "cineforge", isNew: true },
      { name: "Short Drama", title: "SHORT DRAMA", sub: "1 idea to 6-scene storyboards", img: "/assets/demos/tpl_drama_betrayal.png", v: "storyboard" },
      { name: "Shorts Studio", title: "SHORTS STUDIO", sub: "ClipStrike AI viral vertical clipper", img: "/assets/demos/tpl_dance_transfer.png", v: "overview" },
      { name: "Ads Studio", title: "ADS STUDIO", sub: "High-converting product commercials", img: "/assets/demos/studio_ads.jpg", v: "cineforge" },
      { name: "Marketing Studio", title: "MARKETING", sub: "Autonomous campaign kits & variants", img: "/assets/demos/tpl_luxury_perfume.png", v: "agentic" },
      { name: "Musical Cards", title: "MUSICAL CARDS", sub: "Synced vocal & music video loops", img: "/assets/demos/studio_audio.jpg", v: "voxsync" },
      { name: "Editing Room", title: "EDITING ROOM", sub: "GhostErase ProPainter GPU NLE", img: "/assets/demos/studio_editroom.jpg", v: "textremove" },
      { name: "Property Studio", title: "PROPERTY", sub: "Architectural flythroughs & staging", img: "/assets/demos/studio_property.jpg", v: "prism", isNew: true },
      { name: "Content Factory", title: "CONTENT FACTORY", sub: "Batch agentic production pipelines", img: "/assets/demos/studio_mcp.jpg", v: "agentic" },
      { name: "Faceless Studio", title: "FACELESS", sub: "Script, voiceover, and 9:16 B-roll", img: "/assets/demos/cast_kai.png", v: "voxsync" },
      { name: "Video Effects", title: "12 VFX SUITE", sub: "Crash Zoom, Bullet Time & Time Freeze", img: "/assets/demos/tpl_bullet_car.png", v: "effects" },
    ];
    return `<div class="hf-page">
      <div class="hf-sec-head" style="margin:0">
        <div><h2 style="font-size:26px">Studios</h2><p>Twelve specialized creative workflows connected by one credit balance</p></div>
      </div>
      <div class="hf-grid-4">
        ${items.map(s => `
          <button type="button" class="hf-feat-card" data-hf-go="${s.v}">
            <div class="hf-mega-thumb" style="border:0;border-radius:0">
              <img src="${s.img}" alt="${esc(s.name)}" loading="lazy">
              ${s.isNew ? `<span class="hf-mega-thumb-badge">New</span>` : ""}
              <div class="hf-mega-thumb-label">${s.title}</div>
            </div>
            <div class="hf-feat-body"><b>${esc(s.name)}</b><small>${esc(s.sub)}</small></div>
          </button>`).join("")}
      </div>
    </div>`;
  }

  function renderHfCommunity() {
    const creators = [
      { name: "Kenji Sato", handle: "@kenji_dir", role: "Action & FPV", av: "KS" },
      { name: "Atelier VFX", handle: "@atelier_vfx", role: "Commercials", av: "AV" },
      { name: "Aria Morales", handle: "@aria_films", role: "Short Drama", av: "AM" },
      { name: "Frame Zero", handle: "@frame_zero", role: "Automotive", av: "FZ" },
      { name: "Mira Chen", handle: "@mira_stills", role: "35mm Portraits", av: "MC" },
    ];
    const projects = [
      { title: "Neon Rooftop Chase", user: "@kenji_dir", av: "KS", views: "48.2K", img: "/assets/demos/tpl_neon_sprint.png", v: "cineforge" },
      { title: "Obsidian Commercial Reveal", user: "@atelier_vfx", av: "AV", views: "31.9K", img: "/assets/demos/tpl_luxury_perfume.png", v: "cineforge" },
      { title: "Midnight Diner Episode 1", user: "@aria_films", av: "AM", views: "27.4K", img: "/assets/demos/tpl_drama_betrayal.png", v: "storyboard" },
      { title: "Hypercar Bullet Time", user: "@frame_zero", av: "FZ", views: "64.1K", img: "/assets/demos/tpl_bullet_car.png", v: "effects" },
      { title: "Golden Hour 35mm Editorial", user: "@mira_stills", av: "MC", views: "19.8K", img: "/assets/demos/tpl_portrait_still.png", v: "prism" },
      { title: "Brutalist Streetwear Motion", user: "@kinetic_lab", av: "KL", views: "42.5K", img: "/assets/demos/tpl_dance_transfer.png", v: "kinetic" },
      { title: "Cinema Rig Masterclass", user: "@studio_k", av: "SK", views: "15.2K", img: "/assets/demos/hero_cinema.png", v: "cineforge" },
      { title: "Clean Plate Restoration", user: "@nle_pro", av: "NP", views: "22.6K", img: "/assets/demos/cast_diner.png", v: "textremove" },
    ];
    return `<div class="hf-page">
      <div class="hf-utabs">
        <button type="button" class="hf-utab on" data-hf-go="community">Community</button>
        <button type="button" class="hf-utab" data-hf-go="contests">Contests</button>
        <button type="button" class="hf-utab" data-hf-go="arena">Arena</button>
      </div>
      <div class="hf-launch-slide" style="width:100%;height:300px;flex:none" data-hf-go="cineforge">
        <img src="/assets/demos/hero_cinema.png" alt="Featured Project">
        <div class="hf-launch-ov">
          <span class="hf-badge-new" style="width:fit-content">Featured Original</span>
          <div>
            <h3>ARENA ZERO · 4K Cinema Anthology</h3>
            <p>Directed entirely with Kinopyx Cinema Studio 4.0, locked @Cast identities, and Seed Audio 1.5.</p>
          </div>
        </div>
      </div>
      <section>
        <div class="hf-sec-head"><div><h2>Featured Creators</h2></div></div>
        <div class="hf-grid-4" style="grid-template-columns:repeat(5,minmax(0,1fr))">
          ${creators.map(c => `
            <div class="hf-mcp-card" style="padding:14px;gap:8px;flex-direction:row;align-items:center">
              <span class="hf-comm-av" style="width:36px;height:36px;font-size:13px">${c.av}</span>
              <div style="min-width:0"><b style="display:block;font-size:13.5px">${esc(c.name)}</b><small style="color:var(--hf-text-3);font-size:12px">${esc(c.role)}</small></div>
            </div>`).join("")}
        </div>
      </section>
      <section>
        <div class="hf-sec-head"><div><h2>Open Projects</h2><p>Click any project to remix its setup in your studio</p></div></div>
        <div class="hf-grid-4">
          ${projects.map(p => `
            <button type="button" class="hf-comm-card" data-hf-go="${p.v}">
              <div class="hf-comm-vis"><img src="${p.img}" alt="${esc(p.title)}" loading="lazy"></div>
              <div class="hf-comm-meta">
                <div class="hf-comm-user"><span class="hf-comm-av">${p.av}</span><b>${esc(p.title)}</b></div>
                <span class="hf-comm-views">${p.views}</span>
              </div>
            </button>`).join("")}
        </div>
      </section>
    </div>`;
  }

  function renderHfContests() {
    const contests = [
      { title: "Kinopyx Cinema Cup", prize: "$50,000", status: "In progress", ends: "14 days left", img: "/assets/demos/hero_cinema.png" },
      { title: "30-Second Commercial Challenge", prize: "$25,000", status: "In progress", ends: "6 days left", img: "/assets/demos/tpl_luxury_perfume.png" },
      { title: "Anime Sakuga Sprint", prize: "$15,000", status: "Finished", ends: "Winners announced", img: "/assets/demos/tpl_neon_sprint.png" },
    ];
    const shown = HF.contestFilter === "All" ? contests : contests.filter(c => c.status === HF.contestFilter);
    return `<div class="hf-page">
      <div class="hf-sec-head" style="margin:0">
        <div><h2 style="font-size:26px">Creator Contests</h2><p>Submit original cinema shorts, commercials, and viral edits to win cash and rollover credits</p></div>
        <div class="hf-pills">
          ${["All", "In progress", "Finished"].map(f => `<button type="button" class="hf-pill-tab ${HF.contestFilter === f ? "on" : ""}" data-hf-set="contestFilter" data-val="${f}">${f}</button>`).join("")}
        </div>
      </div>
      <div class="hf-grid-3">
        ${shown.map(c => `
          <div class="hf-feat-card" style="cursor:default">
            <img src="${c.img}" alt="${esc(c.title)}">
            <div class="hf-feat-body" style="display:flex;flex-direction:column;gap:10px">
              <div style="display:flex;align-items:center;justify-content:space-between">
                <span class="${c.status === "In progress" ? "hf-badge-new" : "st-chip"}">${esc(c.status)}</span>
                <b style="color:var(--hf-lime);font-size:16px;font-variant-numeric:tabular-nums">${c.prize}</b>
              </div>
              <div><b>${esc(c.title)}</b><small>${esc(c.ends)}</small></div>
              <button type="button" class="hf-btn-lime" style="height:34px;width:100%" data-hf-go="cineforge">Enter Contest</button>
            </div>
          </div>`).join("")}
      </div>
      <section>
        <div class="hf-sec-head"><div><h2>Weekly Challenges</h2></div></div>
        <div class="hf-mcp-card" style="padding:0;overflow:hidden">
          <table class="hf-table">
            <thead><tr><th>Challenge</th><th>Prize Pool</th><th>Entries</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>One-Take Tracking Shot</td><td style="color:var(--hf-lime)">$2,500 + 50,000 cr</td><td>418</td><td><span class="hf-badge-new">Open</span></td></tr>
              <tr><td>Best Genjutsu Dance Transfer</td><td style="color:var(--hf-lime)">$1,500 + 30,000 cr</td><td>692</td><td><span class="hf-badge-new">Open</span></td></tr>
              <tr><td>GhostErase Clean Plate Restoration</td><td style="color:var(--hf-lime)">$1,000 + 20,000 cr</td><td>205</td><td><span class="st-chip">Judging</span></td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>`;
  }

  function renderHfArena(arenaRows) {
    const rows = arenaRows && arenaRows.length ? arenaRows : [
      { id: "kling-2.6-pro", name: "Kling 2.6 Pro", specialty: "Cinema Physics", elo: 1349, win_rate: 72, credits: 20 },
      { id: "veo-3.1", name: "Google Veo 3.1", specialty: "Native Audio + 4K", elo: 1332, win_rate: 69, credits: 32 },
      { id: "seedance-2", name: "Seedance 2.6", specialty: "Action & Motion", elo: 1310, win_rate: 66, credits: 15 },
      { id: "flux-pro-1.1", name: "FLUX Pro 1.1", specialty: "35mm Stills", elo: 1298, win_rate: 65, credits: 4 },
      { id: "wan-2.5", name: "Wan 2.5 Turbo", specialty: "Fast Iteration", elo: 1265, win_rate: 60, credits: 12 },
    ];
    const pairs = [
      { prompt: "Rain-soaked Tokyo rooftop courier sprint, 35mm anamorphic tracking shot", a: { id: rows[0].id, name: rows[0].name, img: "/assets/demos/tpl_neon_sprint.png" }, b: { id: rows[1].id, name: rows[1].name, img: "/assets/demos/tpl_bullet_car.png" } },
      { prompt: "Matte black luxury perfume bottle rising from dark obsidian water ripples", a: { id: rows[1].id, name: rows[1].name, img: "/assets/demos/tpl_luxury_perfume.png" }, b: { id: rows[2].id, name: rows[2].name, img: "/assets/demos/tpl_drama_betrayal.png" } },
    ];
    const pair = pairs[HF.arenaRound % pairs.length];

    return `<div class="hf-arena-shell">
      <aside class="hf-agent-side">
        <div class="hf-mega-col-title" style="padding-top:6px">Category</div>
        ${["General", "Cinema", "Marketing", "Animation"].map(c =>
          `<button type="button" class="hf-mega-link ${HF.arenaCat === c ? "on" : ""}" style="${HF.arenaCat === c ? "background:var(--hf-raised);color:#FFF" : ""}" data-hf-set="arenaCat" data-val="${c}">${IC.trophy}<span>${c}</span></button>`
        ).join("")}
      </aside>
      <section class="hf-page" style="margin:0;max-width:none">
        <div class="hf-sec-head" style="margin:0">
          <div>
            <h2 style="font-size:28px">Which AI makes the best ${HF.arenaMode}s?</h2>
            <p>Blind side-by-side voting and live ELO rankings across cinema physics, lighting, and motion</p>
          </div>
          <div class="hf-pills">
            ${[["video", "Video"], ["image", "Image"], ["audio", "Audio"]].map(([k, l]) =>
              `<button type="button" class="hf-pill-tab ${HF.arenaMode === k ? "on" : ""}" data-hf-set="arenaMode" data-val="${k}">${l}</button>`
            ).join("")}
          </div>
        </div>

        <section>
          <div class="hf-sec-head">
            <div><h2>Pick the one you like more</h2><p>Prompt: "${esc(pair.prompt)}"</p></div>
            ${HF.arenaVoted ? `<button type="button" class="hf-btn-lime" style="height:34px" data-hf-act="arena-next">Next Round</button>` : ""}
          </div>
          <div class="hf-battle-grid">
            ${[pair.a, pair.b].map((side, idx) => `
              <div class="hf-battle-card">
                <img src="${side.img}" alt="Model ${idx === 0 ? "A" : "B"}">
                <div class="hf-battle-foot">
                  <b>${HF.arenaVoted ? esc(side.name) : `Model ${idx === 0 ? "A" : "B"} (Blind)`}</b>
                  <button type="button" class="${HF.arenaVoted && HF.arenaVotedId !== side.id ? "hf-pill-dark" : "hf-btn-lime"}" style="height:34px" data-hf-act="arena-pick" data-id="${esc(side.id)}" ${HF.arenaVoted ? "disabled" : ""}>
                    ${HF.arenaVoted && HF.arenaVotedId === side.id ? "Voted ✓" : `Vote ${idx === 0 ? "A" : "B"}`}
                  </button>
                </div>
              </div>`).join("")}
          </div>
        </section>

        <section>
          <div class="hf-sec-head"><div><h2>Live Leaderboard (${esc(HF.arenaCat)})</h2></div></div>
          <div class="hf-mcp-card" style="padding:0;overflow:hidden">
            <table class="hf-table">
              <thead><tr><th>#</th><th>Model</th><th>Specialty</th><th>ELO Score</th><th>Win Rate</th><th></th></tr></thead>
              <tbody>
                ${rows.map((r, i) => `
                  <tr>
                    <td style="color:var(--hf-text-3)">#${i + 1}</td>
                    <td><b>${esc(r.name)}</b></td>
                    <td style="color:var(--hf-text-2)">${esc(r.specialty || "Cinema")}</td>
                    <td style="color:var(--hf-lime);font-weight:600">${Number(r.elo || 1250)}</td>
                    <td>${Number(r.win_rate || 62)}%</td>
                    <td style="text-align:right"><button type="button" class="hf-pill-dark" style="height:28px" data-hf-go="cineforge">Try</button></td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </div>`;
  }

  function renderHfLearn() {
    const tabs = ["Video", "Locations", "Characters", "Product"];
    const lessons = [
      { title: "01. Directing Camera Moves in Cinema Studio", dur: "12 min", cat: "Video", img: "/assets/demos/hero_cinema.png" },
      { title: "02. Locking @Characters Across 6 Drama Shots", dur: "14 min", cat: "Characters", img: "/assets/demos/cast_aria.png" },
      { title: "03. Luxury Product Commercials with Orbit 360", dur: "11 min", cat: "Product", img: "/assets/demos/tpl_luxury_perfume.png" },
      { title: "04. Clean Plate Text Removal with GhostErase GPU", dur: "9 min", cat: "Locations", img: "/assets/demos/cast_diner.png" },
      { title: "05. Turning Long Streams into Viral Shorts", dur: "10 min", cat: "Video", img: "/assets/demos/tpl_dance_transfer.png" },
      { title: "06. Automating Renders via Kinopyx MCP + Claude", dur: "15 min", cat: "Product", img: "/assets/demos/tpl_neon_sprint.png" },
    ];
    return `<div class="hf-page">
      <div class="hf-mcp-card" style="padding:36px 28px;text-align:center;align-items:center">
        <span class="hf-badge-new">Kinopyx Academy</span>
        <h1 style="color:#FFFFFF;font-size:clamp(28px,4vw,44px);margin-top:8px">Learn AI video from zero</h1>
        <p style="font-size:14.5px;color:var(--hf-text-2);max-width:520px;margin:0">Six practical studio lessons covering 35mm camera direction, locked cast consistency, MCP workflows, and GPU post-production.</p>
        <div style="display:flex;gap:10px;margin-top:8px">
          <button type="button" class="hf-btn-lime" data-hf-go="cineforge">Start for free</button>
          <button type="button" class="hf-pill-dark" style="height:40px;padding:0 16px" data-hf-go="community">Join Community</button>
        </div>
      </div>

      <section>
        <div class="hf-sec-head">
          <div><h2>Curriculum</h2></div>
          <div class="hf-pills">
            ${tabs.map(t => `<button type="button" class="hf-pill-tab ${HF.learnTab === t ? "on" : ""}" data-hf-set="learnTab" data-val="${t}">${t}</button>`).join("")}
          </div>
        </div>
        <div class="hf-grid-3">
          ${lessons.map(l => `
            <button type="button" class="hf-feat-card" data-hf-go="cineforge">
              <img src="${l.img}" alt="${esc(l.title)}" loading="lazy">
              <div class="hf-feat-body">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                  <span class="st-chip">${esc(l.cat)}</span>
                  <small style="margin:0">${esc(l.dur)}</small>
                </div>
                <b>${esc(l.title)}</b>
              </div>
            </button>`).join("")}
        </div>
      </section>
    </div>`;
  }

  // =========================================================================
  // 8. INTERACTION ENGINE (Mega-Dropdown Hover/Click, Search, Page Actions)
  // =========================================================================
  let closeTimer = null;

  function openMega(key, anchorBtn) {
    clearTimeout(closeTimer);
    if (HF.openMega === key) return;
    HF.openMega = key;
    HF.acctOpen = false;
    renderHfHeader();
    const mega = document.getElementById("hfMega");
    const hdr = document.getElementById("hfHeader");
    if (mega) {
      const topY = hdr ? Math.round(hdr.getBoundingClientRect().bottom + 6) : 58;
      mega.style.top = `${topY}px`;
      if (anchorBtn) {
        const r = anchorBtn.getBoundingClientRect();
        const w = mega.offsetWidth || 820;
        const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left - 24));
        mega.style.left = `${left}px`;
      }
    }
  }

  function scheduleCloseMega(ms = 160) {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (HF.openMega) {
        HF.openMega = null;
        renderHfHeader();
      }
    }, ms);
  }

  document.addEventListener("pointerover", e => {
    if (e.pointerType === "touch") return;
    const item = e.target.closest?.(".hf-nav-item[data-hf-mega]");
    if (item) {
      openMega(item.dataset.hfMega, item);
      return;
    }
    if (e.target.closest?.("#hfMega")) {
      clearTimeout(closeTimer);
    }
  });

  document.addEventListener("pointerout", e => {
    if (e.pointerType === "touch") return;
    const leaving = e.target.closest?.(".hf-nav-item[data-hf-mega], #hfMega");
    if (leaving && !e.relatedTarget?.closest?.(".hf-nav-item[data-hf-mega], #hfMega")) {
      scheduleCloseMega(170);
    }
  });

  document.addEventListener("click", async e => {
    // Close popovers on outside click
    if (!e.target.closest("#hfMega, .hf-nav-item[data-hf-mega]") && HF.openMega) {
      HF.openMega = null;
      renderHfHeader();
    }
    if (!e.target.closest("#hfAcctPop, [data-hf-act='toggle-acct']") && HF.acctOpen) {
      HF.acctOpen = false;
      renderHfHeader();
    }
    if (!e.target.closest("#hfGiftPop, [data-hf-act='toggle-gift']") && HF.giftOpen) {
      HF.giftOpen = false;
      renderHfHeader();
    }
    if (e.target.id === "hfSearchBg") {
      HF.searchOpen = false;
      renderHfHeader();
      return;
    }
    if (e.target.id === "hfMobNavBg") {
      HF.mobNavOpen = false;
      renderHfHeader();
      return;
    }

    const copyBtn = e.target.closest?.("[data-hf-copy]");
    if (copyBtn) {
      try { await navigator.clipboard.writeText(copyBtn.dataset.hfCopy); } catch {}
      if (typeof window.toast === "function") window.toast("Copied to clipboard", "ok");
      return;
    }

    const setBtn = e.target.closest?.("[data-hf-set]");
    if (setBtn) {
      const k = setBtn.dataset.hfSet;
      let val = setBtn.dataset.val;
      if (k === "imgBatch") val = Number(val) || 1;
      HF[k] = val;
      if (window.S?.view) window.KinopyxStudio?.render?.(window.S.view);
      return;
    }

    const actBtn = e.target.closest?.("[data-hf-act]");
    if (actBtn) {
      const a = actBtn.dataset.hfAct;
      if (a === "close-promo") { HF.promoOpen = false; renderHfHeader(); return; }
      if (a === "toggle-mob-nav") { HF.mobNavOpen = !HF.mobNavOpen; HF.openMega = null; HF.acctOpen = false; HF.giftOpen = false; renderHfHeader(); return; }
      if (a === "close-mob-nav") { HF.mobNavOpen = false; renderHfHeader(); return; }
      if (a === "toggle-gift") {
        HF.giftOpen = !HF.giftOpen; HF.giftSeen = true; HF.acctOpen = false; HF.openMega = null;
        renderHfHeader();
        const pop = document.getElementById("hfGiftPop");
        const hdr = document.getElementById("hfHeader");
        if (pop && hdr) pop.style.top = `${Math.round(hdr.getBoundingClientRect().bottom + 6)}px`;
        return;
      }
      if (a === "toggle-acct") {
        HF.acctOpen = !HF.acctOpen; HF.giftOpen = false; HF.openMega = null;
        renderHfHeader();
        const pop = document.getElementById("hfAcctPop");
        const hdr = document.getElementById("hfHeader");
        if (pop && hdr) pop.style.top = `${Math.round(hdr.getBoundingClientRect().bottom + 6)}px`;
        return;
      }
      if (a === "open-search") {
        HF.searchOpen = true; HF.openMega = null; HF.acctOpen = false;
        renderHfHeader();
        setTimeout(() => document.getElementById("hfSearchInp")?.focus(), 20);
        return;
      }
      if (a === "gen-img") {
        const prompt = (document.getElementById("hfImgPrompt")?.value || HF.imgPrompt || "").trim() || "35mm editorial cinema portrait in moody studio key light";
        HF.imgPrompt = prompt;
        await window.KinopyxStudio?.quickGenerate?.({ studio: "prism", model: HF.imgModel, prompt, aspect: HF.imgAspect, resolution: HF.imgRes, batch_count: HF.imgBatch, mode: HF.imgMode });
        return;
      }
      if (a === "gen-audio") {
        const prompt = (document.getElementById("hfAudioScript")?.value || HF.audioScript || "").trim() || "Welcome to Kinopyx Cinema Studio. Ready for take one.";
        HF.audioScript = prompt;
        await window.KinopyxStudio?.quickGenerate?.({ studio: "voxsync", model: "eleven-dialogue", prompt: `[${HF.audioTab.toUpperCase()} · ${HF.audioModel}] ${prompt}`, aspect: "16:9", duration: 10 });
        return;
      }
      if (a === "agent-toggle-ask") { HF.agentAskFirst = !HF.agentAskFirst; window.KinopyxStudio?.render?.("agentic"); return; }
      if (a === "agent-new") { HF.agentMsgs = []; HF.agentPrompt = ""; window.KinopyxStudio?.render?.("agentic"); return; }
      if (a === "agent-load") { HF.agentPrompt = actBtn.dataset.val; window.KinopyxStudio?.render?.("agentic"); return; }
      if (a === "agent-send") {
        const text = (document.getElementById("hfAgentPrompt")?.value || HF.agentPrompt || "").trim();
        if (!text) return;
        HF.agentMsgs.push({ role: "user", text });
        const lower = text.toLowerCase();
        const route = lower.includes("clip") || lower.includes("twitch") || lower.includes("youtube") ? { v: "overview", label: "Open ClipStrike" }
          : lower.includes("text") || lower.includes("watermark") || lower.includes("clean") ? { v: "textremove", label: "Open GhostErase" }
          : lower.includes("drama") || lower.includes("story") ? { v: "storyboard", label: "Open Short Drama" }
          : lower.includes("image") || lower.includes("still") ? { v: "prism", label: "Open Image Studio" }
          : { v: "cineforge", label: "Open Cinema Studio" };
        HF.agentMsgs.push({ role: "agent", text: `Ready to execute "${text}". I prepared the optimal model and pipeline parameters. Launch directly into the studio below:`, action: route });
        HF.agentPrompt = "";
        window.KinopyxStudio?.render?.("agentic");
        return;
      }
      if (a === "arena-pick") {
        HF.arenaVoted = true;
        HF.arenaVotedId = actBtn.dataset.id || "";
        try { await fetch("/api/studio/arena/vote", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model_id: actBtn.dataset.id }) }); } catch {}
        if (typeof window.toast === "function") window.toast("Vote recorded in Arena ELO", "ok");
        window.KinopyxStudio?.render?.("arena");
        return;
      }
      if (a === "arena-next") {
        HF.arenaRound += 1;
        HF.arenaVoted = false;
        HF.arenaVotedId = "";
        window.KinopyxStudio?.render?.("arena");
        return;
      }
    }

    const goBtn = e.target.closest?.("[data-hf-go]");
    if (goBtn) {
      const v = goBtn.dataset.hfGo;
      if (goBtn.dataset.hfMcp) HF.mcpTab = goBtn.dataset.hfMcp;
      if (goBtn.dataset.hfAudio) HF.audioTab = goBtn.dataset.hfAudio;
      if (goBtn.dataset.hfArena) HF.arenaMode = goBtn.dataset.hfArena;
      if (goBtn.dataset.hfOpt && v === "prism") HF.imgMode = goBtn.dataset.hfOpt;
      HF.openMega = null;
      HF.acctOpen = false;
      HF.giftOpen = false;
      HF.mobNavOpen = false;
      HF.searchOpen = false;
      renderHfHeader();
      if (typeof window.go === "function") window.go(v);
      return;
    }

    // Clicking "More" on touch/desktop opens mega
    const moreBtn = e.target.closest?.(".hf-nav-item[data-hf-mega]:not([data-hf-go])");
    if (moreBtn) {
      if (HF.openMega === moreBtn.dataset.hfMega) { HF.openMega = null; renderHfHeader(); }
      else openMega(moreBtn.dataset.hfMega, moreBtn);
    }
  });

  document.addEventListener("input", e => {
    if (e.target.id === "hfSearchInp") {
      HF.searchQ = e.target.value;
      const res = document.getElementById("hfSearchRes");
      if (res) res.innerHTML = searchResultsHtml(HF.searchQ);
    }
    if (e.target.id === "hfImgPrompt") HF.imgPrompt = e.target.value;
    if (e.target.id === "hfAudioScript") HF.audioScript = e.target.value;
    if (e.target.id === "hfAgentPrompt") HF.agentPrompt = e.target.value;
    if (e.target.id === "hfMcpSearch") {
      HF.mcpSearch = e.target.value;
      const grid = document.getElementById("hfMcpSkillsGrid");
      if (grid) grid.innerHTML = mcpSkillsHtml(HF.mcpSearch);
    }
  });

  document.addEventListener("change", e => {
    if (e.target.id === "hfAudioModel") HF.audioModel = e.target.value;
  });

  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      HF.searchOpen = !HF.searchOpen;
      HF.openMega = null;
      renderHfHeader();
      if (HF.searchOpen) setTimeout(() => document.getElementById("hfSearchInp")?.focus(), 20);
    } else if (e.key === "Escape") {
      if (HF.openMega || HF.acctOpen || HF.giftOpen || HF.mobNavOpen || HF.searchOpen) {
        HF.openMega = null; HF.acctOpen = false; HF.giftOpen = false; HF.mobNavOpen = false; HF.searchOpen = false;
        renderHfHeader();
      }
    }
  });

  window.KinopyxHF = {
    EXTRA_VIEWS,
    renderHeader: renderHfHeader,
    renderHome: renderHfHome,
    renderImage: renderHfImage,
    renderAudio: renderHfAudio,
    renderMcp: renderHfMcp,
    renderAgentic: renderHfAgentic,
    renderStudios: renderHfStudios,
    renderCommunity: renderHfCommunity,
    renderContests: renderHfContests,
    renderArena: renderHfArena,
    renderLearn: renderHfLearn,
  };
})();
