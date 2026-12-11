// Main Application Controller (v8): 22-Chapter Pedagogical Flow, Light Theme, URL Deep-Links & LocalStorage
window.App = {
  STORAGE_KEY: "ai_genius_22_progress_v1",

  state: {
    view: "lab",         // "lab" | "map" | "quiz"
    currentId: 2,        // Chapter 1 in Pedagogical Flow is Tokenizer Bias (id: 2)!
    moduleFilter: "ALL", // "ALL" | "M1".."M5" | "NEW"
    searchQuery: "",
    explored: new Set([2]),
    mastered: new Set(),
    quizAnswers: {}
  },

  init() {
    this.loadSavedProgress();
    this.applyUrlHash();
    this.renderSidebar();
    this.renderMain();
    this.updateProgress();

    window.addEventListener("hashchange", () => this.applyUrlHash(true));
    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
      if (this.state.view === "lab") {
        const order = window.FLOW_ORDERED_IDS || [];
        const pos = order.indexOf(this.state.currentId);
        if (e.key === "ArrowRight" && pos >= 0 && pos < order.length - 1) {
          this.selectConcept(order[pos + 1]);
        } else if (e.key === "ArrowLeft" && pos > 0) {
          this.selectConcept(order[pos - 1]);
        }
      }
    });
  },

  loadSavedProgress() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.explored)) this.state.explored = new Set(parsed.explored);
      if (Array.isArray(parsed.mastered)) this.state.mastered = new Set(parsed.mastered);
      if (parsed.quizAnswers && typeof parsed.quizAnswers === "object") this.state.quizAnswers = parsed.quizAnswers;
    } catch (_) {}
  },

  saveProgress() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        explored: Array.from(this.state.explored),
        mastered: Array.from(this.state.mastered),
        quizAnswers: this.state.quizAnswers
      }));
    } catch (_) {}
  },

  applyUrlHash(rerender = false) {
    const h = (window.location.hash || "").replace(/^#/, "").trim();
    if (h === "map" || h === "quiz") {
      this.state.view = h;
    } else if (h.startsWith("ch-")) {
      const chNum = parseInt(h.slice(3), 10);
      const found = window.CONCEPTS_DATA.find(x => x.chapterNum === chNum);
      if (found) {
        this.state.view = "lab";
        this.state.currentId = found.id;
        this.state.explored.add(found.id);
      }
    } else if (!h) {
      const firstId = (window.FLOW_ORDERED_IDS && window.FLOW_ORDERED_IDS[0]) || 2;
      this.state.currentId = firstId;
      this.state.explored.add(firstId);
    }
    this.syncTabButtons();
    if (rerender) {
      this.renderSidebar();
      this.renderMain();
      this.updateProgress();
    }
  },

  syncTabButtons() {
    ["lab", "map", "quiz"].forEach(v => {
      const btn = document.getElementById("tab-" + v);
      if (btn) btn.classList.toggle("active", v === this.state.view);
    });
  },

  setView(view) {
    this.state.view = view;
    this.syncTabButtons();
    if (view === "map" || view === "quiz") {
      history.replaceState(null, "", "#" + view);
    } else {
      const cur = window.CONCEPTS_DATA.find(x => x.id === this.state.currentId);
      if (cur) history.replaceState(null, "", `#ch-${cur.chapterNum}`);
    }
    this.renderMain();
  },

  setModuleFilter(flt) {
    this.state.moduleFilter = flt;
    document.querySelectorAll("#level-filters .filter-chip").forEach(ch => {
      ch.classList.toggle("active", ch.getAttribute("data-flt") === flt);
    });
    this.renderSidebar();
  },

  onSearch(q) {
    this.state.searchQuery = q.trim().toLowerCase();
    this.renderSidebar();
  },

  selectConcept(id) {
    this.state.currentId = id;
    this.state.explored.add(id);
    this.saveProgress();
    const sb = document.getElementById("sidebar");
    if (sb) sb.classList.remove("drawer-open");

    const cur = window.CONCEPTS_DATA.find(x => x.id === id);
    if (cur) history.replaceState(null, "", `#ch-${cur.chapterNum}`);

    if (this.state.view !== "lab") {
      this.state.view = "lab";
      this.syncTabButtons();
    }
    this.renderSidebar();
    this.renderMain();
    this.updateProgress();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  toggleMastered(id) {
    if (this.state.mastered.has(id)) this.state.mastered.delete(id);
    else this.state.mastered.add(id);
    this.saveProgress();
    this.renderSidebar();
    this.renderMain();
    this.updateProgress();
  },

  updateProgress() {
    const total = window.CONCEPTS_DATA.length;
    const lbl = document.getElementById("progress-label");
    const fill = document.getElementById("progress-fill");
    if (lbl) lbl.textContent = `${this.state.explored.size} / ${total} Explored (${this.state.mastered.size} Mastered)`;
    if (fill) fill.style.width = `${(this.state.explored.size / total) * 100}%`;
  },

  renderSidebar() {
    const list = document.getElementById("nav-list");
    if (!list) return;
    const q = this.state.searchQuery;
    const mf = this.state.moduleFilter;

    let html = "";
    (window.PEDAGOGICAL_MODULES || []).forEach(mod => {
      const items = mod.conceptIds
        .map(cid => window.CONCEPTS_DATA.find(x => x.id === cid))
        .filter(Boolean)
        .filter(c => {
          if (mf === "NEW" && !c.isFrontier) return false;
          if (mf !== "ALL" && mf !== "NEW" && c.moduleCode !== mf) return false;
          if (!q) return true;
          const hay = `${c.chapterNum} ${c.title} ${c.tagline} ${c.mlBridge} ${c.originTag} ${c.levers.join(" ")}`.toLowerCase();
          return hay.includes(q);
        });

      if (!items.length) return;
      html += `<div class="nav-group-header">${mod.shortLabel}</div>`;
      items.forEach(c => {
        const isAct = this.state.view === "lab" && this.state.currentId === c.id;
        const isMast = this.state.mastered.has(c.id);
        html += `
          <button class="nav-item ${isAct ? "active" : ""}" onclick="App.selectConcept(${c.id})">
            <div class="nav-num lvl-${c.level}">${c.chapterNum}</div>
            <div class="nav-text">
              <div class="nav-title">${c.title} ${c.isFrontier ? `<span style="color:#be123c;font-size:10px">★</span>` : ""}</div>
              <div class="nav-sub">${c.tagline}</div>
            </div>
            ${isMast ? `<span class="mastered-dot" title="Mastered"></span>` : ""}
          </button>`;
      });
    });

    list.innerHTML = html || `<div style="padding:14px;font-size:12.5px;color:#64748b">No matching chapters found.</div>`;

    const mj = document.getElementById("mobile-quick-jump");
    if (mj) {
      const total = window.CONCEPTS_DATA.length;
      const ordered = (window.FLOW_ORDERED_IDS || []).map(cid => window.CONCEPTS_DATA.find(x => x.id === cid)).filter(Boolean);
      mj.innerHTML = ordered.map(c =>
        `<option value="${c.id}" ${c.id === this.state.currentId ? "selected" : ""}>Ch ${c.chapterNum}/${total} [${c.moduleCode}] ${c.title}</option>`
      ).join("");
    }
  },

  renderMain() {
    const stage = document.getElementById("main-stage");
    if (!stage) return;

    if (this.state.view === "map") {
      if (window.AtlasTheater) window.AtlasTheater.destroy();
      this.renderArchitectureMap(stage);
      return;
    }
    if (this.state.view === "quiz") {
      if (window.AtlasTheater) window.AtlasTheater.destroy();
      this.renderQuiz(stage);
      return;
    }

    const total = window.CONCEPTS_DATA.length;
    const c = window.CONCEPTS_DATA.find(x => x.id === this.state.currentId) || window.CONCEPTS_DATA[0];
    const deep = (window.DEEP_CHAPTERS && window.DEEP_CHAPTERS[c.id]) || null;
    const cw = (window.CODE_WALKTHROUGHS && window.CODE_WALKTHROUGHS[c.id]) || null;
    const isMast = this.state.mastered.has(c.id);

    const order = window.FLOW_ORDERED_IDS || [];
    const flowIdx = order.indexOf(c.id);
    const prevConcept = flowIdx > 0 ? window.CONCEPTS_DATA.find(x => x.id === order[flowIdx - 1]) : null;
    const nextConcept = (flowIdx >= 0 && flowIdx < order.length - 1) ? window.CONCEPTS_DATA.find(x => x.id === order[flowIdx + 1]) : null;

    stage.innerHTML = `
      <section class="concept-hero">
        <div style="max-width:780px">
          <div class="hero-meta">
            <span class="badge lvl-${c.level}">CHAPTER ${c.chapterNum} OF ${total} · ${c.moduleShort.toUpperCase()}</span>
            <span class="tag-pill" style="${c.isFrontier ? "background:#ffe4e6;color:#be123c;border-color:#fda4af;font-weight:700" : ""}">${c.originTag}</span>
            ${c.levers.map(l => `<span class="tag-pill">${l}</span>`).join("")}
          </div>
          <h2>Chapter ${c.chapterNum}. ${c.title}</h2>
          <p class="concept-tagline">${c.tagline}</p>
        </div>
        <div class="hero-actions">
          <button class="btn ${isMast ? "btn-success" : ""}" onclick="App.toggleMastered(${c.id})">
            ${isMast ? "✓ Mastered" : "☆ Mark Mastered"}
          </button>
          ${prevConcept ? `<button class="btn" onclick="App.selectConcept(${prevConcept.id})">← Ch ${prevConcept.chapterNum}</button>` : ""}
          ${nextConcept ? `<button class="btn btn-primary" onclick="App.selectConcept(${nextConcept.id})">Next: Ch ${nextConcept.chapterNum} →</button>` : ""}
        </div>
      </section>

      <!-- QUICK-JUMP BAR -->
      <nav class="chapter-jump-bar" aria-label="Chapter sections">
        <span style="font-size:11px;font-weight:800;color:var(--text-dim);text-transform:uppercase;margin-right:4px">Jump to:</span>
        <button class="jump-pill" style="background:#eff6ff;color:#1d4ed8;border-color:#93c5fd;font-weight:800" onclick="App.scrollToSection('part-0-atlas')">🎬 Animated 3D Lesson</button>
        <button class="jump-pill" onclick="App.scrollToSection('part-1-intuition')">1. Intuition</button>
        <button class="jump-pill" onclick="App.scrollToSection('part-2-ml101')">2. ML 101 & Toy Math</button>
        <button class="jump-pill" onclick="App.scrollToSection('part-3-sim')">🧪 3. Interactive Simulator</button>
        <button class="jump-pill" onclick="App.scrollToSection('part-4-hood')">4. Equations</button>
        ${deep && deep.modernGenAiBridge ? `<button class="jump-pill" style="background:#f5f3ff;color:#6d28d9;border-color:#c4b5fd;font-weight:700" onclick="App.scrollToSection('part-genai-bridge')">🚀 2026 GenAI & LLM Link</button>` : ""}
        <button class="jump-pill" onclick="App.scrollToSection('part-5-story')">5. Case Study</button>
        <button class="jump-pill jump-pill-code" onclick="App.scrollToSection('part-7-code')">💻 7. Line-by-Line Code & Explanation</button>
      </nav>

      <!-- PART 0: AI ATLAS–STYLE INTERACTIVE 3D ANIMATED SCENE LESSON -->
      <div id="part-0-atlas">
        <div id="atlas-theater-mount"></div>
      </div>

      <!-- SECTION 1: THE BIG IDEA & PLAIN-ENGLISH STORY -->
      <section class="chapter-section" id="part-1-intuition">
        <div class="section-eyebrow" style="color:var(--accent-blue)">Part 1 · Plain-English Intuition</div>
        <h3>What Problem Does ${c.title} Actually Solve?</h3>
        <div class="prose-block">
          ${deep ? deep.intuitionStory.map(p => `<p>${this.formatProse(p)}</p>`).join("") : `<p>${this.formatProse(c.mlBridge)}</p>`}
        </div>
        <div class="analogy-callout">
          <div class="analogy-callout-title">💡 Everyday Mental Model</div>
          ${deep ? deep.analogyExpanded.map(p => `<p>${this.formatProse(p)}</p>`).join("") : `<p>${this.formatProse(c.analogy)}</p>`}
        </div>
      </section>

      <!-- SECTION 2: BRIDGING FROM ML 101 + TOY WORKED EXAMPLE -->
      <section class="chapter-section" id="part-2-ml101">
        <div class="section-eyebrow" style="color:var(--accent-indigo)">Part 2 · From Your ML 101 Foundations to Modern LLMs</div>
        <h3>How This Connects to Basic Machine Learning</h3>
        <div class="prose-block">
          ${deep ? deep.ml101DeepDive.map(p => `<p>${this.formatProse(p)}</p>`).join("") : `<p>${this.formatProse(c.mlBridge)}</p>`}
        </div>
        ${deep && deep.toyExample ? `
          <div class="toy-example-box">
            <div class="toy-example-title">🔢 Worked Toy Example With Small Numbers: ${this.formatProse(deep.toyExample.title)}</div>
            ${deep.toyExample.prose.map(p => `<p>${this.formatProse(p)}</p>`).join("")}
            <div class="toy-math-trace">${deep.toyExample.trace}</div>
          </div>
        ` : ""}
      </section>

      <!-- SECTION 3: INTERACTIVE WORKING PROTOTYPE -->
      <section class="sim-panel" id="part-3-sim">
        <div class="sim-header">
          <div class="sim-title-group">
            <span class="live-dot"></span>
            <div>
              <h3>Part 3 · Interactive Lab: ${c.simTitle}</h3>
              <div class="sim-subtitle">${c.simSubtitle}</div>
            </div>
          </div>
          <span class="tag-pill">Live Simulator · Ch ${c.chapterNum}</span>
        </div>
        <div class="sim-body">
          ${deep && deep.guidedExperiments ? `
            <div class="lab-experiments-box">
              <div class="lab-experiments-title">🧪 3 Hands-On Experiments to Try Below (Step-by-Step)</div>
              <ol class="lab-experiments-list">
                ${deep.guidedExperiments.map(exp => `<li>${this.formatProse(exp)}</li>`).join("")}
              </ol>
            </div>
          ` : ""}
          <div id="sim-mount"></div>
        </div>
      </section>

      <!-- SECTION 4: UNDER THE HOOD & EQUATION DECODER -->
      <section class="chapter-section" id="part-4-hood">
        <div class="section-eyebrow" style="color:var(--accent-amber)">Part 4 · Under the Hood & Equation Decoder</div>
        <h3>Step-by-Step Mechanics & What Every Math Symbol Means</h3>
        <ol class="expanded-steps" style="margin-bottom:20px">
          ${(deep ? deep.detailedSteps : c.howItWorks).map((step, i) => `
            <li>
              <span class="expanded-step-num">${i + 1}</span>
              <div class="expanded-step-body">${this.formatProse(step)}</div>
            </li>`).join("")}
        </ol>

        <div class="prose-block">
          <p>${this.formatProse(deep ? deep.mathNarrative : c.mathSummary)}</p>
        </div>
        <div class="formula-box">${(window.LATEX_FORMULAS && window.LATEX_FORMULAS[c.id]) ? this.escapeHtml(window.LATEX_FORMULAS[c.id]) : this.escapeHtml(c.formula)}</div>
        ${deep && deep.symbols ? `
          <table class="symbol-table">
            <thead>
              <tr><th>Symbol / Term</th><th>Plain-English Meaning</th></tr>
            </thead>
            <tbody>
              ${deep.symbols.map(([sym, desc]) => `<tr><td>${sym}</td><td>${this.formatProse(desc)}</td></tr>`).join("")}
            </tbody>
          </table>
        ` : ""}
      </section>

      <!-- OPTIONAL NEW-AGE 2026 GENAI & LLM BRIDGE SECTION -->
      ${deep && deep.modernGenAiBridge ? `
        <section class="chapter-section genai-bridge-section" id="part-genai-bridge">
          <div class="section-eyebrow" style="color:#7c3aed">New-Age Architecture Bridge · Classical ML ↔ 2026 GenAI & LLMs</div>
          <h3>${this.formatProse(deep.modernGenAiBridge.heading)}</h3>
          <div class="prose-block">
            <p>${this.formatProse(deep.modernGenAiBridge.intro)}</p>
          </div>
          <div class="genai-bridge-grid">
            ${deep.modernGenAiBridge.pillars.map(pl => `
              <div class="genai-bridge-item">
                <div class="genai-bridge-item-title">${this.formatProse(pl.title)}</div>
                <div class="genai-bridge-item-body">${this.formatProse(pl.body)}</div>
              </div>
            `).join("")}
          </div>
        </section>
      ` : ""}

      <!-- SECTION 5: FULL PRODUCTION WAR STORY -->
      <section class="chapter-section chapter-section-story" id="part-5-story">
        <div class="section-eyebrow" style="color:var(--accent-amber)">Part 5 · Real-World Production Case Study</div>
        <h3>How Teams Learn This the Hard Way in Production</h3>
        <div class="prose-block">
          ${deep ? deep.warStoryExpanded.map(p => `<p>${this.formatProse(p)}</p>`).join("") : `<p>${this.formatProse(c.warStory)}</p>`}
        </div>
      </section>

      <!-- SECTION 6: ENGINEERING DECISION GUIDE & CODE -->
      <section class="chapter-section">
        <div class="section-eyebrow" style="color:var(--accent-emerald)">Part 6 · Engineering Playbook & Decision Guide</div>
        <h3>When to Reach For ${c.title} — and Pitfalls to Avoid</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:18px;margin-bottom:20px">
          <div>
            <div style="font-size:13px;font-weight:800;color:var(--accent-emerald);margin-bottom:10px;letter-spacing:0.04em">✅ WHEN THIS IS THE RIGHT TOOL:</div>
            <ul class="expanded-list">
              ${(deep ? deep.whenToUseExpanded : c.whenToUse).map(w => `<li style="border-left-color:var(--accent-emerald)">${this.formatProse(w)}</li>`).join("")}
            </ul>
          </div>
          <div>
            <div style="font-size:13px;font-weight:800;color:var(--accent-rose);margin-bottom:10px;letter-spacing:0.04em">⚠️ SUBTLE TRAPS & WHEN TO SKIP IT:</div>
            <ul class="expanded-list">
              ${(deep ? deep.trapsExpanded : c.whenNotOrTrap).map(t => `<li style="border-left-color:var(--accent-rose)">${this.formatProse(t)}</li>`).join("")}
            </ul>
          </div>
        </div>

        <div style="font-size:13px;font-weight:800;color:var(--accent-blue);margin-bottom:8px;letter-spacing:0.04em">🛠️ QUICK PRODUCTION CLI / API CHEAT-SHEET:</div>
        <div class="code-snippet">${this.escapeHtml(c.codePlaybook)}</div>
      </section>

      <!-- SECTION 7: INTERACTIVE LINE-BY-LINE CODE WALKTHROUGH -->
      ${cw ? this.renderCodeWalkthroughSection(c, cw) : ""}

      <div class="bottom-nav">
        <div>
          ${prevConcept ? `<button class="btn" onclick="App.selectConcept(${prevConcept.id})">← Previous: Ch ${prevConcept.chapterNum}. ${prevConcept.title}</button>` : `<span></span>`}
        </div>
        <div style="font-size:12.5px;color:var(--text-muted)">Use ← and → keyboard keys anytime to walk through Chapters 1–31 in order</div>
        <div>
          ${nextConcept
            ? `<button class="btn btn-primary" onclick="App.selectConcept(${nextConcept.id})">Next in Flow: Ch ${nextConcept.chapterNum}. ${nextConcept.title} →</button>`
            : `<button class="btn btn-primary" onclick="App.setView('quiz')">Take the 16-Incident Production Quiz →</button>`}
        </div>
      </div>
    `;

    const atlasMount = document.getElementById("atlas-theater-mount");
    if (atlasMount && window.AtlasTheater) {
      window.AtlasTheater.mount(atlasMount, c.id);
    }

    const mount = document.getElementById("sim-mount");
    if (mount && window.Simulators && window.Simulators[c.id]) {
      window.Simulators[c.id].render(mount);
    }
    this.typesetMath();
  },

  renderArchitectureMap(stage) {
    stage.innerHTML = `
      <section class="concept-hero">
        <div>
          <div class="hero-meta"><span class="badge lvl-L4">UNIFIED 6-MODULE READING FLOW (CHAPTERS 1–31)</span></div>
          <h2>How All 31 Concepts Connect: Interactive 3D Frontier AI Architecture</h2>
          <p class="concept-tagline">Follow the complete 2024–2026 AI stack: Bytes & Vision (M1) → MLA, Flash & Titans Memory (M2) → MoE, Muon & Diffusion LLMs (M3) → FSMs & System-1 Jev 1.14 (M4) → LoRA, GRPO & COCONUT (M5) → V-JEPA 2, Mamba-2, DP & Provable Trust (M6).</p>
        </div>
      </section>

      <div id="atlas-map-overview-mount"></div>

      <div class="arch-stage">
        ${window.PEDAGOGICAL_MODULES.map(mod => `
          <div class="arch-lane" style="border-left:4px solid ${mod.color}">
            <div class="arch-lane-title" style="color:#0f172a">${mod.title}</div>
            <div class="arch-nodes">
              ${mod.conceptIds.map(id => {
                const c = window.CONCEPTS_DATA.find(x => x.id === id);
                return `
                  <button class="arch-node" onclick="App.selectConcept(${c.id})">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                      <span class="badge lvl-${c.level}">Ch ${c.chapterNum} · ${c.isDecision ? "◆ Decision" : (c.isFrontier ? "★ Frontier" : "PDF #" + c.id)}</span>
                      <span style="font-size:11px;font-weight:700;color:#0284c7">Read →</span>
                    </div>
                    <div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:4px">${c.title}</div>
                    <div style="font-size:12px;color:#475569;line-height:1.45">${c.tagline}</div>
                  </button>`;
              }).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
    const mapMount = document.getElementById("atlas-map-overview-mount");
    if (mapMount && window.AtlasTheater) {
      window.AtlasTheater.mount(mapMount, "MAP_OVERVIEW");
    }
  },

  renderQuiz(stage) {
    const answeredCount = Object.keys(this.state.quizAnswers).length;
    const correctCount = Object.entries(this.state.quizAnswers).filter(([idx, ans]) => window.QUIZ_DATA[idx] && window.QUIZ_DATA[idx].answer === ans).length;

    stage.innerHTML = `
      <section class="concept-hero">
        <div>
          <div class="hero-meta"><span class="badge lvl-L3">PRODUCTION DIAGNOSTIC DRILL · 12 OUTAGES</span></div>
          <h2>12 Real-World AI Outages — Diagnose the Root Mechanism</h2>
          <p class="concept-tagline">Test your instincts across both the original 16 concepts and the 6 new 2026 Frontier pillars.</p>
        </div>
        <div class="kpi-box" style="min-width:190px;background:#ffffff">
          <div class="kpi-label">Diagnostic Score</div>
          <div class="kpi-value" style="color:#059669">${correctCount} / ${window.QUIZ_DATA.length}</div>
          <div class="kpi-sub">${answeredCount} of ${window.QUIZ_DATA.length} incidents triaged</div>
        </div>
      </section>

      ${window.QUIZ_DATA.map((item, qIdx) => {
        const picked = this.state.quizAnswers[qIdx];
        const hasAnswered = picked !== undefined;
        const linkedConcept = window.CONCEPTS_DATA.find(x => x.id === item.conceptId);
        return `
          <div class="quiz-card">
            <div style="font-size:14.5px;font-weight:700;color:#0f172a;line-height:1.55">${item.q}</div>
            <div class="quiz-options">
              ${item.options.map((opt, oIdx) => {
                let cls = "";
                if (hasAnswered) {
                  if (oIdx === item.answer) cls = "correct";
                  else if (oIdx === picked) cls = "wrong";
                }
                return `<button class="quiz-opt ${cls}" onclick="App.answerQuiz(${qIdx}, ${oIdx})">${opt}</button>`;
              }).join("")}
            </div>
            ${hasAnswered ? `
              <div style="margin-top:12px;padding:12px 15px;border-radius:8px;background:${picked === item.answer ? "#ecfdf5" : "#fff1f2"};border-left:4px solid ${picked === item.answer ? "#059669" : "#e11d48"};font-size:13.2px;color:#1e293b;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
                <span style="flex:1;min-width:220px"><strong>${picked === item.answer ? "✓ Spot on!" : "✗ Root Cause:"}</strong> ${item.explain}</span>
                ${linkedConcept ? `<button class="btn" onclick="App.selectConcept(${linkedConcept.id})">Open Chapter ${linkedConcept.chapterNum} →</button>` : ""}
              </div>
            ` : ""}
          </div>`;
      }).join("")}
    `;
  },

  answerQuiz(qIdx, oIdx) {
    this.state.quizAnswers[qIdx] = oIdx;
    this.saveProgress();
    this.renderMain();
  },

  renderCodeWalkthroughSection(c, cw) {
    const codeLines = cw.code.split("\n");
    return `
      <section class="chapter-section" id="part-7-code" style="border-color:#93c5fd">
        <div class="code-walkthrough-header">
          <div>
            <div class="section-eyebrow" style="color:var(--accent-indigo)">Part 7 · Annotated Code Walkthrough (Line-by-Line Linked to Theory)</div>
            <h3 style="margin-bottom:4px">${cw.title}</h3>
          </div>
          <button class="btn" id="copy-cw-btn" onclick="App.copyWalkthroughCode(${c.id})">📋 Copy Full Python Snippet</button>
        </div>

        <div class="prose-block" style="margin-bottom:14px">
          <p>${cw.intro}</p>
          <p style="font-size:13.5px;color:#92400e;background:#fffbeb;border:1px solid #fde68a;padding:8px 12px;border-radius:7px">💡 <strong>Interactive Tip:</strong> Click any <em>Line-by-Line Explanation Card</em> below (or click any line inside the code editor) to highlight those exact lines in warm gold and trace how each block connects back to Parts 1–5!</p>
        </div>

        <div class="numbered-code-box" id="cw-code-box">
          ${codeLines.map((line, idx) => {
            const ln = idx + 1;
            return `
              <div class="code-line-row" data-ln="${ln}" onclick="App.onLineClick(${ln})">
                <span class="code-line-num">${String(ln).padStart(2, "0")}</span>
                <span class="code-line-text">${this.escapeHtml(line) || " "}</span>
              </div>`;
          }).join("")}
        </div>

        <div style="font-size:12.5px;font-weight:800;color:#4338ca;margin-bottom:10px;letter-spacing:0.05em">
          🔍 LINE-BY-LINE EXPLANATION & CROSS-REFERENCES TO EARLIER SECTIONS:
        </div>
        <div class="annotations-stack" id="cw-ann-stack">
          ${cw.annotations.map((ann, aIdx) => {
            const snippetSlice = codeLines.slice(ann.start - 1, ann.end).join("\n");
            const rangeLabel = ann.start === ann.end ? `Line ${String(ann.start).padStart(2, "0")}` : `Lines ${String(ann.start).padStart(2, "0")}–${String(ann.end).padStart(2, "0")}`;
            return `
              <div class="annotation-card" data-aidx="${aIdx}" data-start="${ann.start}" data-end="${ann.end}" onclick="App.highlightRange(${ann.start}, ${ann.end}, ${aIdx})">
                <div class="ann-top-bar">
                  <span class="ann-lines-badge">${rangeLabel}</span>
                  <span class="ann-ref-pill">🔗 ${ann.ref}</span>
                </div>
                <div class="ann-code-echo">${this.escapeHtml(snippetSlice)}</div>
                <div class="ann-body-text">${this.formatProse(ann.explain)}</div>
              </div>`;
          }).join("")}
        </div>
      </section>
    `;
  },

  highlightRange(start, end, aIdx) {
    document.querySelectorAll("#cw-code-box .code-line-row").forEach(row => {
      const ln = +row.getAttribute("data-ln");
      row.classList.toggle("highlighted", ln >= start && ln <= end);
    });
    document.querySelectorAll("#cw-ann-stack .annotation-card").forEach(card => {
      card.classList.toggle("active-ann", +card.getAttribute("data-aidx") === aIdx);
    });
  },

  onLineClick(ln) {
    const cards = Array.from(document.querySelectorAll("#cw-ann-stack .annotation-card"));
    const match = cards.find(card => ln >= +card.getAttribute("data-start") && ln <= +card.getAttribute("data-end"));
    if (match) {
      const s = +match.getAttribute("data-start");
      const e = +match.getAttribute("data-end");
      const aIdx = +match.getAttribute("data-aidx");
      this.highlightRange(s, e, aIdx);
      match.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  },

  copyWalkthroughCode(id) {
    const cw = window.CODE_WALKTHROUGHS && window.CODE_WALKTHROUGHS[id];
    if (!cw) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cw.code);
      const btn = document.getElementById("copy-cw-btn");
      if (btn) {
        btn.textContent = "✓ Copied!";
        setTimeout(() => { btn.textContent = "📋 Copy Full Python Snippet"; }, 1800);
      }
    }
  },

  scrollToSection(secId) {
    const el = document.getElementById(secId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  typesetMath() {
    const stage = document.getElementById("main-stage");
    if (!stage || typeof window.renderMathInElement !== "function") return;
    try {
      window.renderMathInElement(stage, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    } catch (_) {}
  },

  formatProse(str) {
    if (!str) return "";
    // Protect \( ... \) math spans first so markdown formatting never alters math tokens!
    const mathSpans = [];
    const tokenized = str.replace(/\\\([\s\S]*?\\\)/g, (m) => {
      mathSpans.push(this.escapeHtml(m));
      return `@@MATH_${mathSpans.length - 1}@@`;
    });
    const formatted = tokenized
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*([^\s*][^*]*?[^\s*])\*(?=[\s.,!?;:)]|$)/g, "$1<em>$2</em>");
    return formatted.replace(/@@MATH_(\d+)@@/g, (_, idx) => mathSpans[+idx]);
  },

  escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
};

window.addEventListener("DOMContentLoaded", () => window.App.init());
