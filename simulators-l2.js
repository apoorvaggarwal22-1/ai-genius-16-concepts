// Interactive Simulators for Level 2 (Concepts 5–8)
window.Simulators = window.Simulators || {};

// ============================================================================
// CONCEPT 5: PREFIX CACHING — Radix Block Hash Chain & Timestamp Bug Simulator
// ============================================================================
window.Simulators[5] = {
  state: {
    timestampPos: "end", // "top" (BUG! 0% cache hit), "middle" (partial hit), "end" (OPTIMAL! 100% static hit)
    provider: "anthropic", // "anthropic" (90% off) vs "openai" (50% off)
    reqPerDay: 50000
  },
  render(root) {
    const s = this.state;
    // Blocks in prompt
    const sysPolicy = { name: "System Policy & Tone", tokens: 2800, dynamic: false };
    const fewShots = { name: "10 Few-Shot Examples", tokens: 1200, dynamic: false };
    const tsBlock = { name: "Timestamp: 2026-12-06T09:14:22Z", tokens: 20, dynamic: true };
    const userMsg = { name: "User Question (Varies)", tokens: 120, dynamic: true };

    let blocks = [];
    if (s.timestampPos === "top") blocks = [tsBlock, sysPolicy, fewShots, userMsg];
    else if (s.timestampPos === "middle") blocks = [sysPolicy, tsBlock, fewShots, userMsg];
    else blocks = [sysPolicy, fewShots, tsBlock, userMsg];

    // Causal Radix Hash rule: once ANY dynamic block appears, it and ALL subsequent blocks MISS!
    let seenDynamic = false;
    let cachedTokens = 0;
    let uncachedTokens = 0;
    const annotated = blocks.map((b, i) => {
      if (b.dynamic) seenDynamic = true;
      const hit = !seenDynamic;
      if (hit) cachedTokens += b.tokens;
      else uncachedTokens += b.tokens;
      return { ...b, hit, hash: hit ? `0x8F${i + 1}A (MATCH)` : `0x${(91 + i * 17).toString(16).toUpperCase()}D (MISS!)` };
    });

    const discount = s.provider === "anthropic" ? 0.90 : 0.50;
    const pricePerM = 3.0; // $3 / 1M input tokens
    const monthlyNoCache = ((s.reqPerDay * 30 * 4000 * pricePerM) / 1e6);
    const staticCached = Math.min(4000, cachedTokens);
    const staticUncached = 4000 - staticCached;
    const monthlyActualStatic = (s.reqPerDay * 30 * (staticUncached * pricePerM + staticCached * pricePerM * (1 - discount))) / 1e6;
    const monthlySaved = monthlyNoCache - monthlyActualStatic;
    const hitRate = Math.round((staticCached / 4000) * 100);
    const ttftMs = Math.round(820 - (staticCached / 4000) * 590);

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:320px">
          <span class="ctrl-label">1. Where Did the Engineer Put <code>current_timestamp</code>?</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="btn ${s.timestampPos === "end" ? "btn-success" : ""}" onclick="Simulators[5].setPos('end')">✓ At End (Optimal)</button>
            <button class="btn ${s.timestampPos === "middle" ? "btn-amber" : ""}" onclick="Simulators[5].setPos('middle')">⚠ Between Sys & Few-Shot</button>
            <button class="btn ${s.timestampPos === "top" ? "btn-danger" : ""}" onclick="Simulators[5].setPos('top')">✗ Line 1 of SysPrompt (BUG!)</button>
          </div>
        </div>
        <div class="ctrl-group" style="min-width:190px">
          <span class="ctrl-label">2. API Cache Pricing</span>
          <select onchange="Simulators[5].setProv(this.value)">
            <option value="anthropic" ${s.provider === "anthropic" ? "selected" : ""}>Anthropic (-90% Cached)</option>
            <option value="openai" ${s.provider === "openai" ? "selected" : ""}>OpenAI (-50% Cached)</option>
          </select>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">3. Traffic Volume <span class="ctrl-val">${s.reqPerDay.toLocaleString()} req/day</span></span>
          <input type="range" min="10000" max="100000" step="10000" value="${s.reqPerDay}" oninput="Simulators[5].setReq(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Static Prefix Cache Hit Rate</div>
          <div class="kpi-value" style="color:${hitRate === 100 ? "#059669" : (hitRate === 0 ? "#e11d48" : "#d97706")}">${hitRate}%</div>
          <div class="kpi-sub">${staticCached.toLocaleString()} / 4,000 static tokens reused</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Monthly System-Prompt Bill</div>
          <div class="kpi-value" style="color:${monthlyActualStatic > 10000 ? "#e11d48" : "#059669"}">$${Math.round(monthlyActualStatic).toLocaleString()}/mo</div>
          <div class="kpi-sub">vs $${Math.round(monthlyNoCache).toLocaleString()}/mo uncached</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Net Monthly Savings</div>
          <div class="kpi-value" style="color:#0284c7">$${Math.round(monthlySaved).toLocaleString()}/mo</div>
          <div class="kpi-sub">${Math.round((monthlySaved / monthlyNoCache) * 100)}% cost reduction</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Time-To-First-Token (TTFT)</div>
          <div class="kpi-value" style="color:#7c3aed">${ttftMs} ms</div>
          <div class="kpi-sub">${hitRate === 100 ? "KV state loaded instantly!" : "Recomputing prefix every call"}</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:10px">
          Left-to-Right Causal Block Hash Chain (One dynamic byte poisons every block to its right!):
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:10px">
          ${annotated.map((b, idx) => `
            <div style="padding:12px;border-radius:9px;background:${b.hit ? "rgba(16,185,129,0.13)" : "rgba(244,63,94,0.14)"};border:1.5px solid ${b.hit ? "#10b981" : "#f43f5e"}">
              <div style="display:flex;justify-content:space-between;font-size:10.5px;font-family:monospace;margin-bottom:5px">
                <span style="color:#475569">Block #${idx + 1}</span>
                <span style="color:${b.hit ? "#059669" : "#e11d48"};font-weight:bold">${b.hit ? "⚡ CACHE HIT" : "✗ CACHE MISS"}</span>
              </div>
              <div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-bottom:4px">${b.name}</div>
              <div style="font-size:11.5px;color:#334155">${b.tokens.toLocaleString()} tokens ${b.dynamic ? "(Changes per call!)" : "(Static text)"}</div>
              <div style="font-size:10.5px;font-family:monospace;color:#64748b;margin-top:6px">RadixHash: ${b.hash}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Reproduce the $16,200/Month Bug:</strong> Click <strong>✗ Line 1 of SysPrompt (BUG!)</strong> above. Even though only 20 tokens changed, the causal hash chain turns ALL 4,000 downstream static tokens red (<code>$18,000/mo</code>). Click <strong>✓ At End (Optimal)</strong> to watch the bill drop immediately to <strong>$1,800/mo</strong>!
      </div>
    `;
  },
  setPos(p) { this.state.timestampPos = p; this.refresh(); },
  setProv(p) { this.state.provider = p; this.refresh(); },
  setReq(v) { this.state.reqPerDay = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 6: CROSS-ENCODER RERANKING — Two-Stage Funnel & Cross-Attention
// ============================================================================
window.Simulators[6] = {
  state: {
    rerankOn: true,
    stage1K: 20
  },
  chunks: [
    { id: 1, title: "California Landlord Rights Blog (General Overview)", biRank: 1, biScore: 0.89, ceScore: 0.21, hasStatute: false, text: "Landlords in California have broad property rights when managing rentals in California cities..." },
    { id: 2, title: "Tenant Lease Renewal FAQ — California Housing", biRank: 2, biScore: 0.87, ceScore: 0.14, hasStatute: false, text: "California landlords and tenants must give written notice before terminating month-to-month leases..." },
    { id: 3, title: "Eviction Notice Timelines in Los Angeles", biRank: 3, biScore: 0.86, ceScore: 0.18, hasStatute: false, text: "Entering an unlawful detainer notice in California requires strict 3-day notice compliance..." },
    { id: 8, title: "Cal. Civil Code § 1954 — Landlord Entry Notice Rule", biRank: 8, biScore: 0.81, ceScore: 0.97, hasStatute: true, text: "A landlord may enter ONLY upon 24-hour written notice during normal hours, EXCEPT in true emergency or abandonment." }
  ],
  render(root) {
    const s = this.state;
    // Notice: if stage1K < 8, chunk #8 isn't even retrieved in Stage 1!
    const inPool = this.chunks.filter(c => c.biRank <= s.stage1K);
    const ordered = [...inPool].sort((a, b) => (s.rerankOn ? b.ceScore - a.ceScore : b.biScore - a.biScore));
    const winner = ordered[0];
    const stage2Latency = s.rerankOn ? Math.round(12 + s.stage1K * 1.4) : 8;

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:260px">
          <span class="ctrl-label">1. Pipeline Stage-2 Architecture</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${!s.rerankOn ? "btn-danger" : ""}" onclick="Simulators[6].toggle(false)">Bi-Encoder Only (Top-1 = 48%)</button>
            <button class="btn ${s.rerankOn ? "btn-success" : ""}" onclick="Simulators[6].toggle(true)">+ Cross-Encoder Rerank (Top-1 = 83%)</button>
          </div>
        </div>
        <div class="ctrl-group">
          <span class="ctrl-label">2. Stage-1 Candidate Pool (k) <span class="ctrl-val">Top k = ${s.stage1K} chunks</span></span>
          <input type="range" min="3" max="50" step="1" value="${s.stage1K}" oninput="Simulators[6].setK(this.value)" />
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Query</div>
          <div class="kpi-value" style="font-size:12.5px;color:#0284c7">"Can landlord enter without notice in CA?"</div>
          <div class="kpi-sub">Needs exact statutory exception rule</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">#1 Chunk Fed to LLM</div>
          <div class="kpi-value" style="font-size:13.5px;color:${winner.hasStatute ? "#059669" : "#e11d48"}">${winner.title}</div>
          <div class="kpi-sub">${winner.hasStatute ? "Exact statute promoted #8 → #1!" : (s.stage1K < 8 ? "Missed! k < 8 dropped chunk #8!" : "Vague blog buried real statute at #8")}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Total Retrieval Latency</div>
          <div class="kpi-value" style="color:#d97706">${stage2Latency} ms</div>
          <div class="kpi-sub">vs ~42,000 ms if Cross-Encoding all 30K docs!</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px">
        <div>
          <div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:8px">
            ${s.rerankOn ? "Cross-Encoder Joint Token Attention ([CLS] Query [SEP] Doc)" : "Bi-Encoder Bottleneck (Query & Doc Never See Each Other!)"}
          </div>
          ${s.rerankOn ? `
            <svg viewBox="0 0 360 185" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
              <text x="16" y="24" fill="#0284c7" font-size="10.5" font-weight="bold">Query Tokens:</text>
              <rect x="16" y="32" width="54" height="22" rx="4" fill="#0f172a"/><text x="43" y="47" text-anchor="middle" fill="#0f172a" font-size="10">landlord</text>
              <rect x="78" y="32" width="48" height="22" rx="4" fill="#0f172a"/><text x="102" y="47" text-anchor="middle" fill="#0f172a" font-size="10">enter</text>
              <rect x="134" y="32" width="104" height="22" rx="4" fill="rgba(56,189,248,0.28)" stroke="#0284c7"/><text x="186" y="47" text-anchor="middle" fill="#f1f5f9" font-size="10" font-weight="bold">without notice</text>
              <rect x="246" y="32" width="88" height="22" rx="4" fill="#0f172a"/><text x="290" y="47" text-anchor="middle" fill="#0f172a" font-size="10">in California?</text>

              <!-- Cross-attention beams -->
              <line x1="43" y1="54" x2="55" y2="128" stroke="#059669" stroke-width="1.6" stroke-opacity="0.5"/>
              <line x1="102" y1="54" x2="55" y2="128" stroke="#059669" stroke-width="2.2" stroke-opacity="0.7"/>
              <line x1="186" y1="54" x2="172" y2="128" stroke="#059669" stroke-width="4"/>
              <line x1="186" y1="54" x2="294" y2="128" stroke="#d97706" stroke-width="3.2"/>

              <text x="16" y="120" fill="#059669" font-size="10.5" font-weight="bold">Chunk #8 (Civil Code §1954):</text>
              <rect x="16" y="128" width="78" height="24" rx="4" fill="#0f172a"/><text x="55" y="144" text-anchor="middle" fill="#0f172a" font-size="9.5">may enter</text>
              <rect x="102" y="128" width="140" height="24" rx="4" fill="rgba(52,211,153,0.25)" stroke="#10b981"/><text x="172" y="144" text-anchor="middle" fill="#f1f5f9" font-size="9.5" font-weight="bold">24-hr written notice</text>
              <rect x="250" y="128" width="92" height="24" rx="4" fill="rgba(251,191,36,0.22)" stroke="#d97706"/><text x="296" y="144" text-anchor="middle" fill="#b45309" font-size="9.5">except emerg.</text>
              <text x="180" y="174" text-anchor="middle" fill="#047857" font-size="10">Full token-to-token cross-attention → Score jumps 0.81 → 0.97!</text>
            </svg>
          ` : `
            <svg viewBox="0 0 360 185" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
              <rect x="18" y="24" width="135" height="44" rx="6" fill="#0f172a" stroke="#0284c7"/>
              <text x="85" y="43" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Query Encoder</text>
              <text x="85" y="58" text-anchor="middle" fill="#475569" font-size="9">1 Vector [1536 floats]</text>

              <rect x="205" y="24" width="135" height="44" rx="6" fill="#0f172a" stroke="#e11d48"/>
              <text x="272" y="43" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Doc Encoder (Offline)</text>
              <text x="272" y="58" text-anchor="middle" fill="#475569" font-size="9">1 Vector [1536 floats]</text>

              <line x1="85" y1="68" x2="180" y2="122" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3"/>
              <line x1="272" y1="68" x2="180" y2="122" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3"/>
              <circle cx="180" cy="126" r="22" fill="rgba(244,63,94,0.2)" stroke="#f43f5e"/>
              <text x="180" y="130" text-anchor="middle" fill="#be123c" font-size="10" font-weight="bold">cos(θ)</text>
              <text x="180" y="168" text-anchor="middle" fill="#be123c" font-size="10">Zero cross-token interaction! Keyword-stuffed blog wins #1.</text>
            </svg>
          `}
        </div>

        <div>
          <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:8px">Final Ranked Chunks Passed to LLM:</div>
          ${ordered.map((c, i) => `
            <div style="padding:8px 10px;margin-bottom:7px;border-radius:7px;background:#ffffff;border:1px solid ${i === 0 ? (c.hasStatute ? "#10b981" : "#f43f5e") : "#1e293b"}">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700">
                <span style="color:${c.hasStatute ? "#059669" : "#e2e8f0"}">#${i + 1} (was Bi-Rank #${c.biRank}): ${c.title}</span>
                <span style="font-family:monospace;color:#0284c7">${(s.rerankOn ? c.ceScore : c.biScore).toFixed(2)}</span>
              </div>
              <div style="font-size:11px;color:#475569;margin-top:2px">${c.text}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Bonus Edge Case to Test:</strong> Keep <em>Cross-Encoder ON</em>, then drag <strong>Stage-1 Candidate Pool (k)</strong> down to <code>k = 5</code>. Notice how Civil Code §1954 vanishes! Because Bi-Encoder put it at #8, setting <code>k &lt; 8</code> starves the reranker—which is why production pipelines use <strong>k = 25 to 50</strong>!
      </div>
    `;
  },
  toggle(v) { this.state.rerankOn = v; this.refresh(); },
  setK(v) { this.state.stage1K = +v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 7: LoRA — Low-Rank Matrix Decomposer & Multi-Tenant Adapter Switch
// ============================================================================
window.Simulators[7] = {
  state: {
    rank: 16,
    qlora: true,
    tenant: "fintech"
  },
  tenants: {
    fintech: { name: "Adapter A: Internal Fintech SDK (85 MB)", accBase: "73%", accLora: "94%", sample: `txn = InternalLedger.atomic_transfer(acct_id, amt_cents, audit_tag="PCI_V4")` },
    sql: { name: "Adapter B: Proprietary Warehouse Dialect (64 MB)", accBase: "68%", accLora: "96%", sample: `SELECT PART_BUCKET(ts, '15m'), APPROX_HLL(user_id) FROM prod_events WITH (SNAPSHOT_ISOLATION)` },
    medical: { name: "Adapter C: FHIR Clinical Summarizer (85 MB)", accBase: "76%", accLora: "93%", sample: `{"resourceType": "ClinicalImpression", "status": "completed", "code": {"coding": [{"system": "SNOMED"}]}}` }
  },
  render(root) {
    const s = this.state;
    const d = 4096;
    const fullParamsM = (d * d) / 1e6; // 16.78M per matrix
    const loraParamsK = (2 * d * s.rank) / 1e3; // 131.07K at r=16
    const reductionPct = (100 * (1 - (2 * d * s.rank) / (d * d))).toFixed(2);

    // Full 70B training VRAM (Weights 140GB + Grads 140GB + Adam States 280GB + Activations ~80GB = 640GB = 8x A100 80GB)
    const trainVramGB = s.qlora ? Math.round(38 + s.rank * 0.22) : Math.round(145 + s.rank * 0.35);
    const adapterSizeMB = Math.round(s.rank * 5.3);
    const t = this.tenants[s.tenant];
    const barThickness = Math.max(6, Math.min(48, Math.round(s.rank * 0.45)));

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group">
          <span class="ctrl-label">1. LoRA Bottleneck Rank (r) <span class="ctrl-val">r = ${s.rank}</span></span>
          <input type="range" min="4" max="128" step="4" value="${s.rank}" oninput="Simulators[7].setRank(this.value)" />
        </div>
        <div class="ctrl-group" style="min-width:230px">
          <span class="ctrl-label">2. Base Weight Quantization</span>
          <div style="display:flex;gap:6px">
            <button class="btn ${s.qlora ? "btn-success" : ""}" onclick="Simulators[7].setQlora(true)">4-bit QLoRA (1× A100!)</button>
            <button class="btn ${!s.qlora ? "btn-amber" : ""}" onclick="Simulators[7].setQlora(false)">16-bit LoRA (2× A100)</button>
          </div>
        </div>
        <div class="ctrl-group" style="min-width:240px">
          <span class="ctrl-label">3. Hot-Swap Multi-LoRA Tenant (0ms Reload)</span>
          <select onchange="Simulators[7].setTenant(this.value)">
            <option value="fintech" ${s.tenant === "fintech" ? "selected" : ""}>Tenant A: Internal Fintech SDK</option>
            <option value="sql" ${s.tenant === "sql" ? "selected" : ""}>Tenant B: Custom SQL Dialect</option>
            <option value="medical" ${s.tenant === "medical" ? "selected" : ""}>Tenant C: FHIR Medical Schema</option>
          </select>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Per-Layer Trainable Params</div>
          <div class="kpi-value" style="color:#059669">${loraParamsK.toFixed(0)}K</div>
          <div class="kpi-sub">vs ${fullParamsM.toFixed(2)}M (${reductionPct}% fewer!)</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">70B Training VRAM Needed</div>
          <div class="kpi-value" style="color:${trainVramGB <= 80 ? "#0284c7" : "#d97706"}">${trainVramGB} GB</div>
          <div class="kpi-sub">${trainVramGB <= 80 ? "Fits 1× A100 80GB (<$100)!" : "vs 640 GB ($10,000+) full FT"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Saved Adapter Disk Size</div>
          <div class="kpi-value" style="color:#7c3aed">${adapterSizeMB} MB</div>
          <div class="kpi-sub">vs 140,000 MB full checkpoint</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Domain Accuracy (${s.tenant.toUpperCase()})</div>
          <div class="kpi-value" style="color:#059669">${t.accBase} → ${t.accLora}</div>
          <div class="kpi-sub">+Saves 4,000 doc prompt tokens!</div>
        </div>
      </div>

      <div class="viz-canvas" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;align-items:center">
        <svg viewBox="0 0 380 210" width="100%" style="background:#ffffff;border-radius:8px;border:1px solid #cbd5e1">
          <!-- Frozen W0 -->
          <rect x="26" y="34" width="136" height="136" rx="8" fill="rgba(56,189,248,0.12)" stroke="#0284c7" stroke-width="2"/>
          <text x="94" y="92" text-anchor="middle" fill="#0284c7" font-size="12" font-weight="bold">Frozen W₀</text>
          <text x="94" y="110" text-anchor="middle" fill="#475569" font-size="10">4096 × 4096</text>
          <text x="94" y="126" text-anchor="middle" fill="#64748b" font-size="9.5">${s.qlora ? "(4-bit NF4 Locked)" : "(FP16 Locked)"}</text>

          <text x="182" y="108" text-anchor="middle" fill="#0f172a" font-size="20" font-weight="bold">+</text>

          <!-- LoRA A and B skinny matrices -->
          <rect x="206" y="${102 - barThickness / 2}" width="136" height="${barThickness}" rx="4" fill="rgba(52,211,153,0.35)" stroke="#10b981" stroke-width="1.8"/>
          <text x="274" y="${96 - barThickness / 2}" text-anchor="middle" fill="#047857" font-size="10" font-weight="bold">Trainable A (${s.rank} × 4096)</text>

          <rect x="${274 - barThickness / 2}" y="34" width="${barThickness}" height="136" rx="4" fill="rgba(251,191,36,0.32)" stroke="#d97706" stroke-width="1.8"/>
          <text x="274" y="24" text-anchor="middle" fill="#b45309" font-size="10" font-weight="bold">Trainable B (4096 × ${s.rank})</text>

          <text x="190" y="194" text-anchor="middle" fill="#334155" font-size="10.5" font-family="monospace">h = W₀x + (α/${s.rank}) · B(Ax)  [${reductionPct}% param savings]</text>
        </svg>

        <div style="background:#ffffff;padding:14px;border-radius:8px;border:1px solid #cbd5e1">
          <div style="font-size:12px;font-weight:700;color:#7c3aed;margin-bottom:6px">vLLM Multi-LoRA Active Slot: ${t.name}</div>
          <div style="font-size:11.5px;color:#475569;margin-bottom:8px">Base Llama-70B stays untouched in GPU HBM while tiny LoRA matrices A & B steer domain syntax per request:</div>
          <div class="code-snippet" style="margin-top:4px;font-size:11px">${t.sample}</div>
          <div style="margin-top:10px;font-size:11.5px;color:#047857">✓ General coding & math capabilities: <strong>100% preserved (zero catastrophic forgetting)</strong></div>
        </div>
      </div>

      <div class="sim-insight-banner">
        <strong>Watch the Bottleneck Grow:</strong> Slide <strong>Rank r</strong> from <code>8</code> up to <code>128</code> and watch the green/gold LoRA ribbons thicken on the diagram—yet even at <code>r = 64</code>, you train just <strong>3.1%</strong> of the matrix parameters on a single 80GB GPU with QLoRA!
      </div>
    `;
  },
  setRank(v) { this.state.rank = +v; this.refresh(); },
  setQlora(v) { this.state.qlora = v; this.refresh(); },
  setTenant(v) { this.state.tenant = v; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};

// ============================================================================
// CONCEPT 8: LOGIT BIAS — Pre-Softmax Logit Surgeon & Brand-Ban Simulator
// ============================================================================
window.Simulators[8] = {
  state: {
    mode: "brand_full", // "prompt_only", "brand_partial" (forgot space token!), "brand_full", "force_json", "overban_trap"
  },
  modes: {
    prompt_only: {
      title: "Prompt Only ('Never say Samsung') — 3% Legal Slip Rate!",
      context: `Summarize review: "Way sharper camera than my old Galaxy S24!" → Model outputs: "Outperforms `,
      tokens: [
        { tok: "␣Samsung", id: 24912, base: 5.8, bias: 0, bannedBrand: true },
        { tok: "Samsung", id: 39104, base: 2.1, bias: 0, bannedBrand: true },
        { tok: "␣competing", id: 18420, base: 4.9, bias: 0, bannedBrand: false },
        { tok: "␣rival", id: 22310, base: 4.4, bias: 0, bannedBrand: false },
        { tok: "␣other", id: 1023, base: 3.9, bias: 0, bannedBrand: false }
      ],
      preview: `"Outperforms Samsung phones in low-light clarity."  ❌ LEGAL VIOLATION!`
    },
    brand_partial: {
      title: "Rookie Mistake: Biased 'Samsung' (39104) to -100, Forgot '␣Samsung' (24912)!",
      context: `Summarize review: "Way sharper camera than my old Galaxy S24!" → Model outputs: "Outperforms`,
      tokens: [
        { tok: "␣Samsung", id: 24912, base: 5.8, bias: 0, bannedBrand: true },
        { tok: "Samsung", id: 39104, base: 2.1, bias: -100, bannedBrand: true },
        { tok: "␣competing", id: 18420, base: 4.9, bias: 0, bannedBrand: false },
        { tok: "␣rival", id: 22310, base: 4.4, bias: 0, bannedBrand: false },
        { tok: "␣other", id: 1023, base: 3.9, bias: 0, bannedBrand: false }
      ],
      preview: `"Outperforms Samsung phones..."  ❌ BPE leading-space token 24912 slipped right through!`
    },
    brand_full: {
      title: "Complete Logit Bias (-100 on ALL space/case variants) — 0.000% Violations!",
      context: `Summarize review: "Way sharper camera than my old Galaxy S24!" → Model outputs: "Outperforms`,
      tokens: [
        { tok: "␣Samsung", id: 24912, base: 5.8, bias: -100, bannedBrand: true },
        { tok: "Samsung", id: 39104, base: 2.1, bias: -100, bannedBrand: true },
        { tok: "␣competing", id: 18420, base: 4.9, bias: 0, bannedBrand: false },
        { tok: "␣rival", id: 22310, base: 4.4, bias: 0, bannedBrand: false },
        { tok: "␣other", id: 1023, base: 3.9, bias: 0, bannedBrand: false }
      ],
      preview: `"Outperforms competing flagship phones in low-light clarity."  ✓ ZERO VIOLATIONS!`
    },
    force_json: {
      title: "Kill Chatty Preamble: Force Token '{' (ID 90) to +25 on Token #1",
      context: `Prompt: "Return JSON for user Alice." → First token logits:`,
      tokens: [
        { tok: "Sure", id: 20193, base: 6.1, bias: -100, bannedBrand: true },
        { tok: "Here", id: 8210, base: 5.2, bias: -100, bannedBrand: true },
        { tok: "{", id: 90, base: 4.8, bias: 25, bannedBrand: false },
        { tok: "```", id: 7042, base: 4.5, bias: -50, bannedBrand: true },
        { tok: "Certainly", id: 38112, base: 3.9, bias: -100, bannedBrand: true }
      ],
      preview: `{"name": "Alice", "active": true}  ✓ Zero wasted preamble tokens!`
    }
  },
  render(root) {
    const s = this.state;
    const m = this.modes[s.mode];
    const finals = m.tokens.map(t => t.base + t.bias);
    const maxF = Math.max(...finals);
    const exps = finals.map(f => Math.exp(f - maxF));
    const sum = exps.reduce((a, b) => a + b, 0);
    const probs = exps.map(e => e / sum);

    const leakProb = m.tokens.reduce((acc, t, i) => acc + (t.bannedBrand ? probs[i] : 0), 0);

    root.innerHTML = `
      <div class="sim-controls">
        <div class="ctrl-group" style="min-width:100%">
          <span class="ctrl-label">Select Pre-Softmax Logit Surgery Preset</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="btn ${s.mode === "prompt_only" ? "btn-danger" : ""}" onclick="Simulators[8].setMode('prompt_only')">1. Prompt Only (Slips!)</button>
            <button class="btn ${s.mode === "brand_partial" ? "btn-amber" : ""}" onclick="Simulators[8].setMode('brand_partial')">2. Forgot Space Token '␣Samsung'</button>
            <button class="btn ${s.mode === "brand_full" ? "btn-success" : ""}" onclick="Simulators[8].setMode('brand_full')">3. Full Brand Ban (-100 All Variants)</button>
            <button class="btn ${s.mode === "force_json" ? "btn-primary" : ""}" onclick="Simulators[8].setMode('force_json')">4. Force '{' & Ban 'Sure!'</button>
          </div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Forbidden Token Probability</div>
          <div class="kpi-value" style="color:${leakProb > 0.001 ? "#e11d48" : "#059669"}">${leakProb < 1e-10 ? "0.000000%" : (leakProb * 100).toFixed(2) + "%"}</div>
          <div class="kpi-sub">${leakProb < 1e-10 ? "exp(-100) ≈ 3.7×10⁻⁴⁴ (Impossible!)" : "Violations at scale!"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Selected Output Preview</div>
          <div class="kpi-value" style="font-size:12.5px;color:#1e293b">${m.preview}</div>
        </div>
      </div>

      <div class="viz-canvas">
        <div style="font-size:12px;color:#475569;font-family:monospace;margin-bottom:12px">${m.context}</div>
        ${m.tokens.map((t, i) => {
          const finalZ = t.base + t.bias;
          const pct = probs[i] * 100;
          return `
            <div style="display:grid;grid-template-columns:135px 175px 1fr 82px;gap:10px;align-items:center;margin-bottom:8px;font-size:12px">
              <span style="font-family:monospace;color:${t.bannedBrand ? "#be123c" : "#047857"}">"${t.tok}" <small style="color:#64748b">#${t.id}</small></span>
              <span style="font-family:monospace;font-size:11px;color:#334155">z=${t.base.toFixed(1)} ${t.bias !== 0 ? `<strong style="color:${t.bias < 0 ? "#e11d48" : "#0284c7"}">${t.bias > 0 ? "+" + t.bias : t.bias}</strong> → ${finalZ.toFixed(1)}` : ""}</span>
              <div style="height:15px;background:#e2e8f0;border-radius:4px;overflow:hidden;border:1px solid #cbd5e1">
                <div style="width:${Math.max(0.3, pct)}%;height:100%;background:${t.bannedBrand ? "#f43f5e" : "#10b981"}"></div>
              </div>
              <span style="font-family:monospace;text-align:right">${pct < 0.001 && pct > 0 ? "<0.001%" : pct.toFixed(2) + "%"}</span>
            </div>`;
        }).join("")}
      </div>

      <div class="sim-insight-banner">
        <strong>Crucial BPE Gotcha (#2 vs #3):</strong> Click <strong>2. Forgot Space Token '␣Samsung'</strong>! In BPE tokenizers, mid-sentence words include a leading space (<code>" Samsung"</code> = ID 24912 ≠ <code>"Samsung"</code> = ID 39104). Always encode <em>both</em> leading-space and case variants when building a hard-ban dictionary!
      </div>
    `;
  },
  setMode(m) { this.state.mode = m; this.refresh(); },
  refresh() { const el = document.getElementById("sim-mount"); if (el) this.render(el); }
};
