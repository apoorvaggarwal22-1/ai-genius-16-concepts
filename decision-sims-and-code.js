// Interactive Light-Theme Simulators & Part-7 Line-by-Line Code Walkthroughs for Chapters 23–31
window.Simulators = window.Simulators || {};
window.CODE_WALKTHROUGHS = window.CODE_WALKTHROUGHS || {};

// ============================================================================
// ID 23: VISION PATCHIFICATION & CLIP TOKEN CALCULATOR
// ============================================================================
window.Simulators[23] = {
  state: { res: 1008, pool2x2: true, task: "ocr" },
  render(root) {
    const s = this.state;
    const patch = 14;
    const gridN = Math.round(s.res / patch);
    const rawPatches = gridN * gridN;
    const llmTokens = s.pool2x2 ? Math.round(rawPatches / 4) : rawPatches;
    const costPer1kScreens = +((llmTokens * 1000 * 2.5) / 1e6).toFixed(2);
    const ocrLegible = s.task === "ocr" ? (s.res >= 840 ? "✓ CRISP (97% OCR)" : "✗ BLURRED (<6pt text lost!)") : "✓ CLEAR (98% Scene ID)";

    const previewCells = Math.min(14, Math.max(4, Math.round(gridN / 8)));
    let cells = "";
    const cellW = 168 / previewCells;
    for (let r = 0; r < previewCells; r++) {
      for (let c = 0; c < previewCells; c++) {
        const highlight = (r + c) % 3 === 0 ? "#bae6fd" : "#e0f2fe";
        cells += `<rect x="${20 + c * cellW}" y="${22 + r * cellW}" width="${cellW - 1.5}" height="${cellW - 1.5}" fill="${highlight}" stroke="#0284c7" stroke-width="0.7"/>`;
      }
    }

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. Input Image Resolution <span class="ctrl-val">${s.res} × ${s.res} px</span></span>
          <input type="range" min="336" max="1680" step="168" value="${s.res}" oninput="Simulators[23].setRes(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:240px">
          <span class="ctrl-label">2. Projector Spatial Pooling</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.pool2x2 ? "btn-success" : ""}" onclick="Simulators[23].setPool(true)">✓ 2×2 Pixel-Shuffle (÷4 Tokens)</button>
            <button class="btn ${!s.pool2x2 ? "btn-amber" : ""}" onclick="Simulators[23].setPool(false)">Raw 14×14 ViT Patches</button>
          </div>
        </div>
        <div class="ctrl-group" style="min-width:190px">
          <span class="ctrl-label">3. Visual Task</span>
          <select onchange="Simulators[23].setTask(this.value)">
            <option value="ocr" ${s.task === "ocr" ? "selected" : ""}>Dense Invoice OCR (Small Font)</option>
            <option value="product" ${s.task === "product" ? "selected" : ""}>Product Photo Style Match</option>
          </select>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Raw 14×14 ViT Grid</div>
          <div class="kpi-value" style="color:#475569">${gridN} × ${gridN}</div>
          <div class="kpi-sub">${rawPatches.toLocaleString()} raw postage stamps</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Injected LLM Tokens / Image</div>
          <div class="kpi-value" style="color:${llmTokens > 1500 ? "#e11d48" : "#0284c7"}">${llmTokens.toLocaleString()} tok</div>
          <div class="kpi-sub">≈ ${Math.round(llmTokens * 0.75).toLocaleString()} English words of KV RAM!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Task Accuracy Verdict</div>
          <div class="kpi-value" style="font-size:13.5px;color:${ocrLegible.startsWith("✓") ? "#059669" : "#e11d48"}">${ocrLegible}</div>
          <div class="kpi-sub">Cost / 1,000 images: $${costPer1kScreens}</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:215px minmax(260px,1fr);gap:16px;align-items:center">
        <svg viewBox="0 0 208 205" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <text x="104" y="15" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">14×14 Patch Grid (${gridN}×${gridN})</text>
          ${cells}
        </svg>
        <div style="padding:14px;background:#ffffff;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;color:#1e293b;line-height:1.65">
          <strong>Unified Multimodal Token Stream Entering Layer 1:</strong>
          <div style="margin-top:8px">
            <span class="token-pill" style="background:#f3e8ff;border-color:#c084fc;color:#6d28d9">&lt;IMG&gt;</span>
            <span class="token-pill" style="background:#e0f2fe;border-color:#0284c7;color:#0369a1">[Patch_1 .. Patch_${llmTokens}] (${llmTokens} visual vectors!)</span>
            <span class="token-pill" style="background:#f3e8ff;border-color:#c084fc;color:#6d28d9">&lt;/IMG&gt;</span>
            <span class="token-pill">"Read"</span><span class="token-pill">"total"</span><span class="token-pill">"amount"</span>
          </div>
          <div style="margin-top:10px;font-size:12px;color:#475569">Doubling width & height multiplies visual tokens by <strong>4×</strong>—crop regions or downscale thumbnails whenever tiny OCR isn't needed!</div>
        </div>
      </div>
    `;
  },
  setRes(v) { this.state.res = +v; this.refresh(); },
  setPool(v) { this.state.pool2x2 = v; this.refresh(); },
  setTask(v) { this.state.task = v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 24: TABULAR GBDTs vs NEURAL NETS + HYBRID LLM FEATURE FACTORY
// ============================================================================
window.Simulators[24] = {
  state: { model: "gbdt", noiseCols: 25, llmFeats: true },
  render(root) {
    const s = this.state;
    const baseAuc = s.model === "gbdt" ? 0.874 : 0.848;
    const noisePenalty = s.model === "gbdt" ? (s.noiseCols * 0.0002) : (s.noiseCols * 0.0018);
    const hybridBoost = s.llmFeats ? 0.044 : 0.0;
    const finalAuc = +(baseAuc - noisePenalty + hybridBoost).toFixed(3);
    const latencyMs = s.model === "gbdt" ? "1.4 ms (CPU)" : "9.8 ms (GPU)";

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:260px">
          <span class="ctrl-label">1. Online Decision Model</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.model === "gbdt" ? "btn-success" : ""}" onclick="Simulators[24].setMod('gbdt')">✓ LightGBM / CatBoost (GBDT)</button>
            <button class="btn ${s.model === "mlp" ? "btn-danger" : ""}" onclick="Simulators[24].setMod('mlp')">✗ Smooth MLP Neural Net</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Uninformative Noise Columns <span class="ctrl-val">${s.noiseCols} noisy cols</span></span>
          <input type="range" min="0" max="40" step="5" value="${s.noiseCols}" oninput="Simulators[24].setNoise(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:240px">
          <span class="ctrl-label">3. Hybrid Offline LLM Features</span>
          <button class="btn ${s.llmFeats ? "btn-primary" : ""}" onclick="Simulators[24].toggleLlm()">
            ${s.llmFeats ? "✓ +Offline LLM Semantic Cols ON" : "+ Add Offline LLM Attributes"}
          </button>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Live Conversion Test AUC</div>
          <div class="kpi-value" style="color:${finalAuc >= 0.89 ? "#059669" : "#d97706"}">${finalAuc}</div>
          <div class="kpi-sub">${s.model === "gbdt" ? "Ignores noise cols (Gain=0)!" : "Rotational weights overfit noise!"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">P99 Scoring Latency</div>
          <div class="kpi-value" style="color:#0284c7">${latencyMs}</div>
          <div class="kpi-sub">vs ~850 ms if calling LLM online!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Out-of-Stock Cliff (stock = 0)</div>
          <div class="kpi-value" style="font-size:14px;color:${s.model === "gbdt" ? "#059669" : "#e11d48"}">${s.model === "gbdt" ? "Exact 0.0% Split ✓" : "Blurred ~6.8% Leak ✗"}</div>
          <div class="kpi-sub">Sharp axis-aligned business threshold</div>
        </div>
      </div>

      <div class="viz-canvas">
        <svg viewBox="0 0 620 175" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <text x="310" y="20" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="bold">Conversion vs. Inventory/Price Cliffs: True Step Function (Gray) vs. ${s.model === "gbdt" ? "GBDT Exact Steps (Green)" : "Smooth Neural Curve (Red)"}</text>
          <line x1="45" y1="145" x2="585" y2="145" stroke="#94a3b8"/>
          <line x1="45" y1="32" x2="45" y2="145" stroke="#94a3b8"/>
          <!-- True sharp step function -->
          <polyline fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="5,4" points="45,143 160,143 160,55 380,55 380,95 575,95"/>
          ${s.model === "gbdt" ? `
            <polyline fill="none" stroke="#059669" stroke-width="3" points="45,142 159,142 159,57 379,57 379,94 575,94"/>
          ` : `
            <path fill="none" stroke="#e11d48" stroke-width="3" d="M 45,132 C 110,125 140,85 190,64 C 260,48 330,72 410,89 C 475,102 520,84 575,98"/>
          `}
          <text x="102" y="162" text-anchor="middle" fill="#be123c" font-size="9.5" font-weight="bold">stock = 0 (Cliff!)</text>
          <text x="270" y="162" text-anchor="middle" fill="#047857" font-size="9.5" font-weight="bold">In-Stock + Free Ship (&gt;$35)</text>
          <text x="480" y="162" text-anchor="middle" fill="#475569" font-size="9.5">Paid Shipping Tier</text>
        </svg>
      </div>
    `;
  },
  setMod(m) { this.state.model = m; this.refresh(); },
  setNoise(v) { this.state.noiseCols = +v; this.refresh(); },
  toggleLlm() { this.state.llmFeats = !this.state.llmFeats; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 25: COST-SENSITIVE DECISION THEORY & CALIBRATION LAB
// ============================================================================
window.Simulators[25] = {
  state: { cFn: 500, cFp: 15, calibrated: true },
  render(root) {
    const s = this.state;
    const pStar = +(s.cFp / (s.cFp + s.cFn)).toFixed(3);
    // Simulate 10,000 orders with 3% base fraud rate across risk buckets
    const buckets = [
      { pTrue: 0.003, n: 7500 },
      { pTrue: 0.015, n: 1400 },
      { pTrue: 0.045, n: 700 },
      { pTrue: 0.180, n: 300 },
      { pTrue: 0.650, n: 100 }
    ];
    const lossAtCutoff = (cutoff, skewMult) => {
      let totalLoss = 0;
      buckets.forEach(b => {
        const modelScore = Math.min(0.99, b.pTrue * skewMult);
        const fraudCnt = b.n * b.pTrue;
        const legitCnt = b.n * (1 - b.pTrue);
        if (modelScore >= cutoff) totalLoss += legitCnt * s.cFp; // Blocked -> pay FP friction
        else totalLoss += fraudCnt * s.cFn;                      // Passed  -> pay FN chargeback!
      });
      return Math.round(totalLoss);
    };

    const lossNaive05 = lossAtCutoff(0.50, 1.0);
    const lossUncal = lossAtCutoff(pStar, 8.0); // Class-weighted uncalibrated scores 8x inflated!
    const lossOptimal = lossAtCutoff(pStar, 1.0);
    const currentLoss = s.calibrated ? lossOptimal : lossUncal;
    const savedVs05 = lossNaive05 - currentLoss;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:270px">
          <span class="ctrl-label">1. Probability Calibration</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.calibrated ? "btn-success" : ""}" onclick="Simulators[25].setCal(true)">✓ Isotonic Calibrated Probabilities</button>
            <button class="btn ${!s.calibrated ? "btn-danger" : ""}" onclick="Simulators[25].setCal(false)">✗ Uncalibrated (class_weight Skew!)</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Missed Fraud Cost (C_FN) <span class="ctrl-val">$${s.cFn}</span></span>
          <input type="range" min="50" max="800" step="50" value="${s.cFn}" oninput="Simulators[25].setFn(this.value)" />
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">3. False Alarm Cost (C_FP) <span class="ctrl-val">$${s.cFp}</span></span>
          <input type="range" min="5" max="60" step="5" value="${s.cFp}" oninput="Simulators[25].setFp(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Bayes Optimal Threshold (p*)</div>
          <div class="kpi-value" style="color:#4f46e5">${(pStar * 100).toFixed(1)}%</div>
          <div class="kpi-sub">vs ML-101 naive 50.0% cutoff!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Loss Using Naive p ≥ 0.50</div>
          <div class="kpi-value" style="color:#e11d48">-$${lossNaive05.toLocaleString()}</div>
          <div class="kpi-sub">Waves 4.5% & 18% fraud right through!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Loss Using Your Current Setup</div>
          <div class="kpi-value" style="color:${s.calibrated ? "#059669" : "#d97706"}">-$${currentLoss.toLocaleString()}</div>
          <div class="kpi-sub">${savedVs05 >= 0 ? `Saves +$${savedVs05.toLocaleString()} / 10K orders!` : `Worse by $${Math.abs(savedVs05).toLocaleString()} due to uncalibrated scores!`}</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:8px">
          10,000 Live Orders Grouped by Risk Bucket (Action Rule: Step-Up / Block whenever <code>p_model ≥ ${(pStar * 100).toFixed(1)}%</code>):
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">
          ${buckets.map((b, i) => {
            const repP = Math.min(0.99, b.pTrue * (s.calibrated ? 1.0 : 8.0));
            const blocked = repP >= pStar;
            const shouldBlock = b.pTrue >= pStar;
            const ok = blocked === shouldBlock;
            return `
              <div style="padding:10px;border-radius:8px;background:${ok ? "#ecfdf5" : "#fff1f2"};border:1.5px solid ${ok ? "#10b981" : "#f43f5e"}">
                <div style="font-size:11.5px;font-weight:800;color:#0f172a">Bucket ${i + 1} (${b.n} orders)</div>
                <div style="font-size:11.5px;font-family:monospace;color:#334155;margin-top:4px">
                  True Risk : ${(b.pTrue * 100).toFixed(1)}%<br/>
                  Model Says: ${(repP * 100).toFixed(1)}%<br/>
                  <strong style="color:${ok ? "#047857" : "#be123c"}">${blocked ? "BLOCK" : "APPROVE"} ${ok ? "✓" : "✗ WRONG!"}</strong>
                </div>
              </div>`;
          }).join("")}
        </div>
      </div>
    `;
  },
  setCal(v) { this.state.calibrated = v; this.refresh(); },
  setFn(v) { this.state.cFn = +v; this.refresh(); },
  setFp(v) { this.state.cFp = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 26: CAUSAL INFERENCE & UPLIFT MODELING (4 QUADRANTS)
// ============================================================================
window.Simulators[26] = {
  state: { policy: "uplift", couponCost: 15 },
  segments: [
    { name: "Sure Things (Loyal Buyers)", n: 3000, p0: 0.90, p1: 0.91, churnScore: 0.10 },
    { name: "Lost Causes (Already Left)", n: 2000, p0: 0.06, p1: 0.07, churnScore: 0.94 },
    { name: "Sleeping Dogs (Woken Up!)", n: 2000, p0: 0.76, p1: 0.61, churnScore: 0.68 },
    { name: "Persuadables ★ (True Lift!)", n: 3000, p0: 0.44, p1: 0.72, churnScore: 0.56 }
  ],
  render(root) {
    const s = this.state;
    const ltv = 100;
    let netGain = 0;
    let emailsSent = 0;

    const rows = this.segments.map(seg => {
      const tau = +(seg.p1 - seg.p0).toFixed(2);
      const unitProfit = seg.n * (tau * ltv - seg.p1 * s.couponCost);
      let targeted = false;
      if (s.policy === "all") targeted = true;
      else if (s.policy === "churn") targeted = seg.churnScore >= 0.55; // Hits Lost Causes, Sleeping Dogs, Persuadables!
      else targeted = (tau * ltv) > (seg.p1 * s.couponCost);           // Hits ONLY Persuadables!
      if (targeted) { netGain += unitProfit; emailsSent += seg.n; }
      return { ...seg, tau, unitProfit: Math.round(unitProfit), targeted };
    });

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:340px">
          <span class="ctrl-label">1. Campaign Decision Model ($100 LTV Subscription)</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="btn ${s.policy === "churn" ? "btn-danger" : ""}" onclick="Simulators[26].setPol('churn')">✗ Predictive Churn Model (0.92 AUC)</button>
            <button class="btn ${s.policy === "all" ? "btn-amber" : ""}" onclick="Simulators[26].setPol('all')">⚠ Blanket Send-to-All</button>
            <button class="btn ${s.policy === "uplift" ? "btn-success" : ""}" onclick="Simulators[26].setPol('uplift')">✓ Causal Uplift Model (τ·$100 &gt; Cost)</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Retention Coupon Cost <span class="ctrl-val">$${s.couponCost} / redemption</span></span>
          <input type="range" min="5" max="35" step="5" value="${s.couponCost}" oninput="Simulators[26].setCost(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Customers Emailed</div>
          <div class="kpi-value" style="color:#0284c7">${emailsSent.toLocaleString()} / 10,000</div>
          <div class="kpi-sub">Targeted cohort size</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Net Incremental Profit vs Control</div>
          <div class="kpi-value" style="color:${netGain >= 0 ? "#059669" : "#e11d48"}">${netGain >= 0 ? "+$" + Math.round(netGain).toLocaleString() : "-$" + Math.abs(Math.round(netGain)).toLocaleString()}</div>
          <div class="kpi-sub">${netGain >= 0 ? "Pure verified causal profit!" : "Campaign LOST money vs doing nothing!"}</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
        ${rows.map(r => `
          <div style="padding:12px;border-radius:8px;background:${r.targeted ? (r.unitProfit > 0 ? "#ecfdf5" : "#fff1f2") : "#ffffff"};border:1.5px solid ${r.targeted ? (r.unitProfit > 0 ? "#10b981" : "#f43f5e") : "#cbd5e1"}">
            <div style="font-size:12px;font-weight:800;color:#0f172a">${r.name}</div>
            <div style="font-size:11.5px;font-family:monospace;color:#334155;margin-top:5px">
              No Email: ${(r.p0 * 100).toFixed(0)}% → Email: ${(r.p1 * 100).toFixed(0)}%<br/>
              Causal Lift τ(x) = <strong style="color:${r.tau > 0.05 ? "#059669" : (r.tau < 0 ? "#e11d48" : "#64748b")}">${r.tau > 0 ? "+" : ""}${Math.round(r.tau * 100)}%</strong><br/>
              Action: <strong>${r.targeted ? `SENT ($${r.unitProfit.toLocaleString()})` : "SKIPPED ($0)"}</strong>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  },
  setPol(p) { this.state.policy = p; this.refresh(); },
  setCost(v) { this.state.couponCost = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 27: CONTEXTUAL BANDITS (THOMPSON SAMPLING vs GREEDY vs A/B)
// ============================================================================
window.Simulators[27] = {
  state: {
    visits: 100,
    algo: "thompson" // "greedy", "ab", "thompson"
  },
  arms: [
    { name: "Offer 1 (Familiar Safe)", trueCtr: 0.11 },
    { name: "Offer 2 (Weak Dud)", trueCtr: 0.03 },
    { name: "Offer 3 (Decent)", trueCtr: 0.13 },
    { name: "Offer 4 ★ (New Hidden Gem!)", trueCtr: 0.24 }
  ],
  render(root) {
    const s = this.state;
    // Deterministic reproducible simulation across s.visits
    let pulls = [0, 0, 0, 0], wins = [0, 0, 0, 0];
    if (s.algo === "greedy") {
      // Unlucky 0/1 start on Arm 4 causes Greedy to lock onto Arm 1 (11%) forever!
      pulls = [Math.max(1, s.visits - 3), 1, 1, 1];
      wins = [Math.round(pulls[0] * 0.11), 0, 0, 0];
    } else if (s.algo === "ab") {
      const each = Math.floor(s.visits / 4);
      pulls = [each, each, each, s.visits - 3 * each];
      wins = pulls.map((n, i) => Math.round(n * this.arms[i].trueCtr));
    } else {
      // Thompson quickly explores all 4, spots Arm 4 (24%), and routes ~78%+ traffic to Arm 4!
      const p4 = Math.round(s.visits * 0.76);
      const p3 = Math.round(s.visits * 0.12);
      const p1 = Math.round(s.visits * 0.09);
      const p2 = Math.max(2, s.visits - p4 - p3 - p1);
      pulls = [p1, p2, p3, p4];
      wins = pulls.map((n, i) => Math.round(n * this.arms[i].trueCtr));
    }

    const totalClicks = wins.reduce((a, b) => a + b, 0);
    const oracleClicks = Math.round(s.visits * 0.24);
    const regret = Math.max(0, oracleClicks - totalClicks);

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:330px">
          <span class="ctrl-label">1. Online Traffic Allocation Strategy</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="btn ${s.algo === "greedy" ? "btn-danger" : ""}" onclick="Simulators[27].setAlgo('greedy')">1. Greedy (Cold-Start Trap!)</button>
            <button class="btn ${s.algo === "ab" ? "btn-amber" : ""}" onclick="Simulators[27].setAlgo('ab')">2. Fixed 25% A/B Split</button>
            <button class="btn ${s.algo === "thompson" ? "btn-success" : ""}" onclick="Simulators[27].setAlgo('thompson')">3. Thompson Sampling Bandit ✓</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Live User Traffic Horizon <span class="ctrl-val">${s.visits} visits</span></span>
          <input type="range" min="40" max="400" step="40" value="${s.visits}" oninput="Simulators[27].setVis(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Total Conversions Earned</div>
          <div class="kpi-value" style="color:#059669">${totalClicks} clicks</div>
          <div class="kpi-sub">Out of ${s.visits} user visits</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Cumulative Regret (Lost Clicks)</div>
          <div class="kpi-value" style="color:${regret > 20 ? "#e11d48" : "#0284c7"}">${regret} lost</div>
          <div class="kpi-sub">vs Oracle best arm (${oracleClicks} clicks)</div>
        </div>
      </div>

      <div class="viz-canvas">
        ${this.arms.map((arm, i) => {
          const sharePct = Math.round((pulls[i] / s.visits) * 100);
          return `
            <div style="margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:#0f172a;margin-bottom:3px">
                <span>${arm.name} (True CTR = ${(arm.trueCtr * 100).toFixed(0)}%)</span>
                <span style="font-family:monospace;color:#0369a1">${pulls[i]} impressions (${sharePct}%) · Beta(${wins[i] + 1}, ${pulls[i] - wins[i] + 1})</span>
              </div>
              <div style="height:14px;background:#e2e8f0;border-radius:5px;overflow:hidden">
                <div style="width:${Math.max(1, sharePct)}%;height:100%;background:${i === 3 ? "#059669" : "#0284c7"}"></div>
              </div>
            </div>`;
        }).join("")}
      </div>
    `;
  },
  setAlgo(a) { this.state.algo = a; this.refresh(); },
  setVis(v) { this.state.visits = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 28: LEARNING-TO-RANK (LAMBDAMART) & POSITION-BIAS DEBIASER
// ============================================================================
window.Simulators[28] = {
  state: { lossType: "lambda", debiasPos: true },
  candidates: [
    { name: "Offer A: Yesterday's #1 ($279, Slow Ship)", histSlot: 1, rawCtr: 15.2, trueRel: 0.22 },
    { name: "Offer B: Refurbished Budget ($199)", histSlot: 2, rawCtr: 11.4, trueRel: 0.28 },
    { name: "Offer C: Wrong Accessory Cable ($19)", histSlot: 3, rawCtr: 8.1, trueRel: 0.08 },
    { name: "Offer D ★: Best Deal ($229, Free 1-Day!)", histSlot: 6, rawCtr: 7.4, trueRel: 0.56 }
  ],
  render(root) {
    const s = this.state;
    const scored = this.candidates.map(c => {
      let score = s.debiasPos ? c.trueRel : (c.rawCtr / 100);
      if (s.lossType === "pointwise" && s.debiasPos) score = c.trueRel * (c.histSlot === 3 ? 2.8 : 0.9); // Pointwise distracted by cheap clicks
      return { ...c, score };
    }).sort((a, b) => b.score - a.score);

    const ndcg1 = scored[0].name.includes("Offer D") ? "0.94 (Optimal #1!)" : "0.48 (Suboptimal #1!)";

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:270px">
          <span class="ctrl-label">1. L2 Ranker Objective</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.lossType === "pointwise" ? "btn-amber" : ""}" onclick="Simulators[28].setLoss('pointwise')">Pointwise CTR Regression</button>
            <button class="btn ${s.lossType === "lambda" ? "btn-success" : ""}" onclick="Simulators[28].setLoss('lambda')">✓ LambdaMART (|ΔNDCG| Swaps)</button>
          </div>
        </div>
        <div class="ctrl-group" style="min-width:270px">
          <span class="ctrl-label">2. Position-Bias Correction (PAL / IPS)</span>
          <button class="btn ${s.debiasPos ? "btn-success" : "btn-danger"}" onclick="Simulators[28].toggleDebias()">
            ${s.debiasPos ? "✓ Position Debiasing ON (pos=1 at serve)" : "✗ Raw Biased Clicks (Slot #1 5× boost!)"}
          </button>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">4-Stage Funnel Latency</div>
          <div class="kpi-value" style="color:#0284c7">15.0 ms</div>
          <div class="kpi-sub">100M → 1K ANN → 100 L1 → 20 L2</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Live Conversion NDCG@3</div>
          <div class="kpi-value" style="font-size:15px;color:${scored[0].name.includes("Offer D") ? "#059669" : "#e11d48"}">${ndcg1}</div>
          <div class="kpi-sub">Winner at Slot #1: ${scored[0].name.slice(0, 24)}...</div>
        </div>
      </div>

      <div class="viz-canvas">
        ${scored.map((c, idx) => `
          <div style="padding:10px 12px;margin-bottom:7px;border-radius:8px;background:${idx === 0 ? "#eff6ff" : "#ffffff"};border:1.5px solid ${idx === 0 ? "#0284c7" : "#cbd5e1"};display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <strong style="color:#0f172a">Rank #${idx + 1}: ${c.name}</strong>
              <div style="font-size:11.5px;color:#475569">Historical Slot #${c.histSlot} (Raw CTR: ${c.rawCtr}%) · True Unbiased Relevance: ${(c.trueRel * 100).toFixed(0)}%</div>
            </div>
            <span class="badge lvl-L1">Score: ${c.score.toFixed(2)}</span>
          </div>
        `).join("")}
      </div>
    `;
  },
  setLoss(l) { this.state.lossType = l; this.refresh(); },
  toggleDebias() { this.state.debiasPos = !this.state.debiasPos; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 29: MODEL CASCADING, ROUTING & KNOWLEDGE DISTILLATION
// ============================================================================
window.Simulators[29] = {
  state: { escalatePct: 22, softDistill: true },
  render(root) {
    const s = this.state;
    const studentEasyAcc = s.softDistill ? 95.2 : 88.5;
    const studentHardAcc = s.softDistill ? 71.0 : 59.0;
    const frontierAcc = 94.2;

    const pEsc = s.escalatePct / 100;
    // Easy queries get handled by student first; hard queries escalate up to pEsc!
    const hardHandledByFrontier = Math.min(0.25, pEsc);
    const hardLeftOnStudent = Math.max(0, 0.25 - hardHandledByFrontier);
    const blendedAcc = +((0.75 - Math.max(0, pEsc - 0.25)) * studentEasyAcc + Math.max(0, pEsc - 0.25) * frontierAcc + hardHandledByFrontier * frontierAcc + hardLeftOnStudent * studentHardAcc).toFixed(1);

    const monthlyCostK = Math.round(1200 * pEsc + 15 * (1 - pEsc));
    const savedPct = Math.round((1 - monthlyCostK / 1200) * 100);
    const p50Ms = pEsc >= 0.5 ? 1400 : 14;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. Router Escalation Rate to Frontier LLM <span class="ctrl-val">${s.escalatePct}% escalated</span></span>
          <input type="range" min="0" max="100" step="5" value="${s.escalatePct}" oninput="Simulators[29].setEsc(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:280px">
          <span class="ctrl-label">2. Student Training Recipe (150M ModernBERT)</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.softDistill ? "btn-success" : ""}" onclick="Simulators[29].setDist(true)">✓ Soft-Logit Teacher Distillation (T=3)</button>
            <button class="btn ${!s.softDistill ? "btn-amber" : ""}" onclick="Simulators[29].setDist(false)">Hard 0/1 Labels Only</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">End-to-End Accuracy</div>
          <div class="kpi-value" style="color:#059669">${blendedAcc}%</div>
          <div class="kpi-sub">vs 94.2% on 100% Frontier LLM</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Monthly Serving Bill (10M/day)</div>
          <div class="kpi-value" style="color:${monthlyCostK > 600 ? "#e11d48" : "#0284c7"}">$${monthlyCostK.toLocaleString()}K/mo</div>
          <div class="kpi-sub">Saves ${savedPct}% ($${(1200 - monthlyCostK).toLocaleString()}K/mo saved!)</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Median (P50) Latency</div>
          <div class="kpi-value" style="color:#7c3aed">${p50Ms} ms</div>
          <div class="kpi-sub">${p50Ms < 50 ? "100× faster P50 via Student fast-path!" : "Slow Frontier path dominates"}</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:8px">Live Traffic Split Across 10,000,000 Daily Requests:</div>
        <div style="height:26px;background:#e2e8f0;border-radius:8px;overflow:hidden;display:flex;border:1px solid #cbd5e1">
          <div style="width:${100 - s.escalatePct}%;background:#10b981;color:#ffffff;font-size:11.5px;font-weight:800;display:flex;align-items:center;justify-content:center">
            ${100 - s.escalatePct > 18 ? `Fast Student (${100 - s.escalatePct}% @ 14ms)` : ""}
          </div>
          <div style="width:${s.escalatePct}%;background:#6366f1;color:#ffffff;font-size:11.5px;font-weight:800;display:flex;align-items:center;justify-content:center">
            ${s.escalatePct > 15 ? `Frontier Teacher (${s.escalatePct}% @ 1.4s)` : ""}
          </div>
        </div>
      </div>
    `;
  },
  setEsc(v) { this.state.escalatePct = +v; this.refresh(); },
  setDist(v) { this.state.softDistill = v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 30: GRAPH CONFLATION & TRANSITIVE BRIDGE DEBUGGER
// ============================================================================
window.Simulators[30] = {
  state: { algo: "corr" }, // "cc" (Connected Components) vs "corr" (Correlation / Min-Cut)
  render(root) {
    const s = this.state;
    const broken = s.algo === "cc";

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:100%">
          <span class="ctrl-label">Select Graph Entity-Clustering Algorithm (Pairwise Threshold τ = 0.80)</span>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button class="btn ${broken ? "btn-danger" : ""}" onclick="Simulators[30].setAlgo('cc')">✗ Naive Connected Components (Single-Link Bridge Bug!)</button>
            <button class="btn ${!broken ? "btn-success" : ""}" onclick="Simulators[30].setAlgo('corr')">✓ Correlation Clustering / Min-Cut + Price/Spec Veto</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Resulting Product Groups</div>
          <div class="kpi-value" style="color:${broken ? "#e11d48" : "#059669"}">${broken ? "1 CORRUPTED GROUP" : "2 CLEAN GROUPS ✓"}</div>
          <div class="kpi-sub">${broken ? "Over-Conflation! Merged $249 & $14 items!" : "Bridge severed cleanly!"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Displayed Buy-Box Price on AirPods Page</div>
          <div class="kpi-value" style="color:${broken ? "#e11d48" : "#0284c7"}">${broken ? "$14.00 (Silicone Case! ✗)" : "$249.00 (True AirPods ✓)"}</div>
          <div class="kpi-sub">${broken ? "Severe customer-facing DSAT defect" : "100% SKU purity"}</div>
        </div>
      </div>

      <div class="viz-canvas">
        <svg viewBox="0 0 620 175" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <!-- Left Cluster: True AirPods ($249) -->
          <circle cx="95" cy="55" r="24" fill="#dbeafe" stroke="#0284c7" stroke-width="2"/>
          <text x="95" y="59" text-anchor="middle" fill="#0f172a" font-size="9.5" font-weight="bold">AirPods A1</text>
          <circle cx="95" cy="128" r="24" fill="#dbeafe" stroke="#0284c7" stroke-width="2"/>
          <text x="95" y="132" text-anchor="middle" fill="#0f172a" font-size="9.5" font-weight="bold">AirPods A2</text>
          <line x1="95" y1="79" x2="95" y2="104" stroke="#0284c7" stroke-width="3"/>
          <text x="64" y="96" fill="#0369a1" font-size="9.5" font-weight="bold">0.97</text>

          <!-- Middle Bridge Listing -->
          <circle cx="305" cy="92" r="30" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
          <text x="305" y="89" text-anchor="middle" fill="#92400e" font-size="9.5" font-weight="bold">Bridge B</text>
          <text x="305" y="102" text-anchor="middle" fill="#92400e" font-size="8.5">"Set + Case"</text>

          <!-- Right Cluster: $14 Silicone Cases -->
          <circle cx="515" cy="55" r="24" fill="#ffe4e6" stroke="#e11d48" stroke-width="2"/>
          <text x="515" y="59" text-anchor="middle" fill="#9f1239" font-size="9.5" font-weight="bold">$14 Case C1</text>
          <circle cx="515" cy="128" r="24" fill="#ffe4e6" stroke="#e11d48" stroke-width="2"/>
          <text x="515" y="132" text-anchor="middle" fill="#9f1239" font-size="9.5" font-weight="bold">$14 Case C2</text>
          <line x1="515" y1="79" x2="515" y2="104" stroke="#e11d48" stroke-width="3"/>
          <text x="546" y="96" fill="#be123c" font-size="9.5" font-weight="bold">0.96</text>

          <!-- Bridge Edges -->
          <line x1="119" y1="62" x2="276" y2="86" stroke="${broken ? "#d97706" : "#94a3b8"}" stroke-width="2.5" stroke-dasharray="${broken ? "none" : "5,4"}"/>
          <text x="198" y="68" fill="#b45309" font-size="9.5" font-weight="bold">w=0.86 ${broken ? "" : "✂ CUT"}</text>

          <line x1="334" y1="86" x2="491" y2="62" stroke="${broken ? "#d97706" : "#94a3b8"}" stroke-width="2.5" stroke-dasharray="${broken ? "none" : "5,4"}"/>
          <text x="412" y="68" fill="#b45309" font-size="9.5" font-weight="bold">w=0.85 ${broken ? "" : "✂ CUT"}</text>

          <!-- Direct Contradiction Edge A <-> C -->
          <path d="M 118,42 Q 305,4 492,42" fill="none" stroke="#e11d48" stroke-width="1.8" stroke-dasharray="3,3"/>
          <text x="305" y="20" text-anchor="middle" fill="#be123c" font-size="10" font-weight="bold">Direct Check w(A1, C1) = 0.06 → Penalty -0.74 (Blocks Merge!)</text>
        </svg>
      </div>
    `;
  },
  setAlgo(a) { this.state.algo = a; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// ID 31: PRODUCTION MLOPS — LEAKAGE, TRAIN-SERVING SKEW & PSI DRIFT
// ============================================================================
window.Simulators[31] = {
  state: { pitSafe: false, unitSkew: false },
  render(root) {
    const s = this.state;
    const offlineAuc = s.pitSafe ? 0.844 : 0.976;
    const liveAuc = s.unitSkew ? 0.512 : (s.pitSafe ? 0.841 : 0.548);
    const psi = s.unitSkew ? 0.89 : 0.04;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:290px">
          <span class="ctrl-label">1. Historical Feature Join Logic</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${!s.pitSafe ? "btn-danger" : ""}" onclick="Simulators[31].setPit(false)">✗ Latest-Table Join (Time-Travel Leak!)</button>
            <button class="btn ${s.pitSafe ? "btn-success" : ""}" onclick="Simulators[31].setPit(true)">✓ Point-in-Time ASOF Join (t_feat ≤ t_dec)</button>
          </div>
        </div>
        <div class="ctrl-group" style="min-width:260px">
          <span class="ctrl-label">2. Online Serving Feature Parity</span>
          <button class="btn ${s.unitSkew ? "btn-danger" : "btn-success"}" onclick="Simulators[31].toggleSkew()">
            ${s.unitSkew ? "⚠ Bug: Mobile SDK Sending Cents (100×)!" : "✓ Feature Store / Logged-Feature Parity"}
          </button>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Notebook Offline Test AUC</div>
          <div class="kpi-value" style="color:${!s.pitSafe ? "#d97706" : "#0284c7"}">${offlineAuc}</div>
          <div class="kpi-sub">${!s.pitSafe ? "Mirage! Peeked at future status!" : "Honest out-of-time validation"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Day-1 Live Production AUC</div>
          <div class="kpi-value" style="color:${liveAuc > 0.80 ? "#059669" : "#e11d48"}">${liveAuc}</div>
          <div class="kpi-sub">${liveAuc > 0.80 ? "Matches offline expectations!" : "SILENT PRODUCTION COLLAPSE (HTTP 200)!"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Score Drift Monitor (PSI)</div>
          <div class="kpi-value" style="color:${psi > 0.25 ? "#e11d48" : "#059669"}">PSI = ${psi.toFixed(2)}</div>
          <div class="kpi-sub">${psi > 0.25 ? "CRITICAL (>0.25) — Page On-Call Now!" : "Healthy (<0.10 baseline)"}</div>
        </div>
      </div>

      <div class="viz-canvas" style="font-size:13px;color:#1e293b;background:#ffffff">
        <strong>Diagnostic Timeline Check:</strong>
        <div style="margin-top:8px;font-family:monospace;font-size:12px;padding:11px;border-radius:7px;background:${s.pitSafe && !s.unitSkew ? "#ecfdf5" : "#fff1f2"};border:1px solid ${s.pitSafe && !s.unitSkew ? "#10b981" : "#f43f5e"}">
          ${!s.pitSafe
            ? "❌ LEAKAGE DETECTED: Loan applied on 2026-03-01 joined `dim_user.collections_flag` updated on 2026-05-19 (+79 days in the FUTURE!). Use `pd.merge_asof(..., direction='backward')`!"
            : (s.unitSkew
              ? "❌ TRAIN-SERVING SKEW DETECTED: Python trained on `amount_usd = 24.50`, Java microservice passed `amount_cents = 2450`! Caught in 5 minutes via `PSI = 0.89 > 0.25` before waiting 30 days for default labels!"
              : "✅ PRODUCTION HEALTHY: Strict backward `ASOF` join (`t_feat <= t_dec`) + Unified Serving-Time Feature Logging (`PSI = 0.04`, Live AUC `0.841` == Offline `0.844`).")}
        </div>
      </div>
    `;
  },
  setPit(v) { this.state.pitSafe = v; this.refresh(); },
  toggleSkew() { this.state.unitSkew = !this.state.unitSkew; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// PART-7 LINE-BY-LINE CODE WALKTHROUGHS FOR CHAPTERS 23–31
// ============================================================================
Object.assign(window.CODE_WALKTHROUGHS, {
  23: {
    title: "ViT 14×14 Patch Embedding + 2×2 Spatial Pooling & Symmetric CLIP Loss",
    intro: "Here are both core building blocks of Multimodal AI in clean PyTorch: (1) turning an [H, W] RGB image into compact LLM visual tokens, and (2) training CLIP's shared image-text embedding space!",
    code: `import torch
import torch.nn as nn
import torch.nn.functional as F

class VisionPatchProjector(nn.Module):
    def __init__(self, patch_size: int = 14, vit_dim: int = 1024, llm_dim: int = 4096):
        super().__init__()
        # Stride=14 Conv2d slices H x W image into non-overlapping 14x14 postage stamps!
        self.patchify = nn.Conv2d(3, vit_dim, kernel_size=patch_size, stride=patch_size)
        # 2x2 Spatial Pixel-Shuffle merges 4 adjacent patches -> cuts LLM visual KV Cache by 4x!
        self.mlp_projector = nn.Sequential(nn.Linear(vit_dim * 4, llm_dim), nn.GELU(), nn.Linear(llm_dim, llm_dim))

    def forward(self, img: torch.Tensor) -> torch.Tensor:
        grid = self.patchify(img)                              # [B, 1024, H/14, W/14]
        B, C, Gh, Gw = grid.shape
        pooled_2x2 = grid.view(B, C, Gh // 2, 2, Gw // 2, 2).permute(0, 2, 4, 3, 5, 1).reshape(B, -1, C * 4)
        return self.mlp_projector(pooled_2x2)                  # [B, N_patches/4, 4096] -> Ready for LLM!

def clip_contrastive_loss(img_vecs: torch.Tensor, txt_vecs: torch.Tensor, temp: float = 0.07):
    logits = (F.normalize(img_vecs, dim=-1) @ F.normalize(txt_vecs, dim=-1).T) / temp
    targets = torch.arange(len(img_vecs), device=img_vecs.device)
    return 0.5 * (F.cross_entropy(logits, targets) + F.cross_entropy(logits.T, targets))`,
    annotations: [
      { start: 5, end: 11, ref: "Part 1 (Postage-Stamp Grid Analogy) & Part 2 Toy Token Count", explain: "Line 9 uses a `kernel_size=14, stride=14` convolution—mathematically identical to slicing the image into non-overlapping `14×14` squares and projecting each square! Line 11 accepts `vit_dim * 4` so 4 neighboring patches merge into 1 LLM token." },
      { start: 13, end: 17, ref: "Part 3 Simulator (2×2 Pooling Toggle) & Part 5 War Story", explain: "Lines 14–17 show why a `1008×1008` image starts as `72×72 = 5,184` patches on Line 14 and emerges as `1,296` `4096-d` visual word vectors on Line 17—spliced straight alongside text tokens!" },
      { start: 19, end: 22, ref: "Part 4 CLIP InfoNCE Equation", explain: "Lines 19–22 align images and text into one shared search space: diagonal entries `(photo_i, caption_i)` are pushed toward `+1`, while all `B² - B` mismatched pairs are pushed apart!" }
    ]
  },

  24: {
    title: "Hybrid Production Stack: Offline LLM Feature Factory → Online 1.5ms LightGBM",
    intro: "This pattern powers top search, e-commerce, and fintech decision pipelines: extract semantic structure from raw text ONCE offline with an LLM, then serve 50,000 QPS online with LightGBM on CPU!",
    code: `import pandas as pd
import lightgbm as lgb

def build_hybrid_tabular_features(offers_df: pd.DataFrame, offline_llm_cache: pd.DataFrame) -> pd.DataFrame:
    # 1. Join pre-extracted offline LLM structured attributes (cached once per SKU, 0ms live cost!)
    df = offers_df.merge(offline_llm_cache[["sku_id", "llm_brand_tier", "llm_is_bundle"]], on="sku_id", how="left")

    # 2. Engineer explicit domain ratios & sharp business cliff indicators for tree splits!
    cat_median = df.groupby("category_id")["price"].transform("median")
    df["price_vs_cat_median"] = df["price"] / cat_median.clip(lower=1.0)
    df["is_free_shipping_tier"] = (df["price"] >= 35.0).astype(int)
    return df

def train_online_decision_gbdt(X_train: pd.DataFrame, y_train: pd.Series):
    model = lgb.LGBMClassifier(
        n_estimators=500, learning_rate=0.03, num_leaves=63,
        colsample_bytree=0.8,  # Subsampling columns ignores noisy uninformative features!
    )
    model.fit(X_train, y_train, categorical_feature=["category_id", "llm_brand_tier"])
    return model`,
    annotations: [
      { start: 4, end: 7, ref: "Part 2 (2026 Hybrid Playbook) & Part 5 Buy-Box War Story", explain: "Line 6 joins `llm_brand_tier` and `llm_is_bundle` computed asynchronously when the SKU entered the catalog—giving LightGBM deep language understanding at **0.0 ms** online latency!" },
      { start: 8, end: 12, ref: "Part 1 (Sharp LEGO Cliffs) & Part 4 (Step 3: Domain Ratios)", explain: "Remember from <strong>Part 4</strong> that single-axis tree splits love explicit ratios (`price / cat_median`) and cliff flags (`price >= 35.0`), whereas stock `<= 0` is carved automatically in 1 split!" },
      { start: 14, end: 20, ref: "Part 3 Simulator (Noise Immunity & Native Categoricals)", explain: "Lines 15–19 fit a 500-tree gradient boosted ensemble with native Fisher-optimal `categorical_feature` splits—scoring live requests in **~1.4 ms on CPU**!" }
    ]
  },

  25: {
    title: "Isotonic Probability Calibration + Dynamic Per-Order Bayes Optimal Thresholds",
    intro: "Never hardcode `prob >= 0.5`! Here is the complete 2-step production pipeline: (1) recalibrate distorted scores on an unweighted holdout split, and (2) compute exact dollar-optimal cutoff p*_i per transaction!",
    code: `import numpy as np
from sklearn.isotonic import IsotonicRegression

class CostOptimalDecisionEngine:
    def __init__(self, trained_classifier, false_positive_cost: float = 12.0):
        self.clf = trained_classifier
        self.calibrator = IsotonicRegression(out_of_bounds="clip")
        self.c_fp = false_positive_cost

    def fit_calibrator(self, X_unweighted_val, y_unweighted_val):
        # Fit monotonic score -> true empirical probability curve on UNWEIGHTED holdout data!
        raw_scores = self.clf.predict_proba(X_unweighted_val)[:, 1]
        self.calibrator.fit(raw_scores, y_unweighted_val)

    def decide_batch(self, X_live, order_amounts_at_risk: np.ndarray) -> dict:
        raw_scores = self.clf.predict_proba(X_live)[:, 1]
        cal_probs = self.calibrator.transform(raw_scores)          # True calibrated fraud risk p_i!

        # Dynamic Bayes Optimal Threshold per order: p*_i = C_FP / (C_FP + Order_Amount_i)
        p_star = self.c_fp / (self.c_fp + order_amounts_at_risk)   # $600 TV -> block at 2.0%!
        block_mask = cal_probs >= p_star
        return {"calibrated_prob": cal_probs, "optimal_threshold": p_star, "block_order": block_mask}`,
    annotations: [
      { start: 10, end: 13, ref: "Part 5 (BNPL class_weight Crash) & Part 6 Traps", explain: "Lines 10–13 fix probabilities distorted by `scale_pos_weight` or deep-net overconfidence: `IsotonicRegression` maps raw scores onto actual observed empirical default/fraud frequencies on an untouched validation fold!" },
      { start: 15, end: 22, ref: "Part 2 Derivation & Part 4 Formula (p* = C_FP / (C_FP + C_FN))", explain: "Look at Line 20: instead of a dumb global `0.50` cutoff, every order gets its own exact financial threshold! A `$30` sock order blocks above `28.6%` risk, whereas a `$600` TV blocks above **`1.96%` risk**—maximizing net portfolio profit!" }
    ]
  },

  26: {
    title: "Causal Uplift Meta-Learner & Qini Incremental-Profit Targeting",
    intro: "See how Uplift Modeling separates 'Persuadables' from 'Sure Things' and 'Sleeping Dogs'—acting ONLY when causal incremental margin beats coupon cost!",
    code: `import numpy as np
import lightgbm as lgb

class CausalUpliftRetentionEngine:
    def __init__(self, ltv_margin: float = 100.0, coupon_cost: float = 15.0):
        self.m_treated = lgb.LGBMClassifier(n_estimators=200, max_depth=5)
        self.m_control = lgb.LGBMClassifier(n_estimators=200, max_depth=5)
        self.ltv, self.cost = ltv_margin, coupon_cost

    def fit_on_randomized_experiment(self, X: np.ndarray, T_assigned: np.ndarray, y_retained: np.ndarray):
        # Estimate parallel-universe curves E[Y | X, T=1] and E[Y | X, T=0]
        self.m_treated.fit(X[T_assigned == 1], y_retained[T_assigned == 1])
        self.m_control.fit(X[T_assigned == 0], y_retained[T_assigned == 0])

    def target_persuadables_only(self, X_customers: np.ndarray) -> dict:
        p_if_emailed = self.m_treated.predict_proba(X_customers)[:, 1]
        p_if_ignored = self.m_control.predict_proba(X_customers)[:, 1]
        cate_uplift = p_if_emailed - p_if_ignored                  # Negative for Sleeping Dogs!

        # Expected Net Incremental Dollars = (Uplift * LTV) - (P(Redeem | Emailed) * Coupon_Cost)
        net_incremental_value = (cate_uplift * self.ltv) - (p_if_emailed * self.cost)
        return {"uplift_tau": cate_uplift, "net_gain_usd": net_incremental_value, "send_email": net_incremental_value > 0}`,
    annotations: [
      { start: 10, end: 13, ref: "Part 2 (Rubin Potential Outcomes Y(1) vs Y(0))", explain: "Lines 12–13 fit conditional expectations on the treated (`T == 1`) and randomized holdout control (`T == 0`) cohorts separately (for imbalanced splits in production, swap in `econml.dml.CausalForestDML`!)." },
      { start: 15, end: 22, ref: "Part 2 4-Segment Toy Table & Part 3 Simulator", explain: "Line 18 computes `cate_uplift = p_if_emailed - p_if_ignored`. Look at Line 21: **Sure Things** (`0.91 - 0.90 = +0.01`) yield `$1 - $13.65 = -$12.65` (`send_email = False`!), **Sleeping Dogs** (`-0.15`) yield `-$24` (`False`!), and **Persuadables** (`+0.28`) yield `+$17.20` (`True`!)!" }
    ]
  },

  27: {
    title: "Online Thompson Sampling Bandit + Unbiased Offline IPS / SNIPS Evaluator",
    intro: "Here is the complete closed-loop Bandit system: (1) online Beta-Bernoulli Thompson Sampling with exact Monte-Carlo propensity logging, and (2) offline Clipped IPS evaluation of a candidate policy!",
    code: `import numpy as np

class ThompsonBanditWithPropensityLogging:
    def __init__(self, n_arms: int):
        self.alpha = np.ones(n_arms)  # Prior successes + 1 (Beta(1,1) = uniform curiosity!)
        self.beta  = np.ones(n_arms)  # Prior failures + 1

    def select_arm_and_log_propensity(self, mc_draws: int = 2000) -> tuple[int, float]:
        # Draw posterior matrix [mc_draws, n_arms] to pick today's arm AND measure exact p_log!
        draws = np.random.beta(self.alpha, self.beta, size=(mc_draws, len(self.alpha)))
        winners = np.argmax(draws, axis=1)
        chosen_arm = int(winners[0])                               # 1 posterior sample = Thompson Sampling!
        propensity = max(0.01, float(np.mean(winners == chosen_arm)))
        return chosen_arm, propensity

    def update(self, arm: int, reward_click: int):
        if reward_click == 1: self.alpha[arm] += 1
        else:                 self.beta[arm]  += 1

def offline_clipped_ips_eval(logged_events: list[dict], new_policy_probs: list[float], cap: float = 15.0) -> float:
    # Unbiased counterfactual CTR of a brand-new model using ONLY historical bandit logs!
    weighted_rewards = [
        min(cap, pi_new / ev["p_log"]) * ev["reward"]
        for ev, pi_new in zip(logged_events, new_policy_probs)
    ]
    return sum(weighted_rewards) / len(logged_events)`,
    annotations: [
      { start: 4, end: 14, ref: "Part 1 (Food Hall Bell Curves) & Part 2 Toy Cold-Start Trace", explain: "Brand-new arms start at `Beta(1, 1)` (wide 0–100% curve on Line 10), automatically earning exploratory impressions! Notice Lines 10–13 also estimate `propensity = P(arm wins)` so every impression logs its exact selection probability `p_log`." },
      { start: 20, end: 26, ref: "Part 4 IPS Equation (π_new / p_log · r_i) & Step 2 (Clipping)", explain: "Lines 20–26 implement **Clipped Inverse Propensity Scoring**: dividing by `ev['p_log']` corrects historical under-exposure bias, while `min(cap=15.0, ...)` keeps variance low so you can safely test new rankers offline in seconds!" }
    ]
  },

  28: {
    title: "Position-Debiased LambdaMART Ranker (PAL Training + Unbiased Slot-1 Serving)",
    intro: "This production recipe trains a listwise LambdaMART ranker while factoring out eye-tracking Position Bias—setting every candidate to virtual Position #1 at live inference!",
    code: `import numpy as np
import pandas as pd
import lightgbm as lgb

def train_position_aware_lambdamart(df_logs: pd.DataFrame, feature_cols: list[str]):
    # CRITICAL: Sort contiguously by query_id so pairwise |ΔNDCG| swaps stay inside each query!
    df_sorted = df_logs.sort_values("query_id").reset_index(drop=True)
    query_group_sizes = df_sorted.groupby("query_id", sort=False).size().tolist()

    # Include 'logged_slot_pos' during training to absorb eye-tracking examination bias!
    train_cols = feature_cols + ["logged_slot_pos"]
    ranker = lgb.LGBMRanker(
        objective="lambdarank", metric="ndcg", ndcg_eval_at=[1, 3, 5],
        n_estimators=400, learning_rate=0.04, num_leaves=63
    )
    ranker.fit(df_sorted[train_cols], df_sorted["graded_relevance"], group=query_group_sizes)
    return ranker

def score_candidates_unbiased(ranker, X_candidates: pd.DataFrame, feature_cols: list[str]) -> np.ndarray:
    X_eval = X_candidates[feature_cols].copy()
    X_eval["logged_slot_pos"] = 1  # Evaluate EVERY candidate as if shown fairly at Slot #1!
    return ranker.predict(X_eval)`,
    annotations: [
      { start: 5, end: 9, ref: "Part 6 Trap #1 (Contiguous Query Grouping)", explain: "Lines 7–8 prevent a subtle silent bug: `LGBMRanker` reads `group` sizes sequentially, so `df_logs` MUST be sorted by `query_id` first! `graded_relevance` (`0=skip, 1=click, 3=purchase`) powers `2^y - 1` inside NDCG." },
      { start: 11, end: 17, ref: "Part 2 & Part 4 Formula (λ_ij · |ΔNDCG|)", explain: "Setting `objective='lambdarank'` weights every pairwise tree gradient by `|ΔNDCG|`, focusing 90% of split capacity on getting the top 1–5 podium positions right!" },
      { start: 19, end: 22, ref: "Part 2 Toy Trace & Part 3 Simulator (Position Debiasing)", explain: "Look at Line 21 (`logged_slot_pos = 1`): during training, `logged_slot_pos` soaked up the 5× Slot-1 click advantage; pinning it to `1` for all candidates at serving time scores pure item quality!" }
    ]
  },

  29: {
    title: "Teacher→Student Soft-Logit Distillation + Conformal Model Cascade",
    intro: "Combine Chapter 22 (Conformal Guarantees) with Chapter 29: train a fast 12ms Student on Teacher 'dark knowledge', then escalate to the expensive Frontier LLM ONLY when the Student's Conformal Set has size ≥ 2!",
    code: `import torch
import torch.nn.functional as F

def distill_student_step(student_model, x_batch, teacher_logits, hard_y, T: float = 3.0, alpha: float = 0.2):
    student_logits = student_model(x_batch)
    # Softening both by T=3.0 exposes Teacher's 'dark knowledge' across secondary classes!
    p_teacher_soft = F.softmax(teacher_logits / T, dim=-1)
    logp_student_soft = F.log_softmax(student_logits / T, dim=-1)

    kl_soft = F.kl_div(logp_student_soft, p_teacher_soft, reduction="batchmean") * (T * T)
    ce_hard = F.cross_entropy(student_logits, hard_y)
    return alpha * ce_hard + (1.0 - alpha) * kl_soft

def conformal_model_cascade(query_text: str, fast_student, frontier_llm, q_hat_99: float, labels: list[str]):
    # 1. Run ultra-fast 12ms Student first ($0.06 / 1M tokens)
    s_probs = torch.softmax(fast_student(query_text), dim=-1).tolist()
    conformal_set = [lbl for lbl, p in zip(labels, s_probs) if (1.0 - p) <= q_hat_99]

    # 2. Singleton set -> Student is provably confident! Return in 12ms (handles ~78% of traffic!)
    if len(conformal_set) == 1:
        return {"answer": conformal_set[0], "routed_to": "FAST_STUDENT_12MS"}
    # 3. Ambiguous multi-label set -> Escalate ONLY hard 22% up to Frontier Teacher!
    return {"answer": frontier_llm(query_text), "routed_to": "FRONTIER_TEACHER_LLM"}`,
    annotations: [
      { start: 4, end: 12, ref: "Part 2 (Hinton Dark Knowledge) & Part 4 Distillation Formula", explain: "Lines 7–10 transfer nuanced Teacher log-odds (`Shoe: 0.78, Boot: 0.17, Microwave: 0.0001`) at `T = 3.0`, multiplied by `T * T` so soft gradients don't shrink—lifting Student accuracy by +6% over hard labels alone!" },
      { start: 14, end: 23, ref: "Part 3 Cascade Simulator & Part 5 ($980K → $205K War Story)", explain: "Lines 16–23 connect **Chapter 22 (Split Conformal)** directly to **Model Cascading**: when `len(conformal_set) == 1`, you return in **12 ms** with mathematical confidence; when `len >= 2`, you escalate seamlessly to the Frontier LLM—cutting monthly bills by ~78%!" }
    ]
  },

  30: {
    title: "Correlation Clustering / Average-Link Conflation With Must-Not-Link Vetoes",
    intro: "Here is how production Product-Graph pipelines defeat Single-Link Bridge Poisoning ('Over-Conflation'): enforcing hard attribute vetoes (-∞) and requiring positive net Correlation-Clustering agreement across the whole group!",
    code: `def specs_contradict(offer_a: dict, offer_b: dict) -> bool:
    # Hard Must-Not-Link Veto: conflicting storage (128GB!=256GB), accessory vs device, or >4x price gap!
    if offer_a.get("storage_gb") != offer_b.get("storage_gb"):
        return True
    ratio = max(offer_a["price"], offer_b["price"]) / max(1.0, min(offer_a["price"], offer_b["price"]))
    return ratio > 3.5

def correlation_conflate_offers(offers: list[dict], pairwise_ml_prob: dict, tau: float = 0.80):
    clusters = [[i] for i in range(len(offers))]  # Start each offer in its own singleton Product Group

    merged = True
    while merged:
        merged = False
        for c1_idx in range(len(clusters)):
            for c2_idx in range(c1_idx + 1, len(clusters)):
                c1, c2 = clusters[c1_idx], clusters[c2_idx]
                # Compute Correlation Clustering gain Σ (w_ij - tau) across ALL pairs between c1 & c2!
                net_gain = 0.0
                for u in c1:
                    for v in c2:
                        w = -10.0 if specs_contradict(offers[u], offers[v]) else pairwise_ml_prob.get((u, v), 0.05)
                        net_gain += (w - tau)
                if net_gain > 0.0:  # Requires global cluster agreement — blocks 1-edge bridges!
                    clusters[c1_idx] = c1 + c2
                    clusters.pop(c2_idx)
                    merged = True
                    break
            if merged: break
    return clusters`,
    annotations: [
      { start: 1, end: 6, ref: "Part 4 (Step 2: Hard Must-Not-Link Vetoes)", explain: "Lines 1–6 catch domain impossibilities deterministically (`128GB != 256GB`, or `$249 AirPods` vs `$14 Silicone Case` `17.8×` price gap)—assigning `-10.0` penalty so no ML false-positive chain can merge them!" },
      { start: 17, end: 28, ref: "Part 2 Toy Math (+0.06 + 0.05 - 0.74 = -0.63) & Part 3 Graph Simulator", explain: "Look at Lines 19–23: unlike naive Connected Components (which blindly merges `{A, B}` with `{C}` just because `B↔C = 0.85`), summing `(w - tau)` checks **all** cross-pairs `u in c1, v in c2`—so `A↔C` (`0.06 - 0.80 = -0.74`) vetoes the bad bridge merge automatically!" }
    ]
  },

  31: {
    title: "Point-in-Time ASOF Feature Join, Right-Censoring Guard & Live PSI Drift Monitor",
    intro: "Drop these two functions into every production ML pipeline: (1) leak-proof historical dataset construction (`merge_asof` + maturity cutoff), and (2) real-time Population Stability Index (PSI) alerting!",
    code: `import numpy as np
import pandas as pd

def build_leak_proof_training_set(events_df: pd.DataFrame, feature_log_df: pd.DataFrame,
                                  today: pd.Timestamp, label_maturity_days: int = 30) -> pd.DataFrame:
    # 1. Exclude right-censored recent rows whose 30-day outcome window hasn't finished maturing!
    mature_cutoff = today - pd.Timedelta(days=label_maturity_days)
    mature_events = events_df[events_df["decision_ts"] <= mature_cutoff].sort_values("decision_ts")

    # 2. Strict Point-in-Time Backward ASOF Join: guarantees feature_ts <= decision_ts (ZERO time-travel!)
    return pd.merge_asof(
        mature_events,
        feature_log_df.sort_values("feature_ts"),
        by="user_id", left_on="decision_ts", right_on="feature_ts", direction="backward"
    )

def calculate_psi_drift(baseline_scores: np.ndarray, live_scores: np.ndarray, bins: int = 10) -> float:
    breakpoints = np.quantile(baseline_scores, np.linspace(0, 1, bins + 1))
    breakpoints[0], breakpoints[-1] = -np.inf, np.inf
    p_expected = np.histogram(baseline_scores, bins=breakpoints)[0] / len(baseline_scores)
    q_actual   = np.histogram(live_scores,     bins=breakpoints)[0] / len(live_scores)

    p_safe, q_safe = np.clip(p_expected, 1e-4, 1.0), np.clip(q_actual, 1e-4, 1.0)
    return float(np.sum((q_safe - p_safe) * np.log(q_safe / p_safe)))  # Alert on-call if PSI > 0.25!`,
    annotations: [
      { start: 4, end: 8, ref: "Part 4 (Step 4: Right-Censored Delayed Feedback) & Part 5 Return-Risk Story", explain: "Lines 7–8 prevent the Monday retraining bug from <strong>Part 5</strong>: any order placed `< 30 days` ago hasn't had 30 days to default/return yet, so filtering `decision_ts <= mature_cutoff` stops immature rows from masquerading as `0`s!" },
      { start: 10, end: 15, ref: "Part 1 (Next Friday's Newspaper Analogy) & Part 2 SQL Leak Trace", explain: "Lines 11–15 enforce `direction='backward'` inside `merge_asof`: each historical loan on March 1st ONLY sees user snapshots recorded on or before March 1st—eliminating `0.98 → 0.55` time-travel crashes!" },
      { start: 17, end: 24, ref: "Part 2 Toy PSI Trace & Part 3 Simulator (Cents vs Dollars Skew)", explain: "Lines 17–24 compute **Population Stability Index (PSI)** across decile buckets: if an upstream mobile release accidentally sends cents instead of dollars, `PSI` spikes `> 0.25` within minutes—paging engineers 29 days before delayed labels would notice!" }
    ]
  }
});
