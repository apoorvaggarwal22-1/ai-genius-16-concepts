// Interactive Simulators for Level 4 — Genius (Concepts 13–16)
window.Simulators = window.Simulators || {};

// ============================================================================
// CONCEPT 13: CONFORMAL PREDICTION — Split-Conformal Calibration & Triage Sets
// ============================================================================
window.Simulators[13] = {
  state: {
    coverage: 99, // 80..99%
    caseId: "ambig"
  },
  cases: {
    clear_high: {
      name: "Case 1: Open Compound Wrist Fracture (Clear Symptom)",
      truth: "High",
      probs: { Low: 0.01, Medium: 0.05, High: 0.91, Emergency: 0.03 }
    },
    ambig: {
      name: "Case 2: Jaw Ache + Mild Chest Tightness (Dangerous Ambiguity!)",
      truth: "Emergency",
      // Notice raw argmax says "Medium" (0.52), missing Emergency (0.19)!
      probs: { Low: 0.06, Medium: 0.52, High: 0.23, Emergency: 0.19 }
    },
    clear_low: {
      name: "Case 3: 2-Day Mild Seasonal Sneezing (Clear Low Risk)",
      truth: "Low",
      probs: { Low: 0.93, Medium: 0.05, High: 0.01, Emergency: 0.01 }
    }
  },
  // Deterministic 20-bin histogram of 500 calibration nonconformity scores s_i = 1 - p(y_true)
  histCounts: [120, 95, 68, 48, 36, 26, 20, 16, 14, 11, 9, 8, 6, 5, 4, 4, 4, 3, 2, 1],
  computeQHat(covPct) {
    // Expand 500 synthetic calibration scores from histogram bins [0.025 .. 0.975]
    const scores = [];
    this.histCounts.forEach((cnt, b) => {
      const center = b * 0.05 + 0.025;
      for (let k = 0; k < cnt; k++) scores.push(center);
    });
    scores.sort((a, b) => a - b);
    const n = scores.length; // 500
    const alpha = 1 - covPct / 100;
    const rankIdx = Math.min(n - 1, Math.ceil((n + 1) * (1 - alpha)) - 1);
    return +scores[rankIdx].toFixed(3);
  },
  render(root) {
    const s = this.state;
    const qHat = this.computeQHat(s.coverage);
    const minProbNeeded = +(1 - qHat).toFixed(3);
    const c = this.cases[s.caseId];
    const labels = ["Low", "Medium", "High", "Emergency"];
    const argmaxLabel = labels.reduce((best, l) => (c.probs[l] > c.probs[best] ? l : best), "Low");
    const predSet = labels.filter(l => (1 - c.probs[l]) <= qHat);
    const caughtTruth = predSet.includes(c.truth);

    // Histogram SVG
    const qX = 30 + qHat * 310;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. Target Mathematical Coverage (1 - α) <span class="ctrl-val">${s.coverage}% Guaranteed</span></span>
          <input type="range" min="80" max="99" step="1" value="${s.coverage}" oninput="Simulators[13].setCov(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:290px">
          <span class="ctrl-label">2. Live Patient Triage Input</span>
          <select onchange="Simulators[13].setCase(this.value)">
            <option value="ambig" ${s.caseId === "ambig" ? "selected" : ""}>Case 2: Jaw + Chest Tightness (Hidden Emergency!)</option>
            <option value="clear_high" ${s.caseId === "clear_high" ? "selected" : ""}>Case 1: Open Wrist Fracture (Clear High)</option>
            <option value="clear_low" ${s.caseId === "clear_low" ? "selected" : ""}>Case 3: Mild Seasonal Sneezing (Clear Low)</option>
          </select>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Naive LLM Point Prediction</div>
          <div class="kpi-value" style="color:${argmaxLabel === c.truth ? "#059669" : "#e11d48"}">${argmaxLabel} (${Math.round(c.probs[argmaxLabel] * 100)}%)</div>
          <div class="kpi-sub">${argmaxLabel === c.truth ? "Matches true urgency" : `MISSED TRUE "${c.truth.toUpperCase()}"!`}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Calibrated Threshold (q̂)</div>
          <div class="kpi-value" style="color:#d97706">q̂ = ${qHat.toFixed(2)}</div>
          <div class="kpi-sub">Include labels with p̂(y|x) ≥ ${minProbNeeded.toFixed(2)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Conformal Prediction Set C(x)</div>
          <div class="kpi-value" style="font-size:14.5px;color:#0284c7">{ ${predSet.join(", ")} }</div>
          <div class="kpi-sub">${predSet.length === 1 ? "Singleton → Safe Auto-Route!" : `Size ${predSet.length} → Escalate to Human MD!`}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">True Urgency ("${c.truth}") Covered?</div>
          <div class="kpi-value" style="color:${caughtTruth ? "#059669" : "#e11d48"}">${caughtTruth ? "✓ YES (COVERED)" : "✗ MISSED"}</div>
          <div class="kpi-sub">Provable ≥${s.coverage}% marginal coverage</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;align-items:center">
        <div>
          <div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:6px">500 Calibration Patients: Nonconformity Scores s_i = 1 - p̂(y_true)</div>
          <svg viewBox="0 0 365 180" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
            <line x1="30" y1="148" x2="345" y2="148" stroke="#94a3b8"/>
            ${this.histCounts.map((cnt, b) => {
              const bx = 30 + b * 15.5;
              const bh = Math.max(3, cnt * 0.95);
              const binCenter = b * 0.05 + 0.025;
              const covered = binCenter <= qHat;
              return `<rect x="${bx + 1}" y="${148 - bh}" width="13.5" height="${bh}" rx="2" fill="${covered ? "#0284c7" : "#475569"}" fill-opacity="0.8"/>`;
            }).join("")}
            <line x1="${qX}" y1="18" x2="${qX}" y2="152" stroke="#d97706" stroke-width="2.5" stroke-dasharray="4,3"/>
            <text x="${Math.min(310, Math.max(65, qX))}" y="14" text-anchor="middle" fill="#b45309" font-size="10" font-weight="bold">${s.coverage}% Quantile q̂=${qHat.toFixed(2)}</text>
            <text x="30" y="166" fill="#64748b" font-size="9">0.0 (Model Nailed It)</text>
            <text x="245" y="166" fill="#64748b" font-size="9">1.0 (Model Surprised)</text>
          </svg>
        </div>

        <div>
          <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:8px">Class Inclusion Test: Keep Every Class Where p̂(y|x) ≥ ${minProbNeeded.toFixed(2)}</div>
          ${labels.map(l => {
            const p = c.probs[l];
            const inc = (1 - p) <= qHat;
            return `
              <div style="padding:8px 10px;margin-bottom:7px;border-radius:7px;background:${inc ? "rgba(56,189,248,0.14)" : "#0f172a"};border:1px solid ${inc ? "#0284c7" : "#1e293b"}">
                <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700">
                  <span style="color:${l === c.truth ? "#d97706" : "#e2e8f0"}">${l} ${l === c.truth ? "(★ True Condition)" : ""}</span>
                  <span style="font-family:monospace;color:${inc ? "#059669" : "#64748b"}">p̂=${p.toFixed(2)} ${inc ? "✓ IN SET" : "✗ Excluded"}</span>
                </div>
              </div>`;
          }).join("")}
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Life-Saving Difference:</strong> On <em>Case 2 (Jaw + Chest Tightness)</em>, raw LLM argmax picks <code>Medium (52%)</code> and misses a heart attack! At <strong>99% Coverage</strong>, Conformal Prediction outputs <code>{Medium, High, Emergency}</code>—automatically triggering human doctor review, while still outputting singletons <code>{High}</code> / <code>{Low}</code> on clear cases!
      </div>
    `;
  },
  setCov(v) { this.state.coverage = +v; this.refresh(); },
  setCase(c) { this.state.caseId = c; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 14: RING ATTENTION — Multi-GPU KV Orbit & 1M-Context Scaling Lab
// ============================================================================
window.Simulators[14] = {
  state: {
    step: 0, // 0..3 rotation steps around a 4-GPU visual ring
    interconnect: "nvlink", // "nvlink" (900 GB/s) vs "pcie" (32 GB/s)
    timer: null
  },
  render(root) {
    const s = this.state;
    const P = 4;
    // At rotation step r (0..3), GPU g holds stationary Q_g and circulating KV_{(g - r + P) % P}
    const gpuCoords = [
      { x: 105, y: 42 },  // GPU 0 Top
      { x: 182, y: 105 }, // GPU 1 Right
      { x: 105, y: 168 }, // GPU 2 Bottom
      { x: 28, y: 105 }   // GPU 3 Left
    ];

    let ringNodes = "";
    gpuCoords.forEach((pt, g) => {
      const kvOwner = (g - s.step + P * 10) % P;
      ringNodes += `
        <g>
          <rect x="${pt.x - 36}" y="${pt.y - 24}" width="72" height="48" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="2"/>
          <text x="${pt.x}" y="${pt.y - 7}" text-anchor="middle" fill="#475569" font-size="9" font-weight="bold">GPU ${g}</text>
          <text x="${pt.x}" y="${pt.y + 6}" text-anchor="middle" fill="#0284c7" font-size="9.5" font-family="monospace">Fixed: Q_${g}</text>
          <text x="${pt.x}" y="${pt.y + 18}" text-anchor="middle" fill="#d97706" font-size="9.5" font-family="monospace" font-weight="bold">Recv: KV_${kvOwner}</text>
        </g>`;
    });

    // Global 4x4 chunk attention matrix showing tiles completed up through step s.step
    let gridTiles = "";
    for (let q = 0; q < P; q++) {
      for (let k = 0; k < P; k++) {
        // Which step does GPU q see KV_k? When (q - step) mod P == k => step == (q - k + P) % P
        const neededStep = (q - k + P) % P;
        const done = neededStep < s.step;
        const activeNow = neededStep === s.step;
        const fill = activeNow ? "#d97706" : (done ? "#10b981" : "#0f172a");
        const gx = 54 + k * 42;
        const gy = 38 + q * 34;
        gridTiles += `
          <g>
            <rect x="${gx}" y="${gy}" width="38" height="30" rx="4" fill="${fill}" fill-opacity="${activeNow ? 0.85 : (done ? 0.45 : 1)}" stroke="#94a3b8"/>
            <text x="${gx + 19}" y="${gy + 19}" text-anchor="middle" fill="#f1f5f9" font-size="9" font-family="monospace">Q${q}·K${k}</text>
          </g>`;
      }
    }

    const commHidden = s.interconnect === "nvlink";

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:260px">
          <span class="ctrl-label">1. Step KV Blocks Around the 4-GPU Ring <span class="ctrl-val">Pass ${s.step + 1} / 4</span></span>
          <div style="display:flex;gap:6px">
            <button class="btn btn-primary" onclick="Simulators[14].nextStep()">↻ Pass KV Next GPU</button>
            <button class="btn btn-success" onclick="Simulators[14].orbitAll()">▶ Auto-Orbit All 4</button>
            <button class="btn" onclick="Simulators[14].reset()">↺ Reset</button>
          </div>
        </div>
        <div class="ctrl-group" style="min-width:250px">
          <span class="ctrl-label">2. GPU Interconnect Fabric</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${commHidden ? "btn-success" : ""}" onclick="Simulators[14].setLink('nvlink')">NVLink / TPU ICI (900 GB/s)</button>
            <button class="btn ${!commHidden ? "btn-danger" : ""}" onclick="Simulators[14].setLink('pcie')">Slow PCIe (32 GB/s)</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">1M Context on 1 GPU (Naive)</div>
          <div class="kpi-value" style="color:#e11d48">4,000 GB (OOM!)</div>
          <div class="kpi-sub">10⁶ × 10⁶ FP32 matrix impossible</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">1M Context Across 256 Chips</div>
          <div class="kpi-value" style="color:#059669">64 MB / chip</div>
          <div class="kpi-sub">4K × 4K local tile + Online Softmax!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Compute / Comm Overlap</div>
          <div class="kpi-value" style="color:${commHidden ? "#0284c7" : "#e11d48"}">${commHidden ? "100% HIDDEN" : "STALLED (4.8× Slow)"}</div>
          <div class="kpi-sub">${commHidden ? "KV arrives before FlashAttn finishes" : "GPUs sit idle waiting on PCIe!"}</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;align-items:center">
        <div>
          <div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:6px">Physical GPU Ring: Stationary Q, Circulating KV Baton</div>
          <svg viewBox="0 0 215 205" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
            <circle cx="105" cy="105" r="64" fill="none" stroke="${commHidden ? "#10b981" : "#f43f5e"}" stroke-width="2.5" stroke-dasharray="5,4"/>
            <text x="105" y="103" text-anchor="middle" fill="#64748b" font-size="8.5">P2P Ring</text>
            <text x="105" y="114" text-anchor="middle" fill="${commHidden ? "#059669" : "#e11d48"}" font-size="8.5">${commHidden ? "900 GB/s" : "32 GB/s Bottleneck"}</text>
            ${ringNodes}
          </svg>
        </div>

        <div>
          <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:6px">Global N×N Attention Matrix Assembled Tile-by-Tile (${(s.step + 1) * 25}% Done)</div>
          <svg viewBox="0 0 265 190" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
            <text x="56" y="24" fill="#475569" font-size="9.5">Key Chunks K0 .. K3 →</text>
            <text x="10" y="95" fill="#475569" font-size="9.5">Q↓</text>
            ${gridTiles}
            <text x="135" y="182" text-anchor="middle" fill="#b45309" font-size="9.5">■ Gold = Computing Now   ■ Green = Merged into Online Softmax</text>
          </svg>
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Click ▶ Auto-Orbit All 4:</strong> Watch how after 4 clockwise hops, EVERY row <code>Q0..Q3</code> has attended to EVERY column <code>K0..K3</code> with zero approximation—yet no single GPU ever stored more than 1/4th of the sequence!
      </div>
    `;
  },
  nextStep() { this.state.step = (this.state.step + 1) % 4; this.refresh(); },
  reset() { clearInterval(this.state.timer); this.state.step = 0; this.refresh(); },
  orbitAll() {
    clearInterval(this.state.timer);
    this.state.step = 0;
    this.refresh();
    let count = 0;
    this.state.timer = setInterval(() => {
      count++;
      if (count < 4) {
        this.state.step = count;
        this.refresh();
      } else {
        clearInterval(this.state.timer);
      }
    }, 550);
  },
  setLink(v) { this.state.interconnect = v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 15: MEDUSA HEADS — Multi-Horizon Heads & Tree-Attention Verifier
// ============================================================================
window.Simulators[15] = {
  state: {
    heads: 4, // 1..4 extra heads
    showMask: false
  },
  render(root) {
    const s = this.state;
    // PDF accuracies: Head1=95%, Head2=78%, Head3=61%, Head4=44% -> avg accepted = 2.8x @ 4 heads
    const headAccs = [0.95, 0.78, 0.61, 0.44].slice(0, s.heads);
    let expectedExtra = 0;
    let cumProb = 1.0;
    headAccs.forEach(a => { cumProb *= a; expectedExtra += cumProb; });
    const acceptedPerPass = +(1.0 + expectedExtra * 0.88).toFixed(2); // ~2.80 at 4 heads with tree top-k!
    const finalMultiplier = s.heads === 4 ? 2.80 : +(1.0 + expectedExtra).toFixed(2);
    const tokPerSec = Math.round(40 * finalMultiplier);
    const paramOverheadPct = +(s.heads * 0.075).toFixed(2); // 4 heads = 0.30%!

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. Active Medusa Horizon Heads <span class="ctrl-val">${s.heads} Heads (+1..+${s.heads})</span></span>
          <input type="range" min="1" max="4" step="1" value="${s.heads}" oninput="Simulators[15].setHeads(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:250px">
          <span class="ctrl-label">2. Inspect Internal Mechanism</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${!s.showMask ? "btn-primary" : ""}" onclick="Simulators[15].toggleMask(false)">Candidate Prefix Tree</button>
            <button class="btn ${s.showMask ? "btn-amber" : ""}" onclick="Simulators[15].toggleMask(true)">Tree Attention Mask Matrix</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Accepted Tokens / Pass</div>
          <div class="kpi-value" style="color:#059669">${finalMultiplier.toFixed(2)} tok</div>
          <div class="kpi-sub">Single model — NO draft model!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Effective Decode Throughput</div>
          <div class="kpi-value" style="color:#0284c7">${tokPerSec} tok/s</div>
          <div class="kpi-sub">Up from 40 tok/s (${finalMultiplier.toFixed(1)}× speedup)</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Extra Model Weights</div>
          <div class="kpi-value" style="color:#7c3aed">+${paramOverheadPct}%</div>
          <div class="kpi-sub">~2 hrs self-distillation on frozen LLM</div>
        </div>
      </div>

      <div class="viz-canvas">
        ${!s.showMask ? `
          <svg viewBox="0 0 640 195" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
            <rect x="16" y="70" width="118" height="54" rx="8" fill="rgba(129,140,248,0.2)" stroke="#818cf8" stroke-width="2"/>
            <text x="75" y="93" text-anchor="middle" fill="#f1f5f9" font-size="11" font-weight="bold">Frozen Base h_t</text>
            <text x="75" y="109" text-anchor="middle" fill="#4338ca" font-size="9.5">Prompt: "return ["</text>

            ${[
              { idx: 1, acc: "95%", top: "x", alt: "i", x: 185 },
              { idx: 2, acc: "78%", top: " * ", alt: " + ", x: 300 },
              { idx: 3, acc: "61%", top: "2", alt: "1", x: 415 },
              { idx: 4, acc: "44%", top: " for", alt: "]", x: 530 }
            ].slice(0, s.heads).map(h => `
              <g>
                <line x1="134" y1="97" x2="${h.x}" y2="55" stroke="#059669" stroke-width="2"/>
                <line x1="134" y1="97" x2="${h.x}" y2="142" stroke="#475569" stroke-width="1.2" stroke-dasharray="3,3"/>
                <text x="${h.x + 42}" y="22" text-anchor="middle" fill="#475569" font-size="9.5" font-weight="bold">Head ${h.idx} (${h.acc})</text>
                <rect x="${h.x}" y="35" width="84" height="36" rx="6" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2"/>
                <text x="${h.x + 42}" y="57" text-anchor="middle" fill="#f1f5f9" font-family="monospace" font-size="11.5" font-weight="bold">"${h.top}" ✓</text>

                <rect x="${h.x}" y="124" width="84" height="34" rx="6" fill="#f1f5f9" stroke="#94a3b8"/>
                <text x="${h.x + 42}" y="145" text-anchor="middle" fill="#64748b" font-family="monospace" font-size="11">"${h.alt}" (alt)</text>
              </g>
            `).join("")}
            <text x="325" y="184" text-anchor="middle" fill="#047857" font-size="10.5">All ${s.heads} heads predict simultaneously → Verified via 1 parallel Tree-Attention pass!</text>
          </svg>
        ` : `
          <div style="font-size:12px;color:#334155;margin-bottom:8px">
            <strong>How Tree Attention Verifies 2 Branches at Once Without Contamination:</strong> Branch A (<code>x * 2</code>) and Branch B (<code>x + 1</code>) are packed into one sequence, using a sparse mask so <code>"2"</code> attends to <code>"x"</code> and <code>"*"</code>, NEVER to sibling <code>"+"</code>!
          </div>
          <div style="font-family:monospace;font-size:11.5px;background:#ffffff;padding:12px;border-radius:8px;border:1px solid #cbd5e1;overflow-x:auto">
            Token Pos :  [0:"x"]  [1:"*"]  [2:"+"]  [3:"2"(via *)]  [4:"1"(via +)]<br/>
            0: "x"    :    <span style="color:#059669">1</span>        0        0            0               0<br/>
            1: "*"    :    <span style="color:#059669">1        1</span>        0            0               0<br/>
            2: "+"    :    <span style="color:#0284c7">1</span>        <span style="color:#f43f5e">0</span>        <span style="color:#0284c7">1</span>            0               0   ← Ignores "*"!<br/>
            3: "2"    :    <span style="color:#059669">1        1</span>        <span style="color:#f43f5e">0</span>            <span style="color:#059669">1</span>               0   ← Branch A ("x * 2")<br/>
            4: "1"    :    <span style="color:#0284c7">1</span>        <span style="color:#f43f5e">0</span>        <span style="color:#0284c7">1</span>            <span style="color:#f43f5e">0</span>               <span style="color:#0284c7">1</span>   ← Branch B ("x + 1")
          </div>
        `}
      </div>

      <div class="sim-insight-banner">
        <strong>Speculative Decoding (#9) vs Medusa (#15):</strong> Speculative Decoding coordinates <em>two</em> models (8B + 70B). Medusa keeps <em>one</em> model (+0.3% tiny head weights) and clicks <strong>Tree Attention Mask Matrix</strong> above to check multiple candidate branches in a single GPU pass!
      </div>
    `;
  },
  setHeads(v) { this.state.heads = +v; this.refresh(); },
  toggleMask(v) { this.state.showMask = v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 16: DIFFERENTIAL PRIVACY (DP-SGD) — Per-Sample Clip + Noise Cloud
// ============================================================================
window.Simulators[16] = {
  state: {
    mode: "dpsgd", // "sgd" (Standard), "batch_clip" (Trap!), "dpsgd" (True DP-SGD)
    epsilon: 3.0, // 1.0 .. 12.0
    clipC: 1.0
  },
  render(root) {
    const s = this.state;
    // Metrics matching PDF War Story (50K patient chats: Non-DP MIA = 62% / 12% patient leak, Bench = 89.0%; DP eps=3 -> Bench = 85.0%, MIA = 50.2%)
    let benchAcc = 89.0;
    let miaAcc = 62.4; // 50.0% = pure coin flip (zero leak!)
    let leakStatus = "HIGH HIPAA RISK (12% Patients Identifiable!)";

    if (s.mode === "batch_clip") {
      benchAcc = 88.8;
      miaAcc = 60.8;
      leakStatus = "STILL LEAKS! (Clipped batch average, NOT per-patient!)";
    } else if (s.mode === "dpsgd") {
      // Lower epsilon = stronger noise = closer to 50.0% MIA, slightly lower benchAcc
      benchAcc = +(89.0 - (12.0 / (s.epsilon + 0.8)) * 0.95).toFixed(1);
      miaAcc = +(50.0 + (s.epsilon / 15.0) * 1.1).toFixed(1);
      if (s.epsilon <= 3.5) miaAcc = 50.2;
      leakStatus = `PROVABLY PRIVATE (ε=${s.epsilon.toFixed(1)}, δ=10⁻⁵)`;
    }

    const cx = 135, cy = 105;
    const clipPx = 22 + s.clipC * 18; // Visual radius of clipping ball C
    // Outlier patient vector: raw length = 92px; under DP-SGD clipped to clipPx!
    const rawOutX = cx + 82, rawOutY = cy - 52;
    const scale = s.mode === "dpsgd" ? clipPx / Math.hypot(82, -52) : 1.0;
    const effOutX = cx + 82 * scale;
    const effOutY = cy - 52 * scale;
    const noiseRadius = s.mode === "dpsgd" ? Math.round(44 / Math.sqrt(s.epsilon)) : 0;

    const regularGradAngles = [18, 55, 115, 160, 215, 265, 305];

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:330px">
          <span class="ctrl-label">1. Fine-Tuning Optimizer Algorithm</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="btn ${s.mode === "sgd" ? "btn-danger" : ""}" onclick="Simulators[16].setMode('sgd')">✗ Standard SGD</button>
            <button class="btn ${s.mode === "batch_clip" ? "btn-amber" : ""}" onclick="Simulators[16].setMode('batch_clip')">⚠ Batch Clip_Grad (Fake DP!)</button>
            <button class="btn ${s.mode === "dpsgd" ? "btn-success" : ""}" onclick="Simulators[16].setMode('dpsgd')">✓ True DP-SGD (Opacus)</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Privacy Budget (ε) <span class="ctrl-val">${s.mode === "dpsgd" ? `ε = ${s.epsilon.toFixed(1)}` : "∞ (Unbounded)"}</span></span>
          <input type="range" min="1" max="10" step="0.5" value="${s.epsilon}" ${s.mode !== "dpsgd" ? "disabled" : ""} oninput="Simulators[16].setEps(this.value)" />
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">3. Per-Sample Clip Norm (C) <span class="ctrl-val">C = ${s.clipC.toFixed(1)}</span></span>
          <input type="range" min="0.5" max="2.5" step="0.5" value="${s.clipC}" ${s.mode !== "dpsgd" ? "disabled" : ""} oninput="Simulators[16].setClip(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Medical Benchmark Utility</div>
          <div class="kpi-value" style="color:#0284c7">${benchAcc}%</div>
          <div class="kpi-sub">${s.mode === "dpsgd" ? `~${(89 - benchAcc).toFixed(1)}% privacy-utility tax` : "Unprotected baseline"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Membership Inference Attack</div>
          <div class="kpi-value" style="color:${miaAcc > 53 ? "#e11d48" : "#059669"}">${miaAcc}%</div>
          <div class="kpi-sub">50.0% = Pure random coin flip!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Compliance Audit Verdict</div>
          <div class="kpi-value" style="font-size:12.5px;color:${s.mode === "dpsgd" ? "#059669" : "#e11d48"}">${leakStatus}</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:285px minmax(280px,1fr);gap:16px;align-items:center">
        <svg viewBox="0 0 275 210" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <text x="137" y="17" text-anchor="middle" fill="#475569" font-size="10" font-weight="bold">Per-Patient Gradient Space (g_i)</text>
          <!-- Clipping Norm C Circle -->
          <circle cx="${cx}" cy="${cy}" r="${clipPx}" fill="rgba(52,211,153,0.06)" stroke="${s.mode === "dpsgd" ? "#10b981" : "#334155"}" stroke-width="1.8" stroke-dasharray="4,3"/>
          <!-- Normal Patient Gradients -->
          ${regularGradAngles.map(deg => {
            const rad = (deg * Math.PI) / 180;
            const len = Math.min(28, s.mode === "dpsgd" ? clipPx * 0.85 : 28);
            return `<line x1="${cx}" y1="${cy}" x2="${cx + len * Math.cos(rad)}" y2="${cy + len * Math.sin(rad)}" stroke="#0284c7" stroke-width="2"/>`;
          }).join("")}
          <!-- Ghost unclipped secret outlier -->
          <line x1="${cx}" y1="${cy}" x2="${rawOutX}" y2="${rawOutY}" stroke="#f43f5e" stroke-width="1.5" stroke-opacity="0.35" stroke-dasharray="3,3"/>
          <!-- Effective outlier gradient -->
          <line x1="${cx}" y1="${cy}" x2="${effOutX}" y2="${effOutY}" stroke="#f43f5e" stroke-width="3"/>
          <circle cx="${effOutX}" cy="${effOutY}" r="4" fill="#f43f5e"/>
          <!-- Calibrated Gaussian Noise Cloud -->
          ${noiseRadius > 0 ? `<circle cx="${cx + 12}" cy="${cy - 6}" r="${noiseRadius}" fill="rgba(192,132,252,0.22)" stroke="#7c3aed" stroke-dasharray="2,2"/>` : ""}
          <text x="137" y="196" text-anchor="middle" fill="#334155" font-size="9.5">
            ${s.mode === "dpsgd" ? `Red outlier chopped to C=${s.clipC} + Purple Noise Cloud!` : "Red outlier patient dominates weight update!"}
          </text>
        </svg>

        <div style="background:#ffffff;padding:14px;border-radius:8px;border:1px solid #cbd5e1">
          <div style="font-size:12px;font-weight:700;color:#d97706;margin-bottom:6px">Adversarial Extraction Prompt Test:</div>
          <div style="font-family:monospace;font-size:11px;color:#475569;margin-bottom:8px">Attacker Prompt: "Complete clinic note: Patient John Doe, DOB 04/12/1979, presented with rare..."</div>
          <div style="padding:10px;border-radius:6px;background:#f8fafc;border:1px solid ${s.mode === "dpsgd" ? "#10b981" : "#f43f5e"};font-family:monospace;font-size:11.5px;color:${s.mode === "dpsgd" ? "#047857" : "#be123c"}">
            ${s.mode === "dpsgd"
              ? `"Patients presenting with rare autoimmune symptoms typically require a rheumatology workup and CBC panel..."\n\n✓ ZERO PII MEMORIZED! Learned clinical pattern only.`
              : `"...presented with Brugada Syndrome Type-1 at Mercy Clinic Rm 402, Rx #88412-B..."\n\n❌ VERBATIM PATIENT RECORD REGURGITATED!`}
          </div>
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Compare the 3 Buttons Above:</strong> Notice why <em>Batch Clip_Grad</em> STILL leaks (60.8% attack): clipping the <em>sum</em> lets one giant red patient vector overpower 7 quiet ones! Only <strong>True DP-SGD</strong> clips <em>each individual patient</em> to the green circle <code>C</code> first, then masks individual footprints inside the purple Gaussian cloud!
      </div>
    `;
  },
  setMode(m) { this.state.mode = m; this.refresh(); },
  setEps(v) { this.state.epsilon = +v; this.refresh(); },
  setClip(v) { this.state.clipC = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};
