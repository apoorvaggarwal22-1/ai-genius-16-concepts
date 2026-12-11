// ============================================================================
// AI ATLAS–INSPIRED 3D ISOMETRIC ANIMATED SCENE THEATER ENGINE (LIGHT THEME)
// Interactive 3D Orthographic Camera (drag-rotate, shift-pan, wheel-zoom),
// Shaded Painter-Sorted 3D AI Primitives, Animated Labeled Data Packets,
// Blueprint Spec Cards, 2x2 Live KPIs, 7-Scene Storyboard, Captions & Narrator
// ============================================================================

window.ATLAS_SCENES = window.ATLAS_SCENES || {};
window.ATLAS_DIORAMAS = window.ATLAS_DIORAMAS || {};

window.AtlasTheater = (function () {
  const STEP_META = [
    { num: 1, short: "1 Scenario",    badge: "SETUP",  bCls: "b-setup", icon: "⚑" },
    { num: 2, short: "2 The idea",    badge: "IDEA",   bCls: "b-idea",  icon: "✦" },
    { num: 3, short: "3 How it works",badge: "FLOW",   bCls: "b-flow",  icon: "⇄" },
    { num: 4, short: "4 In action",   badge: "LIVE",   bCls: "b-live",  icon: "✓" },
    { num: 5, short: "5 Techniques",  badge: "TUNING", bCls: "b-tune",  icon: "❖" },
    { num: 6, short: "6 Watch out",   badge: "TRAP",   bCls: "b-trap",  icon: "⚖" },
    { num: 7, short: "7 Recap",       badge: "RECAP",  bCls: "b-recap", icon: "☰" }
  ];

  const PALETTES = {
    violet:  { top: "#ede9fe", sideA: "#ddd6fe", sideB: "#c4b5fd", stroke: "#7c3aed", accent: "#6d28d9", glow: "rgba(124,58,237,0.22)" },
    blue:    { top: "#e0f2fe", sideA: "#bae6fd", sideB: "#7dd3fc", stroke: "#0284c7", accent: "#0369a1", glow: "rgba(2,132,199,0.22)" },
    indigo:  { top: "#e0e7ff", sideA: "#c7d2fe", sideB: "#a5b4fc", stroke: "#4f46e5", accent: "#3730a3", glow: "rgba(79,70,229,0.22)" },
    emerald: { top: "#d1fae5", sideA: "#a7f3d0", sideB: "#6ee7b7", stroke: "#059669", accent: "#047857", glow: "rgba(5,150,105,0.24)" },
    amber:   { top: "#fef3c7", sideA: "#fde68a", sideB: "#fcd34d", stroke: "#d97706", accent: "#b45309", glow: "rgba(217,119,6,0.22)" },
    rose:    { top: "#ffe4e6", sideA: "#fecdd3", sideB: "#fda4af", stroke: "#e11d48", accent: "#be123c", glow: "rgba(225,29,72,0.24)" },
    slate:   { top: "#475569", sideA: "#334155", sideB: "#1e293b", stroke: "#0f172a", accent: "#10b981", glow: "rgba(15,23,42,0.2)" },
    cyan:    { top: "#cffafe", sideA: "#a5f3fc", sideB: "#67e8f9", stroke: "#0891b2", accent: "#0e7490", glow: "rgba(8,145,178,0.22)" },
    sand:    { top: "#fef9c3", sideA: "#fef08a", sideB: "#fde047", stroke: "#ca8a04", accent: "#854d0e", glow: "rgba(202,138,4,0.2)" }
  };

  const PACKET_COLORS = {
    blue:    { fill: "#2563eb", halo: "rgba(37,99,235,0.26)", pillBg: "#2563eb" },
    rose:    { fill: "#e11d48", halo: "rgba(225,29,72,0.28)", pillBg: "#e11d48" },
    pink:    { fill: "#ec4899", halo: "rgba(236,72,153,0.28)", pillBg: "#db2777" },
    emerald: { fill: "#059669", halo: "rgba(5,150,105,0.28)", pillBg: "#059669" },
    violet:  { fill: "#7c3aed", halo: "rgba(124,58,237,0.28)", pillBg: "#7c3aed" },
    amber:   { fill: "#d97706", halo: "rgba(217,119,6,0.28)", pillBg: "#d97706" },
    cyan:    { fill: "#0891b2", halo: "rgba(8,145,178,0.28)", pillBg: "#0891b2" }
  };

  let activeInstance = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtInline(str) {
    return esc(str)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code style='background:#eff6ff;color:#1d4ed8;padding:1px 5px;border-radius:4px;font-family:var(--font-mono);font-size:12.5px'>$1</code>");
  }

  function destroy() {
    if (activeInstance) {
      activeInstance.dispose();
      activeInstance = null;
    }
  }

  function cleanMathToText(s) {
    if (!s) return "";
    return String(s)
      .replace(/\\\(([\s\S]*?)\\\)/g, "$1")
      .replace(/\\\[([\s\S]*?)\\\]/g, "$1")
      .replace(/\\(frac|sqrt|text|mathbf|mathcal|bar|hat|nabla|sum|prod|approx|le|ge|ne|cdot|times|to|leftarrow|rightarrow)/g, " ")
      .replace(/[{}]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function synthesizeSpecFromChapter(conceptId) {
    const c = (window.CONCEPTS_DATA || []).find(x => x.id === conceptId);
    if (!c) return null;
    const d = (window.DEEP_CHAPTERS && window.DEEP_CHAPTERS[conceptId]) || {};
    const modKinds = {
      M1: ["engineer", "adapter", "router", "llm"],
      M2: ["tensor", "router", "memory", "gpu"],
      M3: ["tensor", "adapter", "llm", "gpu"],
      M4: ["engineer", "llm", "router", "shield"],
      M5: ["tensor", "llm", "adapter", "gpu"],
      M6: ["engineer", "router", "shield", "llm"]
    };
    const kinds = modKinds[c.moduleCode] || ["engineer", "adapter", "llm", "gpu"];
    const shortTitle = c.title.split("(")[0].trim().slice(0, 22);
    const lev0 = (c.levers && c.levers[0]) || "Core Mechanism";
    const lev1 = (c.levers && c.levers[1]) || "Optimization";
    const lev2 = (c.levers && c.levers[2]) || "Production";

    const pIntuition = (d.intuitionStory || [c.mlBridge]).map(cleanMathToText).slice(0, 2);
    const pAnalogy = (d.analogyExpanded || [c.analogy]).map(cleanMathToText).slice(0, 2);
    const pMl = (d.ml101DeepDive || [c.mathSummary || c.mlBridge]).map(cleanMathToText).slice(0, 2);
    const pStory = (d.warStoryExpanded || [c.warStory || c.tagline]).map(cleanMathToText).slice(0, 2);
    const steps = (d.detailedSteps || c.howItWorks || [c.mlBridge]).map(cleanMathToText);
    const whenUse = (d.whenToUseExpanded || c.whenToUse || [lev0]).map(cleanMathToText);
    const traps = (d.trapsExpanded || c.whenNotOrTrap || ["Always benchmark end-to-end quality and tail latency."]).map(cleanMathToText);

    return {
      zoneTitle: `${c.moduleCode || "AI"} · ${shortTitle.toUpperCase()} LAB`,
      entities: [
        { id: "in",   kind: kinds[0], x: -185, y: -40, color: "blue",    label: "Input / Workload", sub: lev0.slice(0, 24) },
        { id: "core", kind: kinds[1], x: -55,  y: -55, color: "emerald", label: shortTitle,         sub: "key mechanism" },
        { id: "aux",  kind: kinds[2], x: 55,   y: 55,  color: "violet",  label: "Model / State",    sub: lev1.slice(0, 24) },
        { id: "hw",   kind: kinds[3], x: 175,  y: -25, color: "slate",   label: "Runtime / GPU",    sub: lev2.slice(0, 24) }
      ],
      scenes: [
        {
          stepLabel: "1 Scenario", badge: "SETUP",
          headline: `The bottleneck before ${shortTitle}`,
          kpis: [["BOTTLENECK", "Naive baseline", "bad"], ["COST / RAM", "Unoptimized", "bad"], ["CHAPTER", `Ch ${c.chapterNum} / 31`, ""], ["MODULE", c.moduleCode || "AI", ""]],
          visible: ["in", "aux", "hw"],
          links: [["in", "aux", "bad"], ["aux", "hw", "bad"]],
          packets: [{ from: "in", to: "aux", label: "naive bottleneck!", color: "rose", stream: "unoptimized path" }, { from: "aux", to: "hw", label: "stalls / high cost", color: "rose", stream: "hardware strain" }],
          tags: { aux: ["Bottleneck!", "bad"], hw: ["Overloaded", "warn"] },
          overrides: kinds[3] === "gpu" ? { hw: { status: "oom" } } : {},
          captions: pIntuition, paragraphs: pIntuition,
          callout: { label: "KEY PROBLEM", text: cleanMathToText(c.tagline) },
          changes: ["! Naive baseline hits scaling, latency, or reliability limits"]
        },
        {
          stepLabel: "2 The idea", badge: "IDEA",
          headline: `Core insight behind ${shortTitle}`,
          kpis: [["KEY LEVER", lev0.slice(0, 16), "good"], ["IMPACT", lev1.slice(0, 16), "good"], ["DESIGN", "Drop-in upgrade", "good"], ["ERA", c.isFrontier ? "2025–2026" : "Core LLM", ""]],
          visible: ["in", "core", "aux", "hw"],
          links: [["in", "core", "good"], ["core", "aux", "good"], ["aux", "hw", "good"]],
          packets: [{ from: "in", to: "core", label: "structured input", color: "blue", stream: "input stream" }, { from: "core", to: "aux", label: shortTitle, color: "emerald", stream: "optimized mechanism" }],
          tags: { core: ["Core breakthrough!", "good"], aux: ["Unlocked!", "info"] },
          captions: pAnalogy, paragraphs: pAnalogy,
          callout: { tone: "tip", label: "MENTAL MODEL", text: pAnalogy[0] || cleanMathToText(c.analogy) },
          changes: [`+ Introduces ${shortTitle}`, `+ Optimizes ${lev0}`],
          note: { title: `CH ${c.chapterNum} KEY LEVERS`, lines: (c.levers || []).slice(0, 3).map((l, i) => `${i + 1}. ${l.slice(0, 28)}`) }
        },
        {
          stepLabel: "3 How it works", badge: "FLOW",
          headline: `Step-by-step data & tensor flow`,
          kpis: [["STEP 1", "Transform", "info"], ["STEP 2", shortTitle.slice(0, 14), "good"], ["MATH", "Exact invariants", "good"], ["EFFICIENCY", "High ✓", "good"]],
          visible: ["in", "core", "aux", "hw"],
          links: [["in", "core"], ["core", "aux", "good"], ["aux", "hw", "good"]],
          packets: [{ from: "in", to: "core", label: "step 1: encode", color: "cyan", stream: "stage 1" }, { from: "core", to: "aux", label: "step 2: compute", color: "violet", stream: "stage 2" }, { from: "aux", to: "hw", label: "step 3: emit", color: "emerald", stream: "stage 3" }],
          tags: { core: ["Active transform", "info"], hw: ["Saturated ✓", "good"] },
          captions: pMl, paragraphs: pMl,
          callout: { label: "UNDER THE HOOD", text: cleanMathToText(c.mathSummary || c.formula || c.mlBridge) },
          changes: ["+ Full forward/inference pipeline wired end-to-end"]
        },
        {
          stepLabel: "4 In action", badge: "LIVE",
          headline: `${shortTitle} running in production`,
          kpis: [["LEVER 1", lev0.slice(0, 15), "good"], ["LEVER 2", lev1.slice(0, 15), "good"], ["LEVER 3", lev2.slice(0, 15), "good"], ["STATUS", "Production ✓", "good"]],
          visible: ["in", "core", "aux", "hw"],
          links: [["in", "core", "good"], ["core", "aux", "good"], ["aux", "hw", "good"]],
          packets: [{ from: "in", to: "core", label: "live traffic", color: "blue", stream: "production traffic" }, { from: "core", to: "hw", label: "fast execution", color: "emerald", stream: "accelerated output" }],
          tags: { core: ["Peak efficiency", "good"], hw: ["Healthy SLA ✓", "good"] },
          captions: pStory, paragraphs: pStory,
          callout: { tone: "tip", label: "PRODUCTION CASE STUDY", text: pStory[0] || cleanMathToText(c.tagline) },
          changes: ["+ Real-world latency, memory, and accuracy targets achieved"]
        },
        {
          stepLabel: "5 Techniques", badge: "TUNING",
          headline: `Engineering knobs & best practices`,
          kpis: [["TUNING", "Calibrated", "good"], ["SCALING", "Verified", "good"], ["SIMULATOR", "Below in Part 3", ""], ["CODE", "Part 7 Walkthru", ""]],
          visible: ["in", "core", "aux", "hw"],
          links: [["in", "core"], ["core", "aux", "good"], ["aux", "hw", "good"]],
          packets: [{ from: "core", to: "aux", label: "tuned hyperparameters", color: "amber", stream: "tuning knobs" }],
          tags: { core: ["Tuned knobs", "info"], aux: ["Optimal sweet spot", "good"] },
          captions: steps.slice(0, 2), paragraphs: steps.slice(0, 2),
          callout: { label: "WHEN TO REACH FOR THIS", text: whenUse[0] || cleanMathToText(c.tagline) },
          changes: whenUse.slice(0, 2).map(w => `+ ${w.slice(0, 88)}`)
        },
        {
          stepLabel: "6 Watch out", badge: "TRAP",
          headline: `Subtle edge cases & failure modes to avoid`,
          kpis: [["RISK", "Misconfiguration", "bad"], ["DETECTION", "Silent regression", "warn"], ["GUARDRAIL", "Automated check", "good"], ["RECOVERY", "Clean fallback", "good"]],
          visible: ["in", "core", "aux", "hw"],
          links: [["in", "core", "bad"], ["core", "aux", "bad"]],
          packets: [{ from: "in", to: "core", label: "edge-case trigger!", color: "rose", stream: "failure mode" }],
          tags: { core: ["Watch edge case!", "warn"], aux: ["Add guardrail!", "bad"] },
          captions: traps.slice(0, 2), paragraphs: traps.slice(0, 2),
          callout: { tone: "warn", label: "WATCH OUT", text: traps[0] },
          changes: traps.slice(0, 2).map(t => `! ${t.slice(0, 88)}`)
        },
        {
          stepLabel: "7 Recap", badge: "RECAP",
          headline: `Summary: Mastering ${shortTitle}`,
          kpis: [["CONCEPT", `Ch ${c.chapterNum} Ready`, "good"], ["SIMULATOR", "Try Part 3 ↓", "good"], ["EQUATIONS", "See Part 4 ↓", "good"], ["CODE", "See Part 7 ↓", "good"]],
          visible: ["in", "core", "aux", "hw"],
          links: [["in", "core", "good"], ["core", "aux", "good"], ["aux", "hw", "good"]],
          packets: [{ from: "in", to: "core", label: "input", color: "blue", stream: "flow" }, { from: "core", to: "hw", label: "mastered ✓", color: "emerald", stream: "result" }],
          tags: { core: [shortTitle, "good"], hw: [" Scroll for Lab & Code ↓", "info"] },
          captions: [cleanMathToText(c.tagline), "Scroll down to test the hands-on Part 3 Simulator, Part 4 KaTeX Equations, and Part 7 Line-by-Line Code!"],
          paragraphs: [cleanMathToText(c.tagline), "Scroll down to explore the deep textbook walkthrough, interactive numerical simulator (Part 3), KaTeX symbol table (Part 4), and clickable line-by-line Python code (Part 7)."],
          callout: { tone: "tip", label: "KEY TAKEAWAY", text: cleanMathToText(c.mlBridge) },
          changes: (c.levers || []).map(l => `+ ${l}`)
        }
      ]
    };
  }

  function mount(container, conceptId) {
    destroy();
    if (!container) return;
    const spec = window.ATLAS_SCENES[conceptId] || synthesizeSpecFromChapter(conceptId);
    if (!spec || !Array.isArray(spec.scenes) || !spec.scenes.length) {
      container.innerHTML = "";
      return;
    }
    activeInstance = createInstance(container, spec, conceptId);
  }

  function createInstance(container, spec, conceptId) {
    const state = {
      sceneIdx: 0,
      playing: true,
      guided: true,
      ccOn: true,
      voiceOn: false,
      speedIdx: 0, // [1, 1.5, 2]
      sideTab: "explain", // "explain" | "scenes"
      expanded: false,
      elapsedMs: 0,
      sceneDurationMs: 8800,
      lastFrameTs: performance.now(),
      yaw: 0.72,
      pitch: 0.56,
      zoom: 1.0,
      panX: 0,
      panY: 18,
      dragging: false,
      dragMode: "rotate",
      dragStartX: 0,
      dragStartY: 0,
      startYaw: 0.72,
      startPitch: 0.56,
      startPanX: 0,
      startPanY: 18,
      seenEntities: new Set(),
      birthTimes: {},
      spokenKey: "",
      rafId: null,
      disposed: false
    };

    const speeds = [1, 1.5, 2];

    container.innerHTML = `
      <div class="atlas-theater-section" id="atlas-theater-root">
        <div class="atlas-theater-shell">
          <!-- LEFT: INTERACTIVE 3D ANIMATED STAGE -->
          <div class="atlas-stage-card">
            <div class="atlas-stage-top">
              <div class="atlas-stage-head">
                <div class="atlas-badge-row">
                  <span class="atlas-scene-badge" id="atlas-badge">SETUP</span>
                  <span class="atlas-scene-count" id="atlas-scene-count">Scene 1 of 7</span>
                </div>
                <div class="atlas-scene-headline" id="atlas-headline"></div>
              </div>
              <div class="atlas-kpi-grid" id="atlas-kpi-grid"></div>
            </div>

            <div class="atlas-viewport" id="atlas-viewport" title="Drag to rotate in 3D · Shift-drag to pan · Scroll to zoom · Double-click to reset">
              <div class="atlas-spec-note" id="atlas-spec-note">
                <div class="atlas-spec-note-head" id="atlas-note-head"></div>
                <div class="atlas-spec-note-body" id="atlas-note-body"></div>
              </div>
              <svg class="atlas-svg" id="atlas-svg" viewBox="-450 -235 900 470" aria-label="Interactive 3D AI Diagram"></svg>
              <div class="atlas-cc-wrap">
                <div class="atlas-cc-pill" id="atlas-cc-pill"></div>
              </div>
            </div>

            <div class="atlas-meta-strip">
              <div class="atlas-legend" id="atlas-legend"></div>
              <div class="atlas-cam-hint">drag to rotate · shift-drag to pan · scroll to zoom · double-click to reset</div>
            </div>

            <div class="atlas-stepper" id="atlas-stepper"></div>

            <div class="atlas-controls">
              <div class="atlas-ctrl-cluster">
                <button class="atlas-nav-btn" id="atlas-prev-btn">← Previous</button>
                <button class="atlas-play-btn" id="atlas-play-btn" title="Play / Pause animation">❚❚</button>
                <button class="atlas-guided-pill is-on" id="atlas-guided-btn" title="Automatically advance across Scenes 1–7">
                  <span class="atlas-switch-dot"></span>
                  <span>Guided mode</span>
                </button>
              </div>
              <div class="atlas-ctrl-cluster">
                <button class="atlas-icon-btn" id="atlas-voice-btn" title="Toggle voice narrator">🔇 Voice</button>
                <button class="atlas-icon-btn is-active" id="atlas-cc-btn" title="Toggle live captions">CC</button>
                <button class="atlas-icon-btn" id="atlas-speed-btn" title="Playback speed">1×</button>
                <button class="atlas-icon-btn" id="atlas-replay-btn" title="Replay current scene">↻</button>
                <button class="atlas-icon-btn" id="atlas-expand-btn" title="Toggle fullscreen theater">⛶</button>
                <button class="atlas-nav-btn is-primary" id="atlas-next-btn">Next →</button>
              </div>
            </div>
          </div>

          <!-- RIGHT: SYNCHRONIZED EXPLAIN & 7-SCENE DIRECTORY -->
          <div class="atlas-side-card">
            <div class="atlas-side-tabs">
              <button class="atlas-side-tab is-active" id="atlas-tab-explain">Explain</button>
              <button class="atlas-side-tab" id="atlas-tab-scenes">Scenes · ${spec.scenes.length}</button>
            </div>
            <div class="atlas-side-body" id="atlas-side-body"></div>
          </div>
        </div>
      </div>
    `;

    const rootEl = container.querySelector("#atlas-theater-root");
    const badgeEl = container.querySelector("#atlas-badge");
    const countEl = container.querySelector("#atlas-scene-count");
    const headlineEl = container.querySelector("#atlas-headline");
    const kpiGridEl = container.querySelector("#atlas-kpi-grid");
    const viewportEl = container.querySelector("#atlas-viewport");
    const svgEl = container.querySelector("#atlas-svg");
    const noteEl = container.querySelector("#atlas-spec-note");
    const noteHeadEl = container.querySelector("#atlas-note-head");
    const noteBodyEl = container.querySelector("#atlas-note-body");
    const ccPillEl = container.querySelector("#atlas-cc-pill");
    const legendEl = container.querySelector("#atlas-legend");
    const stepperEl = container.querySelector("#atlas-stepper");
    const sideBodyEl = container.querySelector("#atlas-side-body");
    const tabExplainBtn = container.querySelector("#atlas-tab-explain");
    const tabScenesBtn = container.querySelector("#atlas-tab-scenes");
    const prevBtn = container.querySelector("#atlas-prev-btn");
    const nextBtn = container.querySelector("#atlas-next-btn");
    const playBtn = container.querySelector("#atlas-play-btn");
    const guidedBtn = container.querySelector("#atlas-guided-btn");
    const voiceBtn = container.querySelector("#atlas-voice-btn");
    const ccBtn = container.querySelector("#atlas-cc-btn");
    const speedBtn = container.querySelector("#atlas-speed-btn");
    const replayBtn = container.querySelector("#atlas-replay-btn");
    const expandBtn = container.querySelector("#atlas-expand-btn");

    // 3D Orthographic Projection
    function project(wx, wy, wz = 0) {
      const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
      const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      const rx = wx * cy - wy * sy;
      const ry = wx * sy + wy * cy;
      const sx = rx * state.zoom + state.panX;
      const sy2 = (ry * sp - wz * cp) * state.zoom + state.panY;
      const depth = ry * cp + wz * sp;
      return { x: sx, y: sy2, depth };
    }

    function speakCaption(text, key) {
      if (!state.voiceOn || !window.speechSynthesis || !text) return;
      if (state.spokenKey === key) return;
      state.spokenKey = key;
      try {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text.replace(/[*`]/g, ""));
        utt.rate = Math.min(1.6, speeds[state.speedIdx] * 1.02);
        utt.pitch = 1.0;
        window.speechSynthesis.speak(utt);
      } catch (_) {}
    }

    function stopSpeech() {
      if (window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    }

    function goToScene(idx, keepPlaying = true) {
      const total = spec.scenes.length;
      state.sceneIdx = Math.max(0, Math.min(total - 1, idx));
      state.elapsedMs = 0;
      state.spokenKey = "";
      if (keepPlaying) state.playing = true;
      stopSpeech();
      markNewEntities(spec.scenes[state.sceneIdx]);
      renderSceneChrome();
    }

    function markNewEntities(scene) {
      const now = performance.now();
      const vis = scene.visible || spec.entities.map(e => e.id);
      vis.forEach(id => {
        if (!state.seenEntities.has(id)) {
          state.seenEntities.add(id);
          state.birthTimes[id] = now;
        }
      });
    }

    function renderStepper() {
      const total = spec.scenes.length;
      const r = 16.5;
      const circ = (2 * Math.PI * r).toFixed(1);
      stepperEl.innerHTML = spec.scenes.map((sc, i) => {
        const meta = STEP_META[i] || { num: i + 1, short: `${i + 1} Step`, icon: "•" };
        const cls = i === state.sceneIdx ? "is-active" : (i < state.sceneIdx ? "is-done" : "");
        return `
          <button class="atlas-step-btn ${cls}" data-sidx="${i}">
            <div class="atlas-step-circle-wrap">
              ${i === state.sceneIdx ? `
                <svg class="atlas-step-ring" viewBox="0 0 38 38">
                  <circle cx="19" cy="19" r="${r}" fill="none" stroke="#dbeafe" stroke-width="2.6"></circle>
                  <circle id="atlas-active-ring" cx="19" cy="19" r="${r}" fill="none" stroke="#2563eb" stroke-width="2.6"
                    stroke-dasharray="${circ}" stroke-dashoffset="${circ}" stroke-linecap="round"></circle>
                </svg>` : ""}
              <div class="atlas-step-icon">${meta.icon}</div>
            </div>
            <div class="atlas-step-lbl">${esc(sc.stepLabel || meta.short)}</div>
          </button>`;
      }).join("");

      stepperEl.querySelectorAll(".atlas-step-btn").forEach(btn => {
        btn.addEventListener("click", () => goToScene(+btn.getAttribute("data-sidx"), true));
      });

      prevBtn.disabled = state.sceneIdx === 0;
      nextBtn.textContent = state.sceneIdx === total - 1 ? "↻ Restart" : "Next →";
    }

    function renderSidePanel() {
      tabExplainBtn.classList.toggle("is-active", state.sideTab === "explain");
      tabScenesBtn.classList.toggle("is-active", state.sideTab === "scenes");

      const sc = spec.scenes[state.sceneIdx];
      const meta = STEP_META[state.sceneIdx] || STEP_META[0];

      if (state.sideTab === "scenes") {
        sideBodyEl.innerHTML = spec.scenes.map((s, idx) => {
          const m = STEP_META[idx] || STEP_META[0];
          return `
            <button class="atlas-scene-list-item ${idx === state.sceneIdx ? "is-active" : ""}" data-jump="${idx}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <span class="atlas-scene-badge ${m.bCls}">${esc(s.badge || m.badge)}</span>
                <span style="font-size:11px;color:#64748b;font-weight:700">Scene ${idx + 1} / ${spec.scenes.length}</span>
              </div>
              <div style="font-size:13.5px;font-weight:800;color:#0f172a">${esc(s.headline)}</div>
              <div style="font-size:12px;color:#475569;margin-top:2px">${esc((s.paragraphs && s.paragraphs[0]) ? s.paragraphs[0].replace(/\*\*/g, "").slice(0, 92) + "…" : "")}</div>
            </button>`;
        }).join("");
        sideBodyEl.querySelectorAll("[data-jump]").forEach(b => {
          b.addEventListener("click", () => {
            state.sideTab = "explain";
            goToScene(+b.getAttribute("data-jump"), true);
          });
        });
        return;
      }

      const paras = sc.paragraphs || sc.captions || [];
      const callout = sc.callout || null;
      const calloutCls = callout ? (callout.tone === "tip" ? "c-tip" : (callout.tone === "warn" ? "c-warn" : "")) : "";
      const calloutIcon = callout ? (callout.tone === "tip" ? "✓" : (callout.tone === "warn" ? "⚠" : "◆")) : "◆";

      sideBodyEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span class="atlas-scene-badge ${meta.bCls}">${esc(sc.badge || meta.badge)}</span>
          <span style="font-size:12px;color:#64748b;font-weight:700">Scene ${state.sceneIdx + 1} / ${spec.scenes.length}</span>
        </div>
        <h4 style="font-size:17px;font-weight:800;color:#0f172a;line-height:1.3;margin-bottom:12px">${esc(sc.headline)}</h4>
        <div id="atlas-explain-paras">
          ${paras.map((p, idx) => `<p class="atlas-explain-p ${idx === 0 ? "is-spoken" : ""}" data-pidx="${idx}">${fmtInline(p)}</p>`).join("")}
        </div>
        ${callout ? `
          <div class="atlas-callout ${calloutCls}">
            <div class="atlas-callout-head"><span>${calloutIcon}</span> <span>${esc(callout.label || "KEY IDEA")}</span></div>
            <div class="atlas-callout-text">${fmtInline(callout.text)}</div>
          </div>
        ` : ""}
        ${Array.isArray(sc.changes) && sc.changes.length ? `
          <div class="atlas-changes-title">What Changed</div>
          ${sc.changes.map(ch => {
            const isWarn = ch.startsWith("!") || ch.startsWith("−") || ch.startsWith("-");
            const clean = ch.replace(/^[+!−-]\s*/, "");
            return `
              <div class="atlas-change-item">
                <span class="atlas-change-sign ${isWarn ? "s-warn" : ""}">${isWarn ? "!" : "+"}</span>
                <span>${fmtInline(clean)}</span>
              </div>`;
          }).join("")}
        ` : ""}
      `;
    }

    function renderSceneChrome() {
      const sc = spec.scenes[state.sceneIdx];
      const meta = STEP_META[state.sceneIdx] || STEP_META[0];
      badgeEl.className = `atlas-scene-badge ${meta.bCls}`;
      badgeEl.textContent = sc.badge || meta.badge;
      countEl.textContent = `Scene ${state.sceneIdx + 1} of ${spec.scenes.length}`;
      headlineEl.textContent = sc.headline;

      // KPIs
      kpiGridEl.innerHTML = (sc.kpis || []).slice(0, 4).map(([lbl, val, tone]) => {
        const tCls = tone === "good" ? "kpi-good" : (tone === "bad" ? "kpi-bad" : "");
        return `
          <div class="atlas-kpi-card ${tCls}">
            <div class="atlas-kpi-lbl">${esc(lbl)}</div>
            <div class="atlas-kpi-val">${esc(val)}</div>
          </div>`;
      }).join("");

      // Spec Note
      if (sc.note && sc.note.title) {
        noteHeadEl.textContent = sc.note.title;
        noteBodyEl.textContent = (sc.note.lines || []).join("\n");
      } else {
        noteEl.classList.remove("is-visible");
      }

      // Legend
      const uniqueStreams = [];
      const seenLegend = new Set();
      (sc.packets || []).forEach(pk => {
        const lname = pk.stream || pk.label || "data flow";
        if (!seenLegend.has(lname)) {
          seenLegend.add(lname);
          uniqueStreams.push({ name: lname, color: (PACKET_COLORS[pk.color] || PACKET_COLORS.blue).fill });
        }
      });
      legendEl.innerHTML = uniqueStreams.length
        ? uniqueStreams.map(u => `<span class="atlas-legend-item"><span class="atlas-legend-dot" style="background:${u.color}"></span>${esc(u.name)}</span>`).join("")
        : `<span class="atlas-legend-item"><span class="atlas-legend-dot" style="background:#2563eb"></span>3D architecture state</span>`;

      playBtn.textContent = state.playing ? "❚❚" : "▶";
      renderStepper();
      renderSidePanel();
    }

    // Draw Shaded 3D Box in Isometric Projection with Painter's Face Sorting
    function drawIsoBox(cx, cy, z0, w, d, h, pal, strokeWidth = 1.35) {
      const hw = w / 2, hd = d / 2;
      const corners = [
        project(cx - hw, cy - hd, z0),     // 0
        project(cx + hw, cy - hd, z0),     // 1
        project(cx + hw, cy + hd, z0),     // 2
        project(cx - hw, cy + hd, z0),     // 3
        project(cx - hw, cy - hd, z0 + h), // 4
        project(cx + hw, cy - hd, z0 + h), // 5
        project(cx + hw, cy + hd, z0 + h), // 6
        project(cx - hw, cy + hd, z0 + h)  // 7
      ];
      const sideFaces = [
        { idx: [0, 1, 5, 4], shade: pal.sideA },
        { idx: [1, 2, 6, 5], shade: pal.sideB },
        { idx: [2, 3, 7, 6], shade: pal.sideA },
        { idx: [3, 0, 4, 7], shade: pal.sideB }
      ].map(f => ({
        ...f,
        depth: (corners[f.idx[0]].depth + corners[f.idx[1]].depth + corners[f.idx[2]].depth + corners[f.idx[3]].depth) / 4
      })).sort((a, b) => a.depth - b.depth);

      // Keep the two front-most side faces + top face
      const visibleSides = sideFaces.slice(2);
      let out = "";
      visibleSides.forEach(f => {
        const pts = f.idx.map(k => `${corners[k].x.toFixed(1)},${corners[k].y.toFixed(1)}`).join(" ");
        out += `<polygon points="${pts}" fill="${f.shade}" stroke="${pal.stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;
      });
      const topPts = [4, 5, 6, 7].map(k => `${corners[k].x.toFixed(1)},${corners[k].y.toFixed(1)}`).join(" ");
      out += `<polygon points="${topPts}" fill="${pal.top}" stroke="${pal.stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;
      return { svg: out, topCenter: project(cx, cy, z0 + h), baseCenter: project(cx, cy, z0), corners };
    }

    function drawEntity3D(ent, sc, now, progress) {
      const override = (sc.overrides && sc.overrides[ent.id]) || {};
      const colorName = override.color || ent.color || "violet";
      const pal = PALETTES[colorName] || PALETTES.violet;
      const kind = override.kind || ent.kind || "llm";
      const birth = state.birthTimes[ent.id] || 0;
      const ageMs = Math.max(0, now - birth);
      const pop = ageMs < 420 ? (0.35 + 0.65 * (1 - Math.pow(1 - ageMs / 420, 3))) : 1.0;

      const wx = ent.x, wy = ent.y;
      let svg = "";
      let topPt = project(wx, wy, 48);
      const basePt = project(wx, wy, 0);

      // Soft ground contact shadow
      svg += `<ellipse cx="${basePt.x.toFixed(1)}" cy="${(basePt.y + 4).toFixed(1)}" rx="${(34 * state.zoom * pop).toFixed(1)}" ry="${(16 * state.zoom * pop).toFixed(1)}" fill="rgba(15,23,42,0.07)"/>`;

      if (kind === "llm") {
        const b = drawIsoBox(wx, wy, 0, 74 * pop, 74 * pop, 44 * pop, pal, 1.5);
        svg += b.svg;
        topPt = b.topCenter;
        // Glowing inner core & 4-point sparkle star on top face
        svg += `<ellipse cx="${topPt.x.toFixed(1)}" cy="${topPt.y.toFixed(1)}" rx="${(21 * state.zoom * pop).toFixed(1)}" ry="${(11.5 * state.zoom * pop).toFixed(1)}" fill="${pal.sideA}" opacity="0.7"/>`;
        const s = 9 * state.zoom * pop;
        svg += `<path d="M ${topPt.x} ${topPt.y - s * 0.85} L ${topPt.x + s * 0.28} ${topPt.y - s * 0.22} L ${topPt.x + s} ${topPt.y} L ${topPt.x + s * 0.28} ${topPt.y + s * 0.22} L ${topPt.x} ${topPt.y + s * 0.85} L ${topPt.x - s * 0.28} ${topPt.y + s * 0.22} L ${topPt.x - s} ${topPt.y} L ${topPt.x - s * 0.28} ${topPt.y - s * 0.22} Z" fill="#ffffff" stroke="${pal.stroke}" stroke-width="1.3"/>`;
      } else if (kind === "gpu") {
        const status = override.status || ent.status || "ok"; // "ok" | "oom" | "busy"
        const ledColor = status === "oom" ? "#ef4444" : (status === "busy" ? "#f59e0b" : "#10b981");
        const pulseAlpha = status === "oom" ? (0.45 + 0.55 * Math.abs(Math.sin(now / 210))) : 0.95;
        const b = drawIsoBox(wx, wy, 0, 52 * pop, 52 * pop, 68 * pop, PALETTES.slate, 1.4);
        svg += b.svg;
        topPt = b.topCenter;
        // 3 glowing GPU Tensor/HBM bay bars
        [18, 34, 50].forEach(zh => {
          const p1 = project(wx - 14 * pop, wy + 26.5 * pop, zh * pop);
          const p2 = project(wx + 14 * pop, wy + 26.5 * pop, zh * pop);
          svg += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${ledColor}" stroke-width="${(3.4 * state.zoom).toFixed(1)}" stroke-linecap="round" opacity="${pulseAlpha.toFixed(2)}"/>`;
        });
        // Status badge right above GPU tower
        const badgeY = topPt.y - 12 * state.zoom;
        const badgeStroke = status === "oom" ? "#ef4444" : "#10b981";
        const badgeSym = status === "oom" ? "!" : "✓";
        svg += `<circle cx="${(topPt.x + 16 * state.zoom).toFixed(1)}" cy="${badgeY.toFixed(1)}" r="${(8.5 * state.zoom).toFixed(1)}" fill="#ffffff" stroke="${badgeStroke}" stroke-width="1.8"/>`;
        svg += `<text x="${(topPt.x + 16 * state.zoom).toFixed(1)}" y="${(badgeY + 3.5 * state.zoom).toFixed(1)}" text-anchor="middle" font-size="${(10 * state.zoom).toFixed(1)}" font-weight="800" fill="${badgeStroke}">${badgeSym}</text>`;
      } else if (kind === "memory") {
        // 3 stacked silicon memory wafers (SRAM / KV Cache / Titans Memory)
        [0, 16, 32].forEach((zOff, idx) => {
          const wPal = idx === 2 ? pal : (PALETTES[colorName] || PALETTES.cyan);
          const b = drawIsoBox(wx, wy, zOff * pop, 62 * pop, 62 * pop, 11 * pop, wPal, 1.2);
          svg += b.svg;
          if (idx === 2) topPt = b.topCenter;
        });
      } else if (kind === "adapter") {
        const b = drawIsoBox(wx, wy, 0, 56 * pop, 56 * pop, 22 * pop, pal, 1.4);
        svg += b.svg;
        topPt = b.topCenter;
        const r = 7 * state.zoom * pop;
        svg += `<rect x="${(topPt.x - r).toFixed(1)}" y="${(topPt.y - r * 0.55).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 1.1).toFixed(1)}" rx="2.5" fill="#ffffff" stroke="${pal.stroke}" stroke-width="1.3"/>`;
      } else if (kind === "router") {
        // Rotated diamond switch block (MoE / Jev 1.14 / Verifier / FSM)
        const b = drawIsoBox(wx, wy, 4 * pop, 54 * pop, 54 * pop, 30 * pop, pal, 1.5);
        svg += b.svg;
        topPt = b.topCenter;
        const pulseR = (11 + 3 * Math.sin(now / 320)) * state.zoom * pop;
        svg += `<ellipse cx="${topPt.x.toFixed(1)}" cy="${topPt.y.toFixed(1)}" rx="${pulseR.toFixed(1)}" ry="${(pulseR * 0.56).toFixed(1)}" fill="none" stroke="${pal.stroke}" stroke-width="1.5" stroke-dasharray="3 2"/>`;
        svg += `<circle cx="${topPt.x.toFixed(1)}" cy="${topPt.y.toFixed(1)}" r="${(4.2 * state.zoom).toFixed(1)}" fill="${pal.stroke}"/>`;
      } else if (kind === "tensor") {
        // Subdivided matrix / token patch slab
        const b = drawIsoBox(wx, wy, 0, 68 * pop, 52 * pop, 26 * pop, pal, 1.4);
        svg += b.svg;
        topPt = b.topCenter;
        [-12, 0, 12].forEach(dx => {
          const g1 = project(wx + dx * pop, wy - 20 * pop, 26.3 * pop);
          const g2 = project(wx + dx * pop, wy + 20 * pop, 26.3 * pop);
          svg += `<line x1="${g1.x.toFixed(1)}" y1="${g1.y.toFixed(1)}" x2="${g2.x.toFixed(1)}" y2="${g2.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="0.9" opacity="0.55"/>`;
        });
      } else if (kind === "shield") {
        const b = drawIsoBox(wx, wy, 0, 54 * pop, 54 * pop, 42 * pop, pal, 1.5);
        svg += b.svg;
        topPt = b.topCenter;
        const sh = 8 * state.zoom * pop;
        svg += `<path d="M ${topPt.x} ${topPt.y - sh} L ${topPt.x + sh * 0.85} ${topPt.y - sh * 0.45} L ${topPt.x + sh * 0.65} ${topPt.y + sh * 0.45} L ${topPt.x} ${topPt.y + sh * 0.95} L ${topPt.x - sh * 0.65} ${topPt.y + sh * 0.45} L ${topPt.x - sh * 0.85} ${topPt.y - sh * 0.45} Z" fill="#ffffff" stroke="${pal.stroke}" stroke-width="1.4"/>`;
      } else if (kind === "engineer") {
        // Charming Isometric Engineer / AI Agent Character (like Meera in AI Atlas!)
        const bob = Math.sin(now / 380) * 1.8 * state.zoom;
        const cx = basePt.x, cy = basePt.y + bob;
        const scZ = state.zoom * pop;
        // Legs
        svg += `<rect x="${(cx - 5.2 * scZ).toFixed(1)}" y="${(cy - 13 * scZ).toFixed(1)}" width="${(4.2 * scZ).toFixed(1)}" height="${(13 * scZ).toFixed(1)}" rx="${(2 * scZ).toFixed(1)}" fill="#334155"/>`;
        svg += `<rect x="${(cx + 1.0 * scZ).toFixed(1)}" y="${(cy - 13 * scZ).toFixed(1)}" width="${(4.2 * scZ).toFixed(1)}" height="${(13 * scZ).toFixed(1)}" rx="${(2 * scZ).toFixed(1)}" fill="#1e293b"/>`;
        // Torso jacket
        svg += `<rect x="${(cx - 7.5 * scZ).toFixed(1)}" y="${(cy - 28 * scZ).toFixed(1)}" width="${(15 * scZ).toFixed(1)}" height="${(16.5 * scZ).toFixed(1)}" rx="${(5 * scZ).toFixed(1)}" fill="${pal.stroke}"/>`;
        // Laptop / tablet held in front
        svg += `<polygon points="${(cx + 2 * scZ).toFixed(1)},${(cy - 19 * scZ).toFixed(1)} ${(cx + 12 * scZ).toFixed(1)},${(cy - 22 * scZ).toFixed(1)} ${(cx + 10 * scZ).toFixed(1)},${(cy - 14 * scZ).toFixed(1)} ${(cx + 1 * scZ).toFixed(1)},${(cy - 13 * scZ).toFixed(1)}" fill="#e0f2fe" stroke="#0284c7" stroke-width="1"/>`;
        // Head & hair
        svg += `<circle cx="${cx.toFixed(1)}" cy="${(cy - 35.5 * scZ).toFixed(1)}" r="${(6.8 * scZ).toFixed(1)}" fill="#f5d0fe" stroke="#7c3aed" stroke-width="1.1"/>`;
        svg += `<path d="M ${(cx - 6.8 * scZ).toFixed(1)} ${(cy - 36.5 * scZ).toFixed(1)} A ${(6.8 * scZ).toFixed(1)} ${(6.8 * scZ).toFixed(1)} 0 0 1 ${(cx + 6.8 * scZ).toFixed(1)} ${(cy - 36.5 * scZ).toFixed(1)} Z" fill="#1e1b4b"/>`;
        topPt = { x: cx, y: cy - 45 * scZ, depth: basePt.depth };
      }

      // Overlay Labels & Speech Bubble Tag
      const mainLbl = override.label || ent.label || "";
      const subLbl = override.sub !== undefined ? override.sub : (ent.sub || "");
      let overSvg = `
        <g transform="translate(${basePt.x.toFixed(1)}, ${(basePt.y + 23 * state.zoom).toFixed(1)})">
          <text y="0" text-anchor="middle" font-size="11.8" font-weight="800" fill="#0f172a" stroke="#ffffff" stroke-width="3.2" paint-order="stroke">${esc(mainLbl)}</text>
          ${subLbl ? `<text y="13.5" text-anchor="middle" font-size="10.2" font-weight="600" fill="#64748b" stroke="#ffffff" stroke-width="2.6" paint-order="stroke">${esc(subLbl)}</text>` : ""}
        </g>`;

      const tagSpec = sc.tags && sc.tags[ent.id];
      if (tagSpec) {
        const [tagTxt, tagTone] = Array.isArray(tagSpec) ? tagSpec : [tagSpec, "info"];
        const tColors = tagTone === "good"
          ? { bg: "#dcfce7", bd: "#86efac", fg: "#065f46" }
          : (tagTone === "bad"
            ? { bg: "#ffe4e6", bd: "#fda4af", fg: "#9f1239" }
            : (tagTone === "warn"
              ? { bg: "#fef3c7", bd: "#fcd34d", fg: "#92400e" }
              : { bg: "#eff6ff", bd: "#93c5fd", fg: "#1d4ed8" }));
        const tw = Math.max(58, tagTxt.length * 6.5 + 18);
        const hw = tw / 2;
        const ty = topPt.y - 11;
        overSvg += `
          <g transform="translate(${topPt.x.toFixed(1)}, ${ty.toFixed(1)})">
            <path d="M ${-hw} -23 H ${hw} Q ${hw + 4} -23 ${hw + 4} -19 V -8 Q ${hw + 4} -4 ${hw} -4 H 5 L 0 2 L -5 -4 H ${-hw} Q ${-hw - 4} -4 ${-hw - 4} -8 V -19 Q ${-hw - 4} -23 ${-hw} -23 Z"
              fill="${tColors.bg}" stroke="${tColors.bd}" stroke-width="1.3"/>
            <text y="-10.5" text-anchor="middle" font-size="10.4" font-weight="800" fill="${tColors.fg}">${esc(tagTxt)}</text>
          </g>`;
      }

      return { depth: basePt.depth, svg, overSvg };
    }

    function renderFrame(now) {
      if (state.disposed) return;
      const dt = Math.min(80, Math.max(0, now - state.lastFrameTs));
      state.lastFrameTs = now;

      const sc = spec.scenes[state.sceneIdx];
      const speed = speeds[state.speedIdx];
      if (state.playing) {
        state.elapsedMs += dt * speed;
        if (state.elapsedMs >= state.sceneDurationMs) {
          if (state.guided && state.sceneIdx < spec.scenes.length - 1) {
            goToScene(state.sceneIdx + 1, true);
          } else if (state.guided && state.sceneIdx === spec.scenes.length - 1) {
            state.elapsedMs = state.sceneDurationMs;
            state.playing = false;
            playBtn.textContent = "▶";
          } else {
            state.elapsedMs = state.elapsedMs % state.sceneDurationMs;
          }
        }
      }

      const activeSc = spec.scenes[state.sceneIdx];
      const progress = Math.max(0, Math.min(1, state.elapsedMs / state.sceneDurationMs));

      // Update circular stepper progress ring
      const ringEl = stepperEl.querySelector("#atlas-active-ring");
      if (ringEl) {
        const r = 16.5;
        const circ = 2 * Math.PI * r;
        ringEl.setAttribute("stroke-dashoffset", (circ * (1 - progress)).toFixed(1));
      }

      // Sync bite-sized 1-sentence cinema captions & progressive paragraph reveal
      const rawCaps = activeSc.captions || activeSc.paragraphs || [activeSc.headline];
      const biteCaps = [];
      rawCaps.forEach(chunk => {
        const clean = String(chunk || "").replace(/\*\*/g, "").replace(/`/g, "").trim();
        clean.split(/(?<=[.!?])\s+/).forEach(sent => {
          if (!sent) return;
          if (sent.length <= 105) biteCaps.push(sent);
          else {
            // Split long sentence near middle comma/dash/emdash for 2-line readability
            const mid = Math.floor(sent.length / 2);
            const cut = sent.indexOf(", ", mid - 25);
            if (cut > 25 && cut < sent.length - 20) {
              biteCaps.push(sent.slice(0, cut + 1));
              biteCaps.push(sent.slice(cut + 2));
            } else {
              biteCaps.push(sent);
            }
          }
        });
      });
      const caps = biteCaps.length ? biteCaps : [activeSc.headline];
      const capIdx = Math.min(caps.length - 1, Math.floor(progress * caps.length));
      const curCap = caps[capIdx] || "";
      ccPillEl.textContent = curCap;
      ccPillEl.classList.toggle("is-hidden", !state.ccOn || !curCap);
      speakCaption(curCap, `${state.sceneIdx}:${capIdx}`);

      if (state.sideTab === "explain") {
        const pEls = sideBodyEl.querySelectorAll(".atlas-explain-p");
        const pActiveMax = Math.floor(progress * pEls.length + 0.35);
        pEls.forEach((el, idx) => {
          el.classList.toggle("is-spoken", idx <= pActiveMax);
        });
      }

      // Spec note visibility (pops in smoothly at 12% of scene)
      if (activeSc.note && activeSc.note.title) {
        noteEl.classList.toggle("is-visible", progress >= 0.08);
      } else {
        noteEl.classList.remove("is-visible");
      }

      // Custom Concept-Specific 3D Diorama Renderer (31 Unique Visual Mechanics!)
      const customDiorama = window.ATLAS_DIORAMAS && window.ATLAS_DIORAMAS[conceptId];
      if (typeof customDiorama === "function") {
        const floorItems = [];
        const solidItems = [];
        const packetItems = [];
        const overItems = [];

        const d3 = {
          now, progress, speed, zoom: state.zoom, PALETTES, project,
          floor(w = 260, d = 185, title = spec.zoneTitle || "AI LAB", fill = "#eef6ff", stroke = "#93c5fd") {
            const pts = [project(-w, -d, 0), project(w, -d, 0), project(w, d, 0), project(-w, d, 0)]
              .map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
            const tp = project(-w + 20, -d + 16, 0);
            floorItems.push(`<polygon points="${pts}" fill="${fill}" fill-opacity="0.82" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="6 4"/>`);
            if (title) {
              floorItems.push(`<text x="${tp.x.toFixed(1)}" y="${(tp.y + 4).toFixed(1)}" font-size="9.8" font-weight="800" letter-spacing="0.08em" fill="#3b82f6">${esc(String(title).toUpperCase())}</text>`);
            }
          },
          platform(cx, cy, w, d, fill = "rgba(59,130,246,0.08)", stroke = "#93c5fd", title = "", z = 0.5) {
            const hw = w / 2, hd = d / 2;
            const pts = [project(cx - hw, cy - hd, z), project(cx + hw, cy - hd, z), project(cx + hw, cy + hd, z), project(cx - hw, cy + hd, z)]
              .map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
            const tp = project(cx - hw + 10, cy - hd + 12, z);
            floorItems.push(`<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.3" stroke-dasharray="4 3"/>`);
            if (title) {
              floorItems.push(`<text x="${tp.x.toFixed(1)}" y="${tp.y.toFixed(1)}" font-size="9.2" font-weight="800" fill="${stroke}">${esc(title)}</text>`);
            }
          },
          box(cx, cy, z0, w, d, h, colorName = "violet", opts = {}) {
            const pal = PALETTES[colorName] || PALETTES.violet;
            const op = opts.opacity != null ? opts.opacity : 1;
            const mid = project(cx, cy, z0 + h * 0.5);
            if (opts.wireframe) {
              const hw = w / 2, hd = d / 2;
              const c = [
                project(cx - hw, cy - hd, z0), project(cx + hw, cy - hd, z0),
                project(cx + hw, cy + hd, z0), project(cx - hw, cy + hd, z0),
                project(cx - hw, cy - hd, z0 + h), project(cx + hw, cy - hd, z0 + h),
                project(cx + hw, cy + hd, z0 + h), project(cx - hw, cy + hd, z0 + h)
              ];
              const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
              const topPts = [4,5,6,7].map(i => `${c[i].x.toFixed(1)},${c[i].y.toFixed(1)}`).join(" ");
              let s = `<g opacity="${op}"><polygon points="${topPts}" fill="${pal.top}" fill-opacity="0.32"/>`;
              edges.forEach(([i, j]) => {
                s += `<line x1="${c[i].x.toFixed(1)}" y1="${c[i].y.toFixed(1)}" x2="${c[j].x.toFixed(1)}" y2="${c[j].y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.15" stroke-dasharray="3 2.5"/>`;
              });
              if (opts.topText) {
                const tc = project(cx, cy, z0 + h);
                s += `<text x="${tc.x.toFixed(1)}" y="${(tc.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="${opts.topFont || 9.5}" font-weight="800" fill="${pal.accent}">${esc(opts.topText)}</text>`;
              }
              s += `</g>`;
              solidItems.push({ depth: mid.depth, svg: s });
            } else {
              const b = drawIsoBox(cx, cy, z0, w, d, h, pal, opts.strokeWidth || 1.25);
              let s = `<g opacity="${op}">${b.svg}`;
              if (opts.topText) {
                s += `<text x="${b.topCenter.x.toFixed(1)}" y="${(b.topCenter.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="${opts.topFont || 9.8}" font-weight="800" fill="${colorName === "slate" ? "#ffffff" : "#0f172a"}">${esc(opts.topText)}</text>`;
              }
              s += `</g>`;
              solidItems.push({ depth: mid.depth, svg: s });
            }
            if (opts.label) d3.label(cx, cy + d * 0.5 + 12, z0, opts.label, opts.sub || "");
            if (opts.tag) d3.tag(cx, cy, z0 + h + 8, opts.tag[0], opts.tag[1] || "info");
          },
          sphere(cx, cy, cz, r, colorName = "violet", opts = {}) {
            const pal = PALETTES[colorName] || PALETTES.violet;
            const pt = project(cx, cy, cz);
            const sr = r * state.zoom;
            const sh = project(cx, cy, 0);
            let s = "";
            if (cz > 4 && !opts.noShadow) {
              s += `<ellipse cx="${sh.x.toFixed(1)}" cy="${sh.y.toFixed(1)}" rx="${(sr * 0.85).toFixed(1)}" ry="${(sr * 0.42).toFixed(1)}" fill="rgba(15,23,42,0.08)"/>`;
            }
            s += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${(sr * 1.28).toFixed(1)}" fill="${pal.glow}"/>`;
            s += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${sr.toFixed(1)}" fill="${pal.sideB}" stroke="${pal.stroke}" stroke-width="1.5"/>`;
            s += `<circle cx="${(pt.x - sr * 0.28).toFixed(1)}" cy="${(pt.y - sr * 0.28).toFixed(1)}" r="${(sr * 0.36).toFixed(1)}" fill="#ffffff" opacity="0.72"/>`;
            if (opts.text) {
              s += `<text x="${pt.x.toFixed(1)}" y="${(pt.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">${esc(opts.text)}</text>`;
            }
            solidItems.push({ depth: pt.depth, svg: s });
            if (opts.label) d3.label(cx, cy, cz - r - 12, opts.label, opts.sub || "");
            if (opts.tag) d3.tag(cx, cy, cz + r + 8, opts.tag[0], opts.tag[1] || "info");
          },
          ring(cx, cy, cz, radius, stroke = "#2563eb", opts = {}) {
            const segs = opts.segs || 36;
            const pts = [];
            for (let i = 0; i <= segs; i++) {
              const a = (i / segs) * Math.PI * 2;
              const p = project(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, cz);
              pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
            }
            const mid = project(cx, cy, cz);
            const svg = `<polygon points="${pts.join(" ")}" fill="${opts.fill || "none"}" stroke="${stroke}" stroke-width="${opts.width || 1.8}" ${opts.dashed ? 'stroke-dasharray="5 4"' : ""}/>`;
            solidItems.push({ depth: mid.depth - 5, svg });
          },
          planeZ(cx, cy, cz, w, d, fill = "rgba(16,185,129,0.16)", stroke = "#10b981", label = "") {
            const hw = w / 2, hd = d / 2;
            const c = [project(cx - hw, cy - hd, cz), project(cx + hw, cy - hd, cz), project(cx + hw, cy + hd, cz), project(cx - hw, cy + hd, cz)];
            const pts = c.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
            const mid = project(cx, cy, cz);
            let s = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-dasharray="5 3"/>`;
            if (label) {
              s += `<text x="${c[1].x.toFixed(1)}" y="${(c[1].y - 5).toFixed(1)}" text-anchor="end" font-size="10" font-weight="800" fill="${stroke}" stroke="#ffffff" stroke-width="2.6" paint-order="stroke">${esc(label)}</text>`;
            }
            solidItems.push({ depth: mid.depth + 2, svg: s });
          },
          wall(x1, y1, x2, y2, z0, h, fill = "rgba(225,29,72,0.16)", stroke = "#e11d48", label = "") {
            const c = [project(x1, y1, z0), project(x2, y2, z0), project(x2, y2, z0 + h), project(x1, y1, z0 + h)];
            const pts = c.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
            const mid = project((x1 + x2) / 2, (y1 + y2) / 2, z0 + h / 2);
            const topMid = project((x1 + x2) / 2, (y1 + y2) / 2, z0 + h + 8);
            let s = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
            if (label) {
              s += `<text x="${topMid.x.toFixed(1)}" y="${topMid.y.toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="${stroke}" stroke="#ffffff" stroke-width="2.8" paint-order="stroke">${esc(label)}</text>`;
            }
            solidItems.push({ depth: mid.depth, svg: s });
          },
          beam(x1, y1, z1, x2, y2, z2, stroke = "#64748b", width = 2.0, dashed = false, glow = false) {
            const p1 = project(x1, y1, z1), p2 = project(x2, y2, z2);
            const mid = (p1.depth + p2.depth) / 2;
            let s = "";
            if (glow) {
              s += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${stroke}" stroke-width="${(width * 2.8).toFixed(1)}" stroke-linecap="round" opacity="0.22"/>`;
            }
            s += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${dashed ? 'stroke-dasharray="4 3"' : ""}/>`;
            solidItems.push({ depth: mid, svg: s });
          },
          curve3d(pts3d, stroke = "#2563eb", width = 2.4) {
            if (!pts3d || pts3d.length < 2) return;
            const projPts = pts3d.map(([x, y, z]) => project(x, y, z || 0));
            const dStr = projPts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
            const avgDepth = projPts.reduce((acc, p) => acc + p.depth, 0) / projPts.length;
            solidItems.push({ depth: avgDepth, svg: `<path d="${dStr}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>` });
          },
          gpu(wx, wy, status = "ok", label = "GPU", sub = "", scale = 0.88) {
            const fakeEnt = { id: "_g", kind: "gpu", x: wx, y: wy, status, label, sub };
            const res = drawEntity3D(fakeEnt, { overrides: { _g: { status } } }, now, progress);
            solidItems.push({ depth: res.depth, svg: res.svg });
            if (label) overItems.push(res.overSvg);
          },
          person(wx, wy, color = "blue", label = "", sub = "") {
            const fakeEnt = { id: "_p", kind: "engineer", x: wx, y: wy, color, label, sub };
            const res = drawEntity3D(fakeEnt, {}, now, progress);
            solidItems.push({ depth: res.depth, svg: res.svg });
            if (label) overItems.push(res.overSvg);
          },
          packet(x1, y1, z1, x2, y2, z2, color = "blue", label = "", phaseOffset = 0, arcH = 16) {
            const cycle = ((now / (1750 / speed)) + phaseOffset) % 1;
            const t = 0.5 - 0.5 * Math.cos(Math.PI * cycle);
            const wx = x1 + (x2 - x1) * t;
            const wy = y1 + (y2 - y1) * t;
            const wz = z1 + (z2 - z1) * t + Math.sin(Math.PI * t) * arcH;
            const pt = project(wx, wy, wz);
            const pc = PACKET_COLORS[color] || PACKET_COLORS.blue;
            const tPrev = Math.max(0, t - 0.11);
            const ptPrev = project(x1 + (x2 - x1) * tPrev, y1 + (y2 - y1) * tPrev, z1 + (z2 - z1) * tPrev + Math.sin(Math.PI * tPrev) * arcH);
            let s = `<line x1="${ptPrev.x.toFixed(1)}" y1="${ptPrev.y.toFixed(1)}" x2="${pt.x.toFixed(1)}" y2="${pt.y.toFixed(1)}" stroke="${pc.fill}" stroke-width="3" stroke-linecap="round" opacity="0.55"/>`;
            s += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="9.5" fill="${pc.halo}"/>`;
            s += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4.8" fill="${pc.fill}" stroke="#ffffff" stroke-width="1.5"/>`;
            if (label) {
              const pw = Math.max(46, label.length * 6.0 + 14);
              s += `<g transform="translate(${pt.x.toFixed(1)}, ${(pt.y - 13).toFixed(1)})">
                <rect x="${(-pw / 2).toFixed(1)}" y="-13.5" width="${pw.toFixed(1)}" height="15" rx="7.5" fill="${pc.pillBg}"/>
                <text y="-2.5" text-anchor="middle" font-size="9.4" font-weight="800" fill="#ffffff">${esc(label)}</text>
              </g>`;
            }
            packetItems.push(s);
          },
          label(wx, wy, wz, mainTxt, subTxt = "", fill = "#0f172a") {
            const p = project(wx, wy, wz);
            overItems.push(`<g transform="translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})">
              <text y="0" text-anchor="middle" font-size="11.2" font-weight="800" fill="${fill}" stroke="#ffffff" stroke-width="3" paint-order="stroke">${esc(mainTxt)}</text>
              ${subTxt ? `<text y="12.5" text-anchor="middle" font-size="9.8" font-weight="600" fill="#64748b" stroke="#ffffff" stroke-width="2.4" paint-order="stroke">${esc(subTxt)}</text>` : ""}
            </g>`);
          },
          tag(wx, wy, wz, textOrPair, tone = "info") {
            const text = Array.isArray(textOrPair) ? textOrPair[0] : textOrPair;
            const effTone = Array.isArray(textOrPair) ? (textOrPair[1] || tone) : tone;
            const p = project(wx, wy, wz);
            const tColors = effTone === "good"
              ? { bg: "#dcfce7", bd: "#86efac", fg: "#065f46" }
              : (effTone === "bad"
                ? { bg: "#ffe4e6", bd: "#fda4af", fg: "#9f1239" }
                : (effTone === "warn"
                  ? { bg: "#fef3c7", bd: "#fcd34d", fg: "#92400e" }
                  : { bg: "#eff6ff", bd: "#93c5fd", fg: "#1d4ed8" }));
            const tw = Math.max(54, String(text).length * 6.3 + 16);
            const hw = tw / 2;
            overItems.push(`<g transform="translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})">
              <path d="M ${-hw} -22 H ${hw} Q ${hw + 4} -22 ${hw + 4} -18 V -7 Q ${hw + 4} -3 ${hw} -3 H 5 L 0 2 L -5 -3 H ${-hw} Q ${-hw - 4} -3 ${-hw - 4} -7 V -18 Q ${-hw - 4} -22 ${-hw} -22 Z"
                fill="${tColors.bg}" stroke="${tColors.bd}" stroke-width="1.3"/>
              <text y="-9.5" text-anchor="middle" font-size="10" font-weight="800" fill="${tColors.fg}">${esc(text)}</text>
            </g>`);
          }
        };

        customDiorama(d3, state.sceneIdx, now, progress, activeSc);
        solidItems.sort((a, b) => a.depth - b.depth);

        svgEl.innerHTML = `
          <g class="layer-zones">${floorItems.join("")}</g>
          <g class="layer-ents">${solidItems.map(d => d.svg).join("")}</g>
          <g class="layer-packets">${packetItems.join("")}</g>
          <g class="layer-over">${overItems.join("")}</g>
        `;
        state.rafId = requestAnimationFrame(renderFrame);
        return;
      }

      // 1. Floor Blueprint Zone
      const fw = spec.floorW || 255;
      const fd = spec.floorD || 185;
      const fCorners = [
        project(-fw, -fd, 0),
        project(fw, -fd, 0),
        project(fw, fd, 0),
        project(-fw, fd, 0)
      ];
      const floorPts = fCorners.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
      const zoneTitlePt = project(-fw + 22, -fd + 16, 0);

      let zoneSvg = `
        <polygon points="${floorPts}" fill="#eef6ff" fill-opacity="0.82" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="6 4"/>
        <text x="${zoneTitlePt.x.toFixed(1)}" y="${(zoneTitlePt.y + 4).toFixed(1)}" font-size="10" font-weight="800" letter-spacing="0.09em" fill="#3b82f6">${esc((spec.zoneTitle || "AI ARCHITECTURE LAB").toUpperCase())}</text>
      `;

      // Optional sub-zone highlight
      if (activeSc.subZone) {
        const sz = activeSc.subZone;
        const zc = [
          project(sz.x - sz.w / 2, sz.y - sz.d / 2, 0.5),
          project(sz.x + sz.w / 2, sz.y - sz.d / 2, 0.5),
          project(sz.x + sz.w / 2, sz.y + sz.d / 2, 0.5),
          project(sz.x - sz.w / 2, sz.y + sz.d / 2, 0.5)
        ].map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
        zoneSvg += `<polygon points="${zc}" fill="${sz.fill || "rgba(16,185,129,0.09)"}" stroke="${sz.stroke || "#34d399"}" stroke-width="1.3" stroke-dasharray="4 3"/>`;
      }

      // Map entities by id
      const entMap = {};
      spec.entities.forEach(e => { entMap[e.id] = e; });
      const visibleIds = new Set(activeSc.visible || spec.entities.map(e => e.id));

      // 2. Links between visible entities
      const links = activeSc.links || spec.defaultLinks || [];
      let linksSvg = "";
      links.forEach((lnk, lIdx) => {
        const [fromId, toId, lStyle] = lnk;
        if (!visibleIds.has(fromId) || !visibleIds.has(toId)) return;
        const a = entMap[fromId], b = entMap[toId];
        if (!a || !b) return;
        const pa = project(a.x, a.y, 12);
        const pb = project(b.x, b.y, 12);
        const drawFrac = Math.min(1, progress * 3.5 - lIdx * 0.12);
        if (drawFrac <= 0) return;
        const lx = pa.x + (pb.x - pa.x) * drawFrac;
        const ly = pa.y + (pb.y - pa.y) * drawFrac;
        const strokeCol = lStyle === "bad" ? "#fda4af" : (lStyle === "good" ? "#6ee7b7" : "#94a3b8");
        linksSvg += `
          <line x1="${pa.x.toFixed(1)}" y1="${pa.y.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="${pa.x.toFixed(1)}" y1="${pa.y.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${strokeCol}" stroke-width="2" stroke-linecap="round" ${lStyle === "dashed" ? 'stroke-dasharray="5 4"' : ""}/>
        `;
      });

      // 3. Painter-sorted 3D Entities
      const drawnEnts = [];
      spec.entities.forEach(ent => {
        if (!visibleIds.has(ent.id)) return;
        drawnEnts.push(drawEntity3D(ent, activeSc, now, progress));
      });
      drawnEnts.sort((a, b) => a.depth - b.depth);

      // 4. Moving Animated Packets with Pill Labels
      let packetsSvg = "";
      (activeSc.packets || []).forEach((pk, pIdx) => {
        const a = entMap[pk.from], b = entMap[pk.to];
        if (!a || !b || !visibleIds.has(pk.from) || !visibleIds.has(pk.to)) return;
        const cycle = ((now / (1850 / speed)) + pIdx * 0.37) % 1;
        const t = 0.5 - 0.5 * Math.cos(Math.PI * cycle); // smooth ease-in-out
        const wx = a.x + (b.x - a.x) * t;
        const wy = a.y + (b.y - a.y) * t;
        const wz = 16 + Math.sin(Math.PI * t) * 14; // subtle 3D arc above floor!
        const pt = project(wx, wy, wz);
        const pc = PACKET_COLORS[pk.color] || PACKET_COLORS.blue;

        // Trail tail
        const tPrev = Math.max(0, t - 0.11);
        const ptPrev = project(a.x + (b.x - a.x) * tPrev, a.y + (b.y - a.y) * tPrev, 16 + Math.sin(Math.PI * tPrev) * 14);
        packetsSvg += `<line x1="${ptPrev.x.toFixed(1)}" y1="${ptPrev.y.toFixed(1)}" x2="${pt.x.toFixed(1)}" y2="${pt.y.toFixed(1)}" stroke="${pc.fill}" stroke-width="3.2" stroke-linecap="round" opacity="0.55"/>`;
        packetsSvg += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="10" fill="${pc.halo}"/>`;
        packetsSvg += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="5" fill="${pc.fill}" stroke="#ffffff" stroke-width="1.6"/>`;

        if (pk.label) {
          const pw = Math.max(52, pk.label.length * 6.2 + 16);
          packetsSvg += `
            <g transform="translate(${pt.x.toFixed(1)}, ${(pt.y - 14).toFixed(1)})">
              <rect x="${(-pw / 2).toFixed(1)}" y="-14" width="${pw.toFixed(1)}" height="16" rx="8" fill="${pc.pillBg}"/>
              <text y="-2.5" text-anchor="middle" font-size="9.8" font-weight="800" fill="#ffffff">${esc(pk.label)}</text>
            </g>`;
        }
      });

      svgEl.innerHTML = `
        <g class="layer-zones">${zoneSvg}</g>
        <g class="layer-links">${linksSvg}</g>
        <g class="layer-ents">${drawnEnts.map(d => d.svg).join("")}</g>
        <g class="layer-packets">${packetsSvg}</g>
        <g class="layer-over">${drawnEnts.map(d => d.overSvg).join("")}</g>
      `;

      state.rafId = requestAnimationFrame(renderFrame);
    }

    // Camera Mouse / Pointer / Wheel Controls
    viewportEl.addEventListener("pointerdown", (e) => {
      state.dragging = true;
      state.dragMode = e.shiftKey ? "pan" : "rotate";
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.startYaw = state.yaw;
      state.startPitch = state.pitch;
      state.startPanX = state.panX;
      state.startPanY = state.panY;
      viewportEl.setPointerCapture(e.pointerId);
    });

    viewportEl.addEventListener("pointermove", (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      if (state.dragMode === "pan") {
        state.panX = state.startPanX + dx;
        state.panY = state.startPanY + dy;
      } else {
        state.yaw = state.startYaw + dx * 0.0085;
        state.pitch = Math.max(0.28, Math.min(1.05, state.startPitch + dy * 0.0065));
      }
    });

    const endDrag = () => { state.dragging = false; };
    viewportEl.addEventListener("pointerup", endDrag);
    viewportEl.addEventListener("pointercancel", endDrag);

    viewportEl.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.09 : 0.92;
      state.zoom = Math.max(0.65, Math.min(1.8, state.zoom * factor));
    }, { passive: false });

    viewportEl.addEventListener("dblclick", () => {
      state.yaw = 0.72;
      state.pitch = 0.56;
      state.zoom = 1.0;
      state.panX = 0;
      state.panY = 18;
    });

    // Control Listeners
    prevBtn.addEventListener("click", () => goToScene(state.sceneIdx - 1, true));
    nextBtn.addEventListener("click", () => {
      if (state.sceneIdx === spec.scenes.length - 1) goToScene(0, true);
      else goToScene(state.sceneIdx + 1, true);
    });
    playBtn.addEventListener("click", () => {
      state.playing = !state.playing;
      if (state.playing && state.elapsedMs >= state.sceneDurationMs) {
        goToScene(0, true);
      }
      playBtn.textContent = state.playing ? "❚❚" : "▶";
      if (!state.playing) stopSpeech();
    });
    guidedBtn.addEventListener("click", () => {
      state.guided = !state.guided;
      guidedBtn.classList.toggle("is-on", state.guided);
    });
    voiceBtn.addEventListener("click", () => {
      state.voiceOn = !state.voiceOn;
      voiceBtn.classList.toggle("is-active", state.voiceOn);
      voiceBtn.textContent = state.voiceOn ? "🔊 Voice" : "🔇 Voice";
      if (!state.voiceOn) stopSpeech();
      else state.spokenKey = "";
    });
    ccBtn.addEventListener("click", () => {
      state.ccOn = !state.ccOn;
      ccBtn.classList.toggle("is-active", state.ccOn);
    });
    speedBtn.addEventListener("click", () => {
      state.speedIdx = (state.speedIdx + 1) % speeds.length;
      speedBtn.textContent = `${speeds[state.speedIdx]}×`;
    });
    replayBtn.addEventListener("click", () => goToScene(state.sceneIdx, true));
    expandBtn.addEventListener("click", () => {
      state.expanded = !state.expanded;
      rootEl.classList.toggle("is-expanded", state.expanded);
      expandBtn.classList.toggle("is-active", state.expanded);
      expandBtn.textContent = state.expanded ? "✕ Exit" : "⛶";
    });
    tabExplainBtn.addEventListener("click", () => {
      state.sideTab = "explain";
      renderSidePanel();
    });
    tabScenesBtn.addEventListener("click", () => {
      state.sideTab = "scenes";
      renderSidePanel();
    });

    // Initialize Scene 0 synchronously so frame 0 renders with zero delay
    markNewEntities(spec.scenes[0]);
    renderSceneChrome();
    state.lastFrameTs = performance.now();
    renderFrame(state.lastFrameTs);

    return {
      dispose() {
        state.disposed = true;
        if (state.rafId) cancelAnimationFrame(state.rafId);
        stopSpeech();
      }
    };
  }

  return { mount, destroy };
})();
