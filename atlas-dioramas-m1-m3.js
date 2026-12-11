// ============================================================================
// BESPOKE 3D ISOMETRIC DIORAMAS — CHAPTERS 1 TO 20 (MODULES 1, 2 & 3)
// Every single chapter has a completely unique 3D spatial geometry & animation!
// ============================================================================

window.ATLAS_DIORAMAS = window.ATLAS_DIORAMAS || {};

Object.assign(window.ATLAS_DIORAMAS, {

  // ==========================================================================
  // ID 2 (Ch 1): Tokenizer Bias — Dual-Lane 3D BPE Laser Slicer & Cost Stack
  // ==========================================================================
  2: function (d3, scIdx, now, prog) {
    d3.floor(265, 185, "DUAL-LANE BPE SLICER · ENGLISH vs MULTILINGUAL / DIGITS");
    d3.platform(-5, -75, 450, 72, "rgba(16,185,129,0.08)", "#34d399", "LANE A: 'Hello world' (Compact Merges)");
    d3.platform(-5, 55, 450, 86, "rgba(244,63,94,0.07)", "#fda4af", "LANE B: Non-Latin Script / '380912' / Trailing Space");

    const fixed = scIdx === 3 || scIdx === 4 || scIdx === 6;
    // BPE Laser Gate across both lanes
    d3.wall(-45, -125, -45, 115, 0, 62, fixed ? "rgba(16,185,129,0.16)" : "rgba(245,158,11,0.18)", fixed ? "#059669" : "#d97706", fixed ? "200k Balanced BPE" : "English-Biased BPE");

    // Lane A: 2 big clean emerald blocks gliding smoothly
    const shift = ((now / 2200) % 1) * 28;
    d3.box(-175, -75, 0, 74, 34, 24, "blue", { topText: "\"Hello world\"", label: "Raw UTF-8" });
    d3.box(25 + shift * 0.4, -75, 0, 48, 32, 24, "emerald", { topText: "#9906" });
    d3.box(85 + shift * 0.4, -75, 0, 48, 32, 24, "emerald", { topText: "#1917" });
    // Lane A small GPU cost tower
    d3.box(195, -75, 0, 42, 42, 22, "emerald", { topText: "2 tok", label: "1× Cost", sub: "fast KV" });

    // Lane B: Raw input -> shattered into 9 tiny fragments (or 4 balanced chunks when fixed!)
    const laneBLbl = scIdx === 5 ? "\"Answer: \"" : (scIdx === 2 ? "380912 + 7" : "नमस्ते दुनिया");
    d3.box(-175, 55, 0, 78, 36, 24, "cyan", { topText: laneBLbl, label: "Same Meaning!" });

    if (fixed) {
      for (let i = 0; i < 4; i++) {
        d3.box(10 + i * 34, 55, 0, 28, 28, 22, "emerald", { topText: `T${i + 1}` });
      }
      d3.box(195, 55, 0, 42, 42, 36, "emerald", { topText: "4 tok", label: "-55% Tax!", sub: "o200k / RTL", tag: ["Fair parity ✓", "good"] });
    } else {
      // 10 tiny shattered byte fragments across 2 sub-rows + towering 4.5x billing pillar!
      for (let i = 0; i < 10; i++) {
        const col = i % 5, row = Math.floor(i / 5);
        const bob = Math.sin(now / 260 + i) * 3;
        d3.box(0 + col * 28, 36 + row * 34, Math.max(0, bob), 21, 21, 16, "rose", { topText: `b${i}`, topFont: 8.2 });
      }
      d3.box(195, 55, 0, 44, 44, 88, "rose", { topText: "26 tok!", label: "4.3× KV & $!", sub: "fragmented", tag: [scIdx === 5 ? "Trailing ' ' bug!" : "4.3× Slower!", "bad"] });
    }
    d3.packet(-175, -75, 18, 195, -75, 18, "emerald", "2 tokens", 0.1, 14);
    d3.packet(-175, 55, 18, 195, 55, fixed ? 26 : 75, fixed ? "blue" : "rose", fixed ? "compact IDs" : "byte explosion!", 0.55, 22);
  },

  // ==========================================================================
  // ID 25 (Ch 2): Byte Latent Transformers — Live 3D Shannon Entropy Wave & Patches
  // ==========================================================================
  25: function (d3, scIdx, now, prog) {
    d3.floor(265, 185, "SHANNON ENTROPY WAVE H(b_t) & DYNAMIC BYTE PATCHING (BLT)");
    const isTrap = scIdx === 5;
    const bytes = isTrap
      ? ["a", "9", "f", "8", "3", "c", "7", "1", "b", "2", "e", "0"]
      : ["i", "m", "p", "o", "r", "t", " ", "m", "a", "t", "h", ":"];
    const entropies = isTrap
      ? [72, 76, 70, 78, 74, 69, 77, 73, 75, 71, 79, 74]
      : [68, 14, 10, 8, 7, 6, 64, 72, 18, 12, 9, 66];
    const threshZ = scIdx === 4 ? 42 : 48;

    // 1. Raw byte tiles along front rail + 3D Entropy Mountain Curve above!
    const curvePts = [];
    bytes.forEach((ch, i) => {
      const x = -205 + i * 37;
      const h = entropies[i] + Math.sin(now / 350 + i * 0.7) * 3;
      const spike = h > threshZ;
      d3.box(x, 82, 0, 28, 26, 12, spike ? "amber" : "cyan", { topText: `'${ch}'`, topFont: 9 });
      d3.beam(x, 82, 12, x, 82, 12 + h, spike ? "#e11d48" : "#0ea5e9", spike ? 2.4 : 1.4, false, spike);
      if (spike && scIdx !== 0) {
        // Patch cut plane!
        d3.beam(x - 17, 62, 0, x - 17, -15, 55, "#f59e0b", 1.5, true);
      }
      curvePts.push([x, 82, 14 + h]);
    });
    d3.curve3d(curvePts, isTrap ? "#e11d48" : "#2563eb", 2.8);
    d3.planeZ(0, 82, 14 + threshZ, 445, 36, "rgba(245,158,11,0.14)", "#d97706", "Entropy Cut θ_g");

    if (scIdx === 0) {
      // Naive byte transformer: 12 heavy purple pillars!
      bytes.forEach((_, i) => d3.box(-205 + i * 37, -45, 0, 26, 36, 48, "rose", { topFont: 8 }));
      d3.tag(0, -45, 58, "Naive Bytes = 12 Heavy Calls (O(N²)!)", "bad");
    } else if (isTrap) {
      bytes.forEach((_, i) => d3.box(-205 + i * 37, -25, 0, 25, 28, 28, "rose", { topText: "P" + (i + 1), topFont: 8 }));
      d3.tag(0, -25, 40, "Random Hex: Every byte > θ_g → 12 patches!", "bad");
    } else {
      // Dynamic variable-width merged patches! "import" = 1 wide slab, " math" = 1 slab, ":" = 1 narrow slab!
      d3.box(-112, 8, 0, 210, 34, 22, "emerald", { topText: "Patch 1: 'import' (6 bytes → 1 vec!)", topFont: 9.2 });
      d3.box(68, 8, 0, 132, 34, 22, "emerald", { topText: "Patch 2: ' math'", topFont: 9.2 });
      d3.box(188, 8, 0, 52, 34, 22, "amber", { topText: "P3 ':'" });

      // Global Latent Transformer only runs 3 times instead of 12!
      d3.box(10, -85, 0, 170, 56, 46, "violet", {
        topText: "Global Latent Transformer",
        label: "Only 3 Patch Steps (vs 12 Bytes!)",
        sub: "-50% Inference FLOPs",
        tag: ["Shannon-Optimal Compute ✓", "good"]
      });
      d3.packet(-112, 8, 22, -35, -85, 44, "emerald", "P_1", 0.0, 20);
      d3.packet(68, 8, 22, 15, -85, 44, "blue", "P_2", 0.33, 20);
      d3.packet(188, 8, 22, 65, -85, 44, "amber", "P_3", 0.66, 20);
    }
  },

  // ==========================================================================
  // ID 23 (Ch 3): Vision Patchification & CLIP — Lifting 4×4 Patch Grid + Matrix
  // ==========================================================================
  23: function (d3, scIdx, now, prog) {
    d3.floor(265, 185, "ViT 16×16 PATCH MOSAIC · PIXELSHUFFLE · CLIP / SIGLIP SPACE");

    // Left: 4x4 RGB Image Patch Mosaic that lifts up into 3D space!
    const lift = scIdx === 0 ? 0 : (14 + 8 * Math.sin(now / 500));
    const colors = ["blue", "cyan", "indigo", "emerald"];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const gap = scIdx === 0 ? 22 : 30;
        const wx = -195 + c * gap;
        const wy = -60 + r * gap;
        const wz = scIdx === 0 ? 0 : ((r + c) % 2 === 0 ? lift : lift * 0.55);
        d3.box(wx, wy, wz, 20, 20, 10, colors[(r + c) % 4]);
      }
    }
    d3.label(-150, 78, 0, scIdx === 0 ? "1,048,576 Raw Pixels!" : "16×16 ViT Patches (196 tok)", scIdx === 0 ? "O(N²) Crash" : "256× Sequence Shrink!");

    if (scIdx === 0) {
      d3.gpu(110, 0, "oom", "GPU Self-Attention", "1.1 Trillion Pixel Pairs!");
      d3.packet(-115, -15, 12, 110, 0, 40, "rose", "1.05M pixels → OOM!", 0.2, 26);
      return;
    }

    if (scIdx === 5) {
      // Modality Gap: Two separate 3D cones on the hypersphere!
      d3.sphere(95, -5, 36, 44, "violet", { label: "Unit Hypersphere", sub: "cos(img, txt) ≈ 0.28!" });
      d3.ring(45, -55, 58, 28, "#059669", { fill: "rgba(16,185,129,0.22)" });
      d3.tag(45, -55, 72, "Image Cone (0.82)", "good");
      d3.ring(148, 45, 24, 28, "#e11d48", { fill: "rgba(225,29,72,0.22)" });
      d3.tag(148, 45, 42, "Text Cone (Gap!)", "bad");
      d3.beam(45, -55, 58, 148, 45, 24, "#e11d48", 2.4, true);
      return;
    }

    // Center: 2x2 PixelShuffle Projector compressing 16 -> 4 tall pillars!
    for (let i = 0; i < 4; i++) {
      d3.box(-20, -45 + i * 32, 0, 26, 24, 34, "amber", { topText: `V${i + 1}`, topFont: 8.5 });
    }
    d3.label(-20, 92, 0, "4× PixelShuffle", "75% less VLM KV!");

    // Right: 4x4 Contrastive Similarity Matrix with glowing Emerald Diagonal!
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const diag = r === c;
        d3.box(90 + c * 32, -52 + r * 32, 0, 26, 26, diag ? 38 : 8, diag ? "emerald" : "cyan", {
          opacity: diag ? 1 : 0.45,
          topText: diag ? "0.9" : "0.1",
          topFont: 8
        });
      }
    }
    d3.label(138, 92, 0, "CLIP / SigLIP 2 Matrix", "Diagonal = Matched (Img, Text)");
    d3.packet(-110, -10, 24, -20, -10, 34, "blue", "196 patches", 0.1, 18);
    d3.packet(-20, -10, 34, 122, -20, 38, "emerald", "aligned tokens", 0.55, 18);
  },

  // ==========================================================================
  // ID 4 (Ch 4): Cosine Similarity Trap — Anisotropic Cone vs Centered Sphere
  // ==========================================================================
  4: function (d3, scIdx, now, prog) {
    const fixed = scIdx >= 2 && scIdx !== 5;
    d3.floor(265, 185, fixed ? "MEAN-CENTERED ISOTROPIC SPHERE + HYBRID BM25 RRF" : "ANISOTROPIC EMBEDDING CONE TRAP (cos > 0.78 EVERYWHERE!)");

    // Draw 3D Equatorial & Meridian Sphere Rings around origin (-35, 5, 48)
    const ox = -35, oy = 5, oz = 46;
    d3.ring(ox, oy, oz, 108, "#93c5fd", { dashed: true });
    d3.ring(ox, oy, 6, 72, "#cbd5e1", { dashed: true });
    d3.sphere(ox, oy, oz, 9, "indigo", { text: "0" });

    // 14 Document Vectors: jammed into a 22-deg NE cone when broken, fanned 360-deg when centered!
    for (let i = 0; i < 14; i++) {
      const targetAngle = fixed
        ? (i / 14) * Math.PI * 2 + now * 0.00025
        : (0.45 + (i - 7) * 0.042); // Tightly squeezed narrow banana cone!
      const elev = fixed ? Math.sin(i * 1.7) * 32 : (18 + (i % 3) * 5);
      const r = 98;
      const vx = ox + Math.cos(targetAngle) * r;
      const vy = oy + Math.sin(targetAngle) * r;
      const vz = oz + elev;
      const isNegPair = i === 6 || i === 7;
      const col = fixed ? (isNegPair ? "#059669" : "#2563eb") : (isNegPair ? "#e11d48" : "#d97706");
      d3.beam(ox, oy, oz, vx, vy, vz, col, isNegPair ? 2.8 : 1.7, false, isNegPair);
      d3.sphere(vx, vy, vz, isNegPair ? 6.5 : 4.2, fixed ? (isNegPair ? "emerald" : "blue") : (isNegPair ? "rose" : "amber"), { noShadow: true });
    }

    if (!fixed) {
      d3.tag(52, 42, 82, scIdx === 5 ? "v2 Query × v3 Index Mismatch!" : "\"Eligible\" & \"NOT\" = 0.96!", "bad");
      d3.label(-35, 132, 0, "Narrow Anisotropic Cone", "Unrelated pairs score cos = 0.79!");
    } else {
      d3.tag(-35, -85, 88, "Centered (v − μ): Full 360° Spread!", "good");
      // Hybrid BM25 + RRF Fusion tower on right
      d3.box(178, -35, 0, 68, 48, 34, "cyan", { topText: "BM25 Exact", label: "Lexical ('NOT')" });
      d3.box(178, 55, 0, 68, 48, 48, "emerald", { topText: "RRF Top-50", label: "88% Precision@5", tag: ["Hubs Removed ✓", "good"] });
      d3.packet(55, 5, 52, 178, 55, 48, "emerald", "MRL + RRF", 0.25, 18);
    }
  },

  // ==========================================================================
  // ID 6 (Ch 5): Cross-Encoder Reranking — 24-Doc Funnel + Token Cross-Attn Web
  // ==========================================================================
  6: function (d3, scIdx, now, prog) {
    d3.floor(265, 185, "STAGE-1 BI-ENCODER FUNNEL (10M→50) + STAGE-2 CROSS-ENCODER WEB (50→5)");

    // Left: 18 tiny corpus cubes ("10M Docs")
    for (let i = 0; i < 18; i++) {
      const r = i % 6, c = Math.floor(i / 6);
      const missGold = scIdx === 5 && i === 17;
      d3.box(-215 + c * 22, -75 + r * 30, 0, 16, 16, 14, missGold ? "rose" : "cyan");
    }
    d3.label(-192, 118, 0, "10M Doc Index", "8 ms ANN + BM25");

    // Stage-1 Bi-Encoder Gate -> 5 Candidate Slabs
    d3.box(-95, 0, 0, 44, 110, 26, "blue", { topText: "Bi-Enc", label: "Top-50 Pool" });

    if (scIdx === 0) {
      d3.box(155, 0, 0, 74, 68, 46, "rose", { topText: "Reader LLM", label: "50 Noisy Chunks!", tag: ["Wrong #1 Policy!", "bad"] });
      d3.packet(-95, 0, 26, 155, 0, 46, "rose", "unreranked noise!", 0.2, 22);
      return;
    }

    // Center: Token-by-Token Cross-Attention Web ([Q1..Q3] x [D1..D4] glowing criss-cross!)
    const qToks = ["refund", "NOT", "valid"];
    const dToks = ["except", "after", "30d", "deny"];
    qToks.forEach((qt, qi) => {
      const qy = -52 + qi * 48;
      d3.box(-10, qy, 28, 36, 24, 14, "violet", { topText: qt, topFont: 8.5 });
      dToks.forEach((dt, di) => {
        const dy = -68 + di * 44;
        if (qi === 0) d3.box(78, dy, 28, 38, 24, 14, "amber", { topText: dt, topFont: 8.5 });
        const strong = (qi === 1 && (di === 0 || di === 3));
        d3.beam(-10, qy, 35, 78, dy, 35, strong ? "#10b981" : "#c4b5fd", strong ? 2.5 : 0.9, false, strong);
      });
    });
    d3.label(34, 120, 0, "Cross-Encoder Full Q↔D Attention", "50 pairs in 1 GPU batch (28 ms!)");

    // Right: Gold Top-5 Pedestal -> Reader LLM
    d3.box(185, 0, 0, 66, 62, 54, scIdx === 5 ? "amber" : "emerald", {
      topText: scIdx === 5 ? "Missed #140" : "Top-5 Gold",
      label: "Reader LLM (-85% $!)",
      sub: "36 ms total",
      tag: scIdx === 5 ? ["Stage-1 Recall Cap!", "bad"] : ["+18 nDCG@5 ✓", "good"]
    });
    d3.packet(-180, 0, 14, -95, 0, 26, "cyan", "Top-50", 0.0, 14);
    d3.packet(78, 0, 35, 185, 0, 54, "emerald", "Top-5 Gold!", 0.5, 18);
  },

  // ==========================================================================
  // ID 10 (Ch 6): RoPE Scaling — Three Concentric 3D Rotating Clock Dials
  // ==========================================================================
  10: function (d3, scIdx, now, prog) {
    const ood = scIdx === 0;
    const trap = scIdx === 5;
    d3.floor(265, 185, "ROTARY POSITION EMBEDDING (RoPE) MULTI-FREQUENCY 3D CLOCK DIALS");

    const cx = -20, cy = 5;
    // Outer (Slow low-freq), Middle (Mid-freq), Inner (Fast local syntax)
    const radii = [128, 84, 42];
    const speeds = [0.00045, 0.0016, 0.0052];
    const ringColors = [ood ? "#e11d48" : "#059669", "#7c3aed", "#0284c7"];
    const names = ["Slow Dim 62 (128k range)", "Mid Dim 32 (Paragraph)", "Fast Dim 0 (Local syntax)"];

    radii.forEach((r, idx) => {
      const z = 8 + idx * 18;
      d3.ring(cx, cy, z, r, ringColors[idx], { width: 2.4, fill: idx === 2 ? "rgba(2,132,199,0.08)" : "none" });
      // Two rotating hands (Query at pos m, Key at pos n -> relative angle m - n!)
      const angM = now * speeds[idx] * (ood && idx === 0 ? 3.2 : 1.0);
      const angN = angM - 0.65; // Constant relative phase offset (m - n)!
      const qx = cx + Math.cos(angM) * r, qy = cy + Math.sin(angM) * r;
      const kx = cx + Math.cos(angN) * r, ky = cy + Math.sin(angN) * r;
      d3.beam(cx, cy, z, qx, qy, z, ringColors[idx], 2.8, false, true);
      d3.beam(cx, cy, z, kx, ky, z, "#94a3b8", 1.8, true);
      d3.sphere(qx, qy, z, 6.5, idx === 0 ? (ood ? "rose" : "emerald") : (idx === 1 ? "violet" : "blue"), { noShadow: true, text: idx === 0 ? "q" : "" });
      d3.sphere(kx, ky, z, 5.0, "cyan", { noShadow: true });
    });

    d3.sphere(cx, cy, 44, 10, "indigo", { tag: ood ? ["m=12k > 4k OOD! 💥", "bad"] : (trap ? ["Missing √t scale!", "bad"] : ["q_mᵀ k_n = f(m−n)!", "good"]) });
    d3.label(cx, 150, 0, names[0] + " · " + names[2], "Inner fast hand untouched by YaRN!");

    // Right status pillar: YaRN / Base-500k wavelength controller
    d3.box(185, 0, 0, 68, 78, ood ? 28 : 56, ood ? "rose" : "emerald", {
      topText: ood ? "PPL 940!" : "YaRN 128k",
      label: ood ? "Unseen Quadrant" : "Base 500k + √t",
      sub: "0 extra params!"
    });
  },

  // ==========================================================================
  // ID 1 (Ch 7): KV Cache — Growing 8-Slot HBM Rack vs O(T²) Recompute
  // ==========================================================================
  1: function (d3, scIdx, now, prog) {
    const noCache = scIdx === 0;
    const fragTrap = scIdx === 5;
    d3.floor(265, 185, noCache ? "WITHOUT KV CACHE: RECOMPUTING ALL 1..t TOKENS EVERY STEP (O(T²)!)" : "WITH KV CACHE: 7 FROZEN HBM SLOTS + ONLY 1 NEW TOKEN COMPUTED!");

    const pulseStep = Math.floor((now / 650) % 7) + 1;
    // 8 Token KV Slots across the stage!
    for (let i = 0; i < 8; i++) {
      const x = -195 + i * 44;
      if (noCache) {
        const active = i <= pulseStep;
        d3.box(x, -20, 0, 34, 68, active ? 48 : 14, active ? "rose" : "amber", {
          topText: `T${i + 1}`,
          wireframe: !active
        });
        if (active) d3.beam(x, 65, 10, x, -20, 48, "#e11d48", 2.2, false, true);
      } else if (fragTrap) {
        const used = i < 3;
        d3.box(x, -20, 0, 34, 68, 42, used ? "emerald" : "rose", {
          wireframe: !used,
          topText: used ? `KV${i}` : "EMPTY"
        });
      } else {
        const isNewest = i === 7;
        d3.box(x, -25, 0, 35, 34, isNewest ? 54 : 36, isNewest ? "blue" : "emerald", {
          topText: isNewest ? "k_t!" : `K_${i + 1}`,
          topFont: 8.8
        });
        d3.box(x, 22, 0, 35, 34, isNewest ? 54 : 36, isNewest ? "violet" : "cyan", {
          topText: isNewest ? "v_t!" : `V_${i + 1}`,
          topFont: 8.8
        });
        // Single newest query q_t dotting with all cached K_1..K_t!
        if (!isNewest) {
          d3.beam(113, -85, 58, x, -25, 36, "#3b82f6", 1.3, true);
        }
      }
    }

    if (noCache) {
      d3.tag(-40, -20, 62, "Recomputes T1..T7 all over again! (38.4s)", "bad");
      d3.gpu(190, 20, "oom", "GPU Stalled", "99% redundant FLOPs");
    } else if (fragTrap) {
      d3.tag(-10, -20, 56, "72% Pre-Reserved Contiguous Slots Empty!", "bad");
      d3.gpu(190, 20, "oom", "HBM Full @ B=4", "Needs PagedAttn!");
    } else {
      d3.sphere(113, -85, 58, 12, "blue", { text: "q_t", tag: ["Only 1 token projected!", "good"] });
      d3.gpu(195, 5, "ok", "90 tok/s Decode", "GQA-8 + FP8 KV");
      d3.packet(113, -85, 58, 195, 5, 48, "emerald", "O(t) cached dot!", 0.2, 16);
      d3.label(-40, 88, 0, "Cached K_{1..t-1} & V_{1..t-1} in HBM (Read-Only)", "Never cache past Q!");
    }
  },

  // ==========================================================================
  // ID 11 (Ch 8): Attention Sink — 4 Pinned Gravity Wells + Eviction Cliff + Window
  // ==========================================================================
  11: function (d3, scIdx, now, prog) {
    const crashed = scIdx === 0;
    const forgotTrap = scIdx === 5;
    d3.floor(265, 185, "STREAMING LLM · 4 PINNED ATTENTION SINKS + EVICTED MIDDLE + ROLLING WINDOW");

    // Left: 4 Pinned Sink Pillars [0..3] (or dropped off in Scene 0!)
    for (let i = 0; i < 4; i++) {
      const x = -210 + i * 32;
      if (crashed && i === 0) {
        d3.box(x, -10, -35, 26, 36, 20, "rose", { wireframe: true, topText: "#0!" });
      } else {
        d3.box(x, -30, 0, 26, 44, i === 0 ? 64 : 44, "emerald", { topText: `S${i}`, topFont: 8.8 });
      }
    }
    d3.label(-162, 42, 0, crashed ? "Token #0 Evicted! 💥" : "Pinned Sinks [0..3]", crashed ? "PPL → 5,420!" : "Absorbs 54% 'no-op' Softmax");

    // Center Gap: Evicted Middle Tokens drifting down into oblivion!
    for (let i = 0; i < 3; i++) {
      const drop = ((now / 1500 + i * 0.33) % 1) * 32;
      d3.box(-52 + i * 28, 35, 18 - drop, 22, 22, 14, forgotTrap ? "rose" : "amber", {
        wireframe: true,
        opacity: 1 - drop / 38,
        topText: forgotTrap && i === 1 ? "Name!" : "..."
      });
    }
    d3.label(-24, 92, 0, "Evicted Middle", forgotTrap ? "Fact @ #50 Forgotten!" : "Safely Dropped (0 RAM)");

    // Right: Rolling Local Window + Active Query Head shooting Softmax arcs!
    for (let i = 0; i < 5; i++) {
      d3.box(52 + i * 32, -30, 0, 26, 42, 32, "cyan", { topText: `W${i}`, topFont: 8.5 });
    }
    d3.sphere(180, -30, 68, 13, crashed ? "rose" : "violet", {
      text: "Σ=1",
      tag: crashed ? ["No dump → Noise explosion!", "bad"] : (forgotTrap ? ["Fluent ≠ Recalls #50!", "warn"] : ["4M+ tok flat 1.2GB RAM ✓", "good"])
    });

    if (crashed) {
      for (let i = 0; i < 5; i++) d3.beam(180, -30, 68, 52 + i * 32, -30, 32, "#e11d48", 2.4, false, true);
    } else {
      // Thick emerald sink dump beam back to Token #0 + clean local beams!
      d3.packet(180, -30, 68, -210, -30, 64, "emerald", "54% Sink Dump", 0.1, 32);
      d3.packet(180, -30, 68, 148, -30, 32, "blue", "46% Local Context", 0.55, 14);
    }
  },

  // ==========================================================================
  // ID 5 (Ch 9): Prefix Caching — 3D Branching Radix KV Trie across 6 Requests
  // ==========================================================================
  5: function (d3, scIdx, now, prog) {
    const noCache = scIdx === 0;
    const busted = scIdx === 5;
    d3.floor(265, 185, "RADIX-TREE SHARED KV PREFIX CACHE (12,000 SHARED TOK → 6 USER LEAVES)");

    if (noCache) {
      // 5 duplicate expensive full-length red bars recomputing the exact same 12k prefix!
      for (let r = 0; r < 5; r++) {
        const y = -85 + r * 42;
        d3.box(-35, y, 0, 260, 24, 18, "rose", { topText: `Req #${r + 1}: Recomputes ALL 12,040 tok!`, topFont: 8.5 });
        d3.packet(-165, y, 18, 95, y, 18, "rose", "", r * 0.18, 8);
      }
      d3.gpu(195, 0, "oom", "2,100 ms TTFT!", "99.7% Duplicate Work");
      return;
    }

    const trunkCol = busted ? "rose" : "emerald";
    // Shared System Prompt Trunk (3 big connected blocks)
    d3.box(-195, 0, 0, 56, 46, 36, busted ? "rose" : "amber", {
      topText: busted ? "14:03:22!" : "Sys 4k",
      tag: busted ? ["Timestamp @ Line 1 → 0% HIT! 💥", "bad"] : ["Shared Root (Hit!)", "good"]
    });
    d3.box(-120, 0, 0, 56, 42, 32, trunkCol, { topText: "Tools 4k" });
    d3.box(-45, 0, 0, 56, 38, 28, trunkCol, { topText: "Docs 4k" });
    d3.beam(-195, 0, 20, -45, 0, 20, busted ? "#e11d48" : "#10b981", 3.5);

    // Two Mid-Branches (Multi-turn chat A & B) -> 6 User Suffix Leaves (only 40 tok computed!)
    const branches = [-65, 65];
    branches.forEach((by, bi) => {
      d3.box(45, by, 0, 48, 34, 24, busted ? "rose" : "cyan", { topText: `Turn ${bi + 1}` });
      d3.beam(-45, 0, 20, 45, by, 20, busted ? "#e11d48" : "#0ea5e9", 2.4);
      [-34, 0, 34].forEach((ly, li) => {
        const leafY = by + ly;
        d3.box(145, leafY, 0, 38, 22, 20, busted ? "rose" : "blue", { topText: "+40t", topFont: 8.2 });
        d3.beam(45, by, 16, 145, leafY, 16, "#6366f1", 1.6);
      });
    });

    if (!busted) {
      d3.packet(-195, 0, 36, 145, -65, 20, "emerald", "0ms KV Pointer Reuse!", 0.1, 22);
      d3.packet(45, 65, 24, 145, 99, 20, "blue", "42ms TTFT (-90% $!)", 0.55, 14);
    }
    d3.label(-80, 125, 0, busted ? "Causal Mask Invalidates Entire Downstream Tree!" : "RadixAttention: 99.7% Prefix Hit, Compute Only +40 Suffix Tokens");
  },

  // ==========================================================================
  // ID 17 (Ch 10): PagedAttention — Fragmented Slabs vs Virtual Page Switchboard
  // ==========================================================================
  17: function (d3, scIdx, now, prog) {
    const naive = scIdx === 0;
    const thrash = scIdx === 5;
    d3.floor(265, 185, naive ? "CONTIGUOUS KV RESERVATION: 75% INTERNAL FRAGMENTATION" : "PAGEDATTENTION VIRTUAL BLOCK TABLE + CONTINUOUS BATCHING");

    if (naive) {
      // 3 contiguous rows where 75% of blocks are empty dashed wireframes -> OOM!
      const reqCols = ["blue", "violet", "emerald"];
      for (let r = 0; r < 3; r++) {
        const filled = r === 0 ? 2 : (r === 1 ? 3 : 1);
        for (let c = 0; c < 8; c++) {
          const isUsed = c < filled;
          d3.box(-195 + c * 42, -65 + r * 62, 0, 34, 42, 26, isUsed ? reqCols[r] : "rose", {
            wireframe: !isUsed,
            topText: isUsed ? `R${r + 1}` : "WASTE",
            topFont: 8
          });
        }
      }
      d3.gpu(190, 0, "oom", "Batch Capped @ 3!", "75% HBM Wasted Zeros");
      return;
    }

    // Left: Logical Continuous Batch Requests (R1..R4) + Central Page Table Router
    const reqs = [
      { lbl: "Req A (CoW)", col: "emerald", y: -80 },
      { lbl: "Req B (CoW)", col: "cyan",    y: -26 },
      { lbl: "Req C (Code)", col: "violet", y: 28 },
      { lbl: "Req D (New!)", col: "blue",   y: 82 }
    ];
    reqs.forEach((rq, idx) => {
      d3.box(-195, rq.y, 0, 62, 34, 22, rq.col, { topText: rq.lbl, topFont: 8.3 });
      d3.beam(-164, rq.y, 14, -65, 0, 28, "#94a3b8", 1.5);
    });

    d3.box(-65, 0, 0, 56, 74, 42, "indigo", {
      topText: "PageTbl",
      label: "16-Tok Block Map",
      tag: thrash ? ["0 Free Pages → Preempt!", "bad"] : ["<3.8% Waste · 9× QPS!", "good"]
    });

    // Right: 4x4 Physical HBM Page Grid — 95% densely packed non-contiguously!
    const pageOwner = [
      "emerald", "violet", "emerald", "blue",
      "violet",  "emerald","cyan",    "violet",
      "blue",    "cyan",   "emerald", "amber",
      "violet",  "blue",   "cyan",    thrash ? "rose" : "emerald"
    ];
    for (let i = 0; i < 16; i++) {
      const r = Math.floor(i / 4), c = i % 4;
      const px = 55 + c * 44, py = -72 + r * 48;
      const isShared = i === 0 || i === 2;
      d3.box(px, py, 0, 36, 36, isShared ? 34 : 22, thrash ? "rose" : pageOwner[i], {
        topText: isShared ? "CoW×2" : `P${i}`,
        topFont: 8
      });
    }
    d3.packet(-65, 0, 42, 143, -24, 24, thrash ? "rose" : "emerald", thrash ? "Preempt Req #64!" : "Scattered Physical Pages", 0.2, 22);
  },

  // ==========================================================================
  // ID 27 (Ch 11): DeepSeek MLA & NSA — 12 MHA Pillars → 1 Tiny Latent Orb + 3 Rails
  // ==========================================================================
  27: function (d3, scIdx, now, prog) {
    d3.floor(265, 185, "DEEPSEEK MLA (93% KV SHRINK + MATRIX ABSORPTION) & NSA 3-BRANCH SPARSITY");
    const unabsorbedTrap = scIdx === 5;

    // Left: 10 Tall Standard MHA Head Pillars compressed into 1 Tiny 512-d Latent Orb!
    for (let i = 0; i < 8; i++) {
      const py = -98 + i * 28;
      d3.box(-200, py, 0, 26, 20, scIdx === 0 ? 62 : 28, scIdx === 0 ? "rose" : "blue", { topFont: 7.5 });
      if (scIdx > 0) d3.beam(-187, py, 18, -70, -10, 38, "#10b981", 1.2);
    }
    d3.label(-200, 132, 0, "128 Heads (h_t)", scIdx === 0 ? "32,768 KV floats/tok!" : "Down-project W_DKV");

    if (scIdx === 0) {
      d3.gpu(120, 0, "oom", "671B @ 128k OOM!", "Bloated MHA KV + O(N²)");
      return;
    }

    // Center: Tiny 512-d Joint Latent Orb + 64-d Decoupled RoPE Ring!
    d3.sphere(-70, -10, 38, 17, unabsorbedTrap ? "rose" : "emerald", {
      text: "512d",
      label: "c_t^KV Latent Cache",
      sub: "Only 576 floats (-93.3%!)",
      tag: unabsorbedTrap ? ["Unpacked 32k = Slow! 💥", "bad"] : ["Absorbed (qᵀ W_UK)·c_KV!", "good"]
    });
    d3.ring(-70, -10, 38, 30, "#7c3aed", { width: 2.2 });
    d3.tag(-70, -52, 62, "+64d RoPE k_t^R", "info");

    // Right: NSA 3 Hardware-Aligned Sparse Attention Rails feeding Tensor Cores!
    const rails = [
      { y: -68, col: "cyan",    txt: "1. Coarse Compressed" },
      { y: 0,   col: "emerald", txt: "2. Top-k 64-Tok Blocks" },
      { y: 68,  col: "violet",  txt: "3. Local Sliding Win" }
    ];
    rails.forEach((rl, ri) => {
      d3.box(65, rl.y, 0, 92, 32, 22, rl.col, { topText: rl.txt, topFont: 8.2 });
      d3.packet(-70, -10, 38, 65, rl.y, 22, rl.col, "", ri * 0.3, 14);
      d3.beam(111, rl.y, 16, 192, 0, 36, "#10b981", 1.8);
    });
    d3.gpu(195, 0, unabsorbedTrap ? "busy" : "ok", "FlashMLA + NSA", "11.6× Faster @ 64k!");
  },

  // ==========================================================================
  // ID 18 (Ch 12): FlashAttention — 80GB HBM vs 20MB SRAM + Sweeping Tile on N×N
  // ==========================================================================
  18: function (d3, scIdx, now, prog) {
    const naive = scIdx === 0 || scIdx === 5;
    d3.floor(265, 185, naive ? "NAIVE ATTENTION: MATERIALIZES GIANT N×N MATRIX IN SLOW OFF-CHIP HBM!" : "FLASHATTENTION: TILED IN 19 TB/s ON-CHIP SRAM + ONLINE SOFTMAX (0 N×N WRITES!)");

    // Left: Huge Slow Off-Chip HBM Warehouse (80 GB)
    d3.box(-195, 0, 0, 66, 130, 56, naive ? "rose" : "amber", {
      topText: "80GB HBM",
      label: "Off-Chip (3.3 TB/s)",
      sub: naive ? "Writes 8.6GB S & P!" : "Reads Q,K,V once!"
    });

    // Center: 5x5 N x N Attention Matrix Grid (Upper-Right Causal Triangle Masked!)
    const activeTile = Math.floor((now / 650) % 6);
    const causalPairs = [[0,0],[1,0],[1,1],[2,0],[2,1],[2,2],[3,1],[3,2],[3,3],[4,2],[4,3],[4,4]];
    const [actR, actC] = causalPairs[Math.floor((now / 480) % causalPairs.length)];

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const masked = c > r;
        const isCur = !naive && r === actR && c === actC;
        const gx = -72 + c * 32, gy = -64 + r * 32;
        if (naive) {
          d3.box(gx, gy, 0, 26, 26, 22, "rose", { topText: "N²", topFont: 7.5 });
        } else if (masked) {
          d3.box(gx, gy, 0, 26, 26, 4, "cyan", { wireframe: true, opacity: 0.32, topText: "skip", topFont: 7 });
        } else {
          d3.box(gx, gy, isCur ? 14 : 0, 26, 26, isCur ? 24 : 8, isCur ? "emerald" : "blue", {
            topText: isCur ? "SRAM!" : ""
          });
        }
      }
    }
    d3.label(-8, 118, 0, naive ? "Materialized O(N²) Matrix → OOM!" : "Causal Upper-Right Skipped (1.7× Free Win!)");

    if (!naive) {
      // Right: Blazing On-Chip SRAM Island + Online Softmax (m_i, l_i) Rescaler!
      d3.box(165, -35, 0, 74, 58, 38, "emerald", {
        topText: "20MB SRAM",
        label: "On-Chip 19 TB/s!",
        tag: ["Exact O(N) Memory ✓", "good"]
      });
      d3.sphere(165, 58, 28, 15, "violet", { text: "e^Δm", label: "Online Softmax (m, ℓ)" });
      d3.packet(-162, 0, 38, 165, -35, 38, "emerald", "128×128 tile", 0.15, 24);
    } else {
      d3.gpu(175, 0, "oom", scIdx === 5 ? "Dense Mask OOM!" : "82% HBM Wait!", "Unfused Round-Trips");
      d3.packet(-162, 0, 38, -8, 0, 22, "rose", "8.6 GB HBM R/W!", 0.2, 20);
    }
  },

  // ==========================================================================
  // ID 14 (Ch 13): Ring Attention — 6 GPUs in a True 3D Hexagonal Ring Passing KV!
  // ==========================================================================
  14: function (d3, scIdx, now, prog) {
    d3.floor(265, 185, "6-GPU HEXAGONAL SEQUENCE-PARALLEL RING (1M–10M TOKEN CONTEXT)");
    if (scIdx === 0) {
      d3.gpu(0, 0, "oom", "Single 80GB GPU", "1,000,000 Tokens = 320 GB OOM!");
      d3.ring(0, 0, 12, 115, "#e11d48", { dashed: true });
      d3.tag(0, 0, 88, "Needs Multi-GPU Sequence Sharding!", "bad");
      return;
    }

    const decodeTrap = scIdx === 5;
    const R = 122;
    const gpus = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      gpus.push({ x: Math.cos(a) * R * 1.25, y: Math.sin(a) * R * 0.88, idx: i });
    }
    d3.ring(0, 0, 14, 115, decodeTrap ? "#e11d48" : "#10b981", { dashed: true, width: 2 });

    gpus.forEach((g, i) => {
      const next = gpus[(i + 1) % 6];
      d3.box(g.x, g.y, 0, 44, 44, 48, "slate", { topText: `GPU ${i}`, label: scIdx === 3 ? `ZigZag ${i}` : `Q_${i} pinned` });
      // Stationary Query crystal perched on each GPU
      d3.sphere(g.x, g.y, 60, 7.5, "blue", { noShadow: true, text: "Q" });
      // Circulating KV block hopping clockwise along every segment simultaneously!
      d3.beam(g.x, g.y, 24, next.x, next.y, 24, decodeTrap ? "#fda4af" : "#34d399", 2.2);
      d3.packet(g.x, g.y, 28, next.x, next.y, 28, decodeTrap ? "rose" : "emerald", i % 2 === 0 ? (decodeTrap ? "50GB KV?!" : `KV_${i}→`) : "", 0.0, 12);
    });

    d3.sphere(0, 0, 32, 18, decodeTrap ? "rose" : "violet", {
      text: "1M+",
      label: decodeTrap ? "Decode: Broadcast q_t!" : "Compute || Network!",
      tag: decodeTrap ? ["Don't ring-ship KV @ q=1!", "bad"] : ["0ms Hidden Overlap ✓", "good"]
    });
  },

  // ==========================================================================
  // ID 28 (Ch 14): Titans & Engram — 3-Tier Brain (Attention + Growing MLP + O(1) Grid)
  // ==========================================================================
  28: function (d3, scIdx, now, prog) {
    const leakTrap = scIdx === 5;
    d3.floor(265, 185, "3-TIER MEMORY: WORKING ATTENTION · TITANS FAST-WEIGHTS · ENGRAM O(1) DRAM");

    // Tier 1 (Front-Left): Short-Term Working Window
    d3.platform(-175, 45, 115, 95, "rgba(2,132,199,0.08)", "#38bdf8", "1. WORKING ATTN");
    for (let i = 0; i < 3; i++) d3.box(-205 + i * 30, 48, 0, 24, 34, 24, "blue", { topText: `w${i}` });

    // Tier 2 (Center): Google Titans 3x3 Neural Memory MLP whose weights GROW live on surprise!
    d3.platform(-15, -25, 148, 125, "rgba(124,58,237,0.09)", "#a78bfa", "2. TITANS FAST-WEIGHT MLP (M_t)");
    const surpriseWave = 0.5 + 0.5 * Math.sin(now / 380);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const isHot = (r === 1 && c === 1) || (r === 0 && c === 2);
        const h = isHot ? (26 + surpriseWave * 42) : 16;
        d3.box(-55 + c * 40, -62 + r * 38, 0, 28, 28, h, leakTrap ? "rose" : (isHot ? "violet" : "indigo"), {
          topText: isHot ? "ΔM!" : "M"
        });
      }
    }
    d3.tag(-15, -25, 76, leakTrap ? ["Shared M_t Leaks Tenant PIN! 💥", "bad"] : ["Surprise = ||∇ℓ|| Updates M_t Live!", "good"]);

    // Tier 3 (Right): DeepSeek Engram 100B Host-DRAM O(1) Hash Lookup Table!
    if (scIdx >= 2) {
      d3.platform(165, 15, 138, 145, "rgba(16,185,129,0.09)", "#34d399", "3. ENGRAM O(1) DRAM");
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          const hit = (r === 1 && c === 1) || (r === 2 && c === 2);
          d3.box(125 + c * 38, -38 + r * 34, 0, 30, 26, hit ? 34 : 12, hit ? "emerald" : "cyan", {
            topText: hit ? "O(1)" : "#"
          });
        }
      }
      d3.packet(163, -4, 34, -15, -25, 45, "emerald", "PCIe Prefetch Fact", 0.35, 22);
    }
    d3.packet(-175, 48, 24, -15, -25, 52, leakTrap ? "rose" : "violet", "Surprise Spike!", 0.05, 24);
  },

  // ==========================================================================
  // ID 12 (Ch 15): Mixture of Experts — 10-Expert Semi-Circle Arena + Loss-Free Router
  // ==========================================================================
  12: function (d3, scIdx, now, prog) {
    const dense = scIdx === 0;
    const dropTrap = scIdx === 5;
    d3.floor(265, 185, dense ? "DENSE 671B: ALL 100% TOWERS FIRE ON EVERY SINGLE TOKEN!" : "SPARSE MoE ARENA: 1 SHARED EXPERT + ONLY TOP-2 OF 10 ROUTED EXPERTS FIRE!");

    // Left: Incoming Token + Top-K Router Prism (with Loss-Free Bias b_i!)
    d3.box(-185, 0, 0, 56, 56, 38, "amber", {
      topText: "Router",
      label: scIdx === 2 ? "TopK(s_i + b_i)" : "Gating W_g · x",
      sub: "FP32 precision"
    });
    // Always-On Emerald Shared Expert in the center!
    if (!dense) {
      d3.box(-65, 0, 0, 48, 48, 42, "emerald", { topText: "Shared", label: "Always Active", sub: "common syntax" });
      d3.beam(-157, 0, 22, -65, 0, 24, "#10b981", 2.4);
    }

    // Semi-circular Amphitheater of 10 Routed Specialist Experts!
    const pairIdx = Math.floor((now / 1400) % 5);
    const activeA = pairIdx * 2, activeB = (pairIdx * 2 + 3) % 10;

    for (let i = 0; i < 10; i++) {
      const ang = -1.28 + (i / 9) * 2.56;
      const ex = 35 + Math.cos(ang) * 145;
      const ey = Math.sin(ang) * 132;
      const isAct = dense || (dropTrap ? i === 4 : (i === activeA || i === activeB));
      d3.box(ex, ey, 0, 34, 34, isAct ? 56 : 20, dense ? "rose" : (dropTrap && i === 4 ? "rose" : (isAct ? "violet" : "cyan")), {
        wireframe: !isAct,
        opacity: isAct ? 1 : 0.48,
        topText: `E${i + 1}`,
        topFont: 8.5
      });
      if (isAct) {
        d3.beam(-157, 0, 24, ex, ey, 42, dense ? "#e11d48" : "#7c3aed", 2.2, false, true);
      }
    }

    if (!dense) {
      d3.packet(-185, 0, 38, 35 + Math.cos(-1.28 + (activeA / 9) * 2.56) * 145, Math.sin(-1.28 + (activeA / 9) * 2.56) * 132, 56, dropTrap ? "rose" : "violet", dropTrap ? "CF<1 Token Dropped!" : "37B Active / 671B RAM!", 0.1, 22);
    } else {
      d3.tag(80, 0, 74, "All 671B Weights Multiply 'the'! (18× Slow)", "bad");
    }
  },

  // ==========================================================================
  // ID 31 (Ch 16): Muon & mHC — Singular-Value Equalizer Bars + 4-Lane Sinkhorn Highway
  // ==========================================================================
  31: function (d3, scIdx, now, prog) {
    const skewed = scIdx === 0;
    const divergeTrap = scIdx === 5;
    d3.floor(265, 185, "MUON NEWTON–SCHULZ SPECTRUM EQUALIZER (σ→1) + 4-STREAM SINKHORN mHC");

    // Left Platform: 4 Singular Value Pillars [σ_1, σ_2, σ_3, σ_4]
    d3.platform(-125, 0, 185, 155, "rgba(16,185,129,0.07)", "#34d399", "MUON 2D SPECTRUM (U·Vᵀ)");
    const rawSig = [78, 28, 10, 5];
    const eqFrac = skewed ? 0 : (divergeTrap ? 1.35 : (0.75 + 0.25 * Math.sin(now / 600)));
    const targetH = 54;

    rawSig.forEach((s0, i) => {
      const h = skewed ? s0 : (divergeTrap ? (i === 0 ? 105 : 8) : (s0 + (targetH - s0) * Math.min(1, eqFrac + 0.2)));
      const x = -185 + i * 40;
      d3.box(x, 10, 0, 28, 34, h, skewed ? (i === 0 ? "amber" : "rose") : (divergeTrap ? "rose" : "emerald"), {
        topText: `σ${i + 1}`,
        topFont: 8.5
      });
    });
    // Target σ = 1.0 green reference plane!
    d3.planeZ(-125, 10, targetH, 175, 52, "rgba(16,185,129,0.18)", "#059669", "σ = 1.00 Equal Speed!");
    d3.label(-125, 98, 0, skewed ? "AdamW: 1 Loud Dir Drowns Rare Skills!" : "Muon: 5 BF16 NS Steps · -50% State RAM!");

    // Right Platform: 4-Lane Parallel Residual Highway (mHC Doubly-Stochastic Sinkhorn!)
    d3.platform(115, 0, 210, 155, "rgba(124,58,237,0.07)", "#a78bfa", "4-LANE SINKHORN mHC RESIDUAL");
    for (let lane = 0; lane < 4; lane++) {
      const ly = -54 + lane * 36;
      d3.beam(25, ly, 18, 205, ly, 18, skewed ? "#e11d48" : "#7c3aed", 3.0);
      d3.box(32, ly, 6, 22, 20, 18, "violet", { topText: `L${lane + 1}`, topFont: 7.8 });
      d3.box(198, ly, 6, 22, 20, skewed ? (lane * 18 + 20) : 18, skewed ? "rose" : "emerald", { topText: skewed ? "💥" : "1.0", topFont: 8 });
      // Doubly-stochastic Sinkhorn 4x4 mixing bridges in the middle!
      const nextY = -54 + ((lane + 1) % 4) * 36;
      d3.beam(90, ly, 18, 145, nextY, 18, skewed ? "#fda4af" : "#10b981", 1.6, false, !skewed);
      if (!skewed && !divergeTrap) d3.packet(32, ly, 18, 198, ly, 18, lane % 2 === 0 ? "emerald" : "violet", "", lane * 0.25, 6);
    }
    d3.tag(115, -54, 48, skewed ? ["Unconstrained HC: 71,750× Blowup!", "bad"] : ["Sinkhorn Rows=Cols=1.0 ✓", "good"]);
  },

  // ==========================================================================
  // ID 19 (Ch 17): Quantization (AWQ / FP8) — 12-Channel Outlier Spike + Scale Collar
  // ==========================================================================
  19: function (d3, scIdx, now, prog) {
    const naive = scIdx === 0;
    const unfusedTrap = scIdx === 5;
    d3.floor(265, 185, "ACTIVATION OUTLIER SKYLINE (±96 SPIKE!) & AWQ / FP8 SCALING");

    // Left/Center: 10 Activation Channels — 9 normal small bars + Channel #4 Towering Outlier!
    for (let i = 0; i < 10; i++) {
      const isOutlier = i === 4;
      const x = -205 + i * 30;
      const h = isOutlier ? 92 : (naive ? 4 : 22);
      d3.box(x, 15, 0, 22, 32, h, isOutlier ? (naive ? "rose" : "amber") : (naive ? "rose" : "blue"), {
        topText: isOutlier ? "+96!" : (naive ? "0!" : `x${i}`),
        topFont: 8
      });
      if (isOutlier && !naive) {
        // AWQ Protective Golden Collar scaling salient weight column!
        d3.ring(x, 15, 65, 22, "#10b981", { width: 2.8 });
        d3.tag(x, 15, 102, "AWQ: (X/s)·(s·W)!", "good");
      }
    }
    if (naive) {
      d3.tag(-85, 15, 104, "1 Outlier Stretches Grid → 99% Round to 0! 💥", "bad");
    }
    d3.label(-70, 88, 0, "0.5% Emergent Outlier Channels", naive ? "Naive INT4 Collapses PPL → 48.9" : "Fused 1/s into RMSNorm (0 ms cost!)");

    // Right: Compact Uniform INT4 (Marlin) / Native FP8 GPU Execution!
    d3.box(165, -42, 0, 74, 52, 36, unfusedTrap ? "rose" : "emerald", {
      topText: scIdx === 2 ? "FP8 E4M3" : "W4A16 AWQ",
      label: "39 GB (Fits 1 GPU!)"
    });
    d3.gpu(175, 48, unfusedTrap ? "busy" : "ok", unfusedTrap ? "Unfused Slow!" : "84 tok/s (2.7×!)", unfusedTrap ? "Missing Marlin kernel" : "Marlin / FP8 TensorCore");
    d3.packet(-55, 15, 30, 165, -42, 36, unfusedTrap ? "rose" : "emerald", unfusedTrap ? "slow dequant" : "4× less HBM read!", 0.2, 20);
  },

  // ==========================================================================
  // ID 9 (Ch 18): Speculative Decoding — 5 Draft Stepping-Stones + 1 Giant 70B Stamp
  // ==========================================================================
  9: function (d3, scIdx, now, prog) {
    const serial = scIdx === 0;
    const highBatchTrap = scIdx === 5;
    d3.floor(265, 185, serial ? "SERIAL 70B DECODING: 5 FULL 70GB WEIGHT READS FOR 5 TOKENS!" : "LOSSLESS SPECULATIVE DECODING: 5 FAST DRAFTS + 1 PARALLEL 70B VERIFY PASS!");

    if (serial) {
      for (let i = 0; i < 5; i++) {
        d3.box(-175 + i * 72, 0, 0, 54, 58, 52, "rose", { topText: "70GB!", label: `Step ${i + 1}`, sub: "22 ms" });
        if (i < 4) d3.packet(-175 + i * 72, 0, 52, -175 + (i + 1) * 72, 0, 52, "rose", "", i * 0.2, 14);
      }
      d3.tag(0, 0, 74, "5 × 22 ms = 110 ms (Tensor Cores 95% Idle!)", "bad");
      return;
    }

    // Nimble Draft / MTP Speedboat on Left
    d3.box(-205, 25, 0, 52, 46, 24, "cyan", { topText: "EAGLE/MTP", label: "Tiny Drafter", sub: "1.5 ms/tok" });

    // 5 Drafted Stepping-Stones + 1 Bonus Token #6!
    const labels = ["def", "add", "(a,", "b):", "pass", "return"];
    for (let i = 0; i < 6; i++) {
      const x = -115 + i * 52;
      const isRejected = i === 4 && scIdx === 2;
      const isBonus = i === 5;
      const col = highBatchTrap ? "rose" : (isRejected ? "amber" : (isBonus ? "violet" : "emerald"));
      d3.box(x, 25, 0, 40, 40, isBonus ? 34 : 24, col, {
        topText: isRejected ? "fix!" : labels[i],
        topFont: 8.5
      });
    }

    // Giant Parallel 70B Verifier Bridge spanning ALL 5 draft tokens at once!
    d3.box(15, -62, 0, 265, 52, 48, highBatchTrap ? "rose" : "violet", {
      topText: "70B Target Model — ONE Single Parallel Pass (22 ms)!",
      topFont: 9.2,
      tag: highBatchTrap ? ["Batch=128 Compute-Bound Stall!", "bad"] : ["100% Exact Target Distribution · 2.8× Speed ✓", "good"]
    });
    for (let i = 0; i < 5; i++) {
      d3.beam(-115 + i * 52, 25, 24, -90 + i * 52, -62, 36, "#10b981", 2.0, false, true);
    }
    d3.packet(-205, 25, 24, 93, 25, 24, "cyan", "5 fast guesses", 0.05, 16);
    d3.packet(15, -62, 48, 145, 25, 34, "emerald", "+1 Free Bonus Tok!", 0.55, 18);
  },

  // ==========================================================================
  // ID 15 (Ch 19): Medusa Heads — 4 Hydra Heads Projecting a 3D Candidate Tree
  // ==========================================================================
  15: function (d3, scIdx, now, prog) {
    const ropeBug = scIdx === 5;
    d3.floor(265, 185, "SELF-DRAFTING MEDUSA HEADS & 64-NODE ANCESTOR TREE ATTENTION");

    // Left: Single Frozen LLM Trunk + 4 Crowned Medusa Heads on top!
    d3.box(-185, 0, 0, 68, 76, 46, "violet", { topText: "LLM Trunk", label: "Single Model!", sub: "shared h_t" });
    [-36, -12, 12, 36].forEach((hy, k) => {
      d3.box(-128, hy, 22, 26, 18, 22, "amber", { topText: `H${k + 1}`, topFont: 8 });
    });

    if (scIdx === 0) {
      d3.gpu(120, 0, "oom", "Separate 0.5B Draft", "Awkward TP=8 + Dual KV!");
      return;
    }

    // Center-Right: True 3D Branching Candidate Tree (Root -> 3 L1 -> 6 L2 -> 3 L3)
    const root = [-55, 0, 32];
    d3.sphere(root[0], root[1], root[2], 10, "emerald", { text: "t+1" });
    d3.beam(-128, 0, 32, root[0], root[1], root[2], "#10b981", 2.6);

    const lvl1 = [[25, -72, 44, false], [25, 0, 44, true], [25, 72, 44, false]];
    lvl1.forEach(([x, y, z, win], i) => {
      d3.beam(root[0], root[1], root[2], x, y, z, win ? "#10b981" : "#cbd5e1", win ? 2.8 : 1.3);
      d3.sphere(x, y, z, win ? 10 : 7.5, ropeBug ? "rose" : (win ? "emerald" : "cyan"), { text: ropeBug ? `p${i + 5}` : "t+2" });

      [-26, 26].forEach((dy, j) => {
        const x2 = 115, y2 = y + dy, z2 = 34;
        const win2 = win && j === 0;
        d3.beam(x, y, z, x2, y2, z2, win2 ? "#10b981" : "#cbd5e1", win2 ? 2.8 : 1.1);
        d3.sphere(x2, y2, z2, win2 ? 10 : 6.5, ropeBug ? "rose" : (win2 ? "emerald" : "blue"), { text: win2 ? "t+3" : "" });
        if (win2) {
          d3.beam(x2, y2, z2, 198, y2, 34, "#10b981", 3.0, false, true);
          d3.sphere(198, y2, 34, 12, "emerald", {
            text: "t+4✓",
            tag: ropeBug ? ["Linear RoPE Corrupts Siblings! 💥", "bad"] : ["4-Token Branch Verified in 1 Pass!", "good"]
          });
        }
      });
    });
    d3.label(65, 132, 0, "2D Ancestor-Only Tree Mask (Siblings Never Pollute Each Other!)");
  },

  // ==========================================================================
  // ID 29 (Ch 20): Diffusion LLMs — 4×4 Parallel Unmasking Grid vs 1-by-1 AR Snail
  // ==========================================================================
  29: function (d3, scIdx, now, prog) {
    const chimeraTrap = scIdx === 5;
    d3.floor(265, 185, "PARALLEL MASKED DIFFUSION LLM (1,100–2,000 tok/s) vs SERIAL AUTOREGRESSIVE");

    // Back-Left Thin Strip: Slow 1-by-1 Autoregressive Typewriter Snail!
    d3.platform(-5, -132, 430, 42, "rgba(244,63,94,0.07)", "#fda4af", "AUTOREGRESSIVE (1 TOKEN PER PASS — SLOW!)");
    const arStep = Math.floor((now / 900) % 4);
    for (let i = 0; i < 10; i++) {
      d3.box(-175 + i * 38, -132, 0, 30, 22, 12, i <= arStep ? "amber" : "slate", {
        wireframe: i > arStep,
        opacity: i <= arStep ? 0.9 : 0.25,
        topFont: 7.5,
        topText: i <= arStep ? `t${i + 1}` : "..."
      });
    }

    // Foreground Main Stage: 4x4 Parallel Diffusion Canvas (16 Code Tokens Materializing Together!)
    const codeGrid = [
      ["def",  "fib",  "(n)",  ":"],
      ["if",   "n<2",  ":",    "return"],
      ["a,b",  "=",    "0,1",  "loop"],
      ["return","a+b", "#ok",  "<EOS>"]
    ];
    // Wave thresholds: Wave 1 (structural anchors), Wave 2 (vars), Wave 3 (details)
    const waveOrder = [
      [1, 2, 1, 1],
      [1, 2, 1, 1],
      [2, 1, 3, 3],
      [1, 3, 3, 2]
    ];
    const cycleWave = scIdx === 0 ? 0 : (chimeraTrap ? 4 : (Math.floor((now / 950) % 4)));

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const wx = -135 + c * 68;
        const wy = -45 + r * 46;
        const wNeeded = waveOrder[r][c];
        const unmasked = chimeraTrap || cycleWave >= wNeeded;
        const justLocked = !chimeraTrap && cycleWave === wNeeded;
        const isChimeraCell = chimeraTrap && r === 1 && (c === 1 || c === 2);

        d3.box(wx, wy, justLocked ? 10 : 0, 54, 34, unmasked ? 24 : 12,
          isChimeraCell ? "rose" : (unmasked ? (wNeeded === 1 ? "emerald" : "blue") : "amber"), {
            wireframe: !unmasked,
            topText: isChimeraCell ? (c === 1 ? "\"San\"" : "\"Angeles\"") : (unmasked ? codeGrid[r][c] : "[MASK]"),
            topFont: 8.6
          });
      }
    }

    // Bidirectional Attention Halo Ring hovering above the entire 4x4 canvas!
    d3.ring(-33, 24, 48, 125, chimeraTrap ? "#e11d48" : "#7c3aed", { dashed: true, width: 2 });
    d3.tag(-33, 24, 62, chimeraTrap ? ["1-Step Jump Clash: 'San Angeles'! 💥", "bad"] : [`Pass ${cycleWave}/3 · Bidirectional 1,500 tok/s!`, "good"]);
    d3.gpu(205, 24, "ok", "Mat×Mat Saturated", "Block Diffusion KV ✓");
  }

});
