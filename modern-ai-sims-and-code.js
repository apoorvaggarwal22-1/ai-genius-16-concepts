// Light-Theme Interactive SVG Simulators & Part-7 Line-by-Line Code Walkthroughs for Chapters 23–31 (Dec 2024 – Dec 2026)
window.Simulators = window.Simulators || {};
window.CODE_WALKTHROUGHS = window.CODE_WALKTHROUGHS || {};

// ============================================================================
// ID 23: VISION 14x14 PATCHIFICATION & 2x2 PIXEL-SHUFFLE SIMULATOR
// ============================================================================
window.Simulators[23] = {
  state: { res: 1008, pool2x2: true },
  render(root) {
    const s = this.state;
    const gridN = Math.round(s.res / 14);
    const rawPatches = gridN * gridN;
    const llmTokens = s.pool2x2 ? Math.round(rawPatches / 4) : rawPatches;
    const previewCells = Math.min(12, Math.max(4, Math.round(gridN / 8)));
    const cw = 156 / previewCells;
    let rects = "";
    for (let r = 0; r < previewCells; r++) {
      for (let c = 0; c < previewCells; c++) {
        rects += `<rect x="${18 + c * cw}" y="${22 + r * cw}" width="${cw - 1.5}" height="${cw - 1.5}" fill="${(r + c) % 2 === 0 ? "#bae6fd" : "#e0f2fe"}" stroke="#0284c7" stroke-width="0.7"/>`;
      }
    }
    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. Image Resolution <span class="ctrl-val">${s.res} × ${s.res} px</span></span>
          <input type="range" min="336" max="1680" step="168" value="${s.res}" oninput="Simulators[23].setRes(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:250px">
          <span class="ctrl-label">2. VLM Spatial Pooling</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.pool2x2 ? "btn-success" : ""}" onclick="Simulators[23].setPool(true)">✓ 2×2 Pixel-Shuffle (÷4 Tokens)</button>
            <button class="btn ${!s.pool2x2 ? "btn-amber" : ""}" onclick="Simulators[23].setPool(false)">Unpooled 14×14 Patches</button>
          </div>
        </div>
      </div>
      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-label">Raw 14×14 ViT Patches</div><div class="kpi-value">${rawPatches.toLocaleString()}</div><div class="kpi-sub">${gridN} × ${gridN} grid</div></div>
        <div class="kpi-box"><div class="kpi-label">Injected LLM Tokens</div><div class="kpi-value" style="color:${llmTokens > 1500 ? "#e11d48" : "#0284c7"}">${llmTokens.toLocaleString()} tok</div><div class="kpi-sub">${s.res >= 840 ? "Crisp 6pt OCR legibility ✓" : "Low-res scene mode"}</div></div>
      </div>
      <div class="viz-canvas" style="display:grid;grid-template-columns:195px 1fr;gap:14px;align-items:center">
        <svg viewBox="0 0 192 188" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <text x="96" y="15" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">${gridN}×${gridN} ViT Patch Grid</text>
          ${rects}
        </svg>
        <div style="padding:12px;background:#ffffff;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;color:#1e293b">
          <strong>Multimodal Embedding Sequence:</strong><br/>
          <span class="token-pill" style="background:#f3e8ff;border-color:#c084fc;color:#6d28d9">&lt;IMG&gt;</span>
          <span class="token-pill" style="background:#e0f2fe;border-color:#0284c7;color:#0369a1">${llmTokens} Visual Patch Vectors</span>
          <span class="token-pill" style="background:#f3e8ff;border-color:#c084fc;color:#6d28d9">&lt;/IMG&gt;</span>
          <span class="token-pill">"Locate"</span><span class="token-pill">"duplicate"</span><span class="token-pill">"line"</span>
        </div>
      </div>`;
  },
  setRes(v) { this.state.res = +v; this.refresh(); },
  setPool(v) { this.state.pool2x2 = v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 24: TYPESAFE JEV 1.14 (SYSTEM ONE & RLCD) PLAYGROUND
// ============================================================================
window.Simulators[24] = {
  state: { scenario: "billing", highRiskCutoff: 0.90 },
  scenarios: {
    billing: {
      label: "Case 1: Double-Charged $89 Receipt + Photo (Clear Billing + Box)",
      stateText: `"Customer: Charged $89.00 twice on Oct 14! Attached receipt photo."`,
      tokens: 610,
      choiceProbs: { billing: 0.96, bug: 0.01, account: 0.03 },
      companionNoul: 0.98,
      scoreVal: 2.3,
      refundNoul: 0.94,
      box: { top: 0.38, bottom: 0.54, left: 0.14, right: 0.86 }
    },
    spam: {
      label: "Case 2: Out-of-Scope Pizza Recipe Spam (Caught by Companion Noul!)",
      stateText: `"Best sourdough pizza dough hydration ratio is 68% with Tipo 00 flour..."`,
      tokens: 420,
      choiceProbs: { billing: 0.31, bug: 0.38, account: 0.31 },
      companionNoul: 0.06,
      scoreVal: 0.1,
      refundNoul: 0.01,
      box: null
    },
    ambig_bug: {
      label: "Case 3: Ambiguous Checkout Freeze (Medium Prob -> Escalate!)",
      stateText: `"Screen spun for 20s when I clicked Pay—not sure if card went through or app crashed."`,
      tokens: 540,
      choiceProbs: { billing: 0.54, bug: 0.43, account: 0.03 },
      companionNoul: 0.95,
      scoreVal: 2.6,
      refundNoul: 0.72,
      box: { top: 0.62, bottom: 0.78, left: 0.25, right: 0.75 }
    }
  },
  render(root) {
    const s = this.state;
    const sc = this.scenarios[s.scenario];
    const entries = Object.entries(sc.choiceProbs).sort((a, b) => b[1] - a[1]);
    const topChoice = entries[0][0], topProb = entries[0][1];
    // Official TypeSafe 3-option Choice confidence formula: (3 * p_max - 1) / 2
    const choiceConf = +Math.max(0, (3 * topProb - 1) / 2).toFixed(2);
    const reqCostUsd = ((sc.tokens * 0.042) / 1e6).toFixed(6);
    const monthly10M = Math.round((10e6 * sc.tokens * 0.042) / 1e6);

    let decisionBanner = "";
    if (sc.companionNoul < 0.40) {
      decisionBanner = `🛑 COMPANION NOUL FIRED (any_fit.noul = ${sc.companionNoul}): Input matches NONE of {billing, bug, account} → Drop / Out-of-Scope Queue!`;
    } else if (topProb < 0.67) {
      decisionBanner = `⚠️ LOW CONFIDENCE (conf = ${choiceConf}, top prob = ${topProb}): Ambiguous between billing & bug → Route to Human Triage!`;
    } else if (sc.refundNoul >= s.highRiskCutoff) {
      decisionBanner = `✅ AUTO-EXECUTE: Route → '${topChoice}' (p=${topProb}) AND Auto-Approve Refund (refund.noul=${sc.refundNoul} ≥ ${s.highRiskCutoff})!`;
    } else {
      decisionBanner = `🔶 HYBRID GATE: Auto-route → '${topChoice}' (p=${topProb}), Queue Refund for 1-Click Confirm (refund.noul=${sc.refundNoul} < ${s.highRiskCutoff} cutoff).`;
    }

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:290px">
          <span class="ctrl-label">1. Shared Input <code>state</code> Sent to <code>POST /v1/systemone</code></span>
          <select onchange="Simulators[24].setSc(this.value)">
            <option value="billing" ${s.scenario === "billing" ? "selected" : ""}>Case 1: Double-Charge + Receipt Photo</option>
            <option value="spam" ${s.scenario === "spam" ? "selected" : ""}>Case 2: Out-of-Scope Pizza Spam (Companion Noul)</option>
            <option value="ambig_bug" ${s.scenario === "ambig_bug" ? "selected" : ""}>Case 3: Ambiguous Checkout Freeze</option>
          </select>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Auto-Refund Noul Cutoff <span class="ctrl-val">noul ≥ ${s.highRiskCutoff.toFixed(2)}</span></span>
          <input type="range" min="0.65" max="0.98" step="0.03" value="${s.highRiskCutoff}" oninput="Simulators[24].setCut(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Model & Post-Training</div>
          <div class="kpi-value" style="font-size:15px;color:#4f46e5">jev-1.14.0 (RLCD)</div>
          <div class="kpi-sub">64k default / 262k long-context</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Cost for All 5 Questions</div>
          <div class="kpi-value" style="color:#059669">$${reqCostUsd}</div>
          <div class="kpi-sub">$0.042/Mtok in · <strong>$0.00 out!</strong></div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">10M Decisions/Mo Bill</div>
          <div class="kpi-value" style="color:#0284c7">$${monthly10M}/mo</div>
          <div class="kpi-sub">vs ~$18,000+/mo on Chat LLMs!</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="font-family:monospace;font-size:12px;color:#334155;margin-bottom:10px"><strong>Ingested State (${sc.tokens} tok, read ONCE):</strong> ${sc.stateText}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px;margin-bottom:12px">
          <div style="padding:11px;border-radius:8px;background:#ffffff;border:1.5px solid #93c5fd">
            <div style="font-size:11px;font-weight:800;color:#0369a1">1. CHOICE: route</div>
            <div style="font-family:monospace;font-size:12px;margin-top:4px;color:#0f172a">
              choice: <strong>"${topChoice}"</strong> (p=${topProb})<br/>
              confidence: <strong>${choiceConf}</strong>
            </div>
          </div>
          <div style="padding:11px;border-radius:8px;background:#ffffff;border:1.5px solid ${sc.companionNoul < 0.4 ? "#f43f5e" : "#6ee7b7"}">
            <div style="font-size:11px;font-weight:800;color:#047857">2. COMPANION NOUL: any_fit?</div>
            <div style="font-family:monospace;font-size:12px;margin-top:4px;color:#0f172a">
              noul: <strong>${sc.companionNoul}</strong><br/>
              <span style="font-size:11px;color:#475569">P(belongs to valid options)</span>
            </div>
          </div>
          <div style="padding:11px;border-radius:8px;background:#ffffff;border:1.5px solid #c4b5fd">
            <div style="font-size:11px;font-weight:800;color:#6d28d9">3. SCORE + NOUL: urgency & refund</div>
            <div style="font-family:monospace;font-size:12px;margin-top:4px;color:#0f172a">
              urgency.score: <strong>${sc.scoreVal} / 3.0</strong><br/>
              refund.noul: <strong>${sc.refundNoul}</strong>
            </div>
          </div>
          <div style="padding:11px;border-radius:8px;background:#ffffff;border:1.5px solid #fcd34d">
            <div style="font-size:11px;font-weight:800;color:#b45309">4. BOX (New in Jev 1.14!):</div>
            <div style="font-family:monospace;font-size:11.5px;margin-top:4px;color:#0f172a">
              ${sc.box ? `{top:${sc.box.top}, btm:${sc.box.bottom},<br/> left:${sc.box.left}, right:${sc.box.right}}` : "No target object (null)"}
            </div>
          </div>
        </div>
        <div style="padding:11px 14px;border-radius:8px;background:#eff6ff;border-left:4px solid #4f46e5;font-size:13px;color:#0f172a">
          ${decisionBanner}
        </div>
      </div>`;
  },
  setSc(v) { this.state.scenario = v; this.refresh(); },
  setCut(v) { this.state.highRiskCutoff = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 25: BYTE LATENT TRANSFORMER (BLT) ENTROPY PATCHER
// ============================================================================
window.Simulators[25] = {
  state: { thresh: 1.5, sample: "code" },
  samples: {
    code: [
      { b: "d", h: 3.8 }, { b: "e", h: 0.4 }, { b: "f", h: 0.1 }, { b: "␣", h: 0.1 },
      { b: "c", h: 4.0 }, { b: "a", h: 0.9 }, { b: "l", h: 0.4 }, { b: "c", h: 0.2 }, { b: "u", h: 0.1 }, { b: "l", h: 0.05 }, { b: "a", h: 0.04 }, { b: "t", h: 0.03 }, { b: "e", h: 0.02 },
      { b: "(", h: 1.9 }, { b: "x", h: 3.5 }, { b: "=", h: 1.2 }, { b: "7", h: 3.4 }, { b: "9", h: 3.3 }, { b: ")", h: 0.3 }
    ],
    multi: [
      { b: "न", h: 3.6 }, { b: "म", h: 1.1 }, { b: "स्", h: 0.3 }, { b: "ते", h: 0.2 }, { b: "␣", h: 0.2 },
      { b: "A", h: 3.7 }, { b: "I", h: 1.8 }, { b: "␣", h: 0.3 },
      { b: "w", h: 3.4 }, { b: "o", h: 0.8 }, { b: "r", h: 0.3 }, { b: "l", h: 0.1 }, { b: "d", h: 0.1 }
    ]
  },
  render(root) {
    const s = this.state;
    const arr = this.samples[s.sample];
    const patches = [];
    let cur = [];
    arr.forEach((item, idx) => {
      if (idx > 0 && item.h >= s.thresh) {
        patches.push(cur);
        cur = [item];
      } else {
        cur.push(item);
      }
    });
    if (cur.length) patches.push(cur);

    const avgBytes = +(arr.length / patches.length).toFixed(2);
    const palette = ["#e0f2fe", "#dcfce7", "#fef3c7", "#f3e8ff", "#ffe4e6"];

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:240px">
          <span class="ctrl-label">1. Raw UTF-8 Byte Stream</span>
          <select onchange="Simulators[25].setSamp(this.value)">
            <option value="code" ${s.sample === "code" ? "selected" : ""}>Python Code + Unpredictable Digits</option>
            <option value="multi" ${s.sample === "multi" ? "selected" : ""}>Multilingual Greeting (Fair Patching!)</option>
          </select>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Entropy Patch Threshold (θ_g) <span class="ctrl-val">${s.thresh.toFixed(1)} bits</span></span>
          <input type="range" min="0.5" max="3.6" step="0.3" value="${s.thresh}" oninput="Simulators[25].setTh(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-label">Raw Input Bytes</div><div class="kpi-value">${arr.length} bytes</div><div class="kpi-sub">Zero BPE vocabulary table!</div></div>
        <div class="kpi-box"><div class="kpi-label">Heavy Latent Patches</div><div class="kpi-value" style="color:#0284c7">${patches.length} patches</div><div class="kpi-sub">Avg ${avgBytes} bytes / Transformer step</div></div>
      </div>

      <div class="viz-canvas">
        <div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:8px">Dynamic Entropy-Grouped Latent Patches (Spikes &gt; ${s.thresh.toFixed(1)} bits start a new patch):</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          ${patches.map((p, pi) => `
            <div style="padding:8px 11px;border-radius:8px;background:${palette[pi % palette.length]};border:1.5px solid #94a3b8">
              <div style="font-family:monospace;font-size:14px;font-weight:800;color:#0f172a">${p.map(x => x.b).join("")}</div>
              <div style="font-size:10px;color:#475569;margin-top:3px">Patch #${pi + 1} (${p.length}B · H₀=${p[0].h}b)</div>
            </div>
          `).join("")}
        </div>
      </div>`;
  },
  setSamp(v) { this.state.sample = v; this.refresh(); },
  setTh(v) { this.state.thresh = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 26: COCONUT CONTINUOUS LATENT-SPACE REASONING (BFS SUPERPOSITION)
// ============================================================================
window.Simulators[26] = {
  state: { mode: "coconut", step: 2 },
  render(root) {
    const s = this.state;
    const isCoco = s.mode === "coconut";
    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:300px">
          <span class="ctrl-label">1. Reasoning Paradigm</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${!isCoco ? "btn-amber" : ""}" onclick="Simulators[26].setMode('cot')">Verbal CoT (1 Word/Step Bottleneck)</button>
            <button class="btn ${isCoco ? "btn-success" : ""}" onclick="Simulators[26].setMode('coconut')">✓ COCONUT Continuous Thought (Latent BFS)</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Reasoning Step <span class="ctrl-val">Step ${s.step} / 3</span></span>
          <input type="range" min="1" max="3" step="1" value="${s.step}" oninput="Simulators[26].setStep(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-label">ProsQA Graph Accuracy</div><div class="kpi-value" style="color:${isCoco ? "#059669" : "#d97706"}">${isCoco ? "97.0%" : "77.5%"}</div><div class="kpi-sub">${isCoco ? "Holds parallel path superposition!" : "Commits early to dead-end branches"}</div></div>
        <div class="kpi-box"><div class="kpi-label">Generated Thinking Tokens</div><div class="kpi-value" style="color:#4f46e5">${isCoco ? "6 vectors + 3 words" : "142 English words"}</div><div class="kpi-sub">${isCoco ? "15× fewer autoregressive passes!" : "Heavy KV-Cache prose bloat"}</div></div>
      </div>

      <div class="viz-canvas">
        <svg viewBox="0 0 600 170" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <!-- Root Alice -->
          <circle cx="65" cy="85" r="22" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><text x="65" y="89" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0f172a">Alice</text>
          <!-- Hop 1: Bob, Carol, Dan -->
          <circle cx="240" cy="34" r="20" fill="${isCoco && s.step >= 1 ? "#f3e8ff" : (!isCoco && s.step >= 1 ? "#ffe4e6" : "#f1f5f9")}" stroke="${!isCoco && s.step >= 1 ? "#e11d48" : "#7c3aed"}" stroke-width="2"/>
          <text x="240" y="38" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a">Bob</text>

          <circle cx="240" cy="85" r="20" fill="${isCoco && s.step >= 1 ? "#dcfce7" : "#f1f5f9"}" stroke="#059669" stroke-width="2"/>
          <text x="240" y="89" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a">Carol ★</text>

          <circle cx="240" cy="136" r="20" fill="${isCoco && s.step >= 1 ? "#f3e8ff" : "#f1f5f9"}" stroke="#7c3aed" stroke-width="2"/>
          <text x="240" y="140" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a">Dan</text>

          <!-- Hop 2: Eve (Dead), Zoe (Goal!), Max (Dead) -->
          <circle cx="455" cy="34" r="20" fill="#fff1f2" stroke="#f43f5e"/><text x="455" y="38" text-anchor="middle" font-size="9.5" fill="#9f1239">Eve (Dead)</text>
          <circle cx="455" cy="85" r="23" fill="${s.step >= 2 && isCoco ? "#bbf7d0" : "#ecfdf5"}" stroke="#059669" stroke-width="2.5"/><text x="455" y="89" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#065f46">Zoe (Goal!)</text>
          <circle cx="455" cy="136" r="20" fill="#fff1f2" stroke="#f43f5e"/><text x="455" y="140" text-anchor="middle" font-size="9.5" fill="#9f1239">Max (Dead)</text>

          <line x1="87" y1="78" x2="220" y2="38" stroke="#94a3b8" stroke-width="2"/>
          <line x1="87" y1="85" x2="220" y2="85" stroke="#059669" stroke-width="2.5"/>
          <line x1="87" y1="92" x2="220" y2="132" stroke="#94a3b8" stroke-width="2"/>
          <line x1="260" y1="34" x2="435" y2="34" stroke="#fda4af" stroke-width="2"/>
          <line x1="260" y1="85" x2="432" y2="85" stroke="#059669" stroke-width="3"/>
          <line x1="260" y1="136" x2="435" y2="136" stroke="#fda4af" stroke-width="2"/>
        </svg>
        <div style="margin-top:8px;font-size:12.5px;color:#1e293b">
          ${isCoco
            ? `<strong>Latent Vector h_${s.step}:</strong> Encodes <code>0.34·Bob + 0.33·Carol + 0.33·Dan</code> simultaneously in 4096-D space → prunes dead ends Eve & Max in 1 pass without backtracking prose!`
            : `<strong>Verbal CoT Step ${s.step}:</strong> Forced to sample 1 word (<code>"Bob"</code>) → walks into dead-end <code>Eve</code> → burns 28 tokens writing <em>"Wait, Eve failed, let's backtrack..."</em>`}
        </div>
      </div>`;
  },
  setMode(m) { this.state.mode = m; this.refresh(); },
  setStep(v) { this.state.step = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 27: DEEPSEEK MLA (93.3% KV COMPRESSION) & NATIVE SPARSE ATTENTION (NSA)
// ============================================================================
window.Simulators[27] = {
  state: { arch: "mla_nsa", ctxK: 64 },
  render(root) {
    const s = this.state;
    const spec = {
      mha:     { name: "Standard 64-Head MHA", bytesPerTok: 32768, speedup64k: "1.0× (Baseline)", mmlu: "56.5%" },
      gqa:     { name: "Grouped-Query Attention (8 KV)", bytesPerTok: 4096, speedup64k: "1.8×", mmlu: "56.1%" },
      mla:     { name: "DeepSeek MLA (512d + 64d RoPE)", bytesPerTok: 1152, speedup64k: "3.4×", mmlu: "57.2% (Beats MHA!)" },
      mla_nsa: { name: "MLA + Native Sparse Attention (NSA)", bytesPerTok: 1152, speedup64k: "9.2× Faster!", mmlu: "57.8% (ACL Best Paper)" }
    }[s.arch];
    // Across 60 layers at ctxK * 1024 tokens -> GB per user
    const kvGB = +((spec.bytesPerTok * 60 * s.ctxK * 1024) / (1024 ** 3)).toFixed(2);

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:320px">
          <span class="ctrl-label">1. Attention & KV Architecture (60-Layer Frontier Model)</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="btn ${s.arch === "mha" ? "btn-danger" : ""}" onclick="Simulators[27].setArch('mha')">MHA (64 KV)</button>
            <button class="btn ${s.arch === "gqa" ? "btn-amber" : ""}" onclick="Simulators[27].setArch('gqa')">GQA (8 KV)</button>
            <button class="btn ${s.arch === "mla" ? "btn-primary" : ""}" onclick="Simulators[27].setArch('mla')">DeepSeek MLA</button>
            <button class="btn ${s.arch === "mla_nsa" ? "btn-success" : ""}" onclick="Simulators[27].setArch('mla_nsa')">✓ MLA + 3-Branch NSA</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Context Length <span class="ctrl-val">${s.ctxK}K tokens</span></span>
          <input type="range" min="16" max="128" step="16" value="${s.ctxK}" oninput="Simulators[27].setCtx(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-label">KV Bytes / Token / Layer</div><div class="kpi-value" style="color:#0284c7">${spec.bytesPerTok.toLocaleString()} B</div><div class="kpi-sub">${spec.name}</div></div>
        <div class="kpi-box"><div class="kpi-label">Total KV VRAM / User (${s.ctxK}K)</div><div class="kpi-value" style="color:${kvGB > 40 ? "#e11d48" : "#059669"}">${kvGB} GB</div><div class="kpi-sub">Across 60 layers</div></div>
        <div class="kpi-box"><div class="kpi-label">64K Forward Speedup</div><div class="kpi-value" style="color:#7c3aed">${spec.speedup64k}</div><div class="kpi-sub">Reasoning benchmark: ${spec.mmlu}</div></div>
      </div>

      <div class="viz-canvas" style="background:#ffffff;font-size:13px;color:#1e293b">
        <strong>How MLA + NSA Operate Inside GPU SRAM:</strong>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:8px">
          <div style="padding:10px;border-radius:8px;background:#eff6ff;border:1px solid #93c5fd">
            <strong>MLA Matrix Absorption:</strong><br/><code>W_UK</code> folds into <code>W_Q</code> so 512d <code>c_t^{KV}</code> is read directly without HBM decompression!
          </div>
          <div style="padding:10px;border-radius:8px;background:#ecfdf5;border:1px solid #6ee7b7">
            <strong>Decoupled 64d RoPE Key:</strong><br/>Carries position rotation separately so <code>R_{t-j}</code> never blocks matrix absorption!
          </div>
          <div style="padding:10px;border-radius:8px;background:#f5f3ff;border:1px solid #c4b5fd">
            <strong>NSA 3-Branch Hardware Gate:</strong><br/>Blends <code>Coarse Summary</code> + <code>Top-k 64-tok Blocks</code> + <code>512-tok Local Window</code>!
          </div>
        </div>
      </div>`;
  },
  setArch(a) { this.state.arch = a; this.refresh(); },
  setCtx(v) { this.state.ctxK = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 28: GOOGLE TITANS TEST-TIME SURPRISE MEMORY & ENGRAM O(1) LOOKUP
// ============================================================================
window.Simulators[28] = {
  state: { decay: 0.06, engramOn: true, evIdx: 1 },
  events: [
    { pos: "Tok #120K", text: `"Standard boilerplate terms and conditions apply..."`, surprise: 0.04, written: "Skipped (0.04 grad — no clutter!)" },
    { pos: "Tok #850K", text: `"★ OVERRIDE: Production Vault Passcode is 7741-Omega"`, surprise: 6.20, written: "WRITTEN TO MLP WEIGHTS M_t! (High ||∇ℓ||)" },
    { pos: "Tok #850.1K", text: `"Authorized only for Region-EU failover..."`, surprise: 0.90, written: "Captured via Surprise Momentum S_t!" },
    { pos: "Tok #2.1M", text: `Query: "What is the EU failover Vault Passcode?"`, surprise: 0.10, written: "Retrieved '7741-Omega' in O(1) from M_t!" }
  ],
  render(root) {
    const s = this.state;
    const ev = this.events[s.evIdx];
    const niahScore = s.engramOn ? "97.0% (Engram + Titans)" : "84.2% (Pure MoE)";
    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:260px">
          <span class="ctrl-label">1. Stream 2.1M-Token Event</span>
          <select onchange="Simulators[28].setEv(this.value)">
            ${this.events.map((e, i) => `<option value="${i}" ${s.evIdx === i ? "selected" : ""}>${e.pos}: ${e.text.slice(0, 36)}...</option>`).join("")}
          </select>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Adaptive Forgetting Gate (α_t) <span class="ctrl-val">${s.decay.toFixed(2)}</span></span>
          <input type="range" min="0.00" max="0.20" step="0.02" value="${s.decay}" oninput="Simulators[28].setDec(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:220px">
          <span class="ctrl-label">3. Engram O(1) N-Gram Table</span>
          <button class="btn ${s.engramOn ? "btn-success" : ""}" onclick="Simulators[28].toggleEng()">
            ${s.engramOn ? "✓ Engram O(1) Lookup ON" : "Enable Engram Lookup"}
          </button>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-label">Test-Time Surprise ||∇_M ℓ||</div><div class="kpi-value" style="color:${ev.surprise > 2 ? "#d97706" : "#0284c7"}">${ev.surprise.toFixed(2)}</div><div class="kpi-sub">Gradient norm at ${ev.pos}</div></div>
        <div class="kpi-box"><div class="kpi-label">Fast-Weight Action</div><div class="kpi-value" style="font-size:13px;color:#059669">${ev.written}</div></div>
        <div class="kpi-box"><div class="kpi-label">Multi-Query NIAH Recall</div><div class="kpi-value" style="color:#4f46e5">${niahScore}</div><div class="kpi-sub">2M+ token context scaling</div></div>
      </div>

      <div class="viz-canvas" style="background:#ffffff;font-size:13px;color:#1e293b">
        <strong>Active Stream Token (${ev.pos}):</strong> <code>${ev.text}</code>
        <div style="margin-top:10px;height:16px;background:#e2e8f0;border-radius:6px;overflow:hidden">
          <div style="width:${Math.min(100, ev.surprise * 16)}%;height:100%;background:linear-gradient(90deg,#f59e0b,#e11d48)"></div>
        </div>
        <div style="font-size:11.5px;color:#475569;margin-top:4px">Surprise Magnitude Bar — Only unexpected high-loss tokens rewrite neural memory synapses <code>M_t</code>!</div>
      </div>`;
  },
  setEv(v) { this.state.evIdx = +v; this.refresh(); },
  setDec(v) { this.state.decay = +v; this.refresh(); },
  toggleEng() { this.state.engramOn = !this.state.engramOn; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 29: DIFFUSION LLMs (LLaDA, MERCURY, GEMINI DIFFUSION) PARALLEL UNMASKER
// ============================================================================
window.Simulators[29] = {
  state: { pass: 2 },
  targetTokens: ["def", "even_sq", "(", "nums", "):", "return", "[", "x**2", "for", "x", "in", "nums", "if", "x%2", "==", "0", "]"],
  // Which denoising pass (1..4) each token locks in based on confidence!
  unlockPass:   [  1,       3,     1,    2,    1,     1,      1,    3,     2,    2,   2,    3,     3,    4,    3,   4,  1 ],
  render(root) {
    const s = this.state;
    const arUnlocked = Math.min(this.targetTokens.length, s.pass * 2); // AR only gets 2 tokens in same wall-clock time!
    const dllmUnlocked = this.unlockPass.filter(p => p <= s.pass).length;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:280px">
          <span class="ctrl-label">Parallel Bidirectional Denoising Pass <span class="ctrl-val">Pass ${s.pass} / 4</span></span>
          <div style="display:flex;gap:6px">
            <button class="btn btn-primary" onclick="Simulators[29].step()">▶ Next Parallel Pass</button>
            <button class="btn" onclick="Simulators[29].setPass(0)">↺ Reset [MASK] Canvas</button>
            <button class="btn btn-success" onclick="Simulators[29].setPass(4)">⚡ Complete (Pass 4)</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-label">Diffusion LLM Throughput</div><div class="kpi-value" style="color:#059669">1,479 tok/s</div><div class="kpi-sub">Mercury / Gemini Diffusion class</div></div>
        <div class="kpi-box"><div class="kpi-label">dLLM Unmasked So Far</div><div class="kpi-value" style="color:#0284c7">${dllmUnlocked} / 17 tok</div><div class="kpi-sub">In ${s.pass} parallel bidirectional passes!</div></div>
        <div class="kpi-box"><div class="kpi-label">Autoregressive in Same Time</div><div class="kpi-value" style="color:#d97706">${arUnlocked} / 17 tok</div><div class="kpi-sub">Stuck waiting left-to-right</div></div>
      </div>

      <div class="viz-canvas" style="background:#ffffff">
        <div style="font-size:12px;font-weight:800;color:#047857;margin-bottom:6px">✓ Masked Diffusion LLM Canvas (Unmasks Highest-Confidence Anchors Everywhere Simultaneously!):</div>
        <div style="margin-bottom:14px">
          ${this.targetTokens.map((tok, i) => {
            const shown = this.unlockPass[i] <= s.pass;
            const justNow = this.unlockPass[i] === s.pass;
            return `<span class="token-pill" style="background:${shown ? (justNow ? "#dcfce7" : "#f0f9ff") : "#f1f5f9"};border-color:${shown ? (justNow ? "#10b981" : "#7dd3fc") : "#cbd5e1"};color:${shown ? "#0f172a" : "#94a3b8"};font-weight:${shown ? "700" : "400"}">${shown ? tok : "[MASK]"}</span>`;
          }).join("")}
        </div>
        <div style="font-size:12px;font-weight:800;color:#b45309;margin-bottom:6px">⏳ Standard Autoregressive LLM in the Exact Same Wall-Clock Milliseconds:</div>
        <div>
          ${this.targetTokens.map((tok, i) => {
            const shown = i < arUnlocked;
            return `<span class="token-pill" style="opacity:${shown ? 1 : 0.35}">${shown ? tok : "⋯"}</span>`;
          }).join("")}
        </div>
      </div>`;
  },
  step() { this.state.pass = (this.state.pass + 1) % 5; this.refresh(); },
  setPass(p) { this.state.pass = p; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 30: V-JEPA 2 LATENT WORLD MODEL & NEMOTRON-H MAMBA-2 HYBRID
// ============================================================================
window.Simulators[30] = {
  state: { emaStopGrad: true, mambaRatio: 90 },
  render(root) {
    const s = this.state;
    const attentionPct = 100 - s.mambaRatio;
    const throughputMult = +(1.0 + (s.mambaRatio / 100) * 2.2).toFixed(1);
    const niahRecall = attentionPct === 0 ? "71% (Pure SSM Blur!)" : "99.1% (Hybrid Crisp!)";

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:270px">
          <span class="ctrl-label">1. V-JEPA 2 Target Encoder</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.emaStopGrad ? "btn-success" : ""}" onclick="Simulators[30].setEma(true)">✓ EMA Stop-Grad ON (τ=0.996)</button>
            <button class="btn ${!s.emaStopGrad ? "btn-danger" : ""}" onclick="Simulators[30].setEma(false)">✗ No Stop-Grad (Collapse!)</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Nemotron-H Hybrid Mix <span class="ctrl-val">${s.mambaRatio}% Mamba-2 / ${attentionPct}% Attn</span></span>
          <input type="range" min="0" max="100" step="10" value="${s.mambaRatio}" oninput="Simulators[30].setMam(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-label">V-JEPA 2 World Space</div><div class="kpi-value" style="font-size:14px;color:${s.emaStopGrad ? "#059669" : "#e11d48"}">${s.emaStopGrad ? "Rich 3D Physics ✓" : "COLLAPSED TO [0,0]!"}</div><div class="kpi-sub">Zero pixel reconstruction waste</div></div>
        <div class="kpi-box"><div class="kpi-label">Hybrid Inference Speed</div><div class="kpi-value" style="color:#0284c7">${throughputMult}×</div><div class="kpi-sub">KV RAM cut by ${s.mambaRatio}%!</div></div>
        <div class="kpi-box"><div class="kpi-label">128K Exact Needle Recall</div><div class="kpi-value" style="font-size:14px;color:${attentionPct === 0 ? "#d97706" : "#059669"}">${niahRecall}</div><div class="kpi-sub">${attentionPct > 0 ? "1-in-10 Attn layers anchor copy!" : "Add 10% Attn layers!"}</div></div>
      </div>

      <div class="viz-canvas" style="background:#ffffff;font-size:13px;color:#1e293b">
        ${s.emaStopGrad
          ? "✅ <strong>V-JEPA 2 Action-Conditioned MPC:</strong> Robot evaluates 64 candidate gripper trajectories in <strong>38 ms</strong> directly inside ViT latent space (ignoring leaf/lighting pixel noise) vs 18,000 ms for pixel video diffusion!"
          : "❌ <strong>Representation Collapse:</strong> Without EMA Stop-Gradient on the target encoder, both encoders immediately cheat by mapping every video frame to constant vector <code>[0, 0, ..., 0]</code> for zero loss!"}
      </div>`;
  },
  setEma(v) { this.state.emaStopGrad = v; this.refresh(); },
  setMam(v) { this.state.mambaRatio = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 31: MUON NEWTON-SCHULZ OPTIMIZER & mHC HYPER-CONNECTIONS
// ============================================================================
window.Simulators[31] = {
  state: { nsSteps: 5, sinkhornOn: true },
  render(root) {
    const s = this.state;
    // Exact quintic Newton-Schulz f(x) = 3.4445x - 4.7750x^3 + 2.0315x^5 starting from normalized spectrum
    let sv = [0.92, 0.42, 0.16, 0.05];
    for (let k = 0; k < s.nsSteps; k++) {
      sv = sv.map(x => Math.max(0, Math.min(1.18, 3.4445 * x - 4.7750 * (x ** 3) + 2.0315 * (x ** 5))));
    }
    const labels = ["σ₁ (Common Syntax)", "σ₂ (Domain Facts)", "σ₃ (Code Idioms)", "σ₄ (Rare Math Skill!)"];
    const layer80Norm = s.sinkhornOn ? "1.00× (Stable Convex Mix!)" : "71,750× (NaN Explosion!)";

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. Muon Newton–Schulz Iterations (k) <span class="ctrl-val">k = ${s.nsSteps} ${s.nsSteps === 0 ? "(Raw Skewed Adam/SGD)" : "steps"}</span></span>
          <input type="range" min="0" max="5" step="1" value="${s.nsSteps}" oninput="Simulators[31].setSteps(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:270px">
          <span class="ctrl-label">2. 4-Stream Residual Mixing (DeepSeek-V4 mHC)</span>
          <button class="btn ${s.sinkhornOn ? "btn-success" : "btn-danger"}" onclick="Simulators[31].toggleSink()">
            ${s.sinkhornOn ? "✓ Sinkhorn Doubly-Stochastic mHC" : "✗ Unconstrained 4×4 HC (Explodes!)"}
          </button>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-label">Rare-Skill Update Speed (σ₄)</div><div class="kpi-value" style="color:#059669">${sv[3].toFixed(2)} / 1.00</div><div class="kpi-sub">Up from 0.05 raw gradient!</div></div>
        <div class="kpi-box"><div class="kpi-label">Optimizer State RAM</div><div class="kpi-value" style="color:#0284c7">1× Buffer (M_t)</div><div class="kpi-sub">50% smaller than AdamW (m_t, v_t)</div></div>
        <div class="kpi-box"><div class="kpi-label">80-Layer Residual Gain</div><div class="kpi-value" style="font-size:13.5px;color:${s.sinkhornOn ? "#059669" : "#e11d48"}">${layer80Norm}</div><div class="kpi-sub">4 parallel residual streams</div></div>
      </div>

      <div class="viz-canvas" style="background:#ffffff">
        <div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:8px">2D Weight Update Singular Values After k = ${s.nsSteps} BF16 Newton–Schulz Matmul Steps:</div>
        ${sv.map((val, i) => `
          <div style="display:grid;grid-template-columns:165px 1fr 60px;align-items:center;gap:10px;margin-bottom:7px;font-size:12px">
            <span style="font-weight:600;color:#1e293b">${labels[i]}</span>
            <div style="height:14px;background:#e2e8f0;border-radius:5px;overflow:hidden">
              <div style="width:${Math.min(100, val * 88)}%;height:100%;background:${val > 0.8 ? "#059669" : "#0284c7"};transition:width 0.2s"></div>
            </div>
            <span style="font-family:monospace;font-weight:700;color:#0f172a">${val.toFixed(3)}</span>
          </div>
        `).join("")}
      </div>`;
  },
  setSteps(v) { this.state.nsSteps = +v; this.refresh(); },
  toggleSink() { this.state.sinkhornOn = !this.state.sinkhornOn; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// PART-7 LINE-BY-LINE CODE WALKTHROUGHS FOR CHAPTERS 23–31
// ============================================================================
Object.assign(window.CODE_WALKTHROUGHS, {
  23: {
    title: "ViT 14×14 Patchify + 2×2 Pixel-Shuffle Multimodal Projector in PyTorch",
    intro: "Here is how modern VLMs turn an RGB image into compact 4096-dim tokens spliced directly alongside text embeddings:",
    code: `import torch
import torch.nn as nn

class VisionPatchProjector(nn.Module):
    def __init__(self, patch: int = 14, vit_d: int = 1024, llm_d: int = 4096):
        super().__init__()
        self.patchify = nn.Conv2d(3, vit_d, kernel_size=patch, stride=patch)
        self.proj = nn.Sequential(nn.Linear(vit_d * 4, llm_d), nn.GELU(), nn.Linear(llm_d, llm_d))

    def forward(self, img: torch.Tensor) -> torch.Tensor:
        grid = self.patchify(img)  # [B, 1024, H/14, W/14]
        B, C, Gh, Gw = grid.shape
        merged_2x2 = grid.view(B, C, Gh // 2, 2, Gw // 2, 2).permute(0, 2, 4, 3, 5, 1).reshape(B, -1, C * 4)
        return self.proj(merged_2x2)  # [B, (Gh*Gw)/4, 4096] -> Spliced into LLM prompt!`,
    annotations: [
      { start: 4, end: 9, ref: "Part 1 (14×14 Postage Stamps) & Part 2", explain: "Line 7 slices non-overlapping `14×14` squares in one GPU op; Line 8 projects `4` merged neighbor patches (`vit_d * 4`) into 1 LLM hidden token." },
      { start: 10, end: 14, ref: "Part 2 Toy Math (9,600 → 2,400 Tokens)", explain: "Lines 13–14 cut visual sequence length by **4×**, saving 75% of multimodal KV Cache RAM!" }
    ]
  },

  24: {
    title: "TypeSafe Jev 1.14 (`System One`) Speculative Fan-Out + Companion Noul + Risk Routing",
    intro: "This production pattern evaluates 5 typed questions (`Choice`, `Companion Noul`, `Score`, `Noul`, and `Box`) against a multimodal state in ONE round-trip at $0.042/Mtok ($0 output!) and branches safely in Python:",
    code: `from typesafe_sdk import TypeSafeClient, Choice, Score, Noul, Box

def triage_claim_with_jev(client: TypeSafeClient, ticket_text: str, photo_bytes: bytes):
    # Pin 'jev-1.14.0' so calibrated probability cutoffs never drift across releases!
    resp = client.system_one(
        model="jev-1.14.0",
        state={"message": ticket_text, "attachment": photo_bytes},
        questions={
            "dept":       Choice(instructions="Which team owns this?",
                                 criteria={"billing": "charges/refunds", "claims": "physical damage", "tech": "login/bug"}),
            "any_valid":  Noul(instructions="Does this message belong to billing, claims, or tech?"),
            "frustrated": Score(instructions="Customer frustration?", criteria=["calm", "annoyed", "furious"]),
            "dup_charge": Noul(instructions="Does evidence show a duplicate billing charge?"),
            "damage_box": Box(instructions="Locate physical item damage in attachment"),  # Jev 1.14 Box!
        },
    )
    ans = resp.answers
    if ans["any_valid"].noul < 0.40:                    # Companion Noul rejects out-of-scope spam!
        return {"route": "ignore_spam"}

    dept = ans["dept"]
    p_top = dept.probabilities[dept.choice]
    if p_top < 0.67:                                    # Calibrated uncertainty -> ask human!
        return {"route": "human_triage", "conf": dept.confidence}
    if dept.choice == "billing" and ans["dup_charge"].noul > 0.93:
        return {"route": "auto_refund", "priority": ans["frustrated"].score > 1.5}
    return {"route": dept.choice, "damage_bbox": ans["damage_box"].box}`,
    annotations: [
      { start: 3, end: 16, ref: "Part 1 (System One vs Chat LLMs) & Part 2 (Speculative Fan-Out)", explain: "Lines 5–16 send `state` (text + image) **once** and pack all 5 questions—including speculative `dup_charge` and `damage_box`—into **1 parallel call** (`$0.042/Mtok` input, **$0.00 output**!). Pinning `jev-1.14.0` prevents alias drift." },
      { start: 17, end: 19, ref: "Part 3 Simulator (Case 2 Spam) & Part 4 (Companion Noul)", explain: "Lines 18–19 check `any_valid.noul < 0.40`: because a closed-set `Choice` must sum to `1.0`, pairing it with a **Companion Noul** cleanly catches out-of-distribution inputs!" },
      { start: 21, end: 27, ref: "Part 2 (RLCD Calibration & Risk-Scaled Thresholds)", explain: "Because `RLCD` optimizes true empirical calibration, Line 23 escalates uncertain reads (`p_top < 0.67`), while Line 25 requires strict `noul > 0.93` before auto-issuing money!" }
    ]
  },

  25: {
    title: "Byte Latent Transformer (BLT) Entropy-Driven Dynamic Byte Patching",
    intro: "See how BLT replaces static BPE tokenizers with a tiny causal byte-entropy scanner that triggers new heavy-Transformer patches strictly at high-surprise byte boundaries:",
    code: `import torch

def blt_entropy_patch_boundaries(raw_bytes: list[int], byte_lm, theta_global: float = 1.5, theta_rel: float = 0.8):
    # raw_bytes: list of UTF-8 integers in 0..255 (ZERO BPE vocabulary needed!)
    x = torch.tensor([raw_bytes])
    logits = byte_lm(x)[0]                                         # Lightweight byte LM: [N_bytes, 256]
    probs = torch.softmax(logits, dim=-1)
    # Next-byte Shannon entropy H(x_t) in bits at every byte position:
    entropies = -(probs * torch.log2(probs.clamp(min=1e-9))).sum(dim=-1).tolist()

    patches, current_patch = [], [raw_bytes[0]]
    for t in range(1, len(raw_bytes)):
        global_spike = entropies[t] > theta_global                 # High absolute uncertainty!
        monotonic_spike = (entropies[t] - entropies[t - 1]) > theta_rel
        if global_spike or monotonic_spike:
            patches.append(bytes(current_patch).decode("utf-8", errors="replace"))
            current_patch = [raw_bytes[t]]                         # Start fresh Latent Patch!
        else:
            current_patch.append(raw_bytes[t])                     # Predictable continuation -> merge free!
    patches.append(bytes(current_patch).decode("utf-8", errors="replace"))
    return patches, entropies`,
    annotations: [
      { start: 3, end: 9, ref: "Part 2 & Part 4 Shannon Entropy Formula", explain: "Lines 6–9 run a tiny causal byte model over raw UTF-8 integers `0..255` to measure exact Shannon uncertainty `H(x_t)` in bits at each byte." },
      { start: 11, end: 21, ref: "Part 2 Toy Trace (`calculate_` vs `79`) & Part 3 Simulator", explain: "Lines 13–19 start a new Latent Patch whenever uncertainty spikes (`global_spike` or `monotonic_spike`), sweeping predictable suffixes like `'culate_'` into 1 patch while giving hard digits individual patches!" }
    ]
  },

  26: {
    title: "COCONUT Continuous Latent-Space Reasoning Loop (`<bot> h_1..h_c <eot>`)",
    intro: "Notice how clean COCONUT is in PyTorch: inside Latent Mode, skip `lm_head` + `embed_tokens` completely and append the final layer's continuous hidden state directly to input embeddings!",
    code: `import torch

def coconut_latent_generate(model, prompt_ids: torch.Tensor, bot_id: int, eot_id: int, n_thoughts: int = 4):
    # 1. Start Latent Mode: append <bot> token and embed prompt into continuous R^d space
    ids = torch.cat([prompt_ids, torch.tensor([[bot_id]], device=prompt_ids.device)], dim=1)
    inputs_embeds = model.embed_tokens(ids)                        # Shape: [1, Seq, 4096]

    # 2. Reason silently in Continuous Space (Holds multi-path BFS superposition in h_last!)
    for _ in range(n_thoughts):
        hidden_states = model.transformer_trunk(inputs_embeds=inputs_embeds)
        continuous_thought = hidden_states[:, -1:, :]              # Raw [1, 1, 4096] vector — NO Softmax collapse!
        inputs_embeds = torch.cat([inputs_embeds, continuous_thought], dim=1)

    # 3. Close Latent Mode with <eot> & resume normal Language Mode for the concise final answer!
    eot_embed = model.embed_tokens(torch.tensor([[eot_id]], device=prompt_ids.device))
    inputs_embeds = torch.cat([inputs_embeds, eot_embed], dim=1)
    final_hidden = model.transformer_trunk(inputs_embeds=inputs_embeds)[:, -1, :]
    return torch.argmax(model.lm_head(final_hidden), dim=-1)`,
    annotations: [
      { start: 8, end: 12, ref: "Part 1 (Maze Superposition Analogy) & Part 4 Equation", explain: "Look at Lines 11–12: instead of collapsing `4,096` floats down to 1 English word via `lm_head`, `continuous_thought` feeds directly back into `inputs_embeds`—preserving parallel candidate branches!" },
      { start: 14, end: 18, ref: "Part 2 Toy Trace (ProsQA 97% in 6 Thoughts)", explain: "After `n_thoughts` silent BFS steps, Line 15 appends `<eot>` and switches back to `lm_head` to emit the final answer without 140 tokens of backtracking prose." }
    ]
  },

  27: {
    title: "DeepSeek MLA Decode With Weight Absorption & Decoupled RoPE",
    intro: "Here is the exact linear-algebra magic that cuts DeepSeek-V3/R1 KV Cache by 93.3% WITHOUT decompressing 64 K/V heads in HBM during decode:",
    code: `import math
import torch

def mla_absorbed_decode_step(
    h_new: torch.Tensor,          # [B, 1, d_model]
    c_kv_cache: torch.Tensor,     # Cached [B, Seq, 512] compressed latent! (NOT 64 heads!)
    k_rope_cache: torch.Tensor,   # Cached [B, Seq, 64] shared Decoupled RoPE key!
    W_UQ_absorbed: torch.Tensor,  # Pre-multiplied (W_UQ^T @ W_UK): [n_heads, d_q, 512]
    W_UV_absorbed: torch.Tensor,  # Pre-multiplied (W_O @ W_UV):    [n_heads, 512, d_model]
    q_rope_new: torch.Tensor      # [B, n_heads, 1, 64] rotated query slice
):
    # 1. Project query directly into the 512-dim compressed latent space (Zero K decompression!)
    q_latent = torch.einsum("btd,hdk->bhtk", h_new, W_UQ_absorbed)     # [B, H, 1, 512]
    nope_scores = torch.einsum("bhtk,bsk->bhts", q_latent, c_kv_cache) # Dot against 512d cache!

    # 2. Add Decoupled 64d RoPE position score + Softmax
    rope_scores = torch.einsum("bhtr,bsr->bhts", q_rope_new, k_rope_cache)
    probs = torch.softmax((nope_scores + rope_scores) / math.sqrt(576), dim=-1)

    # 3. Aggregate directly in 512d latent space & project out via absorbed W_UV!
    latent_ctx = torch.einsum("bhts,bsk->bhtk", probs, c_kv_cache)     # [B, H, 1, 512]
    return torch.einsum("bhtk,hkd->btd", latent_ctx, W_UV_absorbed)`,
    annotations: [
      { start: 5, end: 10, ref: "Part 2 Toy Byte Count (1,152 Bytes vs 32,768 Bytes!)", explain: "Check `c_kv_cache` (`512d`) and `k_rope_cache` (`64d`) on Lines 6–7: GPU HBM stores **576 floats/token** instead of 64 uncompressed K & V heads (`16,384 floats`)!" },
      { start: 12, end: 22, ref: "Part 2 (Associative Matrix Absorption) & Part 3 Simulator", explain: "Lines 13–14 dot `q_latent` directly against `c_kv_cache` without ever materializing 64 Key tensors, while Line 17 adds the decoupled `64d` rotary score cleanly!" }
    ]
  },

  28: {
    title: "Google Titans Test-Time Surprise Memory Update (`M_t = (1-α)M_{t-1} + S_t`)",
    intro: "Watch how Titans updates a fast-weight neural memory module LIVE during inference—using gradient magnitude as 'Surprise', momentum for context, and adaptive decay for capacity management:",
    code: `import torch
import torch.nn as nn

class TitansFastWeightMemory(nn.Module):
    def __init__(self, d: int = 256):
        super().__init__()
        # 2-layer nonlinear MLP memory whose weights update AT TEST TIME per stream!
        self.W1 = torch.randn(d, d) * 0.02
        self.W2 = torch.randn(d, d) * 0.02
        self.S1, self.S2 = torch.zeros_like(self.W1), torch.zeros_like(self.W2)

    def step_and_memorize(self, q_t: torch.Tensor, k_t: torch.Tensor, v_t: torch.Tensor,
                          lr_theta: float = 0.05, mom_eta: float = 0.85, forget_alpha: float = 0.02):
        # 1. Read historical context for current query BEFORE updating memory
        retrieved = torch.silu(q_t @ self.W1) @ self.W2

        # 2. Measure associative 'Surprise' gradient on (k_t -> v_t) AT INFERENCE TIME!
        W1_req = self.W1.detach().requires_grad_(True)
        W2_req = self.W2.detach().requires_grad_(True)
        pred_v = torch.silu(k_t @ W1_req) @ W2_req
        surprise_loss = ((pred_v - v_t) ** 2).sum()
        g1, g2 = torch.autograd.grad(surprise_loss, [W1_req, W2_req])

        # 3. Momentum S_t + Adaptive Forgetting (1 - alpha) -> Updates fast weights M_t!
        self.S1 = mom_eta * self.S1 - lr_theta * g1
        self.S2 = mom_eta * self.S2 - lr_theta * g2
        self.W1 = (1.0 - forget_alpha) * self.W1 + self.S1
        self.W2 = (1.0 - forget_alpha) * self.W2 + self.S2
        return retrieved, float(g1.norm() + g2.norm())`,
    annotations: [
      { start: 17, end: 22, ref: "Part 1 (Purple Elephant Surprise Analogy) & Part 2 Toy Trace", explain: "Lines 20–22 compute test-time associative loss `||M(k_t) - v_t||²`: routine filler produces near-zero `g1, g2`, while unexpected new facts trigger a strong write gradient!" },
      { start: 24, end: 29, ref: "Part 4 Titans Equations (S_t & (1 - α_t) Decay)", explain: "Lines 25–28 apply **Surprise Momentum (`mom_eta`)** so context right after a surprise is also stored, plus **Weight Decay (`1 - forget_alpha`)** so 2M+ token streams never overflow capacity." }
    ]
  },

  29: {
    title: "Masked Diffusion LLM (`LLaDA` / `Mercury`) Confidence-Guided Parallel Denoising",
    intro: "Here is the complete non-autoregressive generation loop behind 2025–2026 Diffusion LLMs—starting from all `[MASK]` tokens and unmasking the highest-confidence positions in parallel across the entire canvas!",
    code: `import torch

@torch.no_grad()
def generate_diffusion_llm(bidir_model, prompt_ids: list[int], gen_len: int, mask_id: int, steps: int = 12):
    # Initialize canvas: [Prompt] + [MASK, MASK, ..., MASK]
    P = len(prompt_ids)
    canvas = torch.tensor([prompt_ids + [mask_id] * gen_len])
    tokens_per_step = max(1, gen_len // steps)

    for step in range(steps):
        is_masked = (canvas[0] == mask_id)
        if not is_masked.any():
            break

        # 1. ONE Bidirectional Transformer pass predicts ALL [MASK] slots simultaneously!
        logits = bidir_model(canvas)[0]                            # Full left+right attention!
        probs = torch.softmax(logits, dim=-1)
        confidences, best_tokens = probs.max(dim=-1)

        # 2. Low-Confidence Remasking: lock in ONLY the top-k most confident [MASK] positions!
        masked_conf = torch.where(is_masked, confidences, torch.tensor(-1.0))
        k_unmask = is_masked.sum().item() if step == steps - 1 else min(tokens_per_step, is_masked.sum().item())
        unlock_positions = torch.topk(masked_conf, k=k_unmask).indices
        canvas[0, unlock_positions] = best_tokens[unlock_positions]

    return canvas[0, P:].tolist()`,
    annotations: [
      { start: 4, end: 8, ref: "Part 1 (Mural Canvas Analogy)", explain: "Line 7 allocates the entire `gen_len` response upfront filled with `mask_id`—allowing structural brackets, `def`, and `return` at the end of the file to appear on Step 1!" },
      { start: 15, end: 24, ref: "Part 2 (Low-Confidence Remasking) & Part 3 Simulator", explain: "Line 16 runs **1 dense parallel GPU pass** across the whole canvas (`1,100–2,000 tok/s`!), and Lines 21–24 permanently unmask only the `k_unmask` highest-confidence predictions while keeping ambiguous words masked until surrounding context locks in!" }
    ]
  },

  30: {
    title: "V-JEPA 2 Latent World-Model Training + Zero-Shot Action Rollout Planner",
    intro: "Top half: V-JEPA 2 self-supervised latent prediction with EMA stop-gradient collapse protection. Bottom half: zero-shot robot Model-Predictive Control (MPC) rolling out candidate actions in latent space!",
    code: `import torch
import torch.nn.functional as F

def vjepa2_training_step(ctx_enc, ema_target_enc, predictor, vid_masked, vid_full, action_t, tau: float = 0.996):
    pred_state = predictor(ctx_enc(vid_masked), action_t)          # Predict in abstract latent space!
    with torch.no_grad():
        target_state = ema_target_enc(vid_full)                    # Stop-grad prevents trivial 0 collapse!
    loss = F.l1_loss(pred_state, target_state)

    # Exponential Moving Average update of target encoder weights (No backprop into target!)
    for p_online, p_ema in zip(ctx_enc.parameters(), ema_target_enc.parameters()):
        p_ema.data.mul_(tau).add_(p_online.data, alpha=1.0 - tau)
    return loss

@torch.no_grad()
def plan_robot_actions_mpc(ema_enc, predictor, current_img, goal_img, candidate_action_seqs: torch.Tensor):
    s_curr = ema_enc(current_img).expand(len(candidate_action_seqs), -1)
    s_goal = ema_enc(goal_img)
    for horizon_t in range(candidate_action_seqs.size(1)):         # Roll out 64 trajectories in 38ms!
        s_curr = predictor(s_curr, candidate_action_seqs[:, horizon_t])
    best_idx = torch.norm(s_curr - s_goal, p=1, dim=-1).argmin()
    return candidate_action_seqs[best_idx, 0]`,
    annotations: [
      { start: 4, end: 13, ref: "Part 2 Toy Collapse Trace & Part 3 EMA Toggle", explain: "Lines 6–12 show how V-JEPA 2 learns world physics without reconstructing a single pixel: `torch.no_grad()` + slow `tau = 0.996` EMA updates prevent representation collapse!" },
      { start: 16, end: 22, ref: "Part 2 & Part 5 Zero-Shot Robotics War Story", explain: "Lines 17–22 evaluate 64 multi-step action plans in parallel inside compact latent space—picking the trajectory landing closest to `s_goal` in milliseconds!" }
    ]
  },

  31: {
    title: "Muon 5-Step Newton–Schulz Optimizer & DeepSeek-V4 Sinkhorn mHC Layer",
    intro: "Here are the exact two building blocks powering 2025–2026 1-Trillion-parameter frontier training (`Kimi-K2`, `GLM-5`, `DeepSeek-V4`): BF16 Newton–Schulz momentum orthogonalization and 4-stream Sinkhorn doubly-stochastic residuals!",
    code: `import torch

def muon_newton_schulz_orthogonalize(M: torch.Tensor, steps: int = 5) -> torch.Tensor:
    # Approximate polar factor U @ V.T using ONLY fast BF16 Tensor-Core matmuls (Zero slow SVD!)
    X = M.bfloat16() / (M.norm() + 1e-7)
    transposed = M.size(0) > M.size(1)
    if transposed:
        X = X.T
    for _ in range(steps):
        A = X @ X.T
        X = 3.4445 * X - 4.7750 * (A @ X) + 2.0315 * (A @ (A @ X)) # All singular values -> ~1.0!
    return X.T if transposed else X

def sinkhorn_doubly_stochastic(H_raw: torch.Tensor, iters: int = 10) -> torch.Tensor:
    # mHC (arXiv:2512.24880): Constrain 4x4 residual stream mixer so all rows & cols sum to 1.0!
    H = torch.exp(H_raw)
    for _ in range(iters):
        H = H / H.sum(dim=-1, keepdim=True)                        # Normalize rows to 1
        H = H / H.sum(dim=-2, keepdim=True)                        # Normalize cols to 1
    return H                                                       # Spectral norm <= 1 across 100+ layers!`,
    annotations: [
      { start: 3, end: 12, ref: "Part 2 Toy Spectrum Trace & Part 3 Muon Equalizer", explain: "Lines 9–11 run the famous quintic **Newton–Schulz** polynomial `(3.4445, -4.7750, 2.0315)`—boosting rare `0.05` singular directions up to `~1.0` in 5 BF16 matmuls while storing only 1 momentum buffer!" },
      { start: 14, end: 20, ref: "Part 2 & Part 4 mHC Birkhoff Polytope Projection", explain: "Lines 16–19 project an unconstrained `4×4` Hyper-Connection matrix onto doubly-stochastic matrices via **Sinkhorn–Knopp**, preventing the `71,750×` 80-layer explosion seen in unconstrained multi-stream residuals!" }
    ]
  }
});
