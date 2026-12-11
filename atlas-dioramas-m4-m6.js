// ============================================================================
// BESPOKE 3D ISOMETRIC DIORAMAS — CHAPTERS 21 TO 31 (MODULES 4, 5, 6) + MAP
// ============================================================================

window.ATLAS_DIORAMAS = window.ATLAS_DIORAMAS || {};

Object.assign(window.ATLAS_DIORAMAS, {

  // ==========================================================================
  // ID 3 (Ch 21): Temperature & Min-p Sampling — 10-Bar Skyline + Min-p Laser Plane
  // ==========================================================================
  3: function (d3, scIdx, now, prog) {
    const rawLogits = [4.2, 3.1, 2.3, 1.5, 0.7, 0.1, -0.4, -0.9, -1.3, -1.8];
    const tokNames = ["Paris", "Lyon", "Nice", "Rome", "city", "blue", "zxq", "99!", "??", "glch"];
    const T = scIdx === 0 ? 1.55 : (scIdx === 1 ? (0.4 + 0.9 * (0.5 + 0.5 * Math.sin(now / 700))) : (scIdx === 4 ? 0.6 : 1.15));
    const useMinP = scIdx >= 2 && scIdx !== 5;
    const repBug = scIdx === 5;

    d3.floor(265, 185, `VOCABULARY PROBABILITY SKYLINE (T = ${T.toFixed(2)}) & MIN-P ADAPTIVE LASER FLOOR`);

    const exps = rawLogits.map((z, idx) => Math.exp((repBug && idx === 0 ? z - 3.5 : z) / T));
    const sumE = exps.reduce((a, b) => a + b, 0);
    const probs = exps.map(e => e / sumE);
    const pMax = Math.max(...probs);
    const minPCut = 0.08 * pMax;

    probs.forEach((p, i) => {
      const x = -198 + i * 43;
      const alive = !useMinP || p >= minPCut;
      const barH = Math.max(5, p * 175);
      const isTailJunk = i >= 5;
      const col = !alive ? "slate" : (isTailJunk ? "rose" : (i === 0 ? "emerald" : "blue"));
      d3.box(x, 12, 0, 30, 38, barH, col, {
        wireframe: !alive,
        opacity: alive ? 1 : 0.28,
        topText: tokNames[i],
        topFont: 8
      });
    });

    if (useMinP) {
      const cutZ = Math.max(8, minPCut * 175);
      d3.planeZ(0, 12, cutZ, 445, 68, "rgba(16,185,129,0.17)", "#059669", "Min-p Floor (0.08 × p_max)");
      d3.tag(-120, -45, 86, "Tail Noise Sliced Cleanly → 0% Gibberish ✓", "good");
    } else if (repBug) {
      d3.tag(-80, -45, 76, "Repetition Penalty Bans Valid '}' & 'return'! 💥", "bad");
    } else if (scIdx === 0) {
      d3.tag(85, -35, 62, "127,980 Tiny Tail Proobs Steal 18% Mass!", "bad");
    }
    d3.label(0, 95, 0, "10 Representative Tokens of 128,000 Vocabulary", "Rank order never changes with T — relative gaps scale!");
  },

  // ==========================================================================
  // ID 8 (Ch 22): Logit Bias — Pre-Softmax Surgical Token Clamp & 1-Token Router
  // ==========================================================================
  8: function (d3, scIdx, now, prog) {
    const loopBug = scIdx === 5;
    const bpeSweep = scIdx === 4;
    const routerMode = scIdx === 2;
    d3.floor(265, 185, "PRE-SOFTMAX LOGIT SURGERY (z'_i = z_i + b_i) · 0.00ms HARD BAN & ROUTING");

    const cols = bpeSweep
      ? [
          { name: "\"Apple\"",  h: 6,  col: "emerald", tag: "−100 ✓" },
          { name: "\" Apple\"", h: 6,  col: "emerald", tag: "−100 ✓" },
          { name: "\"apple\"",  h: 6,  col: "emerald", tag: "−100 ✓" },
          { name: "\"APPLE\"",  h: 6,  col: "emerald", tag: "−100 ✓" },
          { name: "\"pear\"",   h: 58, col: "blue",    tag: "Allowed" },
          { name: "\"plum\"",   h: 48, col: "cyan",    tag: "Allowed" }
        ]
      : routerMode
        ? [
            { name: "\"Yes\"",  h: 78, col: "emerald", tag: "P=0.91" },
            { name: "\"No\"",   h: 24, col: "blue",    tag: "P=0.09" },
            { name: "\"Sure\"", h: 4,  col: "slate",   tag: "−∞" },
            { name: "\"```\"",  h: 4,  col: "slate",   tag: "−∞" },
            { name: "\"The\"",  h: 4,  col: "slate",   tag: "−∞" },
            { name: "\"...\"",  h: 4,  col: "slate",   tag: "−∞" }
          ]
        : [
            { name: "\"Sure!\"", h: scIdx === 0 ? 68 : 5,  col: scIdx === 0 ? "rose" : "slate",   tag: scIdx === 0 ? "Leaks!" : "b=−100" },
            { name: "\"```\"",   h: scIdx === 0 ? 64 : 5,  col: scIdx === 0 ? "rose" : "slate",   tag: scIdx === 0 ? "Crashes!" : "b=−100" },
            { name: "\"{\"",     h: loopBug ? 96 : 74,     col: loopBug ? "rose" : "emerald",     tag: loopBug ? "b=+100! 💥" : "Clean JSON" },
            { name: "\"id\"",    h: loopBug ? 5 : 54,      col: "blue",                           tag: "+2.0 nudge" },
            { name: "\":\"",     h: loopBug ? 5 : 48,      col: "cyan",                           tag: "Normal" },
            { name: "<EOS>",     h: 12,                    col: "amber",                          tag: "min_tok guard" }
          ];

    cols.forEach((c, i) => {
      const x = -175 + i * 70;
      const banned = c.h <= 6;
      d3.box(x, 10, 0, 46, 46, c.h, c.col, {
        wireframe: banned,
        opacity: banned ? 0.35 : 1,
        topText: c.name,
        topFont: 8.5,
        label: c.tag
      });
      if (banned && scIdx > 0) {
        // Red/Amber Clamp Piston pressing banned token down to 0.000%!
        d3.beam(x, 10, 56, x, 10, 10, "#d97706", 3.0);
        d3.box(x, 10, 52, 32, 32, 10, "amber", { topText: "−100", topFont: 7.8 });
      }
    });

    if (loopBug) d3.tag(-35, 10, 108, "+100 Static Bias Loops '{{{{{{' Forever!", "bad");
    else if (routerMode) d3.tag(-140, 10, 92, "1-Token Classifier in 18ms (Prefill Only!)", "good");
    else if (bpeSweep) d3.tag(-70, 10, 78, "All Leading-Space & Case BPE IDs Masked ✓", "good");
  },

  // ==========================================================================
  // ID 20 (Ch 23): Grammar-Constrained Decoding — 6-State 3D Automaton + Jump-Fwd
  // ==========================================================================
  20: function (d3, scIdx, now, prog) {
    const noFsm = scIdx === 0;
    const hallucTrap = scIdx === 5;
    d3.floor(265, 185, "XGRAMMAR PUSHDOWN AUTOMATON (16KB GPU BITMASK) & JUMP-FORWARD SPLICING");

    const states = [
      { x: -185, y: -35, lbl: "q0: '{'",       col: "blue" },
      { x: -85,  y: -78, lbl: "q1: \"thought\"",col: "violet" },
      { x: 35,   y: -78, lbl: "q2: string",    col: "indigo" },
      { x: 165,  y: -35, lbl: "q3: \",\"ans\":",col: "emerald" },
      { x: 105,  y: 72,  lbl: "q4: number",    col: hallucTrap ? "rose" : "amber" },
      { x: -75,  y: 72,  lbl: "q5: '}' ✓",     col: "emerald" }
    ];

    const activeIdx = Math.floor((now / 800) % states.length);
    states.forEach((st, i) => {
      const next = states[(i + 1) % states.length];
      const isCur = !noFsm && i === activeIdx;
      d3.box(st.x, st.y, 0, 62, 42, isCur ? 38 : 22, noFsm && i === 3 ? "rose" : st.col, {
        topText: st.lbl,
        topFont: 8.2
      });
      if (i < states.length - 1) {
        d3.beam(st.x, st.y, 18, next.x, next.y, 18, noFsm ? "#fda4af" : "#10b981", 2.4);
      }
    });

    if (noFsm) {
      d3.tag(35, 0, 58, "0.98¹⁰ = 18.3% 10-Step Agent Crash Rate! 💥", "bad");
      return;
    }

    // Jump-Forward Rocket Arc leaping directly across deterministic schema boilerplate!
    if (scIdx === 3 || scIdx === 6) {
      d3.packet(35, -78, 30, 105, 72, 30, "emerald", "Jump-Forward (0 LLM FLOPs!)", 0.1, 52);
    } else {
      const cur = states[activeIdx], nxt = states[(activeIdx + 1) % states.length];
      d3.packet(cur.x, cur.y, 34, nxt.x, nxt.y, 34, hallucTrap ? "rose" : "blue", hallucTrap ? "Forced '000-00' Lie!" : "16KB Bitmask (<40µs)", 0.0, 20);
    }

    d3.sphere(15, 0, 26, 15, hallucTrap ? "rose" : "emerald", {
      text: "PDA",
      label: hallucTrap ? "Use Optional[T]=None!" : "100.000% Valid AST",
      tag: hallucTrap ? ["Valid JSON ≠ Factual Truth!", "bad"] : ["Put 'thought' key FIRST ✓", "good"]
    });
  },

  // ==========================================================================
  // ID 24 (Ch 24): TypeSafe Jev 1.14 — Shared 64k State → Speculative Fan-Out to 4 Typed Widgets!
  // ==========================================================================
  24: function (d3, scIdx, now, prog) {
    const sys2Waste = scIdx === 0;
    const overlapTrap = scIdx === 5;
    d3.floor(265, 185, "TYPESAFE JEV 1.14 (SYSTEM ONE · RLCD) — 1 PREFILL → 4 TYPED PRIMITIVES ($0 OUT!)");

    // Left: Multimodal 64k–262k Context Slab (Ticket + Policy + Receipt Image)
    d3.box(-195, 0, 0, 64, 128, 32, "blue", {
      topText: "64k State",
      label: "Text + Policy + Image",
      sub: "$0.042 / 1M input tok!"
    });

    if (sys2Waste) {
      d3.box(65, 0, 0, 185, 76, 52, "rose", {
        topText: "System-2 Chat LLM ($10/Mtok + 400 CoT tok!)",
        topFont: 8.5,
        label: "Overconfident 99.9% RLHF!",
        tag: ["100× Overpriced for Routing!", "bad"]
      });
      d3.packet(-163, 0, 28, 65, 0, 52, "rose", "slow verbose chat", 0.2, 22);
      return;
    }

    // Center: Jev 1.14 RLCD Calibrated Core (1 Shared KV Prefill!)
    d3.box(-58, 0, 0, 68, 72, 48, "emerald", {
      topText: "Jev 1.14",
      label: "System One · RLCD",
      sub: "1 Shared KV Prefill",
      tag: overlapTrap ? ["Overlapping Choice Splits P!", "bad"] : ["Honest P=0.72 → 72% ✓", "good"]
    });
    d3.packet(-163, 0, 24, -58, 0, 38, "blue", "encode once", 0.0, 16);

    // Right: Speculative Fan-Out into the 4 Distinct Native Typed Widgets!
    // 1) CHOICE (4 option mini-bars)
    d3.platform(138, -112, 165, 44, "rgba(79,70,229,0.08)", "#818cf8", "CHOICE");
    [14, 34, 10, 8].forEach((ch, idx) => {
      d3.box(82 + idx * 34, -112, 0, 24, 22, overlapTrap && idx < 2 ? 22 : ch, idx === 1 ? "indigo" : "cyan", { topText: `C${idx + 1}`, topFont: 7.5 });
    });

    // 2) SCORE (Calibrated ordinal 0..3 gauge -> E[s] = 2.05)
    d3.box(138, -38, 0, 150, 34, 24, "violet", { topText: "Score(0..3) → E=2.05", topFont: 8.5 });

    // 3) NOUL (Calibrated Yes/No Policy Gate)
    d3.box(138, 34, 0, 150, 34, 24, "emerald", { topText: "Noul: YES (0.94) ✓", topFont: 8.5 });

    // 4) BOX ([x1, y1, x2, y2] Visual Bounding Frame!)
    d3.box(138, 106, 0, 150, 38, 22, "amber", { wireframe: true, topText: "Box [120, 44, 310, 98]", topFont: 8.2 });

    [-112, -38, 34, 106].forEach((ty, i) => {
      d3.beam(-24, 0, 32, 62, ty, 18, "#10b981", 1.9);
      d3.packet(-24, 0, 34, 95, ty, 20, i % 2 === 0 ? "emerald" : "violet", i === 0 ? "$0 output!" : "", i * 0.24, 14);
    });
  },

  // ==========================================================================
  // ID 7 (Ch 25): LoRA & QLoRA — Giant Frozen W_0 Cube + Thin A,B Blades + 5 Cartridges
  // ==========================================================================
  7: function (d3, scIdx, now, prog) {
    const fullFtOom = scIdx === 0;
    const isQlora = scIdx === 2;
    const multiTenant = scIdx === 3;
    const mergeTrap = scIdx === 5;
    d3.floor(265, 185, fullFtOom ? "FULL FINE-TUNING: 120 GB WEIGHTS + GRADS + ADAM → GPU OOM!" : "LoRA / QLoRA: FROZEN W_0 BLOCK + THIN (A, B) LOW-RANK BLADES");

    if (fullFtOom) {
      d3.box(-145, 0, 0, 82, 82, 68, "rose", { topText: "8B W", label: "16 GB Weights" });
      d3.box(-35, 0, 0, 82, 82, 68, "rose", { topText: "8B ∇W", label: "16 GB Gradients" });
      d3.box(75, 0, 0, 88, 88, 86, "rose", { topText: "Adam m,v", label: "64 GB Optimizer!" });
      d3.gpu(195, 0, "oom", "24GB GPU OOM!", "Needs 120 GB VRAM!");
      return;
    }

    // Giant Frozen Base Matrix W_0 (shrinks compactly in 4-bit NF4 QLoRA!)
    const baseH = isQlora ? 42 : 76;
    d3.box(-125, -20, 0, 105, 105, baseH, isQlora ? "cyan" : "blue", {
      topText: isQlora ? "4-Bit NF4 (5GB!)" : "Frozen W_0 (16.8M)",
      label: "0 Gradients · 0 Adam RAM!",
      sub: isQlora ? "QLoRA Fits 1×24GB GPU" : "Base stays untouched"
    });

    // Two Paper-Thin Low-Rank Adapter Blades: A (r x d) and B (d x r)!
    d3.box(25, -55, 0, 88, 16, 26, mergeTrap ? "rose" : "emerald", { topText: "Matrix A (16×4096)", topFont: 8.2 });
    d3.box(25, 25, 0, 16, 88, 52, mergeTrap ? "rose" : "emerald", {
      topText: "B",
      label: "B·A (~0.5% params!)",
      sub: "45 MB adapter file",
      tag: mergeTrap ? ["Don't merge into 4-bit!", "bad"] : ["h = W_0 x + (α/r) B(Ax) ✓", "good"]
    });
    d3.packet(-125, -20, baseH, 185, -10, 44, "blue", "W_0·x", 0.0, 16);
    d3.packet(25, -55, 26, 25, 25, 48, "emerald", "A·x (r=16)", 0.3, 12);
    d3.packet(25, 25, 48, 185, -10, 44, "emerald", "+ B(Ax)", 0.6, 16);

    if (multiTenant) {
      // 5 Hot-Swappable Tenant Adapter Cartridges on the right!
      ["Returns", "Sizing", "B2B", "SQL", "Medical"].forEach((tName, idx) => {
        const active = idx === Math.floor((now / 900) % 5);
        d3.box(175, -88 + idx * 44, active ? 8 : 0, 68, 28, 18, active ? "emerald" : "violet", {
          topText: tName,
          topFont: 8.2
        });
      });
      d3.tag(175, -88, 42, "100 Tenants Share 1 Base!", "good");
    } else {
      d3.gpu(185, -10, mergeTrap ? "busy" : "ok", isQlora ? "11 GB on 24GB GPU!" : "all-linear + 10× LR", "Zero latency if merged");
    }
  },

  // ==========================================================================
  // ID 21 (Ch 26): SFT vs DPO vs GRPO — G=6 Rollout Tracks + Verifier Gate (0 Critic!)
  // ==========================================================================
  21: function (d3, scIdx, now, prog) {
    const ppoBloat = scIdx === 0;
    const hackTrap = scIdx === 5;
    d3.floor(265, 185, ppoBloat ? "CLASSIC PPO RLHF: 4 GIANT 70B MODELS IN VRAM!" : "GRPO REASONING RL (RLVR): G=6 GROUP ROLLOUTS + VERIFIER + ZERO CRITIC!");

    if (ppoBloat) {
      ["Policy 70B", "Ref 70B", "Reward 70B", "Critic 70B!"].forEach((m, i) => {
        d3.box(-165 + i * 110, 0, 0, 84, 78, 62, i >= 2 ? "rose" : "violet", { topText: m, topFont: 8.5 });
      });
      d3.tag(55, 0, 82, "4 × 70B = Massive VRAM + Neural Reward Hacking!", "bad");
      return;
    }

    // Left: Policy LLM + Ghost Deleted Critic Box showing 50% RAM Saved!
    d3.box(-195, -25, 0, 66, 66, 48, "violet", { topText: "Policy π_θ", label: "vLLM CoW ×16" });
    d3.box(-195, 78, 0, 58, 44, 18, "slate", { wireframe: true, opacity: 0.35, topText: "No Critic!", label: "-50% RL RAM!" });

    // Center: G = 6 Parallel Reasoning Rollout Tracks (2 'Aha!' Pass, 4 Fail!)
    for (let g = 0; g < 6; g++) {
      const ry = -85 + g * 34;
      const pass = g === 1 || g === 4;
      d3.beam(-162, -25, 24, 75, ry, 18, pass ? "#10b981" : "#fda4af", pass ? 2.6 : 1.4);
      d3.box(-25, ry, 0, pass ? 115 : 78, 22, 16, hackTrap ? "amber" : (pass ? "emerald" : "rose"), {
        topText: pass ? "Wait.. check → ✓" : "rush → ✗",
        topFont: 7.8
      });
      d3.packet(-162, -25, 24, 75, ry, 18, pass ? "emerald" : "rose", "", g * 0.16, 8);
    }

    // Right: Deterministic Python/SymPy Verifier Wall + Standardized Group Advantage!
    d3.box(105, 0, 0, 44, 165, 42, hackTrap ? "rose" : "emerald", {
      topText: "RLVR",
      label: hackTrap ? "Buggy Regex Hacked!" : "pytest / Math AST"
    });
    d3.box(195, 0, 0, 64, 74, 52, "indigo", {
      topText: "(r−μ)/σ",
      label: "Dr. GRPO + DAPO",
      sub: "AIME 15% → 71%!",
      tag: hackTrap ? ["Policy Lists '1..100'! 💥", "bad"] : ["Emergent 'Aha!' Self-Check ✓", "good"]
    });
  },

  // ==========================================================================
  // ID 26 (Ch 27): COCONUT — Continuous 4096-d Superposition BFS Orbs Above Words!
  // ==========================================================================
  26: function (d3, scIdx, now, prog) {
    const textCot = scIdx === 0;
    const auditTrap = scIdx === 5;
    d3.floor(265, 185, textCot ? "DISCRETE TEXT CoT: 17-BIT WORD BOTTLENECK + GREEDY DEPTH-FIRST TRAP" : "COCONUT CONTINUOUS THOUGHT: <bot> 4096-D SUPERPOSITION BFS <eot>");

    // Floor: Discrete 17-bit English Word Tiles (active in Scene 0, bypassed in COCONUT!)
    for (let i = 0; i < 8; i++) {
      d3.box(-175 + i * 50, 78, 0, 38, 28, 10, textCot ? "rose" : "slate", {
        wireframe: !textCot,
        opacity: textCot ? 0.95 : 0.25,
        topText: textCot ? `word${i + 1}` : "skip",
        topFont: 7.6
      });
    }
    d3.label(0, 118, 0, textCot ? "60 Greedy Filler Words ('Let us check...')" : "lm_head + Word Lookup BYPASSED Inside <bot>…<eot>!");

    if (textCot) {
      d3.tag(0, 78, 42, "Crushes 4,096 Floats → 1 Word ID (Commits to Wrong Branch!)", "bad");
      return;
    }

    // <bot> Launch Pillar on Left -> 3 Orbiting Superposed Latent BFS Streams in Mid-Air -> <eot> Goal!
    d3.box(-200, -15, 0, 52, 52, 42, "blue", { topText: "<bot>", label: "Enter Latent" });

    // 3 Superposed Continuous Reasoning Branches co-existing in R^4096!
    [-62, -15, 32].forEach((by, bIdx) => {
      const isWinner = bIdx === 1;
      for (let step = 0; step < 3; step++) {
        const sx = -95 + step * 78;
        const sz = 48 + Math.sin(now / 420 + step + bIdx) * 8;
        d3.sphere(sx, by, sz, isWinner ? 13 : 9, auditTrap ? "amber" : (isWinner ? "emerald" : "violet"), {
          text: `c_${step + 1}`
        });
        if (step > 0) {
          d3.beam(sx - 78, by, 48, sx, by, sz, isWinner ? "#10b981" : "#a78bfa", isWinner ? 2.8 : 1.6, false, isWinner);
        }
      }
      d3.beam(-174, -15, 36, -95, by, 48, "#8b5cf6", 1.8);
    });
    // Pruned dead-end branches fade while winning branch hits <eot>!
    d3.beam(61, -15, 48, 185, -15, 38, "#10b981", 3.2, false, true);
    d3.box(185, -15, 0, 62, 58, 46, "emerald", {
      topText: "<eot> Ans",
      label: "3–10× Fewer Steps!",
      tag: auditTrap ? ["Opaque to Text Safety Monitors!", "warn"] : ["Implicit BFS in 4,096-d Space ✓", "good"]
    });
    d3.packet(-200, -15, 42, 185, -15, 46, "emerald", "E_{t+1} = h_t", 0.15, 28);
  },

  // ==========================================================================
  // ID 30 (Ch 28): V-JEPA 2 & Hybrid Mamba-2 — 90% Masked Video + Latent MPC + 9:1 SSM
  // ==========================================================================
  30: function (d3, scIdx, now, prog) {
    const pixelWaste = scIdx === 0;
    const collapseBug = scIdx === 5;
    d3.floor(265, 185, "V-JEPA 2 LATENT WORLD MODEL (EMA STOP-GRAD) + 9:1 HYBRID MAMBA-2");

    // Left: 3D Spatiotemporal Video Tube (90% Masked Wireframe Cubes, 10% Visible Blue!)
    for (let t = 0; t < 3; t++) {
      for (let r = 0; r < 3; r++) {
        const vis = (t === 0 && r === 1) || (t === 1 && r === 0);
        d3.box(-210 + t * 32, -55 + r * 36, 0, 24, 26, 22, pixelWaste ? "rose" : (vis ? "blue" : "cyan"), {
          wireframe: !pixelWaste && !vis,
          opacity: pixelWaste || vis ? 1 : 0.35,
          topText: pixelWaste ? "RGB" : (vis ? "vis" : "mask"),
          topFont: 7.2
        });
      }
    }
    d3.label(-178, 82, 0, pixelWaste ? "Draws Every Leaf! (18s)" : "90% Masked 3D Video", "No pixel decoder!");

    if (pixelWaste) {
      d3.gpu(110, 0, "oom", "18.4s / Robot Move!", "95% FLOPs Wasted on Leaves");
      return;
    }

    // Center: Latent Physics Sphere with 3 Candidate Robot Action Rollouts (CEM MPC)!
    const cx = -15, cy = -20, cz = 42;
    if (collapseBug) {
      d3.sphere(cx, cy, cz, 8, "rose", { text: "0!", tag: ["No stop_grad → Collapsed to [0,0]! 💥", "bad"] });
    } else {
      d3.ring(cx, cy, cz, 62, "#10b981", { dashed: true });
      // 2 rejected trajectories + 1 winning trajectory hitting Goal Star!
      d3.curve3d([[-65, -20, 36], [-25, -65, 52], [25, -58, 38]], "#cbd5e1", 1.8);
      d3.curve3d([[-65, -20, 36], [-20, 22, 30], [28, 30, 34]], "#cbd5e1", 1.8);
      d3.curve3d([[-65, -20, 36], [-18, -18, 56], [42, -12, 44]], "#10b981", 3.2);
      d3.sphere(42, -12, 44, 11, "emerald", { text: "Goal", tag: ["Sub-second Latent MPC ✓", "good"] });
      // EMA Target Shield Wall (stop_gradient one-way valve!)
      d3.wall(72, -72, 72, 38, 0, 54, "rgba(124,58,237,0.15)", "#7c3aed", "EMA sg(Ē) τ=0.996");
    }

    // Right / Front: 9:1 Hybrid Mamba-2 (9 O(1) Cyan Rings + 1 Full-Attn Violet Pillar!)
    d3.platform(65, 108, 345, 54, "rgba(8,145,178,0.08)", "#06b6d4", "NEMOTRON-H HYBRID: 90% MAMBA-2 O(1) + 10% ATTENTION");
    for (let i = 0; i < 10; i++) {
      const isAttn = i === 4 || i === 9;
      d3.box(-85 + i * 33, 108, 0, 24, 26, isAttn ? 34 : 16, isAttn ? "violet" : "cyan", {
        topText: isAttn ? "Attn" : "SSM",
        topFont: 7.2
      });
    }
  },

  // ==========================================================================
  // ID 16 (Ch 29): Differential Privacy (DP-SGD) — Radius-C Clipping Ring + Noise Fog
  // ==========================================================================
  16: function (d3, scIdx, now, prog) {
    const leak = scIdx === 0;
    const userTrap = scIdx === 5;
    d3.floor(265, 185, "DP-SGD PRIVACY SHIELD: PER-USER CLIPPING RING (||g_u|| ≤ C) + GAUSSIAN NOISE");

    const ox = -95, oy = 0, oz = 24;
    // 3D Radius-C Clipping Boundary Ring!
    if (!leak) {
      d3.ring(ox, oy, oz, 72, userTrap ? "#e11d48" : "#d97706", { width: 2.8, fill: "rgba(254,243,199,0.22)" });
      d3.label(ox, 95, 0, "Per-Sample Clip Sphere (Radius C)", "Bounds ANY 1 patient's sensitivity!");
    }

    // 8 Individual Patient Gradient Vectors (Patient #3 is a HUGE rare-disease outlier!)
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.3;
      const isOutlier = i === 0;
      const rawLen = isOutlier ? 155 : 58;
      const clippedLen = leak ? rawLen : (userTrap && isOutlier ? 145 : Math.min(72, rawLen));
      const gx = ox + Math.cos(ang) * clippedLen;
      const gy = oy + Math.sin(ang) * clippedLen;
      d3.beam(ox, oy, oz, gx, gy, oz, isOutlier ? "#e11d48" : "#2563eb", isOutlier ? 3.2 : 1.8, false, isOutlier);
      if (!leak && isOutlier && !userTrap) {
        // Show the chopped-off excess outlier segment as faded dashed line!
        d3.beam(gx, gy, oz, ox + Math.cos(ang) * rawLen, oy + Math.sin(ang) * rawLen, oz, "#fda4af", 1.6, true);
        d3.tag(gx, gy, oz + 24, "Chopped ||g*|| → C!", "warn");
      }
    }

    if (leak) {
      d3.box(155, 0, 0, 76, 76, 54, "rose", { topText: "Memorized!", label: "Verbatim SSN Replay! 💥", tag: ["100× Outlier Grad Wins!", "bad"] });
      return;
    }

    // Center-Right: Gaussian Noise Fog Cloud N(0, σ²C²I) + Thin DP-LoRA Adapter!
    for (let k = 0; k < 7; k++) {
      const a = now / 500 + k * 0.9;
      d3.sphere(65 + Math.cos(a) * 26, Math.sin(a * 1.3) * 26, 28 + (k % 3) * 10, 9, "emerald", { noShadow: true });
    }
    d3.label(65, 68, 0, "Gaussian Fog N(0, σ²C²I)", "Divided by large B = 4,096!");

    d3.box(185, 0, 0, 62, 68, 46, userTrap ? "rose" : "violet", {
      topText: "DP-LoRA",
      label: "(ε=3.0, δ=1e-6)-DP",
      sub: "600× less noise than 8B!",
      tag: userTrap ? ["1 User × 50 Rows = 50ε! 💥", "bad"] : ["0.00% Canary Leak ✓", "good"]
    });
    d3.packet(ox, oy, oz, 185, 0, 42, userTrap ? "rose" : "emerald", "Private Update", 0.2, 20);
  },

  // ==========================================================================
  // ID 13 (Ch 30): Split Conformal Prediction — 14 Sorted Calib Bars + 95% Guillotine
  // ==========================================================================
  13: function (d3, scIdx, now, prog) {
    const uncalib = scIdx === 0;
    const trainLeak = scIdx === 5;
    d3.floor(265, 185, "SPLIT CONFORMAL PREDICTION · PILE-2 QUANTILE q̂ = ⌈(n+1)(1−α)⌉ / n");

    // Left: Pile 1 Frozen Black-Box Model
    d3.box(-200, 0, 0, 58, 68, 46, "violet", {
      topText: "Pile 1",
      label: "Frozen Model",
      sub: "Zero retraining!"
    });

    if (uncalib) {
      d3.box(85, 0, 0, 120, 68, 48, "rose", {
        topText: "Softmax = 0.94!",
        label: "Actual Accuracy = 68%! 💥",
        tag: ["Uncalibrated Overconfidence!", "bad"]
      });
      d3.packet(-171, 0, 32, 85, 0, 48, "rose", "no guarantee!", 0.2, 18);
      return;
    }

    // Center: Pile 2 — 12 Sorted Calibration Nonconformity Bars s_(1) <= ... <= s_(n) + 95% Guillotine!
    for (let i = 0; i < 12; i++) {
      const bx = -115 + i * 18;
      const h = trainLeak ? (4 + i * 1.8) : (8 + Math.pow(i / 11, 1.8) * 68);
      const isQuantile = i === 10;
      d3.box(bx, 10, 0, 13, 36, h, isQuantile ? "emerald" : (i > 10 ? "amber" : "blue"));
      if (isQuantile) {
        // 95% Quantile Guillotine Wall!
        d3.wall(bx + 7, -32, bx + 7, 52, 0, 82, trainLeak ? "rgba(225,29,72,0.2)" : "rgba(16,185,129,0.2)", trainLeak ? "#e11d48" : "#059669", "95% q̂ Cutoff");
      }
    }
    d3.label(-15, 78, 0, trainLeak ? "Pile 2 Leaked Train Data → q̂ Too Tight!" : "Pile 2: 500 Held-Out Calibration Scores s_i = 1 − p(y_true)");

    // Right: Adaptive Prediction Set Tray (alternates Easy {1 item} vs Hard {3 items → Human}!)
    const hardCase = Math.floor((now / 1800) % 2) === 1;
    d3.platform(175, 0, 105, 135, "rgba(16,185,129,0.09)", "#34d399", hardCase ? "HARD: |C(x)|=3 → DOCTOR" : "EASY: |C(x)|=1 → AUTO!");
    const count = hardCase ? 3 : 1;
    for (let c = 0; c < count; c++) {
      d3.box(175, -36 + c * 36, 0, 66, 26, 24, trainLeak ? "rose" : (hardCase ? "amber" : "emerald"), {
        topText: hardCase ? `Class ${c + 1}` : "Exact ✓",
        topFont: 8.5
      });
    }
    d3.tag(175, -36, 48, trainLeak ? ["True Coverage Drops to 62%!", "bad"] : ["Guaranteed P(y ∈ C(x)) ≥ 95% ✓", "good"]);
  },

  // ==========================================================================
  // ID 22 (Ch 31): Agentic Security & Judges — CaMeL Firewall + Twin (A,B)/(B,A) Scales
  // ==========================================================================
  22: function (d3, scIdx, now, prog) {
    const unguarded = scIdx === 0;
    const classifierTrap = scIdx === 5;
    d3.floor(265, 185, "CaMeL PRIVILEGE QUARANTINE FIREWALL + POSITION-SWAPPED PPI EVAL JUDGE");

    // Left Half: Lethal Trifecta Triangle + CaMeL Glass Capability Firewall!
    d3.box(-195, -62, 0, 58, 44, 34, "blue", { topText: "Private DB", label: "SSH / Inbox" });
    d3.box(-195, 58, 0, 58, 44, 34, "rose", { topText: "Poison Web", label: "Hidden Injection!" });
    d3.box(-45, 0, 0, 56, 52, 42, "violet", { topText: "Reader LLM", label: unguarded ? "Has Bash/Email!" : "0 Tools (Quarantine)" });

    d3.beam(-166, -62, 20, -45, 0, 24, "#3b82f6", 1.8);
    d3.beam(-166, 58, 20, -45, 0, 24, "#e11d48", 2.2);

    if (unguarded || classifierTrap) {
      d3.box(65, 0, 0, 58, 48, 36, "rose", {
        topText: "evil.com!",
        label: "Secrets Exfiltrated! 💥",
        tag: [classifierTrap ? "Unicode Smuggling Bypassed Guard!" : "Lethal Trifecta Compromised!", "bad"]
      });
      d3.packet(-195, 58, 28, 65, 0, 36, "rose", "curl ?leak=$KEY!", 0.1, 22);
    } else {
      // Tall Translucent Emerald CaMeL Capability Taint Wall blocking exfil!
      d3.wall(18, -92, 18, 92, 0, 68, "rgba(16,185,129,0.20)", "#059669", "CaMeL Taint & Egress ACL Wall");
      d3.packet(-195, 58, 24, 14, 15, 28, "rose", "BLOCKED ✗", 0.15, 14);
    }

    // Right Half: Twin Mirrored Judge Scales (A, B) + (B, A) & Rogan-Gladen / PPI!
    if (scIdx >= 2 || !unguarded) {
      d3.platform(165, 0, 155, 155, "rgba(79,70,229,0.07)", "#818cf8", "DEBIASED EVAL JUDGE");
      d3.box(135, -45, 0, 58, 36, 26, "indigo", { topText: "Judge(A,B)", topFont: 8 });
      d3.box(198, -45, 0, 58, 36, 26, "indigo", { topText: "Judge(B,A)", topFont: 8 });
      d3.box(166, 42, 0, 96, 44, 36, "emerald", {
        topText: "Rogan–Gladen",
        topFont: 8.4,
        label: "Swap + PPI Gold CI ✓",
        tag: ["Position & Length Bias = 0 ✓", "good"]
      });
      d3.beam(135, -27, 20, 166, 20, 26, "#10b981", 2.0);
      d3.beam(198, -27, 20, 166, 20, 26, "#10b981", 2.0);
    }
  },

  // ==========================================================================
  // MAP_OVERVIEW: 6-Island 3D Frontier AI Metropolis (6 Distinct Landmarks!)
  // ==========================================================================
  MAP_OVERVIEW: function (d3, scIdx, now, prog) {
    d3.floor(275, 192, "2026 END-TO-END FRONTIER AI ARCHITECTURE · 6 MODULES · 31 CHAPTERS");

    const focusMod = scIdx; // 0 = All, 1..6 = M1..M6 spotlight!
    const dim = (mIdx) => (focusMod === 0 || focusMod === mIdx ? 1.0 : 0.35);

    // M1 (-190, -72): Patch Mosaic + BLT Byte Beams
    for (let i = 0; i < 4; i++) d3.box(-210 + (i % 2) * 26, -86 + Math.floor(i / 2) * 26, 0, 22, 22, 22, "blue", { opacity: dim(1) });
    d3.label(-197, -32, 0, "M1 · Bytes & Vision", "Ch 1–5 (BLT, ViT, RAG)");

    // M2 (-55, -82): 3-Wafer MLA + Titans Memory Tower
    [0, 16, 32].forEach(z => d3.box(-55, -82, z, 58, 52, 12, "emerald", { opacity: dim(2), topText: z === 32 ? "MLA+Titans" : "", topFont: 8 }));
    d3.label(-55, -32, 0, "M2 · Attention & Memory", "Ch 6–14 (-93% KV, 2M Ctx)");

    // M3 (95, -72): Mini MoE Semi-Ring + 2,000 tok/s dLLM GPU
    d3.box(95, -72, 0, 56, 52, 52, "slate", { opacity: dim(3), topText: "MoE+dLLM", topFont: 8.2 });
    d3.ring(95, -72, 24, 42, "#f59e0b");
    d3.label(95, -24, 0, "M3 · Scale, Muon & dLLM", "Ch 15–20 (1T, 2000 tok/s)");

    // M4 (200, 48): Jev 1.14 4-Primitive Fan-Out Diamond
    d3.box(200, 48, 0, 58, 54, 38, "indigo", { opacity: dim(4), topText: "Jev 1.14", topFont: 8.5 });
    d3.label(200, 98, 0, "M4 · FSM & System-1 Jev", "Ch 21–24 ($0.042/Mtok)");

    // M5 (45, 78): GRPO + COCONUT Orbiting Thought Orbs
    d3.box(45, 78, 0, 58, 52, 38, "violet", { opacity: dim(5), topText: "GRPO+BFS", topFont: 8.2 });
    d3.sphere(45 + Math.cos(now / 400) * 34, 78 + Math.sin(now / 400) * 24, 48, 7.5, "emerald", { noShadow: true });
    d3.label(45, 128, 0, "M5 · LoRA, RL & COCONUT", "Ch 25–27 (RLVR & Latent)");

    // M6 (-135, 75): V-JEPA 2 World Sphere + CaMeL/DP/Conformal Shield
    d3.box(-135, 75, 0, 58, 52, 42, "rose", { opacity: dim(6), topText: "JEPA+DP", topFont: 8.2 });
    d3.ring(-135, 75, 44, 34, "#10b981", { dashed: true });
    d3.label(-135, 126, 0, "M6 · World Models & Trust", "Ch 28–31 (JEPA, DP, CaMeL)");

    // Live Data-Flow Highways Connecting All 6 Islands!
    d3.packet(-185, -72, 24, -55, -82, 44, "blue", "M1→M2", 0.0, 18);
    d3.packet(-55, -82, 44, 95, -72, 52, "emerald", "M2→M3", 0.25, 18);
    d3.packet(95, -72, 52, 200, 48, 38, "amber", "M3→M4", 0.5, 22);
    d3.packet(45, 78, 38, 95, -72, 52, "violet", "RL/LoRA", 0.7, 18);
    d3.packet(-135, 75, 42, 200, 48, 38, "emerald", "≥95% Safe ✓", 0.85, 26);
  }

});
