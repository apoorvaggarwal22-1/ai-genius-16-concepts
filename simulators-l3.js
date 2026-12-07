// Interactive Simulators for Level 3 (Concepts 9–12)
window.Simulators = window.Simulators || {};

// ============================================================================
// CONCEPT 9: SPECULATIVE DECODING — Draft-then-Verify Parallel Pipeline
// ============================================================================
window.Simulators[9] = {
  state: {
    task: "code", // "code" (alpha=0.82), "chat" (alpha=0.62), "poetry" (alpha=0.35)
    gamma: 5,
    passIdx: 1
  },
  tasks: {
    code: {
      name: "IDE Code Completion (Llama-70B + 8B Draft, α = 82%)",
      alpha: 0.82,
      passes: [
        { draft: ["def", " calc", "_total", "(items", "):"], accepted: 5, bonus: " return", note: "All 5 draft tokens matched 70B + 1 free bonus token = 6 tokens in 1 pass!" },
        { draft: [" sum", "(x", ".cost", " for", " x"], accepted: 2, bonus: ".price", note: "Draft guessed '.cost', 70B wanted '.price' → kept 2 + sampled '.price' = 3 tokens!" },
        { draft: [" for", " x", " in", " items", ")"], accepted: 5, bonus: "\n", note: "Predictable Python comprehension → 6 tokens accepted in 1 parallel 70B pass!" }
      ]
    },
    chat: {
      name: "Customer Support Chat (α = 62%)",
      alpha: 0.62,
      passes: [
        { draft: ["Your", " refund", " will", " arrive", " within"], accepted: 3, bonus: " be", note: "70B preferred 'will be processed' over 'will arrive' → 4 tokens in 1 pass." },
        { draft: [" processed", " within", " 3", " business", " days"], accepted: 4, bonus: "5", note: "Policy says 5 business days, 8B guessed 3 → 70B caught & fixed it Instantly (0% quality loss!)." }
      ]
    },
    poetry: {
      name: "High-Entropy Creative Poetry (α = 35% — Diminishing Returns)",
      alpha: 0.35,
      passes: [
        { draft: ["Silver", " shadows", " dance", " across", " the"], accepted: 1, bonus: " whispers", note: "Creative word choices diverge early → only 2 tokens progressed despite drafting 5." },
        { draft: [" drift", " beneath", " a", " quiet", " moon"], accepted: 0, bonus: " bloom", note: "Even when Token #1 is rejected (0 draft hits), 70B STILL emits its own token ('bloom')!" }
      ]
    }
  },
  render(root) {
    const s = this.state;
    const t = this.tasks[s.task];
    const p = t.passes[(s.passIdx - 1) % t.passes.length];

    // Expected accepted tokens formula: (1 - alpha^(gamma+1)) / (1 - alpha)
    const expectedTokens = (1 - Math.pow(t.alpha, s.gamma + 1)) / (1 - t.alpha);
    // Cost of 1 speculative cycle = gamma * (draftCost=0.09) + 1.08 (parallel target verify)
    const cycleRelativeTime = s.gamma * 0.085 + 1.08;
    const speedup = +(expectedTokens / cycleRelativeTime).toFixed(2);
    const latency100Tok = +(3.2 / speedup).toFixed(2);

    const shownDraft = p.draft.slice(0, s.gamma);
    const accCount = Math.min(p.accepted, s.gamma);

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:250px">
          <span class="ctrl-label">1. Workload Predictability (Acceptance α)</span>
          <select onchange="Simulators[9].setTask(this.value)">
            <option value="code" ${s.task === "code" ? "selected" : ""}>Code Autocomplete (α = 82%)</option>
            <option value="chat" ${s.task === "chat" ? "selected" : ""}>Support Chat (α = 62%)</option>
            <option value="poetry" ${s.task === "poetry" ? "selected" : ""}>Creative Poetry (α = 35%)</option>
          </select>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Draft Lookahead (γ) <span class="ctrl-val">γ = ${s.gamma} tokens</span></span>
          <input type="range" min="1" max="8" step="1" value="${s.gamma}" oninput="Simulators[9].setGamma(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:170px">
          <span class="ctrl-label">3. Inspect Verification Pass</span>
          <button class="btn btn-primary" onclick="Simulators[9].nextPass()">▶ Next Parallel Verify Pass</button>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Avg Tokens / 70B Forward Pass</div>
          <div class="kpi-value" style="color:#059669">${expectedTokens.toFixed(2)} tok</div>
          <div class="kpi-sub">vs 1.00 tok in standard decoding</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Net Wall-Clock Speedup</div>
          <div class="kpi-value" style="color:${speedup >= 2.0 ? "#0284c7" : "#d97706"}">${speedup}× faster</div>
          <div class="kpi-sub">100-token latency: 3.20s → ${latency100Tok}s</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Output Quality vs Pure 70B</div>
          <div class="kpi-value" style="color:#7c3aed">100% IDENTICAL</div>
          <div class="kpi-sub">Mathematically lossless rejection sampling</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:10px">
          Single Verification Cycle #${s.passIdx}: Draft 8B proposes ${shownDraft.length} tokens → Target 70B verifies ALL ${shownDraft.length} in ONE parallel matrix pass!
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px">
          ${shownDraft.map((tok, i) => {
            const state = i < accCount ? "acc" : (i === accCount ? "rej" : "drop");
            const bg = state === "acc" ? "rgba(16,185,129,0.2)" : (state === "rej" ? "rgba(244,63,94,0.22)" : "rgba(100,116,139,0.12)");
            const br = state === "acc" ? "#10b981" : (state === "rej" ? "#f43f5e" : "#334155");
            const badge = state === "acc" ? "✓ 70B Approved" : (state === "rej" ? "✗ 70B Rejected" : "⊘ Discarded");
            return `
              <div style="padding:9px 12px;border-radius:8px;background:${bg};border:1.5px solid ${br};min-width:96px;text-align:center">
                <div style="font-family:monospace;font-size:13px;font-weight:700;color:#0f172a">"${tok}"</div>
                <div style="font-size:10px;margin-top:4px;color:#334155">${badge}</div>
              </div>`;
          }).join("")}
          <div style="font-size:18px;color:#64748b">+</div>
          <div style="padding:9px 12px;border-radius:8px;background:rgba(56,189,248,0.2);border:1.5px solid #0284c7;min-width:110px;text-align:center">
            <div style="font-family:monospace;font-size:13px;font-weight:700;color:#0f172a">"${accCount < shownDraft.length ? p.bonus : p.bonus}"</div>
            <div style="font-size:10px;margin-top:4px;color:#0369a1">★ 70B Correction/Bonus</div>
          </div>
        </div>
        <div style="font-size:12px;color:#475569;background:#ffffff;padding:10px 12px;border-radius:7px;border:1px solid #cbd5e1">
          <strong>What just happened:</strong> ${p.note}
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Notice the Policy Bug Catch:</strong> Switch Workload to <em>Support Chat</em> and click <strong>▶ Next Parallel Verify Pass</strong>! When the 8B draft guesses <code>"3 business days"</code>, the 70B model catches it in the verification pass and substitutes <code>"5"</code> on the spot—giving you 8B speed with 100% 70B factual authority!
      </div>
    `;
  },
  setTask(v) { this.state.task = v; this.state.passIdx = 1; this.refresh(); },
  setGamma(v) { this.state.gamma = +v; this.refresh(); },
  nextPass() { this.state.passIdx++; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 10: RoPE SCALING — Phase Clock & Lost-in-the-Middle Haystack Lab
// ============================================================================
window.Simulators[10] = {
  state: {
    ctxK: 96, // e.g., 96K contract (trained on 8K)
    method: "yarn", // "none", "linear", "yarn", "chunked"
    needlePct: 50 // 5..95% position inside document
  },
  render(root) {
    const s = this.state;
    const trainK = 8;
    const scaleFactor = Math.max(1, +(s.ctxK / trainK).toFixed(1));

    // Calculate retrieval accuracy across document depth (0%..100%)
    const accAt = (posPct) => {
      if (s.method === "chunked") {
        // Splitting 96K into 4x 24K sections keeps every chunk sharp!
        return Math.round(93 - 3 * Math.sin((posPct / 100) * Math.PI));
      }
      if (s.ctxK <= trainK) {
        return Math.round(96 - 4 * Math.sin((posPct / 100) * Math.PI));
      }
      if (s.method === "none") {
        // Crashes past 8K!
        const cutoffPct = (trainK / s.ctxK) * 100;
        return posPct <= cutoffPct ? 88 : 11;
      }
      const stretchPenalty = Math.min(34, (scaleFactor - 1) * (s.method === "linear" ? 3.2 : 1.7));
      const midPenalty = Math.sin((posPct / 100) * Math.PI) * (s.method === "linear" ? 26 : 18) * Math.min(1.4, (scaleFactor - 1) / 6);
      return Math.max(15, Math.min(98, Math.round(95 - stretchPenalty - midPenalty)));
    };

    const currentAcc = accAt(s.needlePct);
    const pts = [];
    for (let p = 5; p <= 95; p += 5) {
      const x = 42 + ((p - 5) / 90) * 300;
      const y = 165 - (accAt(p) / 100) * 135;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const needleX = 42 + ((s.needlePct - 5) / 90) * 300;
    const needleY = 165 - (currentAcc / 100) * 135;

    // Clock angle visualization
    const rawDeg = (s.ctxK / trainK) * 150; // 8K = 150 deg trained zone
    const effDeg = (s.method === "none" || s.ctxK <= trainK) ? rawDeg : 150;
    const rad = (effDeg * Math.PI) / 180;
    const cx = 105, cy = 105, r = 68;
    const hx = cx + r * Math.cos(rad - Math.PI / 2);
    const hy = cy + r * Math.sin(rad - Math.PI / 2);

    // Tick marks showing ruler compression
    const numTicks = Math.min(36, Math.max(6, Math.round(scaleFactor * 4)));
    let ticks = "";
    for (let i = 0; i <= numTicks; i++) {
      const a = ((i / numTicks) * (150 * Math.PI / 180)) - Math.PI / 2;
      ticks += `<line x1="${cx + (r - 6) * Math.cos(a)}" y1="${cy + (r - 6) * Math.sin(a)}" x2="${cx + (r + 4) * Math.cos(a)}" y2="${cy + (r + 4) * Math.sin(a)}" stroke="#d97706" stroke-width="1.2"/>`;
    }

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. Document Length <span class="ctrl-val">${s.ctxK}K tokens (${scaleFactor}× base 8K)</span></span>
          <input type="range" min="8" max="128" step="8" value="${s.ctxK}" oninput="Simulators[10].setCtx(this.value)" />
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Clause Position in Doc <span class="ctrl-val">${s.needlePct}% (${s.needlePct > 30 && s.needlePct < 70 ? "Middle!" : "Edge"})</span></span>
          <input type="range" min="5" max="95" step="5" value="${s.needlePct}" oninput="Simulators[10].setNeedle(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:320px">
          <span class="ctrl-label">3. Position Strategy</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="btn ${s.method === "none" ? "btn-danger" : ""}" onclick="Simulators[10].setMethod('none')">Unscaled OOD</button>
            <button class="btn ${s.method === "linear" ? "btn-amber" : ""}" onclick="Simulators[10].setMethod('linear')">Linear Scale</button>
            <button class="btn ${s.method === "yarn" ? "btn-primary" : ""}" onclick="Simulators[10].setMethod('yarn')">YaRN / NTK</button>
            <button class="btn ${s.method === "chunked" ? "btn-success" : ""}" onclick="Simulators[10].setMethod('chunked')">✓ 24K Section Chunks</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">RoPE Stretch Factor (s)</div>
          <div class="kpi-value" style="color:#d97706">${s.method === "chunked" ? "3.0× (Chunked)" : scaleFactor + "×"}</div>
          <div class="kpi-sub">Trained native range: 0–8K</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Termination Clause Accuracy</div>
          <div class="kpi-value" style="color:${currentAcc >= 85 ? "#059669" : (currentAcc >= 60 ? "#d97706" : "#e11d48")}">${currentAcc}%</div>
          <div class="kpi-sub">At ${s.needlePct}% depth of ${s.ctxK}K doc</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:220px minmax(280px,1fr);gap:16px;align-items:center">
        <svg viewBox="0 0 210 205" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <text x="105" y="18" text-anchor="middle" fill="#475569" font-size="10" font-weight="bold">RoPE Rotation Phase Clock</text>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#cbd5e1" stroke-width="8"/>
          <!-- Safe trained 0..150 deg arc -->
          <path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx + r * Math.cos((150 - 90) * Math.PI / 180)} ${cy + r * Math.sin((150 - 90) * Math.PI / 180)}" fill="none" stroke="rgba(52,211,153,0.45)" stroke-width="8"/>
          ${s.method !== "none" ? ticks : ""}
          <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="${s.method === "none" && s.ctxK > 8 ? "#f43f5e" : "#0284c7"}" stroke-width="3"/>
          <circle cx="${cx}" cy="${cy}" r="4" fill="#f1f5f9"/>
          <text x="105" y="192" text-anchor="middle" fill="#334155" font-size="9.5">
            ${s.method === "none" && s.ctxK > 8 ? "✗ Unseen OOD Angles!" : `Compressed ${numTicks} ticks into green arc`}
          </text>
        </svg>

        <svg viewBox="0 0 365 205" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <text x="190" y="18" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="bold">Needle-in-a-Haystack Accuracy ("Lost in the Middle" U-Curve)</text>
          <line x1="42" y1="165" x2="345" y2="165" stroke="#94a3b8"/>
          <line x1="42" y1="30" x2="42" y2="165" stroke="#94a3b8"/>
          <text x="14" y="36" fill="#64748b" font-size="9">100%</text>
          <text x="18" y="102" fill="#64748b" font-size="9">50%</text>
          <text x="42" y="182" fill="#64748b" font-size="9">0% (Start)</text>
          <text x="165" y="182" fill="#d97706" font-size="9">50% (Middle Valley)</text>
          <text x="305" y="182" fill="#64748b" font-size="9">100% (End)</text>
          <polyline fill="none" stroke="${s.method === "chunked" ? "#059669" : "#0284c7"}" stroke-width="2.8" points="${pts.join(" ")}"/>
          <circle cx="${needleX}" cy="${needleY}" r="6" fill="#d97706" stroke="#fff" stroke-width="1.5"/>
          <text x="${needleX}" y="${needleY - 10}" text-anchor="middle" fill="#b45309" font-size="10" font-weight="bold">${currentAcc}%</text>
        </svg>
      </div>

      <div class="sim-insight-banner">
        <strong>Contract War Story Verified:</strong> At <strong>96K tokens</strong> & <strong>50% Middle</strong>, notice how stuffing the full contract gives <strong>~67% accuracy</strong> (U-shaped valley!) because RoPE ticks are squished 12× closer together. Click <strong>✓ 24K Section Chunks</strong> to flatten the curve at <strong>90%+</strong>!
      </div>
    `;
  },
  setCtx(v) { this.state.ctxK = +v; this.refresh(); },
  setNeedle(v) { this.state.needlePct = +v; this.refresh(); },
  setMethod(m) { this.state.method = m; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 11: ATTENTION SINK — 60-Min StreamingLLM vs Naive Eviction Simulator
// ============================================================================
window.Simulators[11] = {
  state: {
    minute: 35, // Context fills up at minute 30!
    strategy: "streaming" // "naive" vs "streaming"
  },
  render(root) {
    const s = this.state;
    const evictedStart = s.minute > 30 && s.strategy === "naive";
    const perplexity = evictedStart ? +(42 + (s.minute - 30) * 18.5).toFixed(1) : +(5.1 + (s.minute > 30 ? 0.2 : 0)).toFixed(1);

    // 10 representative slots in KV memory
    const slots = [];
    for (let i = 0; i < 10; i++) {
      if (s.minute <= 30) {
        slots.push({ label: i === 0 ? "<BOS>" : (i === 1 ? "Sys" : `Turn ${i}`), sink: i < 2, attn: i === 0 ? 58 : (i === 1 ? 14 : (i === 9 ? 16 : 2)) });
      } else if (s.strategy === "streaming") {
        if (i < 2) slots.push({ label: i === 0 ? "<BOS>" : "SysPin", sink: true, attn: i === 0 ? 57 : 15 });
        else if (i === 2) slots.push({ label: "⋯Evicted⋯", evicted: true, attn: 0 });
        else slots.push({ label: `Min ${s.minute - (9 - i)}`, sink: false, attn: i === 9 ? 17 : 2 });
      } else {
        // Naive dropped <BOS> and Sys!
        const noiseAttn = [14, 19, 8, 12, 15, 7, 9, 6, 5, 5][i];
        slots.push({ label: `Min ${s.minute - (9 - i)}`, sink: false, broken: true, attn: noiseAttn });
      }
    }

    const sampleReply = evictedStart
      ? `"Warning: system... the the account refund refund ;; please please 0x00..."  ❌ MODEL COLLAPSE!`
      : `"I've verified your wire transfer from earlier—your updated balance is $4,120.00."  ✓ COHERENT!`;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. Live Conversation Duration <span class="ctrl-val">Minute ${s.minute} ${s.minute > 30 ? "(Past 30m Limit!)" : "(Fits Window)"}</span></span>
          <input type="range" min="10" max="60" step="5" value="${s.minute}" oninput="Simulators[11].setMin(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:300px">
          <span class="ctrl-label">2. KV Cache Eviction Policy (After Minute 30)</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.strategy === "naive" ? "btn-danger" : ""}" onclick="Simulators[11].setStrat('naive')">✗ Naive FIFO (Drop Oldest)</button>
            <button class="btn ${s.strategy === "streaming" ? "btn-success" : ""}" onclick="Simulators[11].setStrat('streaming')">✓ StreamingLLM (Pin First Sinks!)</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Attention Sink Status</div>
          <div class="kpi-value" style="color:${evictedStart ? "#e11d48" : "#059669"}">${evictedStart ? "EVICTED (BROKEN!)" : "ANCHORED (72% Mass)"}</div>
          <div class="kpi-sub">Softmax Σ α_j = 1.00 mandatory</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Model Perplexity (Lower = Better)</div>
          <div class="kpi-value" style="color:${perplexity > 15 ? "#e11d48" : "#0284c7"}">${perplexity}</div>
          <div class="kpi-sub">${perplexity > 15 ? "Catastrophic logit explosion!" : "Healthy ~5.3 streaming baseline"}</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:10px">
          Where Does the Newest Token Put Its 100% Softmax Attention Budget?
        </div>
        <div style="display:grid;grid-template-columns:repeat(10,minmax(52px,1fr));gap:6px;align-items:end;height:145px;padding-top:16px">
          ${slots.map(sl => {
            if (sl.evicted) {
              return `<div style="text-align:center;color:#64748b;font-size:10.5px;padding-bottom:28px">✂ Middle<br/>Evicted</div>`;
            }
            const h = Math.max(8, sl.attn * 1.8);
            const col = sl.sink ? "#d97706" : (sl.broken ? "#f43f5e" : "#0284c7");
            return `
              <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
                <span style="font-size:10px;font-family:monospace;color:${col}">${sl.attn}%</span>
                <div style="width:100%;height:${h}px;background:${col};border-radius:4px 4px 0 0;opacity:0.85"></div>
                <span style="font-size:10px;font-family:monospace;color:#334155">${sl.label}</span>
              </div>`;
          }).join("")}
        </div>
        <div style="margin-top:12px;padding:10px 12px;border-radius:7px;background:#ffffff;border:1px solid ${evictedStart ? "#f43f5e" : "#10b981"};font-size:12px;color:#1e293b">
          <strong>Live Agent Output at Minute ${s.minute}:</strong> ${sampleReply}
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Flip Between Naive & StreamingLLM at Minute 35:</strong> Notice the tall gold bar on <code>&lt;BOS&gt;</code> (57% of attention!). When <em>Naive FIFO</em> deletes <code>&lt;BOS&gt;</code>, that 57% unused probability has nowhere safe to go and sprays randomly across recent words—spiking perplexity from <strong>5.3 → ${evictedStart ? perplexity : "134.5"}</strong>!
      </div>
    `;
  },
  setMin(v) { this.state.minute = +v; this.refresh(); },
  setStrat(v) { this.state.strategy = v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 12: MIXTURE OF EXPERTS — Live Token Router & VRAM vs FLOPs Planner
// ============================================================================
window.Simulators[12] = {
  state: {
    tokIdx: 0,
    collapsed: false,
    gpuCluster: "2x80", // "2x40" (80GB -> OOM!) vs "2x80" (160GB -> OK!) vs "1x80_int4" (80GB INT4 -> OK!)
  },
  sampleTokens: [
    { tok: "SELECT", domain: "SQL Syntax", top2: [1, 5], weights: [0.64, 0.36] },
    { tok: "revenue", domain: "Finance / Math", top2: [2, 6], weights: [0.58, 0.42] },
    { tok: "WHERE", domain: "Logic / Code", top2: [1, 4], weights: [0.69, 0.31] },
    { tok: "clause_1954", domain: "Legal Domain", top2: [3, 7], weights: [0.61, 0.39] },
    { tok: "approuvé", domain: "Multilingual (FR)", top2: [0, 6], weights: [0.73, 0.27] }
  ],
  experts: [
    "E0: Multilingual", "E1: Code & SQL", "E2: Math & Quant", "E3: Legal & Policy",
    "E4: Logic & Flow", "E5: Structured Schema", "E6: Entities & Facts", "E7: Discourse Style"
  ],
  render(root) {
    const s = this.state;
    const cur = this.sampleTokens[s.tokIdx];
    const activeSet = s.collapsed ? [1, 1] : cur.top2; // Collapse sends everything to E1 & E2
    const activePair = s.collapsed ? [1, 2] : cur.top2;

    const clusterSpec = {
      "2x40": { name: "2× A100 40GB (80 GB Total, FP16)", vramAvail: 80, vramNeed: 94 },
      "2x80": { name: "2× A100 80GB (160 GB Total, FP16)", vramAvail: 160, vramNeed: 94 },
      "1x80_int4": { name: "1× A100 80GB (INT4 AWQ Quantized)", vramAvail: 80, vramNeed: 26 }
    }[s.gpuCluster];
    const fits = clusterSpec.vramAvail >= clusterSpec.vramNeed;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:260px">
          <span class="ctrl-label">1. Click a Token to Watch Router Pick 2/8 Experts</span>
          <div style="display:flex;flex-wrap:wrap;gap:5px">
            ${this.sampleTokens.map((t, i) => `
              <button class="btn ${s.tokIdx === i ? "btn-primary" : ""}" style="padding:6px 10px;font-family:monospace" onclick="Simulators[12].setTok(${i})">${t.tok}</button>
            `).join("")}
          </div>
        </div>
        <div class="ctrl-group" style="min-width:210px">
          <span class="ctrl-label">2. Router Health</span>
          <button class="btn ${s.collapsed ? "btn-danger" : "btn-success"}" onclick="Simulators[12].toggleCollapse()">
            ${s.collapsed ? "⚠ Expert Collapse (Unbalanced!)" : "✓ Healthy Load-Balanced Router"}
          </button>
        </div>
        <div class="ctrl-group" style="min-width:220px">
          <span class="ctrl-label">3. Mixtral 8×7B Hardware Sizing</span>
          <select onchange="Simulators[12].setGpu(this.value)">
            <option value="2x40" ${s.gpuCluster === "2x40" ? "selected" : ""}>2× A100 40GB (FP16) — Trap!</option>
            <option value="2x80" ${s.gpuCluster === "2x80" ? "selected" : ""}>2× A100 80GB (FP16) — Works!</option>
            <option value="1x80_int4" ${s.gpuCluster === "1x80_int4" ? "selected" : ""}>1× A100 80GB (INT4) — Works!</option>
          </select>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Active Compute / Token</div>
          <div class="kpi-value" style="color:#059669">12.9B / 46.7B</div>
          <div class="kpi-sub">Only 2 of 8 experts run FLOPs!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Weights Needed in VRAM</div>
          <div class="kpi-value" style="color:#d97706">${clusterSpec.vramNeed} GB (ALL 8!)</div>
          <div class="kpi-sub">Router needs all 46.7B hot in HBM</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Deployment Status</div>
          <div class="kpi-value" style="color:${fits ? "#059669" : "#e11d48"}">${fits ? "RUNNING (~13B Speed!)" : "CUDA OOM CRASH!"}</div>
          <div class="kpi-sub">${clusterSpec.vramNeed} GB needed vs ${clusterSpec.vramAvail} GB GPU</div>
        </div>
      </div>

      <div class="viz-canvas">
        <svg viewBox="0 0 650 195" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <!-- Input Token + Router -->
          <rect x="20" y="72" width="110" height="50" rx="8" fill="rgba(56,189,248,0.18)" stroke="#0284c7" stroke-width="2"/>
          <text x="75" y="94" text-anchor="middle" fill="#f1f5f9" font-size="12" font-family="monospace" font-weight="bold">"${cur.tok}"</text>
          <text x="75" y="111" text-anchor="middle" fill="#475569" font-size="9.5">${cur.domain}</text>

          <line x1="130" y1="97" x2="188" y2="97" stroke="#0284c7" stroke-width="2"/>
          <circle cx="222" cy="97" r="32" fill="rgba(129,140,248,0.2)" stroke="#818cf8" stroke-width="2"/>
          <text x="222" y="94" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Router</text>
          <text x="222" y="108" text-anchor="middle" fill="#4338ca" font-size="9">Top-2(xW_g)</text>

          <!-- 8 Experts -->
          ${this.experts.map((exp, idx) => {
            const colIdx = Math.floor(idx / 4);
            const rowIdx = idx % 4;
            const ex = 325 + colIdx * 158;
            const ey = 18 + rowIdx * 42;
            const isAct = activePair.includes(idx);
            const gateW = isAct ? (activePair[0] === idx ? cur.weights[0] : cur.weights[1]) : 0;
            return `
              <g>
                <line x1="254" y1="97" x2="${ex}" y2="${ey + 16}" stroke="${isAct ? "#059669" : "#1e293b"}" stroke-width="${isAct ? 2.8 : 1}" stroke-dasharray="${isAct ? "none" : "3,3"}"/>
                <rect x="${ex}" y="${ey}" width="144" height="32" rx="6" fill="${isAct ? "rgba(16,185,129,0.22)" : "#0f172a"}" stroke="${isAct ? "#10b981" : "#334155"}" stroke-width="${isAct ? 2 : 1}"/>
                <text x="${ex + 8}" y="${ey + 15}" fill="${isAct ? "#fff" : "#64748b"}" font-size="9.8" font-weight="${isAct ? "bold" : "normal"}">${exp}</text>
                <text x="${ex + 8}" y="${ey + 26}" fill="${isAct ? "#047857" : "#475569"}" font-size="8.8" font-family="monospace">${isAct ? `ACTIVE (w=${gateW})` : "Sleeping (0 FLOPs, in VRAM!)"}</text>
              </g>`;
          }).join("")}
        </svg>
      </div>

      <div class="sim-insight-banner">
        <strong>Look at the 6 Sleeping Boxes:</strong> Even when an expert says <code>Sleeping (0 FLOPs)</code> for <code>"${cur.tok}"</code>, it STILL says <code>in VRAM!</code> because the very next token <code>"clause_1954"</code> will wake up Experts #3 & #7 in microseconds—explaining why <strong>2× A100 40GB (80 GB) OOMs</strong> on 94 GB of FP16 Mixtral weights!
      </div>
    `;
  },
  setTok(i) { this.state.tokIdx = i; this.refresh(); },
  toggleCollapse() { this.state.collapsed = !this.state.collapsed; this.refresh(); },
  setGpu(g) { this.state.gpuCluster = g; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};
