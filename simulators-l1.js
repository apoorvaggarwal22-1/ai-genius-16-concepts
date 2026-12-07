// Interactive Simulators for Level 1 (Concepts 1–4)
window.Simulators = window.Simulators || {};

// ============================================================================
// CONCEPT 1: KV CACHE — Prefill/Decode Matrix Animator + GPU Capacity Planner
// ============================================================================
window.Simulators[1] = {
  state: {
    cacheOn: true,
    step: 4, // Prompt has 4 tokens ("Explain", "KV", "Cache", "simply:"), generating up to 10 total
    model: "70b", // "70b" or "8b"
    ctxK: 4,
    fp8: false,
    timer: null
  },
  tokens: ["Explain", "KV", "Cache", "simply:", "Store", "past", "Keys", "&", "Values", "once!"],
  render(root) {
    const s = this.state;
    // GPU capacity math matching PDF example (Llama 3 70B on 4x A100 80GB = 320GB)
    const totalVram = s.model === "70b" ? 320 : 80;
    const weightVram = s.model === "70b" ? 140 : 16;
    const availVram = totalVram - weightVram;
    // Llama 3 70B: ~0.30 GB per 1K tokens in FP16 => 4K = 1.2 GB, 16K = 4.8 GB!
    const basePer1K = s.model === "70b" ? 0.30 : 0.125;
    const kvPerUser = +(basePer1K * s.ctxK * (s.fp8 ? 0.5 : 1.0)).toFixed(2);
    const maxUsers = Math.max(0, Math.floor(availVram / kvPerUser));

    // Step FLOPs comparison (attention units = tokens processed × keys attended)
    let totalOps = 0;
    let currentStepOps = 0;
    for (let t = 1; t <= s.step; t++) {
      if (t <= 4) {
        // Prefill prompt tokens 1..4
        if (t === 4) {
          totalOps += 16; // 4x4 parallel prefill
          currentStepOps = 16;
        }
      } else {
        const ops = s.cacheOn ? t : t * t;
        totalOps += ops;
        if (t === s.step) currentStepOps = ops;
      }
    }
    const uncachedTotalOps = 16 + Array.from({ length: Math.max(0, s.step - 4) }, (_, i) => (i + 5) ** 2).reduce((a, b) => a + b, 0);
    const savedPct = s.step > 4 && s.cacheOn ? Math.round((1 - totalOps / uncachedTotalOps) * 100) : 0;

    // Build Matrix SVG cells
    const n = s.step;
    const cell = 28;
    const svgW = 695;
    const svgH = 215;

    let kRects = "";
    for (let r = 0; r < n; r++) {
      const isNew = s.step === 4 ? true : r === n - 1;
      const recomputed = !s.cacheOn || isNew;
      const fill = recomputed
        ? (s.cacheOn ? "#10b981" : "#f43f5e")
        : "#0284c7";
      const label = recomputed ? (s.step === 4 ? "PREFILL" : "COMPUTE") : "CACHED";
      const y = 36 + r * 17;
      kRects += `
        <g>
          <rect x="18" y="${y}" width="84" height="14" rx="3" fill="rgba(255,255,255,0.06)" stroke="#334155"/>
          <text x="24" y="${y + 10.5}" fill="#e2e8f0" font-size="9.5" font-family="monospace">${r + 1}:${this.tokens[r]}</text>
          <rect x="115" y="${y}" width="150" height="14" rx="3" fill="${fill}" fill-opacity="0.82"/>
          <text x="190" y="${y + 10.5}" text-anchor="middle" fill="#fff" font-size="9" font-weight="bold" font-family="monospace">K_${r + 1}, V_${r + 1} [${label}]</text>
        </g>`;
    }

    // Attention grid on the right
    let attnCells = "";
    const gx = 320;
    const gy = 36;
    const gs = 16;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const causal = c <= r;
        const activeRow = !s.cacheOn ? causal : (s.step === 4 ? causal : (r === n - 1 && causal));
        const cachedRow = s.cacheOn && s.step > 4 && r < n - 1 && causal;
        let fill = "#0f172a";
        if (activeRow) fill = s.cacheOn ? "#34d399" : "#fb7185";
        else if (cachedRow) fill = "rgba(56,189,248,0.22)";
        attnCells += `<rect x="${gx + c * gs}" y="${gy + r * gs}" width="${gs - 2}" height="${gs - 2}" rx="2" fill="${fill}" stroke="#1e293b" stroke-width="0.6"/>`;
      }
    }

    const usedWeightPct = ((weightVram / totalVram) * 100).toFixed(1);
    const usedKvPct = (((maxUsers * kvPerUser) / totalVram) * 100).toFixed(1);

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:190px">
          <span class="ctrl-label">1. Inference Mode <span class="ctrl-val">${s.cacheOn ? "KV Cache ON" : "KV Cache OFF (Naive)"}</span></span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.cacheOn ? "btn-primary" : ""}" onclick="Simulators[1].toggleCache(true)">KV Cache ON</button>
            <button class="btn ${!s.cacheOn ? "btn-danger" : ""}" onclick="Simulators[1].toggleCache(false)">Cache OFF</button>
          </div>
        </div>
        <div class="ctrl-group" style="min-width:220px">
          <span class="ctrl-label">2. Step Autoregressive Decode <span class="ctrl-val">Token ${s.step} / 10</span></span>
          <div style="display:flex;gap:6px">
            <button class="btn btn-success" onclick="Simulators[1].stepNext()">+1 Token</button>
            <button class="btn" onclick="Simulators[1].autoPlay()">▶ Stream All</button>
            <button class="btn" onclick="Simulators[1].resetSteps()">↺ Reset Prompt</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">3. Serving Context Window <span class="ctrl-val">${s.ctxK}K tokens</span></span>
          <input type="range" min="2" max="32" step="2" value="${s.ctxK}" oninput="Simulators[1].setCtx(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:170px">
          <span class="ctrl-label">4. KV Precision & Cluster</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.fp8 ? "btn-amber" : ""}" onclick="Simulators[1].toggleFp8()">${s.fp8 ? "FP8 Cache (0.5×)" : "FP16 Cache (1×)"}</button>
            <select onchange="Simulators[1].setModel(this.value)">
              <option value="70b" ${s.model === "70b" ? "selected" : ""}>Llama-70B (4×A100 320G)</option>
              <option value="8b" ${s.model === "8b" ? "selected" : ""}>Llama-8B (1×A100 80G)</option>
            </select>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Current Phase</div>
          <div class="kpi-value" style="color:${s.step === 4 ? "#fbbf24" : "#34d399"}">${s.step === 4 ? "PREFILL (Slow)" : "DECODE (Fast)"}</div>
          <div class="kpi-sub">${s.step === 4 ? "Processing all 4 prompt tokens" : `Token "${this.tokens[s.step - 1]}"`}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Attention Ops (This Step)</div>
          <div class="kpi-value" style="color:${s.cacheOn ? "#38bdf8" : "#fb7185"}">${currentStepOps} ops</div>
          <div class="kpi-sub">${s.cacheOn ? `O(t) linear lookup (${savedPct}% total saved)` : `O(t²) full recompute!`}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">KV Cache / User (${s.ctxK}K)</div>
          <div class="kpi-value" style="color:#fbbf24">${kvPerUser} GB</div>
          <div class="kpi-sub">${s.fp8 ? "FP8 Quantized KV" : "Standard FP16 KV"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Max Concurrent Users</div>
          <div class="kpi-value" style="color:${maxUsers < 50 ? "#fb7185" : "#34d399"}">${maxUsers} users</div>
          <div class="kpi-sub">Out of ${availVram} GB free VRAM</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="margin-bottom:10px;font-size:12.5px;color:#cbd5e1">
          <strong>Live Streamed Output:</strong>
          ${this.tokens.slice(0, s.step).map((tok, i) => `
            <span class="token-pill" style="background:${i < 4 ? "rgba(251,191,36,0.14)" : "rgba(52,211,153,0.18)"};border-color:${i === s.step - 1 ? "#34d399" : "rgba(255,255,255,0.15)"}">
              <span>${tok}</span>
              <span class="token-id">${i < 4 ? "prompt" : "gen #" + (i - 3)}</span>
            </span>
          `).join("")}
        </div>

        <svg viewBox="0 0 ${svgW} ${svgH}" width="100%" style="max-height:245px;display:block">
          <text x="18" y="22" fill="#94a3b8" font-size="11" font-weight="bold">Token Sequence</text>
          <text x="115" y="22" fill="#94a3b8" font-size="11" font-weight="bold">K & V Projections in GPU Memory</text>
          <text x="320" y="22" fill="#94a3b8" font-size="11" font-weight="bold">Causal Q·K^T Work Done THIS Step (${s.cacheOn ? "1 green row!" : "Entire red triangle!"})</text>
          ${kRects}
          ${attnCells}
          <text x="500" y="75" fill="#34d399" font-size="10.5">■ Green = Computed this step</text>
          <text x="500" y="95" fill="#38bdf8" font-size="10.5">■ Blue = Reused from KV Cache</text>
          <text x="500" y="115" fill="#fb7185" font-size="10.5">■ Red = Redundant O(t²) waste</text>
          <text x="500" y="148" fill="#cbd5e1" font-size="10.5">Notice: With Cache ON, step ${s.step}</text>
          <text x="500" y="164" fill="#cbd5e1" font-size="10.5">computes ONLY the bottom row!</text>
        </svg>

        <div style="margin-top:14px;padding-top:12px;border-top:1px solid #1e293b">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px">
            <span><strong>Cluster GPU HBM Allocation (${totalVram} GB Total):</strong> Weights ${weightVram} GB + ${maxUsers} Users × ${kvPerUser} GB KV Cache</span>
            <span style="color:#38bdf8;font-family:monospace">${maxUsers} concurrent slots</span>
          </div>
          <div style="height:22px;background:#111827;border-radius:6px;overflow:hidden;display:flex;border:1px solid #334155">
            <div style="width:${usedWeightPct}%;background:#6366f1;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:700">Weights (${weightVram}G)</div>
            <div style="width:${usedKvPct}%;background:linear-gradient(90deg,#0284c7,#10b981);display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:700;color:#052e16">KV Cache: ${maxUsers} Users (${(maxUsers * kvPerUser).toFixed(0)}G)</div>
          </div>
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Try the PDF War Story:</strong> Keep Llama-70B on FP16 and drag <em>Serving Context Window</em> from <strong>4K</strong> (150 users) to <strong>16K</strong> (37 users — a 75% capacity drop!). Then click <strong>FP8 Cache (0.5×)</strong> to immediately recover double the concurrency (75 users)!
      </div>
    `;
  },
  toggleCache(v) { this.state.cacheOn = v; this.refresh(); },
  stepNext() {
    if (this.state.step < 10) this.state.step++;
    else this.state.step = 4;
    this.refresh();
  },
  resetSteps() {
    clearInterval(this.state.timer);
    this.state.step = 4;
    this.refresh();
  },
  autoPlay() {
    clearInterval(this.state.timer);
    this.state.step = 4;
    this.refresh();
    this.state.timer = setInterval(() => {
      if (this.state.step < 10) {
        this.state.step++;
        this.refresh();
      } else {
        clearInterval(this.state.timer);
      }
    }, 420);
  },
  setCtx(v) { this.state.ctxK = +v; this.refresh(); },
  toggleFp8() { this.state.fp8 = !this.state.fp8; this.refresh(); },
  setModel(m) { this.state.model = m; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 2: TOKENIZER BIAS — BPE Subword Splitter & Multilingual Cost Meter
// ============================================================================
window.Simulators[2] = {
  state: {
    preset: "fintech",
    tokenizer: "legacy", // "legacy" (cl100k-like 3.9x) vs "modern" (o200k-like 1.8x)
    dailyUsers: 25000
  },
  presets: {
    fintech: {
      name: "Indian Fintech Support Prompt (PDF War Story)",
      enText: "Please verify your bank account balance before transferring funds today.",
      enTokens: ["Please", " verify", " your", " bank", " account", " balance", " before", " transferring", " funds", " today", "."],
      hiLang: "Hindi (हिन्दी)",
      hiText: "कृपया आज धनराशि ट्रांसफर करने से पहले अपने बैंक खाते की शेष राशि की जांच करें।",
      hiLegacy: ["कृ", "प", "या", " आ", "ज", " ध", "न", "रा", "श", "ि", " ट", "्", "रा", "ं", "स", "फ", "र", " क", "र", "ने", " से", " प", "ह", "ले", " अ", "प", "ने", " ब", "ैं", "क", " ख", "ा", "ते", " की", " श", "े", "ष", " र", "ा", "शि", " की", " ज", "ां", "च", " क", "रें", "।"],
      hiModern: ["कृपया", " आज", " धन", "राशि", " ट्रांस", "फर", " करने", " से", " पहले", " अपने", " बैंक", " खाते", " की", " शेष", " राशि", " की", " जांच", " करें", "।"]
    },
    medical: {
      name: "Medical Dosage Instructions (English vs Tamil)",
      enText: "Take two tablets after breakfast and drink plenty of clean water.",
      enTokens: ["Take", " two", " tablets", " after", " breakfast", " and", " drink", " plenty", " of", " clean", " water", "."],
      hiLang: "Tamil (தமிழ்)",
      hiText: "காலை உணவுக்குப் பிறகு இரண்டு மாத்திரைகள் எடுத்து சுத்தமான தண்ணீர் குடிக்கவும்.",
      hiLegacy: ["க", "ா", "ல", "ை", " உ", "ண", "வ", "ு", "க்", "கு", "ப்", " ப", "ி", "ற", "கு", " இ", "ர", "ண்", "டு", " ம", "ா", "த்", "தி", "ரை", "க", "ள்", " எ", "டு", "த்", "து", " சு", "த்", "த", "மா", "ன", " த", "ண்", "ணீ", "ர்", " கு", "டி", "க்", "க", "வு", "ம்", "."],
      hiModern: ["காலை", " உண", "வுக்குப்", " பிறகு", " இரண்டு", " மாத்தி", "ரைகள்", " எடுத்து", " சுத்த", "மான", " தண்ணீர்", " குடிக்க", "வும்", "."]
    },
    arabic: {
      name: "E-Commerce Refund Policy (English vs Arabic)",
      enText: "Customers may request a full refund within thirty days of delivery.",
      enTokens: ["Customers", " may", " request", " a", " full", " refund", " within", " thirty", " days", " of", " delivery", "."],
      hiLang: "Arabic (العربية)",
      hiText: "يمكن للعملاء طلب استرداد كامل المبلغ خلال ثلاثين يوماً من التسليم.",
      hiLegacy: ["يم", "ك", "ن", " لل", "ع", "م", "لا", "ء", " ط", "ل", "ب", " اس", "ت", "ر", "د", "اد", " ك", "ام", "ل", " ال", "م", "ب", "ل", "غ", " خ", "لا", "ل", " ث", "لا", "ث", "ي", "ن", " ي", "و", "م", "اً", " م", "ن", " ال", "ت", "س", "ل", "ي", "م", "."],
      hiModern: ["يمكن", " للعملاء", " طلب", " استرداد", " كامل", " المبلغ", " خلال", " ثلاثين", " يوماً", " من", " التسليم", "."]
    }
  },
  render(root) {
    const s = this.state;
    const p = this.presets[s.preset];
    const enToks = p.enTokens;
    const targetToks = s.tokenizer === "legacy" ? p.hiLegacy : p.hiModern;
    const ratio = +(targetToks.length / enToks.length).toFixed(2);

    // Scale to a 2,000-token English system prompt inside an 8K budget
    const baseSysTokens = 2000;
    const targetSysTokens = Math.round(baseSysTokens * ratio);
    const windowCap = 8192;
    const enLeft = Math.max(0, windowCap - baseSysTokens);
    const targetLeft = Math.max(0, windowCap - targetSysTokens);

    // Monthly API cost @ $3 / 1M input tokens
    const enMonthly = Math.round((s.dailyUsers * 30 * baseSysTokens * 3) / 1e6);
    const hiMonthly = Math.round((s.dailyUsers * 30 * targetSysTokens * 3) / 1e6);

    const colors = ["#0ea5e9", "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:230px">
          <span class="ctrl-label">1. Parallel Semantic Sentence</span>
          <select onchange="Simulators[2].setPreset(this.value)">
            <option value="fintech" ${s.preset === "fintech" ? "selected" : ""}>Indian Fintech (English vs Hindi)</option>
            <option value="medical" ${s.preset === "medical" ? "selected" : ""}>Medical Dosage (English vs Tamil)</option>
            <option value="arabic" ${s.preset === "arabic" ? "selected" : ""}>Refund Policy (English vs Arabic)</option>
          </select>
        </div>
        <div class="ctrl-group" style="min-width:220px">
          <span class="ctrl-label">2. Tokenizer Generation</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.tokenizer === "legacy" ? "btn-danger" : ""}" onclick="Simulators[2].setTok('legacy')">English-Centric BPE (cl100k)</button>
            <button class="btn ${s.tokenizer === "modern" ? "btn-success" : ""}" onclick="Simulators[2].setTok('modern')">Multilingual BPE (o200k)</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">3. Daily Traffic <span class="ctrl-val">${s.dailyUsers.toLocaleString()} req/day</span></span>
          <input type="range" min="5000" max="100000" step="5000" value="${s.dailyUsers}" oninput="Simulators[2].setUsers(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">English Token Count</div>
          <div class="kpi-value" style="color:#34d399">${enToks.length} tokens</div>
          <div class="kpi-sub">~1.0 token per word</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${p.hiLang} Token Count</div>
          <div class="kpi-value" style="color:${ratio > 2.2 ? "#fb7185" : "#fbbf24"}">${targetToks.length} tokens</div>
          <div class="kpi-sub">${ratio}× Tokenizer Tax!</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">2K SysPrompt Translated</div>
          <div class="kpi-value" style="color:${targetSysTokens > 6000 ? "#fb7185" : "#38bdf8"}">${targetSysTokens.toLocaleString()} tok</div>
          <div class="kpi-sub">Leaves ${targetLeft.toLocaleString()} / 8,192 for chat</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Monthly API Bill (EN vs Target)</div>
          <div class="kpi-value" style="color:#fbbf24">$${enMonthly.toLocaleString()} vs $${hiMonthly.toLocaleString()}</div>
          <div class="kpi-sub">Extra $${(hiMonthly - enMonthly).toLocaleString()}/mo for same meaning!</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px">
          <div style="background:#0f172a;padding:13px;border-radius:8px;border:1px solid #1e293b">
            <div style="font-size:12px;font-weight:700;color:#34d399;margin-bottom:6px">English (${enToks.length} Whole-Word BPE Merges)</div>
            <div style="font-size:12.5px;color:#94a3b8;margin-bottom:8px">${p.enText}</div>
            <div>
              ${enToks.map((t, i) => `<span class="token-pill" style="background:${colors[i % colors.length]}26;border-color:${colors[i % colors.length]}66">${t.replace(" ", "␣")}</span>`).join("")}
            </div>
          </div>
          <div style="background:#0f172a;padding:13px;border-radius:8px;border:1px solid #1e293b">
            <div style="font-size:12px;font-weight:700;color:${ratio > 2.2 ? "#fb7185" : "#fbbf24"};margin-bottom:6px">${p.hiLang} (${targetToks.length} Subword/Byte Fragments — ${ratio}×)</div>
            <div style="font-size:12.5px;color:#94a3b8;margin-bottom:8px">${p.hiText}</div>
            <div>
              ${targetToks.map((t, i) => `<span class="token-pill" style="background:${colors[i % colors.length]}26;border-color:${colors[i % colors.length]}66">${t.replace(" ", "␣")}</span>`).join("")}
            </div>
          </div>
        </div>

        <div style="margin-top:16px;padding-top:12px;border-top:1px solid #1e293b">
          <div style="font-size:12px;font-weight:700;margin-bottom:8px;color:#cbd5e1">8,192-Token Context Window Squeeze (2,000-Token System Prompt + Few-Shots):</div>
          <div style="margin-bottom:8px">
            <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px">
              <span>English User</span><span style="color:#34d399">${enLeft.toLocaleString()} tokens left for reasoning & history</span>
            </div>
            <div style="height:18px;background:#111827;border-radius:5px;overflow:hidden;display:flex">
              <div style="width:${(baseSysTokens / windowCap) * 100}%;background:#3b82f6;font-size:10px;display:flex;align-items:center;padding-left:6px;font-weight:700">SysPrompt (2,000)</div>
              <div style="flex:1;background:rgba(52,211,153,0.22);font-size:10px;display:flex;align-items:center;padding-left:8px;color:#6ee7b7">Free Thinking & Chat Space (${enLeft.toLocaleString()})</div>
            </div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px">
              <span>${p.hiLang} User</span><span style="color:${targetLeft < 1000 ? "#fb7185" : "#fbbf24"}">${targetLeft.toLocaleString()} tokens left (${targetLeft < 500 ? "CRITICAL OVERFLOW RISK!" : "Shrunk window"})</span>
            </div>
            <div style="height:18px;background:#111827;border-radius:5px;overflow:hidden;display:flex">
              <div style="width:${Math.min(100, (targetSysTokens / windowCap) * 100)}%;background:#f43f5e;font-size:10px;display:flex;align-items:center;padding-left:6px;font-weight:700">Translated SysPrompt (${targetSysTokens.toLocaleString()})</div>
              <div style="flex:1;background:rgba(251,191,36,0.18);font-size:10px;display:flex;align-items:center;padding-left:6px;color:#fde68a">${targetLeft > 400 ? `Left (${targetLeft})` : ""}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Production Fix in Action:</strong> Switch from <em>English-Centric BPE (cl100k)</em> to <em>Multilingual BPE (o200k / GPT-4o)</em> above—watch the Hindi token penalty drop from <strong>4.27× → 1.73×</strong> and free up <strong>4,300+</strong> context tokens immediately!
      </div>
    `;
  },
  setPreset(v) { this.state.preset = v; this.refresh(); },
  setTok(v) { this.state.tokenizer = v; this.refresh(); },
  setUsers(v) { this.state.dailyUsers = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 3: TEMPERATURE & GPU FLOATING-POINT NON-DETERMINISM LAB
// ============================================================================
window.Simulators[3] = {
  state: {
    temp: 0.7,
    gpuJitter: true,
    scenario: "tie", // "invoice" (JSON typo at T=0.7) vs "tie" (close logit tie at T=0)
    runs: []
  },
  scenarios: {
    invoice: {
      label: "Invoice JSON Key Extraction (Why T=0.7 breaks production JSON)",
      prompt: `{"invoice_id": "INV-347", "`,
      candidates: [
        { tok: "total_amount", logit: 6.20, valid: true },
        { tok: "amount_due", logit: 4.10, valid: true },
        { tok: "total_ammount", logit: 2.85, valid: false }, // Typo!
        { tok: "totl_amt", logit: 1.90, valid: false },
        { tok: "grandTotal", logit: 1.50, valid: false }
      ]
    },
    tie: {
      label: "Close Logit Tie at T=0 (Why GPU Dynamic Batching Flips Greedy Argmax!)",
      prompt: `Summary Verdict: "The Q3 financial audit shows `,
      candidates: [
        { tok: "consistent", logit: 9.418201, valid: true },
        { tok: "steady", logit: 9.418197, valid: true }, // Within 4e-6 FP16 rounding dust!
        { tok: "stable", logit: 8.700000, valid: true },
        { tok: "strong", logit: 7.950000, valid: true },
        { tok: "solid", logit: 7.100000, valid: true }
      ]
    }
  },
  computeProbs(cands, temp) {
    if (temp <= 0.001) {
      let bestIdx = 0;
      cands.forEach((c, i) => { if (c.logit > cands[bestIdx].logit) bestIdx = i; });
      return cands.map((_, i) => (i === bestIdx ? 1.0 : 0.0));
    }
    const scaled = cands.map(c => c.logit / temp);
    const maxS = Math.max(...scaled);
    const exps = scaled.map(s => Math.exp(s - maxS));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map(e => e / sum);
  },
  runBatch20() {
    const s = this.state;
    const sc = this.scenarios[s.scenario];
    const results = [];
    for (let r = 1; r <= 20; r++) {
      // Simulate GPU split-K non-associative FP16 reduction noise (~ ±8e-6)
      const batchSize = 1 + ((r * 7) % 24);
      const noisyCands = sc.candidates.map((c, idx) => {
        const eps = s.gpuJitter ? Math.sin(r * 13.7 + idx * 5.3) * 0.000009 : 0;
        return { ...c, logit: c.logit + eps };
      });
      const probs = this.computeProbs(noisyCands, s.temp);
      let pick = 0;
      if (s.temp <= 0.001) {
        pick = probs.indexOf(1.0);
      } else {
        // Deterministic pseudo-random per run click seed
        const u = Math.random();
        let acc = 0;
        for (let i = 0; i < probs.length; i++) {
          acc += probs[i];
          if (u <= acc) { pick = i; break; }
        }
      }
      results.push({ run: r, batchSize, chosen: noisyCands[pick], logit: noisyCands[pick].logit });
    }
    this.state.runs = results;
    this.refresh();
  },
  render(root) {
    const s = this.state;
    const sc = this.scenarios[s.scenario];
    if (s.runs.length === 0) {
      // Populate initial 20 runs without recursion loop
      const initRuns = [];
      for (let r = 1; r <= 20; r++) {
        const noisy = sc.candidates.map((c, idx) => ({
          ...c,
          logit: c.logit + (s.gpuJitter ? Math.sin(r * 13.7 + idx * 5.3) * 0.000009 : 0)
        }));
        const probs = this.computeProbs(noisy, s.temp);
        let pick = probs.indexOf(Math.max(...probs));
        if (s.temp > 0.001 && r % 7 === 0 && sc.candidates[2]) pick = 2;
        else if (s.temp > 0.001 && r % 4 === 0) pick = 1;
        initRuns.push({ run: r, batchSize: 1 + ((r * 7) % 24), chosen: noisy[pick], logit: noisy[pick].logit });
      }
      s.runs = initRuns;
    }

    const probs = this.computeProbs(sc.candidates, s.temp);
    const uniqueOutputs = new Set(s.runs.map(r => r.chosen.tok)).size;
    const invalidCount = s.runs.filter(r => !r.chosen.valid).length;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:250px">
          <span class="ctrl-label">1. Production Scenario</span>
          <select onchange="Simulators[3].setScenario(this.value)">
            <option value="tie" ${s.scenario === "tie" ? "selected" : ""}>Close Logit Tie at T=0 (GPU Float Flip)</option>
            <option value="invoice" ${s.scenario === "invoice" ? "selected" : ""}>Invoice #347 JSON Key Typo (T=0.7 Trap)</option>
          </select>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Temperature (T) <span class="ctrl-val">T = ${s.temp.toFixed(2)} ${s.temp === 0 ? "(Greedy)" : ""}</span></span>
          <input type="range" min="0" max="1.6" step="0.1" value="${s.temp}" oninput="Simulators[3].setTemp(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:220px">
          <span class="ctrl-label">3. GPU Parallel Float Rounding</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.gpuJitter ? "btn-amber" : ""}" onclick="Simulators[3].toggleJitter()">${s.gpuJitter ? "CUDA FP16 Jitter (±9e-6) ON" : "Idealized Math (No Jitter)"}</button>
            <button class="btn btn-primary" onclick="Simulators[3].runBatch20()">↻ Run 20 API Calls</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Top-1 Token Probability</div>
          <div class="kpi-value" style="color:#38bdf8">${(probs[0] * 100).toFixed(1)}%</div>
          <div class="kpi-sub">Token: "${sc.candidates[0].tok}"</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Distinct Outputs / 20 Runs</div>
          <div class="kpi-value" style="color:${uniqueOutputs > 1 ? "#fbbf24" : "#34d399"}">${uniqueOutputs} variant${uniqueOutputs > 1 ? "s" : ""}</div>
          <div class="kpi-sub">${s.temp === 0 && uniqueOutputs > 1 ? "Non-determinism at T=0!" : "Across 20 identical prompts"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Schema / Typo Failures</div>
          <div class="kpi-value" style="color:${invalidCount > 0 ? "#fb7185" : "#34d399"}">${invalidCount} / 20</div>
          <div class="kpi-sub">${invalidCount > 0 ? "Parser crashed on typo!" : "All schema keys valid"}</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="font-family:monospace;font-size:12px;color:#94a3b8;margin-bottom:12px">
          Prompt Context: <span style="color:#f8fafc">${sc.prompt}</span><span style="color:#38bdf8;font-weight:bold">[NEXT TOKEN?]</span>
        </div>

        <div style="margin-bottom:16px">
          ${sc.candidates.map((c, i) => {
            const pct = (probs[i] * 100).toFixed(2);
            const barColor = !c.valid ? "#f43f5e" : (i === 0 ? "#38bdf8" : "#818cf8");
            return `
              <div style="display:grid;grid-template-columns:150px 95px 1fr 70px;align-items:center;gap:10px;margin-bottom:7px;font-size:12px">
                <span style="font-family:monospace;color:${!c.valid ? "#fda4af" : "#e2e8f0"}">"${c.tok}" ${!c.valid ? "⚠" : ""}</span>
                <span style="font-family:monospace;color:#64748b;font-size:11px">z=${c.logit.toFixed(6)}</span>
                <div style="height:15px;background:#111827;border-radius:4px;overflow:hidden;border:1px solid #1e293b">
                  <div style="width:${Math.max(0.5, probs[i] * 100)}%;height:100%;background:${barColor};transition:width 0.2s"></div>
                </div>
                <span style="font-family:monospace;text-align:right;color:#cbd5e1">${pct}%</span>
              </div>`;
          }).join("")}
        </div>

        <div style="padding-top:12px;border-top:1px solid #1e293b">
          <div style="font-size:12px;font-weight:700;margin-bottom:8px;color:#cbd5e1">20 Simulated Production GPU Calls (Dynamic Batching Co-Tenants = 1..24):</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${s.runs.map(r => {
              const isPrimary = r.chosen.tok === sc.candidates[0].tok;
              const bg = !r.chosen.valid ? "rgba(244,63,94,0.22)" : (isPrimary ? "rgba(52,211,153,0.14)" : "rgba(251,191,36,0.22)");
              const br = !r.chosen.valid ? "#f43f5e" : (isPrimary ? "#10b981" : "#fbbf24");
              return `<div class="token-pill" style="background:${bg};border-color:${br}">
                <span>#${r.run}: ${r.chosen.tok}</span>
                <span class="token-id">batch=${r.batchSize}</span>
              </div>`;
            }).join("")}
          </div>
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Two Insights in 10 Seconds:</strong> (1) Set <strong>T = 0.0</strong> on <em>Close Logit Tie</em> with <em>CUDA FP16 Jitter ON</em>: notice how <code>"consistent"</code> (9.418201) and <code>"steady"</code> (9.418197) STILL flip across batch sizes! (2) Switch to <em>Invoice #347</em> and drag <strong>T → 1.1</strong> to watch <code>"total_ammount"</code> crash your JSON parser!
      </div>
    `;
  },
  setScenario(v) {
    this.state.scenario = v;
    this.state.temp = v === "tie" ? 0.0 : 0.9;
    this.state.runs = [];
    this.refresh();
  },
  setTemp(v) { this.state.temp = +v; this.runBatch20(); },
  toggleJitter() { this.state.gpuJitter = !this.state.gpuJitter; this.runBatch20(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 4: COSINE SIMILARITY TRAP — 2D Vector Compass & Allergy RAG Fixer
// ============================================================================
window.Simulators[4] = {
  state: {
    mode: "dense", // "dense", "hybrid", "rerank"
    example: "peanuts"
  },
  examples: {
    peanuts: {
      query: "Which menu dishes do NOT contain peanuts?",
      qAngle: 26, // Degrees in topic space (heavily pulled toward "peanuts" axis!)
      docs: [
        { title: "Spicy Thai Peanut Noodles", snippet: "Rich roasted peanuts, crushed peanut sauce, scallions.", angle: 19, dense: 0.94, hybrid: 0.58, rerank: 0.04, safe: false },
        { title: "Kung Pao Chicken Bowl", snippet: "Wok-seared chicken tossed with whole fried peanuts & chili.", angle: 34, dense: 0.91, hybrid: 0.54, rerank: 0.06, safe: false },
        { title: "Allergen-Free Herb Lemon Cod", snippet: "100% nut-free & peanut-free kitchen: lemon, dill, steamed rice.", angle: 41, dense: 0.85, hybrid: 0.89, rerank: 0.97, safe: true },
        { title: "Mediterranean Chickpea Salad", snippet: "Cucumber, olive oil, feta. Contains NO peanuts or tree nuts.", angle: 47, dense: 0.81, hybrid: 0.87, rerank: 0.95, safe: true }
      ]
    },
    legal: {
      query: "Clauses where the vendor SHALL NOT share customer data",
      qAngle: 28,
      docs: [
        { title: "§4.1 Marketing Affiliate Sharing", snippet: "Vendor SHALL share anonymized customer data with partners.", angle: 21, dense: 0.95, hybrid: 0.61, rerank: 0.08, safe: false },
        { title: "§9.2 Strict Confidentiality Covenant", snippet: "Vendor SHALL NOT disclose, sell, or share any customer data.", angle: 33, dense: 0.92, hybrid: 0.91, rerank: 0.98, safe: true },
        { title: "§2.4 Analytics Telemetry License", snippet: "Customer data may be shared across regional cloud affiliates.", angle: 38, dense: 0.89, hybrid: 0.53, rerank: 0.05, safe: false },
        { title: "§11.0 Zero Third-Party Transfer Addendum", snippet: "Under no circumstances may customer records be shared externally.", angle: 51, dense: 0.78, hybrid: 0.84, rerank: 0.94, safe: true }
      ]
    }
  },
  render(root) {
    const s = this.state;
    const ex = this.examples[s.example];
    const scoreKey = s.mode;
    const ranked = [...ex.docs].sort((a, b) => b[scoreKey] - a[scoreKey]);
    const top2Safe = ranked.slice(0, 2).every(d => d.safe);

    // Build SVG Vector Compass (origin bottom-left 70, 200; radius 165)
    const ox = 65, oy = 195, R = 165;
    const polar = (deg, len) => {
      const rad = (deg * Math.PI) / 180;
      return [ox + len * Math.cos(rad), oy - len * Math.sin(rad)];
    };
    const [qx, qy] = polar(ex.qAngle, R);

    const docVectors = ex.docs.map(d => {
      const [dx, dy] = polar(d.angle, R * 0.88);
      const col = d.safe ? "#34d399" : "#fb7185";
      return `
        <g>
          <line x1="${ox}" y1="${oy}" x2="${dx}" y2="${dy}" stroke="${col}" stroke-width="2.2" stroke-dasharray="${d.safe ? "none" : "4,3"}"/>
          <circle cx="${dx}" cy="${dy}" r="4.5" fill="${col}"/>
          <text x="${dx + 8}" y="${dy + 4}" fill="${col}" font-size="10" font-family="monospace">${d.title.slice(0, 22)} (cos=${d.dense})</text>
        </g>`;
    }).join("");

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:230px">
          <span class="ctrl-label">1. Negation Query Scenario</span>
          <select onchange="Simulators[4].setExample(this.value)">
            <option value="peanuts" ${s.example === "peanuts" ? "selected" : ""}>Restaurant Allergy ("NOT contain peanuts")</option>
            <option value="legal" ${s.example === "legal" ? "selected" : ""}>Legal Contract ("SHALL NOT share data")</option>
          </select>
        </div>
        <div class="ctrl-group" style="min-width:340px">
          <span class="ctrl-label">2. Retrieval Architecture Pipeline</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="btn ${s.mode === "dense" ? "btn-danger" : ""}" onclick="Simulators[4].setMode('dense')">1. Pure Cosine Vector (TRAP)</button>
            <button class="btn ${s.mode === "hybrid" ? "btn-amber" : ""}" onclick="Simulators[4].setMode('hybrid')">2. + Hybrid BM25 Keywords</button>
            <button class="btn ${s.mode === "rerank" ? "btn-success" : ""}" onclick="Simulators[4].setMode('rerank')">3. + Cross-Encoder Reranker (SAFE)</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Top-1 Retrieved Result</div>
          <div class="kpi-value" style="font-size:14px;color:${ranked[0].safe ? "#34d399" : "#fb7185"}">${ranked[0].title}</div>
          <div class="kpi-sub">${ranked[0].safe ? "Logically Entailed & Safe" : "CONTRADICTS USER QUERY!"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Safety Status (Top-2 Sent to LLM)</div>
          <div class="kpi-value" style="color:${top2Safe ? "#34d399" : "#fb7185"}">${top2Safe ? "PASS (100% Safe)" : "DANGEROUS FAIL"}</div>
          <div class="kpi-sub">${top2Safe ? "Negation properly respected" : "Opposite-meaning docs ranked #1!"}</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(295px,1fr));gap:16px;align-items:center">
        <div>
          <div style="font-size:12px;font-weight:700;color:#94a3b8;margin-bottom:6px">Embedding Topic Geometry (Angle θ → Cosine Similarity)</div>
          <svg viewBox="0 0 380 220" width="100%" style="background:#0b1120;border-radius:8px;border:1px solid #1e293b">
            <line x1="${ox}" y1="${oy}" x2="355" y2="${oy}" stroke="#334155" stroke-width="1"/>
            <line x1="${ox}" y1="${oy}" x2="${ox}" y2="18" stroke="#334155" stroke-width="1"/>
            <text x="235" y="212" fill="#64748b" font-size="9.5">Topic Axis: "Peanuts / Data Sharing" →</text>
            <text x="12" y="28" fill="#64748b" font-size="9.5">General Safe Food ↑</text>
            ${docVectors}
            <line x1="${ox}" y1="${oy}" x2="${qx}" y2="${qy}" stroke="#38bdf8" stroke-width="3"/>
            <circle cx="${qx}" cy="${qy}" r="5.5" fill="#38bdf8"/>
            <text x="${qx + 8}" y="${qy - 5}" fill="#38bdf8" font-size="10.5" font-weight="bold">★ Query Vector</text>
          </svg>
        </div>

        <div>
          <div style="font-size:12px;font-weight:700;color:#cbd5e1;margin-bottom:8px">Live Ranked Context Sent to LLM (${s.mode.toUpperCase()}):</div>
          ${ranked.map((d, idx) => `
            <div style="padding:9px 11px;margin-bottom:7px;border-radius:7px;background:#0f172a;border:1px solid ${idx < 2 ? (d.safe ? "#10b981" : "#f43f5e") : "#1e293b"}">
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700">
                <span style="color:${d.safe ? "#6ee7b7" : "#fda4af"}">#${idx + 1} ${d.title} ${d.safe ? "✓" : "✗ OPPOSITE"}</span>
                <span style="font-family:monospace;color:#38bdf8">score=${d[scoreKey].toFixed(2)}</span>
              </div>
              <div style="font-size:11.5px;color:#94a3b8;margin-top:2px">${d.snippet}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>See Why Vector Angle Lies:</strong> On the left compass, the blue ★ Query Vector points almost straight along the red <em>"Peanuts"</em> documents (tiny 7° angle → <code>cos = 0.94</code>!) because the word <code>"peanuts"</code> dominates topic direction. Click <strong>3. + Cross-Encoder Reranker</strong> to watch joint token attention flip the contradiction down to <code>0.04</code>!
      </div>
    `;
  },
  setMode(m) { this.state.mode = m; this.refresh(); },
  setExample(e) { this.state.example = e; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};
