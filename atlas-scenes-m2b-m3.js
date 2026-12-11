// ============================================================================
// 3D ISOMETRIC ANIMATED 7-SCENE STORYBOARDS — MODULE 2 (PART B) & MODULE 3
// Covers Concept IDs: 27, 18, 14, 28 (M2-B: Ch 11–14) & 12, 31, 19, 9, 15, 29 (M3: Ch 15–20)
// ============================================================================

window.ATLAS_SCENES = window.ATLAS_SCENES || {};

(function () {
  function sc(stepLabel, badge, headline, kpis, visible, links, packets, tags, paragraphs, callout, changes, extra) {
    return Object.assign({
      stepLabel, badge, headline, kpis, visible, links, packets, tags,
      captions: paragraphs, paragraphs, callout, changes
    }, extra || {});
  }

  Object.assign(window.ATLAS_SCENES, {

    // ========================================================================
    // ID 27 (Ch 11): Multi-Head Latent Attention (MLA) & Native Sparse Attention (NSA)
    // ========================================================================
    27: {
      zoneTitle: "DEEPSEEK MLA LATENT KV COMPRESSION & NSA SPARSE KERNELS",
      entities: [
        { id: "hid",   kind: "tensor",  x: -185, y: -40, color: "blue",    label: "Hidden State h_t",  sub: "d_model = 7,168" },
        { id: "lat",   kind: "memory",  x: -55,  y: -55, color: "emerald", label: "Latent KV c_t^KV",  sub: "512-d + 64-d RoPE (-93%!)" },
        { id: "abs",   kind: "router",  x: 55,   y: 55,  color: "violet",  label: "Matrix Absorption", sub: "W_UQ · W_UKᵀ fused in Q!" },
        { id: "nsa",   kind: "gpu",     x: 175,  y: -25, color: "slate",   label: "NSA Sparse Core",   sub: "Coarse + Top-k + Local (11×)" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "671B MoE at 128k context: standard KV cache demands giant HBM!",
          [["MHA KV / TOK", "128 heads × 128d", "bad"], ["GQA COMPROMISE", "Drops head rank!", "warn"], ["128K PREFILL", "O(N²) FLOP wall", "bad"], ["GOAL", "Shrink KV + Beat MHA", ""]],
          ["hid", "nsa"], [["hid", "nsa", "bad"]],
          [{ from: "hid", to: "nsa", label: "32,768 KV floats / token!", color: "rose", stream: "bloated MHA KV" }],
          { hid: ["128 heads", "info"], nsa: ["HBM + FLOP wall!", "bad"] },
          ["In a massive 671B model like `DeepSeek-V3`, standard Multi-Head Attention (`MHA`) caches `128 heads × 2 × 128 = 32,768` floats per token per layer, while aggressive `GQA/MQA` sacrifices expressive per-head rank.", "Even worse, at `64k–128k` tokens, dense `O(N^2)` attention FLOPs choke both prefill and RL rollout training!"],
          { label: "KEY IDEA", text: "DeepSeek solved KV memory with **MLA** (joint low-rank latent cache) and `O(N^2)` compute with **NSA** (hardware-aligned trainable sparse attention)." },
          ["! MHA blows up KV memory; MQA loses head expressivity", "! Post-hoc sparse attention degrades when not trained end-to-end"],
          { overrides: { nsa: { status: "oom", sub: "KV + O(N²) wall!" } } }
        ),
        sc("2 The idea", "IDEA", "MLA caches ONE tiny 512-d joint latent vector instead of 128 K & V heads!",
          [["CACHED VECTOR", "c_t^KV (512-d)", "good"], ["DECOUPLED ROPE", "k_t^R (64-d)", "good"], ["KV REDUCTION", "-93.3% vs MHA!", "good"], ["QUALITY", "Beats full MHA!", "good"]],
          ["hid", "lat", "nsa"], [["hid", "lat", "good"], ["lat", "nsa", "good"]],
          [{ from: "hid", to: "lat", label: "down-project W_DKV", color: "emerald", stream: "latent compress" }, { from: "lat", to: "nsa", label: "576 floats total!", color: "blue", stream: "tiny cache" }],
          { lat: ["576 floats vs 32,768!", "good"], nsa: ["Smaller than MQA!", "good"] },
          ["Instead of caching separate Key and Value tensors across dozens of heads, **Multi-Head Latent Attention (`MLA`)** projects hidden state `h_t` down into a **single shared `512-d` latent vector `c_t^KV`** plus a tiny **`64-d` decoupled RoPE key `k_t^R`**!", "That shrinks KV cache by **93.3%**—while every head reconstructs its own rich, distinct K and V subspaces!"],
          { tone: "tip", label: "WHY DECOUPLED ROPE?", text: "If non-commutative RoPE `R_m` sat between `W_UK` and `c_t^KV`, we couldn't merge `W_UQ^T W_UK` during decode! Splitting off a `64-d` RoPE slice unlocks Matrix Absorption!" },
          ["+ 93.3% smaller KV cache than MHA", "+ Higher perplexity/reasoning quality than GQA AND MHA!"],
          { note: { title: "DEEPSEEK-V3 KV FOOTPRINT", lines: ["MHA (128 heads) : 32,768 floats", "GQA-8           :  2,048 floats", "MLA (512 + 64)  :    576 floats!"] } }
        ),
        sc("3 How it works", "FLOW", "Matrix Absorption: never materialize unpacked K/V tensors during decode!",
          [["NAIVE UNPACK", "Expand 512 → 32k ✗", "bad"], ["ABSORPTION", "(qᵀ W_UK) · c_t^KV!", "good"], ["VALUE FUSION", "W_O · W_UV fused!", "good"], ["HBM READ", "Only 576 floats/tok!", "good"]],
          ["hid", "lat", "abs", "nsa"], [["hid", "lat"], ["lat", "abs", "good"], ["abs", "nsa", "good"]],
          [{ from: "lat", to: "abs", label: "stream c_t^KV directly", color: "emerald", stream: "compressed HBM read" }, { from: "abs", to: "nsa", label: "absorbed dot product!", color: "violet", stream: "zero unpack" }],
          { abs: ["Associative matmul magic!", "good"], nsa: ["Zero K/V expansion!", "good"] },
          ["Here is the linear-algebra masterstroke of **MLA**: if you unpacked `c_t^KV` back into 128 full K and V heads at decode time, you would burn massive SRAM/compute!", "Because matrix multiplication is associative, `q_t^T (W_UK c_j^KV) = (q_t^T W_UK) c_j^KV`! We absorb `W_UK` straight into Query `q_t` and absorb `W_UV` straight into Output `W_O`—**never materializing full K or V at all**!"],
          { label: "KEY IDEA", text: "Associativity `(A · B) · c = A · (B · c)` turns MLA into an ultra-wide Multi-Query cache at inference time with zero unpacking!" },
          ["+ Never expands `c_t^KV` back to 128 heads in HBM", "+ Cuts decode memory bandwidth 5–10×"]
        ),
        sc("4 In action", "LIVE", "Native Sparse Attention (NSA) adds 3-branch hardware-aligned sparsity (11.6× faster!)",
          [["BRANCH 1", "Compressed Coarse", "good"], ["BRANCH 2", "Selected Top-k Blocks", "good"], ["BRANCH 3", "Sliding Local Win", "good"], ["64K SPEEDUP", "9× Fwd / 11.6× Dec!", "good"]],
          ["hid", "lat", "abs", "nsa"], [["hid", "lat", "good"], ["lat", "abs", "good"], ["abs", "nsa", "good"]],
          [{ from: "abs", to: "nsa", label: "64-tok contiguous SRAM blocks!", color: "cyan", stream: "NSA 3-branch" }],
          { nsa: ["9× prefill / 11.6× decode!", "good"] },
          ["To smash the `O(N^2)` compute wall at `64k+` tokens, DeepSeek's **Native Sparse Attention (`NSA`, ACL 2025 Best Paper)** trains 3 gated branches end-to-end from step 0: **(1) Coarse compressed block tokens**, **(2) Top-k selected fine `64`-token contiguous blocks**, and **(3) Local sliding window**!", "Grouping GQA queries to share contiguous 64-token block selections saturates Tensor Cores with coalesced SRAM loads!"],
          { tone: "tip", label: "TRAINABLE vs POST-HOC SPARSITY", text: "Because NSA is differentiable and trained natively during pretraining, it **beats** full dense attention on LongBench while running 9–11.6× faster!" },
          ["+ Coalesced 64-token block fetches match GPU Tensor Core tiles", "+ Evolved into DeepSeek Sparse Attention (`DSA`) in V3.2"]
        ),
        sc("5 Techniques", "TUNING", "Query low-rank compression + FlashMLA on Hopper/MI300X GPUs",
          [["QUERY LORA", "c_t^Q saves train RAM", "good"], ["FLASH-MLA", "660 TFLOPS / 3 TB/s", "good"], ["DSA INDEXER", "FP8 Lightning Indexer", "good"], ["BATCH SCALE", "Huge RL rollouts!", "good"]],
          ["hid", "lat", "abs", "nsa"], [["hid", "lat"], ["lat", "abs", "good"], ["abs", "nsa", "good"]],
          [{ from: "lat", to: "nsa", label: "FlashMLA variable-len paged KV", color: "amber", stream: "FlashMLA kernel" }],
          { lat: ["FP8 c_t^KV cache", "good"], nsa: ["3,000 GB/s HBM peak!", "good"] },
          ["During training, MLA also compresses Queries (`c_t^Q`) to slash activation memory across pipeline stages. At serving time, open-source **`FlashMLA`** fuses paged `576`-dim latent loads directly into Hopper WGMMA / MI300X MFMA instructions, hitting **3,000 GB/s** peak HBM bandwidth!"],
          { label: "KEY IDEA", text: "DeepSeek-V3.2's `DSA` pairs MLA with an ultra-lightweight `FP8 Lightning Indexer` to pick top-2,048 tokens in `O(N·k)`." },
          ["+ Enables massive batch sizes for `GRPO` reasoning RL", "+ Supported natively in `vLLM` & `SGLang`"]
        ),
        sc("6 Watch out", "TRAP", "Forgetting Matrix Absorption or scattering individual non-contiguous sparse tokens!",
          [["UNABSORBED MLA", "Materializes 32k K/V!", "bad"], ["SCATTER SPARSE", "1-tok random HBM reads", "bad"], ["TENSOR CORES", "Starved @ 8% util!", "bad"], ["FIX", "Absorb + 64-tok blocks", "good"]],
          ["hid", "lat", "abs", "nsa"], [["lat", "abs", "bad"], ["abs", "nsa", "bad"]],
          [{ from: "lat", to: "abs", label: "naive W_UK expand → OOM!", color: "rose", stream: "unabsorbed bug" }],
          { abs: ["Unpacked = 56× bigger!", "bad"], nsa: ["Uncoalesced HBM stalls!", "bad"] },
          ["Two classic implementation mistakes: (1) writing `K = W_UK(c_KV)` during decode (materializing a 56× larger tensor per step instead of absorbing `W_UK` into `q_t`!), and (2) selecting scattered single tokens in sparse attention instead of **64-token contiguous blocks** shared across GQA heads!"],
          { tone: "warn", label: "WATCH OUT", text: "Theoretical FLOP savings mean zero on GPUs if memory reads aren't contiguous 64/128-byte cache-line blocks!" },
          ["! Prefill uses unpacked matmuls (compute-bound); Decode MUST use Matrix Absorption (bandwidth-bound)!", "! Different sparse indices per query head ruin GQA shared loads"]
        ),
        sc("7 Recap", "RECAP", "MLA + NSA deliver 93% smaller KV cache and 11× faster 64k+ long context",
          [["MLA CACHE", "512 latent + 64 RoPE", "good"], ["DECODE TRICK", "Matrix Absorption", "good"], ["NSA SPARSITY", "3-Branch Blockwise", "good"], ["NEXT", "Ch 12: FlashAttention!", "good"]],
          ["hid", "lat", "abs", "nsa"], [["hid", "lat", "good"], ["lat", "abs", "good"], ["abs", "nsa", "good"]],
          [{ from: "hid", to: "lat", label: "compress", color: "blue", stream: "MLA" }, { from: "abs", to: "nsa", label: "11.6× fast", color: "emerald", stream: "NSA" }],
          { lat: ["-93% KV RAM", "good"], nsa: ["Hardware-aligned ✓", "good"] },
          ["How do kernels like `FlashMLA` and `NSA` keep intermediate attention scores inside ultra-fast on-chip SRAM without ever writing an `N × N` matrix to slow HBM? Next in **Chapter 12**: **`FlashAttention` (`SRAM` vs `HBM` IO-Awareness)**!"],
          { tone: "tip", label: "RECAP", text: "MLA compresses the *width* of KV cache (`d_kv`); NSA compresses the *length* of attended keys (`N -> k`)!" },
          ["+ Orthogonal width (`MLA`) + length (`NSA`) wins stack multiplicatively"],
          { note: { title: "MLA + NSA SUMMARY", lines: ["MLA  : 512d latent + 64d RoPE", "Trick: Absorb W_UK into Query!", "NSA  : Coarse + Top-k + Sliding", "Next : FlashAttention SRAM tiling"] } }
        )
      ]
    },

    // ========================================================================
    // ID 18 (Ch 12): FlashAttention (SRAM vs. HBM IO-Awareness)
    // ========================================================================
    18: {
      zoneTitle: "GPU MEMORY HIERARCHY: 80 GB HBM vs. 20 MB ON-CHIP SRAM",
      entities: [
        { id: "hbm",  kind: "memory", x: -180, y: -35, color: "amber",   label: "Off-Chip HBM",    sub: "80 GB · 3.3 TB/s (slow bus)" },
        { id: "sram", kind: "adapter",x: -45,  y: -55, color: "emerald", label: "On-Chip SRAM",    sub: "20 MB · 19+ TB/s (6× faster!)" },
        { id: "osoft",kind: "router", x: 60,   y: 55,  color: "violet",  label: "Online Softmax",  sub: "running (m_i, ℓ_i) rescaling" },
        { id: "tc",   kind: "gpu",    x: 175,  y: -25, color: "slate",   label: "Tensor Cores",    sub: "989 TFLOPS · 0 N×N HBM writes!" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "Standard `Q @ K.T` writes a giant N × N attention matrix to slow HBM!",
          [["SEQ N = 32,768", "N² = 1.07 Billion!", "bad"], ["S + P MATRICES", "8.6 GB per head!", "bad"], ["TENSOR CORES", "Stalled waiting HBM!", "bad"], ["VRAM", "Instant OOM @ 32k", "bad"]],
          ["hbm", "tc"], [["hbm", "tc", "bad"]],
          [{ from: "hbm", to: "tc", label: "haul 8.6 GB N×N back & forth!", color: "rose", stream: "HBM traffic jam" }],
          { hbm: ["Writes S (N×N) & P (N×N)!", "bad"], tc: ["82% time waiting on HBM!", "bad"] },
          ["In textbook PyTorch, `S = Q @ K.T` writes an `N × N` score matrix out to off-chip **HBM**, reads `S` back for `P = softmax(S)`, writes `P` (`N × N`) back to HBM, reads `P` back for dropout, and reads `P` again for `O = P @ V`!", "At `N = 32,768`, `N^2` is over **1 billion elements per head**—drowning the HBM memory bus and crashing with Out-Of-Memory!"],
          { label: "KEY IDEA", text: "Modern GPUs compute `300×` faster than they move bytes from HBM—naive attention is **memory-IO bound**, not FLOP bound!" },
          ["! Materializing `N × N` requires `O(N^2)` HBM memory", "! 4 round-trips over slow HBM starve 989-TFLOP Tensor Cores"],
          { overrides: { tc: { status: "oom", sub: "N×N HBM OOM!" } } }
        ),
        sc("2 The idea", "IDEA", "Tile Q, K, V inside tiny ultra-fast on-chip SRAM—NEVER write N × N to HBM!",
          [["SRAM SPEED", "19+ TB/s (on-chip!)", "good"], ["HBM MEMORY", "O(N²) → O(N)!", "good"], ["EXACTNESS", "100% Exact (0 approx!)", "good"], ["SPEEDUP", "3× – 7× wall-clock!", "good"]],
          ["hbm", "sram", "tc"], [["hbm", "sram", "good"], ["sram", "tc", "good"]],
          [{ from: "hbm", to: "sram", label: "load 128×128 tile (Q_i, K_j, V_j)", color: "blue", stream: "small tile load" }, { from: "sram", to: "tc", label: "fuse QKᵀ→Softmax→PV on chip!", color: "emerald", stream: "19 TB/s SRAM" }],
          { sram: ["Fused inside 256 KB SM SRAM!", "good"], tc: ["Exact output, O(N) RAM!", "good"] },
          ["**FlashAttention** (Dao et al.) loads tiny `128 × d` tiles of `Q_i` and `(K_j, V_j)` into on-chip **SRAM** (`19+ TB/s`), computes tile scores, updates Softmax, multiplies by `V_j`, and writes **only the final `N × d` output `O`** back to HBM!", "Notice: **not a single mathematical approximation is made**—the output is exact standard attention in `O(N)` memory!"],
          { tone: "tip", label: "EXACT, NOT APPROXIMATE!", text: "FlashAttention computes the **exact same mathematical function** as textbook `softmax(QK^T/√d)V`—just tiled in SRAM!" },
          ["+ Memory drops from `O(N^2)` to strictly linear `O(N)`", "+ HBM reads/writes shrink by up to `9×`"],
          { note: { title: "A100 / H100 / MI300X HIERARCHY", lines: ["SRAM (On-Chip) : ~20–40 MB @ 19 TB/s", "HBM  (Off-Chip): 80–192 GB @ 3.3 TB/s", "Goal           : Keep N×N in SRAM!"] } }
        ),
        sc("3 How it works", "FLOW", "How can Softmax tile across K blocks when its denominator needs ALL keys?!",
          [["PROBLEM", "Z = Σ_all exp(s)", "warn"], ["ONLINE MAX", "m_new = max(m_old, m_blk)", "good"], ["CORRECTION", "exp(m_old − m_new)!", "good"], ["PASSES", "Single streaming pass!", "good"]],
          ["hbm", "sram", "osoft", "tc"], [["hbm", "sram"], ["sram", "osoft", "good"], ["osoft", "tc", "good"]],
          [{ from: "sram", to: "osoft", label: "block j scores S_ij", color: "violet", stream: "tile scores" }, { from: "osoft", to: "tc", label: "rescale O_i *= e^(m_old−m_new)", color: "emerald", stream: "online softmax" }],
          { osoft: ["Exact 1-pass rescaling!", "good"], tc: ["Accumulates exact O_i!", "good"] },
          ["Wait—Softmax divides by `∑_{j=1}^N exp(s_j)`, so how can Tile `#1` finish before seeing Tile `#2`?! **Online Softmax** (Milakov & Gimelshein) tracks just two running scalars per row: running max `m_i` and running denominator `ℓ_i`!", "Whenever a later tile `K_j` reveals a bigger max `m_new > m_old`, multiplying the accumulated output `O_i` by **`exp(m_old - m_new)`** retroactively rescales every previous tile to the exact true denominator!"],
          { label: "KEY IDEA", text: "One exponential correction factor `exp(m_old - m_new)` makes Softmax associatively tileable in a single pass!" },
          ["+ Zero second pass needed to precompute row maxes", "+ Numerically overflow-safe (`exp(x - m_new) <= 1`)"]
        ),
        sc("4 In action", "LIVE", "FlashAttention-2 & FlashAttention-3 saturate 75% of H100 FP8/BF16 Tensor Cores!",
          [["CAUSAL SKIP", "Skip 50% upper tiles!", "good"], ["FA-3 ASYNC", "Warp-spec TMA + WGMMA", "good"], ["H100 BF16", "740 TFLOPS (75%!)", "good"], ["H100 FP8", "1.2 PFLOPS!", "good"]],
          ["hbm", "sram", "osoft", "tc"], [["hbm", "sram", "good"], ["sram", "osoft", "good"], ["osoft", "tc", "good"]],
          [{ from: "hbm", to: "sram", label: "async TMA tile prefetch", color: "cyan", stream: "FA-3 warp-spec" }, { from: "osoft", to: "tc", label: "overlap Softmax + WGMMA!", color: "emerald", stream: "1.2 PFLOPS" }],
          { sram: ["Skips 100% masked tiles!", "good"], tc: ["75% peak hardware FLOPS!", "good"] },
          ["Under a causal mask (`j > i`), half the `N × N` matrix is `-∞`—so **FlashAttention skips computing entire upper-right tiles completely (instant `1.7×` speedup)**!", "**`FlashAttention-3`** adds Hopper asynchronous Tensor Memory Accelerator (`TMA`) + ping-pong warp specialization to overlap Softmax `exp()` instructions simultaneously with Tensor Core `WGMMA` matmuls!"],
          { tone: "tip", label: "RECOMPUTATION WINS IN BACKWARD!", text: "Instead of saving `N × N` probabilities for backprop, FlashAttention saves only `(O, logsumexp L)` and recomputes tiles on-chip—using *more* FLOPs to run **faster** because HBM IO drops!" },
          ["+ Backward pass uses `O(N)` memory via fast on-chip tile recomputation", "+ Built natively into `F.scaled_dot_product_attention`"]
        ),
        sc("5 Techniques", "TUNING", "Flash-Decoding for batch=1 long KV caches & FlexAttention custom masks",
          [["DECODE q_len=1", "Split-K acrossKV!", "good"], ["FLEX-ATTENTION", "Compiled block masks", "good"], ["VARLEN PACK", "Zero pad tokens!", "good"], ["SLIDING WIN", "Native tile bounds", "good"]],
          ["hbm", "sram", "osoft", "tc"], [["hbm", "sram"], ["sram", "osoft", "good"], ["osoft", "tc", "good"]],
          [{ from: "hbm", to: "osoft", label: "Split-K parallel KV chunks", color: "amber", stream: "Flash-Decoding" }],
          { osoft: ["Log-sum-exp tree reduce", "good"], tc: ["All 132 SMs active!", "good"] },
          ["During single-token Decode (`seq_q = 1`, `seq_kv = 64,000`), parallelizing only over batch & heads leaves 80% of GPU SMs idle! **Flash-Decoding** splits the `64k` KV cache across SMs in parallel (`Split-K`) and merges partial `(O_part, L_part)` using the **exact same Online Softmax rescaling rule**!"],
          { label: "KEY IDEA", text: "PyTorch 2.5+ `FlexAttention` compiles custom score mods (ALiBi, soft-capping, document masks) into fused Flash kernels automatically." },
          ["+ 8× faster long-context decoding at small batch sizes", "+ `flash_attn_varlen_func` packs ragged sequences with 0% padding waste"]
        ),
        sc("6 Watch out", "TRAP", "Passing a dense `N × N` boolean mask or ROCm MI300X SDPA backend gotchas!",
          [["DENSE MASK", "Allocates N×N in HBM!", "bad"], ["FALLBACK", "Silent Math fallback!", "warn"], ["HEAD DIM", "Pad odd dims to mult 8", "info"], ["ROCm MI300X", "Verify backward NaN!", "warn"]],
          ["hbm", "sram", "tc"], [["hbm", "tc", "bad"]],
          [{ from: "hbm", to: "tc", label: "attn_mask=(B,1,N,N) → OOM!", color: "rose", stream: "dense mask bug" }],
          { hbm: ["Materialized N×N mask!", "bad"], tc: ["Fused kernel bypassed!", "bad"] },
          ["**Classic PyTorch footgun**: calling `F.scaled_dot_product_attention(q, k, v, attn_mask=mask)` with an explicit `(B, 1, N, N)` tensor allocates `O(N^2)` HBM *before FlashAttention even runs*—and often silently falls back to unfused math! Pass `is_causal=True` or `FlexAttention` `BlockMask` instead! (And on AMD ROCm 6.2 `MI300X`, always validate fused SDPA backward passes against NaN!)"],
          { tone: "warn", label: "WATCH OUT", text: "Use `torch.nn.attention.sdpa_kernel(SDPBackend.FLASH_ATTENTION)` in benchmarks so silent fallback throws a loud error instead of running 6× slower!" },
          ["! Explicit `(N, N)` mask tensor re-introduces `O(N^2)` OOM", "! FP32 inputs cannot use FP16/BF16 Tensor Core Flash kernels"]
        ),
        sc("7 Recap", "RECAP", "IO-Awareness + Online Softmax unlocked modern 128k+ Transformers",
          [["MEMORY", "O(N²) → Exact O(N)", "good"], ["SECRET", "Online Softmax (m, ℓ)", "good"], ["DECODE", "Flash-Decoding Split-K", "good"], ["NEXT", "Ch 13: Ring Attention!", "good"]],
          ["hbm", "sram", "osoft", "tc"], [["hbm", "sram", "good"], ["sram", "osoft", "good"], ["osoft", "tc", "good"]],
          [{ from: "hbm", to: "sram", label: "stream tiles", color: "blue", stream: "HBM->SRAM" }, { from: "osoft", to: "tc", label: "exact O(N) output", color: "emerald", stream: "fused compute" }],
          { sram: ["Zero N×N HBM writes", "good"], tc: ["3–7× faster ✓", "good"] },
          ["What if `N = 2,000,000` tokens so even the linear `O(N)` activations and KV cache **don't fit on one 80 GB GPU**?! Next in **Chapter 13**: **Ring Attention** uses this *exact same Online Softmax equation* across a ring of GPUs!"],
          { tone: "tip", label: "RECAP", text: "Count HBM bytes moved, not just FLOPs—and notice how Online Softmax directly enables multi-GPU Ring Attention next!" },
          ["+ Exact attention in linear `O(N)` memory", "+ Direct mathematical foundation of Ring Attention (Chapter 13)"],
          { note: { title: "FLASHATTENTION SUMMARY", lines: ["Why  : HBM IO bottleneck, not FLOPs", "Math : Online Softmax e^(m_old−m_new)", "Mem  : O(N²) -> Exact O(N)", "Trap : Never pass dense N×N mask!"] } }
        )
      ]
    },

    // ========================================================================
    // ID 14 (Ch 13): Ring Attention
    // ========================================================================
    14: {
      zoneTitle: "MULTI-GPU SEQUENCE PARALLEL RING (1M–10M TOKEN CONTEXT)",
      entities: [
        { id: "g0", kind: "gpu", x: -150, y: -65, color: "slate", label: "GPU 0 (Chunk 0)", sub: "holds Q_0 + local KV" },
        { id: "g1", kind: "gpu", x: 110,  y: -65, color: "slate", label: "GPU 1 (Chunk 1)", sub: "holds Q_1 + passes KV →" },
        { id: "g2", kind: "gpu", x: 145,  y: 75,  color: "slate", label: "GPU 2 (Chunk 2)", sub: "holds Q_2 + passes KV ↓" },
        { id: "g3", kind: "gpu", x: -115, y: 75,  color: "slate", label: "GPU 3 (Chunk 3)", sub: "Striped Online Softmax!" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "Even with FlashAttention O(N), 1,000,000 tokens exceed a single GPU's 80 GB HBM!",
          [["SEQ N", "1,000,000 tokens", "warn"], ["KV + ACTIVATIONS", "320+ GB RAM!", "bad"], ["1 GPU (80 GB)", "Instant OOM!", "bad"], ["TENSOR PARALLEL", "Caps @ 8 GPUs (TP=8)", "warn"]],
          ["g0"], [], [],
          { g0: ["320 GB > 80 GB HBM!", "bad"] },
          ["FlashAttention eliminated `O(N^2)` memory, yet linear `O(N)` KV cache + residual activations for a **1,000,000-token repository or 2-hour video** still exceed 300+ GB—far beyond a single 80 GB H100!", "And Tensor Parallelism (`TP=8`) only splits hidden heads within a single NVLink node. How do we scale context length linearly across **16, 64, or 512 GPUs**?"],
          { label: "KEY IDEA", text: "Shard the **sequence dimension** (`N / P` tokens per GPU) and pass KV blocks around a peer-to-peer GPU ring while computing!" },
          ["! Single-GPU HBM caps maximum sequence length", "! Naive all-gather of `K, V` before each layer stalls on network bandwidth"],
          { overrides: { g0: { status: "oom", sub: "1M tokens OOM!" } } }
        ),
        sc("2 The idea", "IDEA", "Keep Q_i pinned locally—pass (K, V) chunks around a P2P Ring!",
          [["SHARD SIZE", "N / P tokens / GPU", "good"], ["PINNED", "Q_i stays on GPU i", "good"], ["CIRCULATING", "(K_j, V_j) hops ring", "good"], ["MAX CONTEXT", "Scales × P GPUs!", "good"]],
          ["g0", "g1", "g2", "g3"], [["g0", "g1", "good"], ["g1", "g2", "good"], ["g2", "g3", "good"], ["g3", "g0", "good"]],
          [
            { from: "g0", to: "g1", label: "send KV_0 →", color: "emerald", stream: "P2P NVLink/RDMA" },
            { from: "g1", to: "g2", label: "send KV_1 →", color: "emerald", stream: "P2P NVLink/RDMA" },
            { from: "g2", to: "g3", label: "send KV_2 →", color: "emerald", stream: "P2P NVLink/RDMA" },
            { from: "g3", to: "g0", label: "send KV_3 →", color: "emerald", stream: "P2P NVLink/RDMA" }
          ],
          { g0: ["250k tok", "good"], g1: ["250k tok", "good"], g2: ["250k tok", "good"], g3: ["250k tok", "good"] },
          ["**Ring Attention** (Liu et al.) slices a 1M-token sequence into `P` chunks (`250k` tokens on each of 4 GPUs). Each GPU keeps its own Query block `Q_i` stationary and runs **`P` ring steps**.", "In each step, GPU `i` runs FlashAttention between `Q_i` and its currently held `(K_j, V_j)` **while simultaneously sending `(K_j, V_j)` to neighbor `(i+1) mod P` and receiving the next chunk from `(i-1) mod P`**!"],
          { tone: "tip", label: "FLASHATTENTION OVER A NETWORK!", text: "Ring Attention is literally Chapter 12's **Online Softmax (`m_i, ℓ_i`)** where the outer K/V tile loop runs across neighbor GPUs instead of local HBM!" },
          ["+ Zero giant `all_gather` memory spike", "+ Context ceiling grows linearly with GPU count `P`"],
          { note: { title: "COMPUTE > NETWORK CONDITION", lines: ["Compute/hop : O(c² · d) FLOPs", "Send/hop    : O(c · d) bytes", "When c >= F/(B·d) -> 0ms net wait!"] } }
        ),
        sc("3 How it works", "FLOW", "Double-buffered async P2P transfers hide 100% of network latency!",
          [["COMPUTE", "O(c² · d) quadratic!", "good"], ["NETWORK", "O(c · d) linear!", "good"], ["OVERLAP", "100% hidden when c≥4k", "good"], ["EXACTNESS", "Bit-exact attention!", "good"]],
          ["g0", "g1", "g2", "g3"], [["g0", "g1", "good"], ["g1", "g2", "good"], ["g2", "g3", "good"], ["g3", "g0", "good"]],
          [{ from: "g0", to: "g1", label: "async P2P buf B", color: "cyan", stream: "async overlap" }, { from: "g2", to: "g3", label: "compute buf A || send buf B", color: "violet", stream: "double buffer" }],
          { g0: ["Compute || Send!", "good"], g2: ["Online (m, ℓ) merge!", "good"] },
          ["Why is network communication **completely free** when chunk size `c` is large enough? Because attention FLOPs scale **quadratically `O(c^2 d)`** with chunk length `c`, whereas KV bytes sent over the wire scale only **linearly `O(c d)`**!", "Once `c >= FLOPS / (Bandwidth × d)` (typically `c >= 4k–8k` tokens), computing `Q_i K_j^T V_j` takes *longer* than transferring the next KV chunk—hiding network latency 100%!"],
          { label: "KEY IDEA", text: "Arithmetic intensity `O(c)` grows with chunk size: longer sequences actually make Ring Attention *easier* to overlap!" },
          ["+ Double-buffering overlaps CUDA Tensor Core stream with NCCL P2P stream", "+ Exact Online Softmax produces zero approximation error"]
        ),
        sc("4 In action", "LIVE", "Striped Ring Attention fixes causal-mask GPU load imbalance!",
          [["CONTIGUOUS", "GPU 0 idle 75% time!", "bad"], ["STRIPED", "Round-robin tokens!", "good"], ["LOAD BALANCE", "100% across all GPUs!", "good"], ["THROUGHPUT", "1.95× causal speedup!", "good"]],
          ["g0", "g1", "g2", "g3"], [["g0", "g1", "good"], ["g1", "g2", "good"], ["g2", "g3", "good"], ["g3", "g0", "good"]],
          [{ from: "g0", to: "g1", label: "tok {0,4,8,...}", color: "emerald", stream: "striped assignment" }, { from: "g1", to: "g2", label: "tok {1,5,9,...}", color: "blue", stream: "balanced causal" }],
          { g0: ["50% active work!", "good"], g1: ["50% active work!", "good"], g2: ["50% active work!", "good"], g3: ["50% active work!", "good"] },
          ["Wait—under a **causal mask**, if GPU 0 holds contiguous tokens `[0..250k]` and GPU 3 holds `[750k..1M]`, GPU 0 **cannot attend to GPUs 1, 2, or 3 at all** (they are in the future!), sitting 75% idle while GPU 3 works every step!", "**Striped Attention** (`Brandon et al.`) assigns tokens round-robin (`GPU k` gets tokens `k, k+P, k+2P, ...`—or **ZigZag pairs** `(chunk k, chunk 2P-1-k)`) so **every GPU does identical 50% causal work on every hop**!"],
          { tone: "tip", label: "ZIGZAG RING ATTENTION", text: "**ZigZag Ring Attention** pairs head chunk `0` + tail chunk `7` on GPU 0, `1` + `6` on GPU 1, etc.—giving 100% causal load balance *while* keeping contiguous FlashAttention blocks!" },
          ["+ Eliminates 50% causal triangle idle bubble", "+ ZigZag preserves contiguous memory layout + perfect balance"]
        ),
        sc("5 Techniques", "TUNING", "2D Context Parallelism: Ulysses All-to-All intra-node × Ring inter-node!",
          [["INTRA-NODE", "DeepSpeed Ulysses", "good"], ["INTER-NODE", "ZigZag Ring (RDMA)", "good"], ["HYBRID", "USP (Unified Seq Par)", "good"], ["SCALE", "Up to 10M tokens!", "good"]],
          ["g0", "g1", "g2", "g3"], [["g0", "g1", "good"], ["g1", "g2", "good"], ["g2", "g3", "good"], ["g3", "g0", "good"]],
          [{ from: "g0", to: "g1", label: "NVLink Ulysses × InfiniBand Ring", color: "amber", stream: "2D Context Parallel" }],
          { g0: ["Intra-node head split", "info"], g2: ["Inter-node KV ring", "good"] },
          ["In 2025–2026 frontier training (`Llama-3.1 405B`, `Megatron Context Parallel`, `USP`), teams combine **DeepSpeed Ulysses** (`All-to-All` head sharding over fast intra-node 900 GB/s NVLink) with **ZigZag Ring Attention** across slower inter-node InfiniBand RDMA links!"],
          { label: "KEY IDEA", text: "Ulysses alone caps out at `#KV_heads` (`8` for GQA-8); multiplying `Ulysses-8 × Ring-16` scales cleanly to `128` GPUs!" },
          ["+ Overcomes GQA-8 head-count cap via 2D Context Parallelism", "+ Powers million-token codebase & hour-long video training"]
        ),
        sc("6 Watch out", "TRAP", "Small chunk sizes or single-token Decode turn Ring Attention network-bound!",
          [["SMALL CHUNK c=256", "Network stalls!", "bad"], ["DECODE q_len=1", "c² advantage gone!", "warn"], ["ROPE INDICES", "Use global pos IDs!", "bad"], ["FIX", "Pass KV via Tree/Split", "good"]],
          ["g0", "g1", "g2", "g3"], [["g0", "g1", "bad"], ["g1", "g2", "bad"]],
          [{ from: "g0", to: "g1", label: "q_len=1 decode: pass tiny q, NOT huge KV!", color: "rose", stream: "decode asymmetry" }],
          { g0: ["Don't ship 50 GB KV!", "bad"], g1: ["Ship tiny q_t instead!", "good"] },
          ["**Crucial Prefill vs. Decode asymmetry**: circulating gigabytes of `(K, V)` around the ring works great during **Prefill** (`c^2` compute hides `c` network bytes). During **1-token Decode** (`q_len = 1`), NEVER ship 50 GB of KV around the ring! Keep sharded KV stationary on each GPU, broadcast the tiny `1`-token `q_t`, compute local `(O_p, L_p)`, and run one tiny `all_reduce`!"],
          { tone: "warn", label: "WATCH OUT", text: "In Striped/ZigZag Ring Attention, pass **explicit global `position_ids`** to RoPE—never `0..c-1`, or striped tokens get completely wrong positions!" },
          ["! Prefill circulates `KV`; Decode broadcasts `q_t` + reduces `(O_p, L_p)`!", "! Wrong local RoPE indices scramble striped sequences"]
        ),
        sc("7 Recap", "RECAP", "Ring + ZigZag + Ulysses scale exact Transformer context across whole clusters",
          [["PREFILL", "Circulate KV in Ring", "good"], ["DECODE", "Stationary KV + Tree Reduce", "good"], ["BALANCE", "ZigZag / Striped", "good"], ["NEXT", "Ch 14: Google Titans!", "good"]],
          ["g0", "g1", "g2", "g3"], [["g0", "g1", "good"], ["g1", "g2", "good"], ["g2", "g3", "good"], ["g3", "g0", "good"]],
          [{ from: "g0", to: "g1", label: "overlapped KV ring", color: "emerald", stream: "1M+ context" }],
          { g0: ["Linear GPU scaling ✓", "good"], g2: ["Zero HBM wall ✓", "good"] },
          ["Wait—even with 64 GPUs in a ring, must a model really drag millions of raw KV tokens forever just to remember a fact from 2 days ago? Next in **Chapter 14**: **Google `Titans` Test-Time Neural Memory & DeepSeek `Engram` O(1) Lookup**!"],
          { tone: "tip", label: "RECAP", text: "Use ZigZag Ring + Ulysses for 1M+ Prefill/Training, and stationary sharded KV + Online-Softmax reduction for Decode." },
          ["+ Unlocks 1M–10M token context windows", "+ Completes exact multi-GPU attention scaling"],
          { note: { title: "RING ATTENTION SUMMARY", lines: ["Prefill: Pin Q, circulate KV ring", "Balance: ZigZag / Striped chunks", "Decode : Pin KV, broadcast q_t!", "2D CP  : Ulysses (NVLink) × Ring"] } }
        )
      ]
    },

    // ========================================================================
    // ID 28 (Ch 14): Test-Time Neural Memory (Titans) & Engram O(1) Lookup
    // ========================================================================
    28: {
      zoneTitle: "THREE-TIER BRAIN MEMORY: ATTENTION + TITANS FAST-WEIGHTS + ENGRAM O(1)",
      entities: [
        { id: "tok",    kind: "tensor",  x: -185, y: -40, color: "blue",    label: "2M+ Token Stream", sub: "mundane + rare surprises" },
        { id: "titans", kind: "memory",  x: -55,  y: -55, color: "violet",  label: "Titans MLP Memory", sub: "updates weights M_t LIVE!" },
        { id: "engram", kind: "adapter", x: 55,   y: 55,  color: "emerald", label: "Engram O(1) Table", sub: "100B static N-gram hash" },
        { id: "attn",   kind: "llm",     x: 175,  y: -25, color: "indigo",  label: "Core Transformer", sub: "crisp working window" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "Why frozen inference weights + linear KV growth fail past 2,000,000 tokens",
          [["KV @ 2M TOK", "Hundreds of GB!", "bad"], ["LINEAR RNN", "1 matrix overflows!", "bad"], ["STATIC FACTS", "Burn FFN layers!", "warn"], ["GOAL", "Learn @ Test Time!", ""]],
          ["tok", "attn"], [["tok", "attn", "bad"]],
          [{ from: "tok", to: "attn", label: "2,000,000 tokens → KV bloat!", color: "rose", stream: "unbounded KV" }],
          { attn: ["Weights 100% frozen @ eval!", "warn"] },
          ["Human brains don't keep a verbatim audio tape of every breath taken over the last 3 years (`KV Cache`), nor do they cram lifelong memory into a tiny fixed `128×128` linear matrix (`Mamba`).", "Meanwhile, standard Transformers waste dozens of early MLP layers memorizing static encyclopedic associations (`'Alexander Fleming' -> 'Penicillin'`) via brute-force compute!"],
          { label: "KEY IDEA", text: "2025–2026 architectures split memory into 3 biological tiers: **Attention** (working memory), **Titans** (test-time episodic fast-weights), and **Engram** (`O(1)` static knowledge lookup)!" },
          ["! Growing KV cache forever doesn't scale to lifelong agents", "! Dense FFN compute is wasted on trivial static N-gram lookups"]
        ),
        sc("2 The idea", "IDEA", "Google Titans: Surprise = Gradient! Update neural MLP weights LIVE at inference!",
          [["SURPRISE METRIC", "||∇_M ℓ(M; k_t, v_t)||", "good"], ["BORING FILLER", "Grad ≈ 0 (Ignored!)", "good"], ["PLOT TWIST", "Huge grad → Stored!", "good"], ["FORGET GATE", "(1 − α_t) decay", "good"]],
          ["tok", "titans", "attn"], [["tok", "titans", "good"], ["titans", "attn", "good"]],
          [{ from: "tok", to: "titans", label: "∇_M ||M(k_t) − v_t||²", color: "violet", stream: "surprise gradient" }, { from: "titans", to: "attn", label: "retrieved memory M_t(q_t)", color: "emerald", stream: "episodic recall" }],
          { titans: ["Deep MLP updates @ eval()!", "good"], attn: ["2M+ BABILong beats GPT-4!", "good"] },
          ["**Google `Titans`** (`Behrouz et al., Jan 2025`) embeds a **deep multi-layer MLP `M_t`** whose weights actively update **during inference** via inner-loop gradient descent on associative loss `||M_{t-1}(k_t) - v_t||^2`!", "If `x_t` is predictable filler, gradient `∇ℓ ≈ 0` (nothing wasted!). If `x_t` is a shocking secret passcode (`'Vault PIN = 8492'`), `∇ℓ` spikes—and **Surprise Momentum `S_t`** also captures the surrounding tokens right after the surprise!"],
          { tone: "tip", label: "WHY DEEP MLP MEMORY BEATS LINEAR SSMs", text: "Linear RNNs/Mamba are equivalent to a 1-layer linear matrix memory; Titans uses a `2..4`-layer non-linear MLP memory with vastly higher storage capacity!" },
          ["+ Memorizes rare facts across >2,000,000 tokens (`BABILong`)", "+ Data-dependent decay `(1 - α_t)` frees capacity when topics shift"],
          { note: { title: "TITANS FAST-WEIGHT UPDATE", lines: ["Surprise : g_t = ∇_M ||M(k_t)−v_t||²", "Momentum : S_t = η_t S_{t-1} − θ_t g_t", "Update   : M_t = (1−α_t) M_{t-1} + S_t"] } }
        ),
        sc("3 How it works", "FLOW", "DeepSeek Engram (Jan 2026): O(1) Hashed N-gram Lookup frees early layers!",
          [["LOOKUP", "Multi-head N-gram hash", "good"], ["COMPLEXITY", "Strict O(1) / token!", "good"], ["HOST OFFLOAD", "100B table in CPU RAM!", "good"], ["GAIN", "+5.0 BBH / +3.4 MMLU!", "good"]],
          ["tok", "titans", "engram", "attn"], [["tok", "titans"], ["tok", "engram", "good"], ["engram", "attn", "good"], ["titans", "attn", "good"]],
          [{ from: "tok", to: "engram", label: "hash {2,3}-gram IDs (O(1))", color: "cyan", stream: "deterministic prefetch" }, { from: "engram", to: "attn", label: "context-gated fact vector", color: "emerald", stream: "Engram injection" }],
          { engram: ["100B params in Host DRAM!", "good"], attn: ["Freed for deep reasoning!", "good"] },
          ["Complementing Titans' dynamic episodic memory, DeepSeek's **`Engram`** (`arXiv:2601.07372`, Jan 2026) adds **Conditional Memory via Scalable O(1) Lookup**: tokenizer-compressed `{2, 3}`-grams hash deterministically into massive embedding tables, gated by the current hidden state (`sigmoid(h_t^T e)`) to resolve polysemy!", "Because N-gram IDs are known **before layer 1 even starts**, a **100-Billion-parameter Engram table can live in cheap Host CPU DRAM** and prefetch over PCIe asynchronously with `<3%` overhead!"],
          { label: "KEY IDEA", text: "Sparsity allocation displays a U-shaped curve: splitting sparse budget ~75–80% `MoE` (conditional compute) + ~20–25% `Engram` (`O(1)` memory) beats 100%-MoE at iso-FLOPs!" },
          ["+ Offloads static world knowledge out of GPU HBM into cheap CPU RAM", "+ Effectively deepens the network for multi-step reasoning (`+5.0` BBH)"]
        ),
        sc("4 In action", "LIVE", "Chunkwise parallel tensorized Titans + MAC/MAG/MAL architectures",
          [["CHUNK MATMUL", "Tensor-Core parallel!", "good"], ["PERSISTENT MEM", "Task-prior tokens", "good"], ["CONTEXT", "2,000,000+ tok", "good"], ["THROUGHPUT", "Linear O(N)!", "good"]],
          ["tok", "titans", "engram", "attn"], [["tok", "titans", "good"], ["tok", "engram", "good"], ["titans", "attn", "good"], ["engram", "attn", "good"]],
          [{ from: "titans", to: "attn", label: "Memory-as-Context (MAC)", color: "violet", stream: "Titans MAC" }, { from: "engram", to: "attn", label: "O(1) PCIe prefetched facts", color: "emerald", stream: "Engram O(1)" }],
          { titans: ["Parallel chunk matmuls!", "good"], attn: ["3-tier brain synergy ✓", "good"] },
          ["Does updating `M_t` per token make Titans slow on GPUs? No! By fixing mini-batch chunk gradients over `b = 64` tokens, the inner gradient loop reformulates into **fast parallel Tensor-Core matrix multiplications**!"],
          { tone: "tip", label: "MAC vs MAG vs MAL", text: "Titans wires memory in 3 ways: **MAC** (Memory as Context tokens), **MAG** (Memory as Gated branch alongside sliding attention), or **MAL** (Memory as Layer)!" },
          ["+ `MAC` lets self-attention decide what to pull from historical MLP memory", "+ Scales past 2M tokens where standard baselines collapse"]
        ),
        sc("5 Techniques", "TUNING", "Nested Learning (MIRAS / Hope) & Engram Multi-Head Hashing",
          [["MULTI-HASH", "K=8 primes cut collisions", "good"], ["CONV1D", "Depthwise k=4 window", "good"], ["CONTEXT GATE", "Suppresses bad collisions", "good"], ["ISOLATION", "Per-session M_t state!", "info"]],
          ["tok", "titans", "engram", "attn"], [["tok", "titans"], ["tok", "engram", "good"], ["engram", "attn", "good"]],
          [{ from: "tok", to: "engram", label: "canonical NFKC token IDs", color: "amber", stream: "23% denser vocab" }],
          { engram: ["8× hash heads + Gate", "good"], titans: ["Per-user fast-weights", "info"] },
          ["To avoid hash collisions in `Engram`, canonicalizing case/whitespace (`'Apple'` / `' apple'`) shrinks effective vocabulary by `23%`, `K = 8` distinct prime multiplicative hashes average independent slots, and **context-aware dot-product gating** zeros out any mismatched collision automatically!"],
          { label: "KEY IDEA", text: "Google's follow-up **MIRAS / Nested Learning** generalizes Titans into multi-timescale nested optimization levels (fast, medium, and slow weights)." },
          ["+ Deterministic token-ID addressing enables zero-stall PCIe prefetching", "+ Multi-branch value projections adapt Engram to `mHC` (Chapter 16)"]
        ),
        sc("6 Watch out", "TRAP", "Cross-user fast-weight state leakage in Titans if `M_t` isn't isolated per session!",
          [["SHARED M_t", "User A secret in weights!", "bad"], ["USER B QUERY", "Recalls User A PIN! 💥", "bad"], ["FIX", "Clone/isolate M_t per req!", "good"], ["GRAD CLIP", "Bound θ_t inner lr", "good"]],
          ["tok", "titans", "attn"], [["tok", "titans", "bad"], ["titans", "attn", "bad"]],
          [{ from: "titans", to: "attn", label: "shared M_t leaks Tenant A → B!", color: "rose", stream: "tenant leak!" }],
          { titans: ["M_t holds user state!", "bad"], attn: ["Treat M_t like KV Cache!", "warn"] },
          ["**Critical multi-tenant security rule**: in a standard LLM, `nn.Module` weights are read-only and safely shared across all users while only `KV Cache` is per-request. In **Titans**, fast-weight matrices `M_t` **mutate on user input**—so `M_t` MUST be isolated per user session just like KV Cache, never shared globally!"],
          { tone: "warn", label: "WATCH OUT", text: "Never mutate a shared global `nn.Parameter` during multi-tenant serving—treat Titans fast-weights `M_t` as per-session state tensors!" },
          ["! Global `M_t` leaks private user context across concurrent requests", "+ Store `M_t` inside paged per-session state buffers"]
        ),
        sc("7 Recap", "RECAP", "Module 2 Complete: Position, KV, Sinks, Prefix, Paged, MLA/NSA, Flash, Ring & Titans!",
          [["SHORT-TERM", "Flash / NSA Attention", "good"], ["EPISODIC", "Titans Fast-Weights", "good"], ["SEMANTIC O(1)", "Engram Hash Table", "good"], ["NEXT MODULE", "M3 Scale, Muon & dLLM!", "good"]],
          ["tok", "titans", "engram", "attn"], [["tok", "titans", "good"], ["tok", "engram", "good"], ["titans", "attn", "good"], ["engram", "attn", "good"]],
          [{ from: "titans", to: "attn", label: "2M+ episodic", color: "violet", stream: "Titans" }, { from: "engram", to: "attn", label: "O(1) facts", color: "emerald", stream: "Engram" }],
          { titans: ["Surprise = Gradient", "good"], engram: ["O(1) Host DRAM", "good"], attn: ["Module 2 Complete ✓", "good"] },
          ["You just mastered the entire **Attention & Memory Stack (Chapters 6–14)**—from `RoPE` and `KV Cache` all the way to `DeepSeek MLA/NSA`, `FlashAttention`, `Ring Attention`, `Titans`, and `Engram`!", "Next in **Module 3 (Chapter 15)**: scale parameters to 671B+ at 37B compute cost with **Mixture of Experts (`MoE`)**!"],
          { tone: "tip", label: "MODULE 2 RECAP", text: "Working memory = Attention; Compressed KV = MLA; Infinite episodic = Titans; Static facts = Engram `O(1)`." },
          ["+ Unifies 2023–2026 memory breakthroughs into one clean hierarchy"],
          { note: { title: "TITANS + ENGRAM SUMMARY", lines: ["Titans : Test-time ΔM via Surprise", "Engram : O(1) N-gram table in DRAM", "Safety : Isolate M_t per user!", "Next   : Module 3 — MoE & Muon!"] } }
        )
      ]
    },

    // ========================================================================
    // ID 12 (Ch 15): Mixture of Experts (MoE)
    // ========================================================================
    12: {
      zoneTitle: "SPARSE MIXTURE OF EXPERTS (MoE) ROUTING FABRIC",
      entities: [
        { id: "tok",    kind: "tensor",  x: -185, y: -40, color: "blue",    label: "Token Hidden x",   sub: "code / math / french" },
        { id: "gate",   kind: "router",  x: -55,  y: -55, color: "amber",   label: "Top-K Router",     sub: "picks 8 of 256 experts!" },
        { id: "shared", kind: "adapter", x: 55,   y: 65,  color: "emerald", label: "Shared + Active E", sub: "37B active of 671B total" },
        { id: "hbm",    kind: "gpu",     x: 175,  y: -25, color: "slate",   label: "EP GPU Cluster",   sub: "All-to-All Expert Parallel" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "Dense 671B models fire 100% of weights on every single word—even 'the'!",
          [["DENSE PARAMS", "671 Billion", ""], ["ACTIVE / TOK", "671B (100%!)", "bad"], ["FLOPS / TOK", "18× too slow!", "bad"], ["SERVING COST", "Prohibitive", "bad"]],
          ["tok", "hbm"], [["tok", "hbm", "bad"]],
          [{ from: "tok", to: "hbm", label: "\"the\" triggers all 671B weights!", color: "rose", stream: "dense waste" }],
          { hbm: ["100% FFN activated!", "bad"] },
          ["In a dense Transformer, predicting the word `'the'` multiplies through the **exact same 671 billion FFN parameters**—including astrophysics, Rust borrow-checker, and 14th-century poetry weights—as proving a theorem!", "Knowledge capacity scales with **total parameters**, while latency and training cost scale with **active FLOPs per token**. How do we decouple the two?"],
          { label: "KEY IDEA", text: "Replace one giant dense FFN with `N` specialized **Expert FFNs** and activate only `Top-K` per token!" },
          ["! Dense scaling couples knowledge capacity 1:1 with per-token FLOPs"],
          { overrides: { hbm: { status: "oom", sub: "671B FLOPs/tok!" } } }
        ),
        sc("2 The idea", "IDEA", "671B Total Knowledge at 37B Active Compute (`DeepSeek-V3`, `Kimi-K2`, `Qwen3`)",
          [["TOTAL PARAMS", "671 Billion", "good"], ["ACTIVE / TOK", "37 Billion (5.5%!)", "good"], ["PRETRAIN FLOPs", "5×–7× cheaper!", "good"], ["LATENCY", "37B-class speed!", "good"]],
          ["tok", "gate", "shared", "hbm"], [["tok", "gate", "good"], ["gate", "shared", "good"], ["shared", "hbm", "good"]],
          [{ from: "tok", to: "gate", label: "router score W_g x", color: "blue", stream: "token" }, { from: "gate", to: "shared", label: "activate only Top-8 of 256!", color: "emerald", stream: "sparse dispatch" }],
          { gate: ["94.5% experts sleep!", "good"], shared: ["1 Shared + 8 Routed!", "good"] },
          ["**Sparse Mixture of Experts (`MoE`)** splits each FFN layer into **1 always-on Shared Expert** (common grammar) + **256 fine-grained Routed Experts**, activating only the **Top-8** highest-scoring experts per token!", "You get a **671B encyclopedia brain** at the compute cost of a nimble **37B model**!"],
          { tone: "tip", label: "THE VRAM CATCH!", text: "MoE slashes **FLOPs**, NOT **total VRAM**! Even if only 37B params fire on 1 token, across a batch of 64 diverse tokens nearly all 256 experts get hit—so all 671B weights MUST stay resident in GPU HBM!" },
          ["+ Decouples model capacity from per-token FLOPs", "! Still requires HBM to hold all 671B parameters!"],
          { note: { title: "DENSE vs SPARSE MoE", lines: ["Total Params (HBM) : 671B (Full)", "Active FLOPs / tok :  37B (5.5%!)", "Design             : 1 Shared + 8/256"] } }
        ),
        sc("3 How it works", "FLOW", "Fine-grained experts + DeepSeek's Auxiliary-Loss-Free bias balancing!",
          [["OLD AUX LOSS", "Hurts accuracy!", "warn"], ["LOSS-FREE BIAS", "b_i += γ·sign(err)", "good"], ["ROUTING collapse", "Eliminated ✓", "good"], ["GRADIENT INTERF", "Zero!", "good"]],
          ["tok", "gate", "shared", "hbm"], [["tok", "gate"], ["gate", "shared", "good"], ["shared", "hbm", "good"]],
          [{ from: "gate", to: "shared", label: "TopK(s_i + b_i), weight by raw s_i!", color: "violet", stream: "loss-free balance" }],
          { gate: ["Dynamic bias b_i (no aux loss!)", "good"], shared: ["Even 1/256 load ✓", "good"] },
          ["Early MoEs (`Switch`, `Mixtral-8x7B`) suffered **Routing Collapse**: 2 popular experts got 90% of tokens and grew smarter, starving the other 6! Adding a heavy `Auxiliary Load-Balancing Loss` fixed balance *by distorting language-modeling gradients*!", "`DeepSeek-V3` invented **Auxiliary-Loss-Free Load Balancing**: add a tiny non-gradient bias `b_i` ONLY inside `TopK(s_i + b_i)`—lowering `b_i` on overloaded experts and raising `b_i` on idle ones—while multiplying expert outputs by clean, unperturbed `s_i`!"],
          { label: "KEY IDEA", text: "Decoupling routing selection (`s_i + b_i`) from output gating (`s_i`) gives even GPU load with **zero** gradient distortion!" },
          ["+ Eliminates accuracy-hurting auxiliary balancing loss", "+ Fine-grained 256 small experts beat 8 giant experts combinatorially"]
        ),
        sc("4 In action", "LIVE", "Expert Parallelism (EP) + DualPipe overlap All-to-All network dispatch",
          [["EXPERT PARALLEL", "EP=64 GPUs", "good"], ["DISPATCH", "FP8 All-to-All", "good"], ["OVERLAP", "DualPipe 0-bubble!", "good"], ["GROUPED GEMM", "Saturates Tensor Cores", "good"]],
          ["tok", "gate", "shared", "hbm"], [["tok", "gate", "good"], ["gate", "shared", "good"], ["shared", "hbm", "good"]],
          [{ from: "shared", to: "hbm", label: "DeepEP RDMA dispatch + combine", color: "cyan", stream: "Expert Parallelism" }],
          { hbm: ["Grouped GEMM saturated!", "good"] },
          ["At cluster scale, **Expert Parallelism (`EP=64`)** places 4 experts on each of 64 GPUs, using high-speed **`DeepEP` FP8 All-to-All** kernels (`NVLink + RDMA`) overlapped behind computation (`DualPipe`) so tokens fly to their specialist GPUs and return seamlessly!"],
          { tone: "tip", label: "BATCH SIZE AMPLIFIES MoE", text: "At `Batch = 1`, each hit expert loads an entire FFN matrix for 1 vector (`memory-bound`!). At `Batch = 128`, 30 tokens batch together per expert (`Grouped GEMM`), making MoE scream!" },
          ["+ `Grouped GEMM` batches tokens routed to the same expert", "+ Node-limited routing caps cross-node IB traffic"]
        ),
        sc("5 Techniques", "TUNING", "Upcycling dense checkpoints, Capacity Factor & MoE Quantization",
          [["CAPACITY FACTOR", "CF = 1.25 train", "info"], ["INFERENCE CF", "Dropless (∞)", "good"], ["QUANTIZATION", "FP8 / INT4 experts!", "good"], ["SHARED EXPERT", "Always resident", "good"]],
          ["tok", "gate", "shared", "hbm"], [["tok", "gate"], ["gate", "shared", "good"], ["shared", "hbm", "good"]],
          [{ from: "gate", to: "shared", label: "dropless Megablocks / GroupedGEMM", color: "amber", stream: "dropless MoE" }],
          { shared: ["FP8 / INT4 routed weights", "good"] },
          ["Because routed experts hold `>90%` of total model bytes, quantizing routed experts to **`FP8` or `W4A16` (`AWQ`, Ch 17)** while keeping the tiny **Router Gate (`W_g`) in `FP32/BF16`** shrinks a 671B MoE onto a single 8-GPU node with near-zero quality drop!"],
          { label: "KEY IDEA", text: "Never quantize the tiny `Router Gate` linear layer to 4-bit—router precision is minuscule in RAM (`<0.01%`) and critical for expert selection!" },
          ["+ Dropless `Megablocks` kernels avoid dropping overflow tokens at inference", "+ Router kept in high precision while 256 experts compress 4×"]
        ),
        sc("6 Watch out", "TRAP", "Token Dropping (`CF < 1.0`) or fine-tuning MoE on narrow small datasets!",
          [["CAPACITY OVERFLOW", "Tokens dropped!", "bad"], ["BATCH = 1 EDGE", "Loads 37B from RAM", "warn"], ["NARROW SFT", "Router collapses!", "bad"], ["FIX", "Freeze router in LoRA!", "good"]],
          ["tok", "gate", "shared", "hbm"], [["tok", "gate", "bad"], ["gate", "shared", "bad"]],
          [{ from: "gate", to: "shared", label: "Expert #7 full → Token DROPPED!", color: "rose", stream: "capacity drop" }],
          { gate: ["Router collapse on narrow SFT!", "bad"], shared: ["Overflow tokens skipped!", "bad"] },
          ["Two painful MoE traps: (1) strict fixed `Capacity Factor = 1.0` silently **skips FFN computation (`y = x`)** whenever a burst of Python code all routes to Coding Expert `#7`, and (2) fine-tuning a small dataset with unfrozen router weights causes **instant expert collapse**—freeze the router or apply LoRA cleanly!"],
          { tone: "warn", label: "WATCH OUT", text: "Don't pick a 400B MoE for single-user laptop RAM (`Batch=1`) if it spills out of unified memory to SSD—SSD page faults on random experts drop speed to `0.4 tok/s`!" },
          ["! SSD/PCIe expert thrashing destroys `Batch=1` latency", "! Unfrozen router overfits small SFT datasets"]
        ),
        sc("7 Recap", "RECAP", "Fine-grained MoE + Loss-Free Routing is the 2026 frontier standard",
          [["ARCHITECTURE", "1 Shared + Top-8/256", "good"], ["BALANCING", "Loss-Free Bias b_i", "good"], ["SERVING", "EP + Grouped GEMM", "good"], ["NEXT", "Ch 16: Muon & mHC!", "good"]],
          ["tok", "gate", "shared", "hbm"], [["tok", "gate", "good"], ["gate", "shared", "good"], ["shared", "hbm", "good"]],
          [{ from: "tok", to: "gate", label: "route", color: "blue", stream: "input" }, { from: "shared", to: "hbm", label: "37B FLOPs / 671B IQ", color: "emerald", stream: "MoE win" }],
          { gate: ["Loss-free balanced", "good"], hbm: ["Frontier standard ✓", "good"] },
          ["How do 2026 1-Trillion-parameter MoEs (`Kimi-K2`, `GLM-5`, `DeepSeek-V4`) train **35% faster** without loss spikes and widen their residual streams `4×`? Next in **Chapter 16**: **`Muon` Orthogonalized Optimizer & `mHC` Sinkhorn Hyper-Connections**!"],
          { tone: "tip", label: "RECAP", text: "MoE gives big-model knowledge at small-model FLOPs—budget HBM for total weights and batch traffic for Grouped GEMM." },
          ["+ Powers DeepSeek-V3/R1, Kimi-K2, Qwen3-235B-A22B, and Llama-4"],
          { note: { title: "MoE SUMMARY", lines: ["FLOPs : Scales with Active (37B)", "VRAM  : Scales with Total (671B)", "Router: Loss-free bias + FP32 gate", "Next  : Muon Optimizer & mHC!"] } }
        )
      ]
    },

    // ========================================================================
    // ID 31 (Ch 16): Muon Orthogonalized Optimizer & mHC Hyper-Connections
    // ========================================================================
    31: {
      zoneTitle: "2026 BACKBONE UPGRADE: MUON NEWTON–SCHULZ + 4-STREAM SINKHORN mHC",
      entities: [
        { id: "grad", kind: "tensor",  x: -185, y: -40, color: "amber",   label: "Momentum M_t",     sub: "skewed σ = [0.92, 0.04]" },
        { id: "ns5",  kind: "router",  x: -55,  y: -55, color: "emerald", label: "Newton–Schulz (5×)", sub: "BF16 matmuls → U·Vᵀ (σ≈1!)" },
        { id: "mhc",  kind: "adapter", x: 55,   y: 60,  color: "violet",  label: "4-Lane Sinkhorn mHC", sub: "doubly-stochastic 4×4 skip" },
        { id: "llm",  kind: "llm",     x: 175,  y: -25, color: "indigo",  label: "1T Backbone",      sub: "Kimi-K2 / GLM-5 / DeepSeek-V4" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "AdamW drowns rare singular directions & unconstrained 4-lane residuals explode!",
          [["ADAMW BUFFERS", "2× (m_t & v_t)", "warn"], ["RARE SKILLS σ", "0.04 (23× weaker!)", "bad"], ["4-LANE HC @ L80", "1.15⁸⁰ = 71,750× 💥", "bad"], ["GOAL", "Equalize σ + Safe 4-lane", ""]],
          ["grad", "llm"], [["grad", "llm", "bad"]],
          [{ from: "grad", to: "llm", label: "2 loud singular dirs drown 500 rare skills!", color: "rose", stream: "skewed AdamW" }],
          { grad: ["95% energy in top-2 σ!", "warn"], llm: ["Slow rare-skill learning", "bad"] },
          ["In 2D Transformer weight gradients (`4096 × 4096`), 95% of energy concentrates along 2–3 dominant singular vectors ('common English grammar'), while 500 subtle reasoning directions have tiny `0.04` singular values! `AdamW` scales coordinate-by-coordinate, letting dominant directions steamroll rare skills—while storing **two** giant state buffers (`m_t, v_t`)!", "Meanwhile, widening single-lane `x + F(x)` residuals into 4 parallel lanes (`Hyper-Connections`) **blows up `71,750×` across 80 layers** (`NaN` crash!) if mixing matrices have eigenvalues `> 1.0`!"],
          { label: "KEY IDEA", text: "2025–2026 frontier models fix gradient geometry with **`Muon`** and multi-lane residual stability with **`mHC`**!" },
          ["! Coordinate-wise AdamW ignores 2D matrix singular spectrum", "! Unconstrained `4×4` residual mixing explodes exponentially with depth"]
        ),
        sc("2 The idea", "IDEA", "Muon equalizes ALL singular values to 1.0 using 5 fast BF16 matrix multiplies!",
          [["STATE MEMORY", "-50% (only M_t!)", "good"], ["SINGULAR VALS", "All σ_i → ~1.0!", "good"], ["TOKEN SPEEDUP", "1.25× – 1.35× faster!", "good"], ["OVERHEAD", "<0.5% wall-clock!", "good"]],
          ["grad", "ns5", "llm"], [["grad", "ns5", "good"], ["ns5", "llm", "good"]],
          [{ from: "grad", to: "ns5", label: "M_t / ||M_t||_F", color: "amber", stream: "1 momentum buffer" }, { from: "ns5", to: "llm", label: "orthogonal U·Vᵀ (all σ ≈ 1.0!)", color: "emerald", stream: "Muon step" }],
          { ns5: ["5 BF16 Tensor-Core steps!", "good"], llm: ["All 4,096 dirs learn equally!", "good"] },
          ["**`Muon`** (`MomentUm Orthogonalized by Newton–Schulz`) replaces `M_t = U Σ V^T` with its orthogonal polar factor `U V^T`—stretching **every singular value, loud or quiet, to `1.0`**!", "Instead of slow `SVD`, Muon runs **5 iterations of an odd polynomial `aX + b(XX^T)X + c(XX^T)^2X`** using **pure `BF16` Tensor-Core matmuls** in `<0.5%` wall-clock time!"],
          { tone: "tip", label: "HALF THE OPTIMIZER RAM!", text: "Unlike `AdamW` (which stores both `m_t` and `v_t`), `Muon` stores **only one momentum matrix `M_t`**—cutting 2D optimizer RAM by **50%**!" },
          ["+ Rare math/code singular directions learn at full speed", "+ 50% smaller optimizer state footprint on 2D weights"],
          { note: { title: "NEWTON–SCHULZ SPECTRUM", lines: ["Step 0 (Raw)  : [0.90, 0.35, 0.08]", "Step 2        : [0.98, 0.92, 0.64]", "Step 5 (Muon) : [0.99, 1.01, 0.99]!"] } }
        ),
        sc("3 How it works", "FLOW", "DeepSeek mHC: Sinkhorn–Knopp keeps 4 parallel residual streams rock-solid!",
          [["STREAMS", "n = 4× residual width", "good"], ["PROJECTION", "Sinkhorn Doubly-Stoch", "good"], ["ROW / COL SUM", "Exact 1.000 (||H||≤1)", "good"], ["MAX EIG @ L100", "Exact 1.000 ✓", "good"]],
          ["grad", "ns5", "mhc", "llm"], [["grad", "ns5"], ["ns5", "mhc", "good"], ["mhc", "llm", "good"]],
          [{ from: "mhc", to: "llm", label: "4×4 Birkhoff convex mix (||H||_2 ≤ 1)!", color: "violet", stream: "mHC 4-lane skip" }],
          { mhc: ["Rows=1, Cols=1, H_ij≥0!", "good"], llm: ["Zero explosion @ 100+ layers!", "good"] },
          ["In **`mHC` (`arXiv:2512.24880`, Dec 2025)**, DeepSeek widens the residual highway into **4 parallel lanes** and projects every `4×4` skip-mixing matrix `H_res` onto the **Birkhoff polytope (Doubly Stochastic Matrices)** via ~10 alternating row/column normalizations (**Sinkhorn–Knopp**).", "Because doubly-stochastic matrices are closed under multiplication and have spectral norm `<= 1.0`, multiplying 100 layers together **can NEVER explode or vanish**!"],
          { label: "KEY IDEA", text: "Convex combinations (`H_ij >= 0`, row sums = 1, col sums = 1) mathematically guarantee non-expansive signal propagation across arbitrary depth!" },
          ["+ +2.1% BBH & +2.3% DROP reasoning boost at just 6.7% fused kernel cost", "+ Adopted in 2026 frontier backbones (`DeepSeek-V4`)"]
        ),
        sc("4 In action", "LIVE", "Kimi-K2 (1 Trillion params, 15.5T tokens): Zero loss spikes with MuonClip!",
          [["MODEL SCALE", "1,000B (1 Trillion!)", "good"], ["TOKENS", "15.5 Trillion", "good"], ["LOSS SPIKES", "0 spikes! (MuonClip)", "good"], ["EFFICIENCY", "+30% vs AdamW!", "good"]],
          ["grad", "ns5", "mhc", "llm"], [["grad", "ns5", "good"], ["ns5", "mhc", "good"], ["mhc", "llm", "good"]],
          [{ from: "ns5", to: "llm", label: "Muon + QK-Clip (max logit ≤ 100)", color: "emerald", stream: "MuonClip 1T" }],
          { ns5: ["Aspect scale √(d_out/d_in)", "good"], llm: ["15.5T tok, 0 spikes ✓", "good"] },
          ["Moonshot's **1-Trillion-parameter `Kimi-K2`** paired `Muon` with **`QK-Clip` (`MuonClip`)**—gently rescaling query/key projection matrices whenever any head's max attention logit exceeds `τ = 100`—completing a **15.5-trillion-token run with ZERO loss spikes**!"],
          { tone: "tip", label: "RMS NORM TRANSFER SCALING", text: "Scaling Muon updates by `0.2 * sqrt(max(d_out, d_in))` matches `AdamW` RMS update magnitudes so you can reuse existing `AdamW` learning-rate schedules directly!" },
          ["+ Drop-in LR compatibility via `0.2 * sqrt(max(A, B))`", "+ `MuonClip` tames max attention logits without hurting expressivity"]
        ),
        sc("5 Techniques", "TUNING", "Hybrid Optimizer Routing: Muon for 2D Hidden Matrices, AdamW for 1D & Embeddings!",
          [["W_Q, W_K, W_V, MLP", "→ Muon (2D)", "good"], ["embed_tokens", "→ AdamW (Lookup!)", "good"], ["lm_head & Norm", "→ AdamW (1D/Vocab)", "good"], ["mHC KERNEL", "Fused TileLang SRAM", "good"]],
          ["grad", "ns5", "mhc", "llm"], [["grad", "ns5"], ["ns5", "mhc", "good"], ["mhc", "llm", "good"]],
          [{ from: "grad", to: "ns5", label: "2D hidden matrices → Muon", color: "blue", stream: "2D param group" }, { from: "grad", to: "llm", label: "Embeddings / 1D → AdamW", color: "cyan", stream: "1D/embed group" }],
          { ns5: ["2D dense/MoE matrices only!", "info"], mhc: ["Fused SRAM Sinkhorn", "good"] },
          ["In PyTorch (`torch.optim.Muon`), always split parameters into two groups: **hidden 2D matrices** go to `Muon`, while **token embeddings, `lm_head` classifier rows, and 1D `RMSNorm` gains** stay on `AdamW`! And for `mHC`, fuse the `4×4` Sinkhorn mixing with `RMSNorm` in SRAM so `4×` wider streams don't bottleneck HBM!"],
          { label: "KEY IDEA", text: "Vocabulary embeddings are sparse row lookups, not dense linear operators—keep them on `AdamW`!" },
          ["+ Clean 10-line parameter-group split in PyTorch", "+ Distributed `DistMuon` shards momentum cleanly under ZeRO/FSDP"]
        ),
        sc("6 Watch out", "TRAP", "Running Muon on `embed_tokens` or forgetting Frobenius normalization before NS5!",
          [["MUON ON EMBED", "Scrambles rare words!", "bad"], ["NO FROB NORM", "||X_0|| > √3 diverges!", "bad"], ["UNFUSED mHC", "4× HBM bandwidth!", "warn"], ["FIX", "Normalize X_0 = G/||G||_F", "good"]],
          ["grad", "ns5", "llm"], [["grad", "ns5", "bad"], ["ns5", "llm", "bad"]],
          [{ from: "grad", to: "ns5", label: "||X_0|| > 1 → X⁵ explodes to Inf!", color: "rose", stream: "polynomial blowup" }],
          { ns5: ["Must divide by ||G||_F + ε!", "bad"], llm: ["Keep embed_tokens off Muon!", "warn"] },
          ["**Mathematical must-know**: the quintic Newton–Schulz polynomial `3.44X - 4.78X^3 + 2.03X^5` **only converges for singular values in `[0, 1]`**! If you forget `X = G / (G.norm() + 1e-7)` first so `σ_max <= 1`, `X^5` explodes to `Infinity` on step 1!"],
          { tone: "warn", label: "WATCH OUT", text: "For `QKV` fused weights (`[3*d, d]`), orthogonalize `W_Q`, `W_K`, and `W_V` slices **separately** rather than as one giant concatenated matrix!" },
          ["! Orthogonalizing fused `[W_Q; W_K; W_V]` couples Q, K, V subspaces", "! Missing `G / ||G||_F` pre-normalization diverges immediately"]
        ),
        sc("7 Recap", "RECAP", "Muon + mHC modernized the two oldest building blocks in deep learning",
          [["OPTIMIZER", "Muon (5-step NS BF16)", "good"], ["GUARD", "MuonClip + AdamW 1D", "good"], ["RESIDUAL", "4-Stream Sinkhorn mHC", "good"], ["NEXT", "Ch 17: AWQ & FP8!", "good"]],
          ["grad", "ns5", "mhc", "llm"], [["grad", "ns5", "good"], ["ns5", "mhc", "good"], ["mhc", "llm", "good"]],
          [{ from: "grad", to: "ns5", label: "equalize σ", color: "amber", stream: "Muon" }, { from: "mhc", to: "llm", label: "norm-safe 4-lane", color: "emerald", stream: "mHC" }],
          { ns5: ["30% faster tokens ✓", "good"], mhc: ["Deep stability ✓", "good"] },
          ["Once your frontier model is trained, how do we shrink 16-bit weights down to **8-bit (`FP8`) and 4-bit (`AWQ`)** without getting destroyed by 1% giant activation outlier channels? Next in **Chapter 17**: **Quantization Internals (`AWQ`, `FP8` & Activation Outliers)**!"],
          { tone: "tip", label: "RECAP", text: "Use `Muon` (+ `QK-Clip`) on 2D hidden matrices, `AdamW` on embeddings/1D norms, and Sinkhorn `mHC` for multi-lane residuals." },
          ["+ 35% higher pretraining token efficiency + 50% less 2D momentum RAM"],
          { note: { title: "MUON + mHC SUMMARY", lines: ["Muon : 5 BF16 NS steps -> U·Vᵀ", "Rule : 2D -> Muon, Embed -> AdamW", "mHC  : 4×4 Sinkhorn doubly-stoch", "Next : AWQ & FP8 Quantization!"] } }
        )
      ]
    },

    // ========================================================================
    // ID 19 (Ch 17): Quantization Internals (AWQ, FP8 & Activation Outliers)
    // ========================================================================
    19: {
      zoneTitle: "LOW-BIT QUANTIZATION LAB: ACTIVATION OUTLIERS, AWQ & FP8",
      entities: [
        { id: "act",  kind: "tensor",  x: -185, y: -40, color: "amber",   label: "Activations X",     sub: "0.5% channels spike ±100!" },
        { id: "awq",  kind: "adapter", x: -55,  y: -55, color: "emerald", label: "AWQ / SmoothQuant", sub: "scale s: (X/s)·(s·W)!" },
        { id: "w4",   kind: "memory",  x: 55,   y: 55,  color: "violet",  label: "INT4 / FP8 Weights", sub: "group-128 / E4M3 Tensor" },
        { id: "gpu",  kind: "gpu",     x: 175,  y: -25, color: "slate",   label: "Low-Bit Kernel",    sub: "3.5× shrink, 2.8× tok/s!" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "Naive round-to-nearest INT8/INT4 wrecks 70B models—because of 0.5% outlier channels!",
          [["NORMAL X_i", "[-1.2, +1.2]", "good"], ["OUTLIER X_42", "+96.4! (80× huge!)", "bad"], ["NAIVE INT4", "15 of 16 bins wasted!", "bad"], ["PERPLEXITY", "5.2 → 48.9 💥", "bad"]],
          ["act", "w4", "gpu"], [["act", "w4", "bad"], ["w4", "gpu", "bad"]],
          [{ from: "act", to: "w4", label: "Channel #42 = +96.4 crushes grid!", color: "rose", stream: "activation outlier" }],
          { act: ["Emergent >6B outliers!", "bad"], w4: ["99% channels round to 0!", "bad"] },
          ["Above ~6B parameters, Transformers spontaneously develop **Emergent Activation Outliers**: ~0.5% of hidden channels consistently spike to `±60..120` across *every* token, while 99.5% of channels sit quietly in `[-1.5, +1.5]`!", "If you apply naive per-tensor quantization, that single `+96` spike stretches step size `Δ` so wide that **all 99.5% normal channels squash into `0`**!"],
          { label: "KEY IDEA", text: "Weights `W` are smooth bell curves, while Activations `X` have fixed-channel extreme spikes—treating all weights equally fails!" },
          ["! Naive `RTN` 4-bit/8-bit collapses coding & math reasoning", "! Mixed-precision decomposition (`LLM.int8()`) slows GPU kernels via scatter/gather"]
        ),
        sc("2 The idea", "IDEA", "AWQ: Protect the 1% weight channels that multiply big activations via reversible scaling!",
          [["SALIENT W", "Top 1% by ||X_j||", "good"], ["EQUIVALENCE", "(X/s)·(s·W) == X·W!", "good"], ["MIXED BIT?", "No! Pure uniform INT4!", "good"], ["QUALITY", "99.3% of BF16!", "good"]],
          ["act", "awq", "w4", "gpu"], [["act", "awq", "good"], ["awq", "w4", "good"], ["w4", "gpu", "good"]],
          [{ from: "act", to: "awq", label: "measure mean |X_j|", color: "amber", stream: "calibration" }, { from: "awq", to: "w4", label: "scale salient cols × s > 1", color: "emerald", stream: "AWQ protection" }],
          { awq: ["Zero mixed-precision branches!", "good"], w4: ["100% uniform INT4!", "good"] },
          ["**Activation-Aware Weight Quantization (`AWQ`, MLSys '24 Best Paper)** observes that **which** 1% of weight columns matter most isn't determined by `|W|`—it's determined by **activation magnitude `|X|`**! A tiny `0.02` quantization error multiplied by an `80.0` activation outlier injects a `1.60` error!", "Multiplying salient weight columns by `s > 1` before INT4 rounding (and fusing `1/s` into the preceding `RMSNorm`!) slashes relative rounding error while keeping **100% uniform, hardware-friendly INT4 weights**!"],
          { tone: "tip", label: "FUSED INTO RMSNORM FOR FREE!", text: "The inverse scale `X / s` is absorbed offline into the preceding `RMSNorm` gamma vector—adding **zero** runtime instructions!" },
          ["+ 3.5× smaller VRAM (`70B`: 140 GB → 39 GB -> fits 1 GPU!)", "+ Zero sparse/FP16 branching overhead in CUDA"],
          { note: { title: "AWQ vs FP8 AT A GLANCE", lines: ["W4A16 (AWQ) : Best for Small-Batch!", "W8A8  (FP8) : Best for High-QPS!", "FP8 Format  : E4M3 (Fwd) / E5M2 (Grad)"] } }
        ),
        sc("3 How it works", "FLOW", "W4A16 (Memory-Bound Winner) vs Native FP8 E4M3 (Compute-Bound Winner)!",
          [["BATCH 1–16", "W4A16 AWQ (2.8× fast)", "good"], ["BATCH 64+", "FP8 Tensor Cores (2×)", "good"], ["GROUP SIZE", "g = 128 per scale", "good"], ["HADAMARD", "QuaRot / SpinQuant", "good"]],
          ["act", "awq", "w4", "gpu"], [["act", "awq"], ["awq", "w4", "good"], ["w4", "gpu", "good"]],
          [{ from: "w4", to: "gpu", label: "Marlin W4A16 unpack in registers!", color: "violet", stream: "Marlin kernel" }],
          { w4: ["Group-128 scales", "info"], gpu: ["2× FP8 TFLOPS on H100/MI300X!", "good"] },
          ["Choose your format by hardware bottleneck: **`W4A16` (`AWQ` + `Marlin` kernel)** stores weights in 4-bit, streams `4×` fewer bytes over HBM, unpacks to `FP16` in GPU registers, and wins at **small/medium batch decode**!", "**`W8A8 FP8` (`E4M3`)** quantizes *both* `W` and `X` to 8-bit floats so Hopper/MI300X/Blackwell **FP8 Tensor Cores run at `2×` peak TFLOPS**—winning on **prefill & high-QPS serving**!"],
          { label: "KEY IDEA", text: "`E4M3` (4 exponent, 3 mantissa bits, range `±448`) gives precision for forward weights/activations; `E5M2` (`±57,344`) covers wide backward gradients." },
          ["+ Blockwise `128×128` FP8 scaling (`DeepSeek-V3`) enables native FP8 pretraining!", "+ Orthogonal Hadamard rotations (`QuaRot`/`SpinQuant`) smear outliers evenly for `W4A4`/`FP4`!"]
        ),
        sc("4 In action", "LIVE", "70B LLM runs on a single 48 GB / 80 GB GPU at 2.7× higher tokens/sec",
          [["70B BF16", "140 GB (Needs 2 GPUs)", "bad"], ["70B AWQ INT4", "39 GB (1 GPU + KV!)", "good"], ["DECODE SPEED", "31 → 84 tok/s!", "good"], ["MMLU RETAINED", "99.2%", "good"]],
          ["act", "awq", "w4", "gpu"], [["act", "awq", "good"], ["awq", "w4", "good"], ["w4", "gpu", "good"]],
          [{ from: "act", to: "gpu", label: "single-GPU zero-TP serving!", color: "emerald", stream: "fast decode" }],
          { w4: ["39 GB weights!", "good"], gpu: ["84 tok/s on 1 GPU ✓", "good"] },
          ["Fitting a 70B model onto **1 GPU instead of 2** eliminates cross-GPU `all_reduce` latency at every single layer AND frees 40+ GB of HBM for PagedAttention KV cache!"],
          { tone: "tip", label: "BLACKWELL NVFP4 / MXFP4 (2025–2026)", text: "Next-gen `MXFP4 / NVFP4` hardware microscaling shares an 8-bit block exponent per 16–32 elements right inside Tensor Core silicon—delivering native 4-bit matmuls!" },
          ["+ Eliminates multi-GPU communication tax when shrinking `2 GPUs -> 1 GPU`", "+ Stackable with `FP8` KV Cache quantization"]
        ),
        sc("5 Techniques", "TUNING", "GPTQ Hessian error compensation vs AWQ generalizability",
          [["GPTQ", "OBS Hessian col-by-col", "info"], ["AWQ", "128 calib samples, no overfit", "good"], ["SMOOTHQUANT", "Migrate α=0.5 X↔W", "good"], ["GATED ATTN", "Prevents outliers @ birth!", "good"]],
          ["act", "awq", "w4", "gpu"], [["act", "awq"], ["awq", "w4", "good"], ["w4", "gpu", "good"]],
          [{ from: "awq", to: "w4", label: "grid-search α ∈ [0, 1] scale", color: "cyan", stream: "calibration" }],
          { awq: ["Generalizes across domains!", "good"] },
          ["Unlike `GPTQ` (which uses second-order Hessian updates to reconstruct calibration outputs and can overfit if calibrated solely on prose when serving code), `AWQ` only searches a 1-scalar-per-channel exponent `s = mean(|X|)^α`—preserving cross-domain coding & math generalization cleanly!"],
          { label: "KEY IDEA", text: "Always include representative **code + math + multilingual** samples in your 128-prompt calibration set!" },
          ["+ Calibrates in minutes with zero backpropagation", "+ Keep `embed_tokens` & `lm_head` in `FP16/BF16`"]
        ),
        sc("6 Watch out", "TRAP", "Running W4A16 without fused Marlin/CUTLASS kernels actually makes inference SLOWER!",
          [["NAIVE DEQUANT", "Unpack W to HBM first!", "bad"], ["LATENCY", "1.4× SLOWER than FP16!", "bad"], ["SMALL 1B–3B", "4-bit hurts dense 1B!", "warn"], ["FIX", "Use Marlin / FP8", "good"]],
          ["act", "awq", "w4", "gpu"], [["w4", "gpu", "bad"]],
          [{ from: "w4", to: "gpu", label: "slow Python dequantize before matmul!", color: "rose", stream: "unfused kernel trap" }],
          { w4: ["Unpacked to FP16 in HBM!", "bad"], gpu: ["Slower than unquantized!", "bad"] },
          ["**Classic benchmarking surprise**: if your serving engine lacks a fused **`Marlin` / `Machete` W4A16 kernel** for your GPU arch (or you hit large batch sizes `B > 128` where `W4A16` dequantization ALU instructions bottleneck compute), `INT4` runs **slower than native `FP8` or `BF16`**! Also, tiny `1B–3B` overtrained models (`Llama-3.2-1B`, `Qwen3-1.7B`) pack information densely and lose noticeable IQ at 4-bit—prefer `FP8` on tiny models!"],
          { tone: "warn", label: "WATCH OUT", text: "Verify `Using MarlinLinearKernel` in `vLLM` startup logs—and prefer `FP8` over `INT4` at high batch sizes (`B >= 64`) or on sub-3B models!" },
          ["! Unfused `W4A16` pays dequantize overhead with zero bandwidth win", "! Overtrained `<3B` models are much more sensitive to 4-bit rounding than `70B` models"]
        ),
        sc("7 Recap", "RECAP", "Protect the 1% outlier channels, match W4A16 vs FP8 to batch size",
          [["OUTLIERS", "0.5% channels ±100", "warn"], ["LOW BATCH", "W4A16 AWQ + Marlin", "good"], ["HIGH QPS", "Native FP8 (E4M3)", "good"], ["NEXT", "Ch 18: Speculative Dec!", "good"]],
          ["act", "awq", "w4", "gpu"], [["act", "awq", "good"], ["awq", "w4", "good"], ["w4", "gpu", "good"]],
          [{ from: "act", to: "awq", label: "smooth outliers", color: "amber", stream: "AWQ" }, { from: "w4", to: "gpu", label: "3.5× smaller, 2.7× fast", color: "emerald", stream: "low-bit" }],
          { awq: ["(X/s)·(s·W) exact!", "good"], gpu: ["Production standard ✓", "good"] },
          ["Even with 4-bit weights, autoregressive decoding still emits **1 token per serial forward pass**. How do we emit **3 to 5 exact target-model tokens in ONE pass**? Next in **Chapter 18**: **Speculative Decoding**!"],
          { tone: "tip", label: "RECAP", text: "Use `AWQ W4A16` (`Marlin`) when HBM capacity/low-batch bandwidth rules, and `FP8` when high-throughput Tensor Cores rule." },
          ["+ Unlocked single-GPU 70B serving and native FP8 foundation training"],
          { note: { title: "QUANTIZATION CHEAT SHEET", lines: ["Trap : 0.5% channels spike ±100", "AWQ  : Scale salient cols via |X|", "B<32 : W4A16 (Marlin) wins", "B>64 : Native FP8 (E4M3) wins"] } }
        )
      ]
    },

    // ========================================================================
    // ID 9 (Ch 18): Speculative Decoding
    // ========================================================================
    9: {
      zoneTitle: "LOSSLESS SPECULATIVE DECODING (DRAFT + PARALLEL VERIFY)",
      entities: [
        { id: "draft",  kind: "adapter", x: -180, y: -40, color: "cyan",    label: "Tiny Draft / MTP",  sub: "guesses γ = 5 tokens fast!" },
        { id: "target", kind: "llm",     x: -35,  y: -55, color: "violet",  label: "70B Target Model",  sub: "1 parallel forward pass!" },
        { id: "verify", kind: "router",  x: 70,   y: 60,  color: "emerald", label: "Rejection Sampler", sub: "min(1, p_target / q_draft)" },
        { id: "out",    kind: "gpu",     x: 180,  y: -25, color: "slate",   label: "2.6× Exact Stream", sub: "100% target distribution!" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "Why 1-token-at-a-time decoding leaves 95% of your GPU Tensor Cores idle!",
          [["WEIGHT LOAD", "70 GB per token!", "bad"], ["ARITHMETIC", "1 vector (95% idle!)", "bad"], ["5 TOKENS", "5×70 = 350 GB read!", "bad"], ["SPEED", "28 tok/s", "bad"]],
          ["target", "out"], [["target", "out", "bad"]],
          [{ from: "target", to: "out", label: "haul 70 GB just to say \"return\"!", color: "rose", stream: "serial 1-tok bottleneck" }],
          { target: ["5 serial weight loads!", "bad"], out: ["Bandwidth-starved!", "bad"] },
          ["During `Batch = 1` decoding, generating `return result + 1` (`5` easy tokens!) forces the GPU to stream **all 70 GB of weights from HBM five separate times**!", "Here is the hardware secret that makes Speculative Decoding possible: **scoring `5` tokens in parallel takes almost the EXACT SAME wall-clock milliseconds (`~22 ms`) on GPU as scoring `1` token**—because the 70 GB weights are loaded from HBM **once** and reused across all 5 tokens in SRAM!"],
          { label: "KEY IDEA", text: "Checking `5` candidate tokens in parallel on a 70B model costs ~`1.05×` the time of generating `1` token!" },
          ["! Serial decoding pays full HBM weight-read latency on trivial tokens (`'the'`, `')'`, `'import'`)"]
        ),
        sc("2 The idea", "IDEA", "Guess 5 tokens cheaply—verify ALL 5 in ONE parallel 70B pass + 1 bonus token!",
          [["DRAFT COST", "5 × 1.5 ms = 7.5 ms", "good"], ["70B VERIFY", "1 pass = 22 ms!", "good"], ["ACCEPTED", "4 + 1 bonus = 5 tok!", "good"], ["SPEEDUP", "28 → 76 tok/s (2.7×!)", "good"]],
          ["draft", "target", "verify", "out"], [["draft", "target", "good"], ["target", "verify", "good"], ["verify", "out", "good"]],
          [{ from: "draft", to: "target", label: "draft [d_1, d_2, d_3, d_4, d_5]", color: "cyan", stream: "5 draft guesses" }, { from: "target", to: "verify", label: "p(x_1..x_6) in 1 pass!", color: "violet", stream: "parallel verify" }, { from: "verify", to: "out", label: "emit 5 tokens @ once!", color: "emerald", stream: "accepted burst" }],
          { draft: ["1B / EAGLE / MTP drafter", "info"], target: ["1 HBM weight read!", "good"], verify: ["+1 free bonus token!", "good"] },
          ["A tiny **Draft Model** (or `EAGLE-3` / `DeepSeek-V3 MTP` head) rapidly guesses `γ = 5` candidate tokens `[d_1..d_5]`. Then the **70B Target Model** processes `[prefix, d_1, d_2, d_3, d_4, d_5]` in **ONE parallel causal forward pass**!", "Even if all 5 drafts are accepted, the Target Model's logits at position `d_5` **already give token `#6` for free (`γ + 1` tokens in 1 pass!)**!"],
          { tone: "tip", label: "ZERO QUALITY LOSS — MATHEMATICALLY EXACT!", text: "Speculative Decoding is **NOT an approximation**: output tokens follow the **exact 100% mathematical probability distribution** of the 70B Target Model—even at `Temperature = 1.0`!" },
          ["+ Up to `γ + 1` tokens emitted per single 70B weight load", "+ Zero benchmark degradation (`0.00%` accuracy loss)"],
          { note: { title: "WALL-CLOCK ARITHMETIC", lines: ["5 serial 70B steps : 5 × 22 = 110 ms", "5 draft + 1 verify : 7 + 23 =  30 ms!", "Result (all 5 ok)  : 3.6× FASTER!"] } }
        ),
        sc("3 How it works", "FLOW", "Modified Rejection Sampling guarantees exact p_target(x) at any Temperature!",
          [["ACCEPT RULE", "u < min(1, p / q)", "good"], ["IF p ≥ q", "100% Accepted ✓", "good"], ["ON REJECT k", "Sample norm(max(0,p−q))!", "good"], ["DISTRIBUTION", "Exact p_target(x)!", "good"]],
          ["draft", "target", "verify", "out"], [["draft", "target"], ["target", "verify", "good"], ["verify", "out", "good"]],
          [{ from: "target", to: "verify", label: "compare p_target(d_i) vs q_draft(d_i)", color: "amber", stream: "p/q ratio" }, { from: "verify", to: "out", label: "exact residual resample!", color: "emerald", stream: "lossless fix" }],
          { verify: ["p_out(x) ≡ p_target(x)!", "good"] },
          ["At `Temperature = 0` (greedy), verification is simple `argmax` matching up to the first mismatch—where the Target Model immediately supplies its own true `argmax` token! (You **never** make <1 token of progress!)", "At `Temperature > 0`, **Modified Rejection Sampling** accepts draft `d_k` with probability `min(1, p(d_k)/q(d_k))`, and on the *first* rejection resamples directly from residual distribution `normalize(max(0, p - q))`—proving `P_emitted(x) == p_target(x)` identically!"],
          { label: "KEY IDEA", text: "Even when Draft #1 is rejected (`0` drafts accepted), you STILL emit 1 valid target token from `max(0, p - q)`—never zero progress!" },
          ["+ Works for both Greedy (`T=0`) and Stochastic (`T>0`) sampling", "+ Discard draft KV tail past first rejection and continue cleanly"]
        ),
        sc("4 In action", "LIVE", "Coding, JSON, RAG citations & DeepSeek MTP hit 80–90% acceptance rates!",
          [["PYTHON / JSON", "3.1× speedup!", "good"], ["RAG QUOTES", "Prompt Lookup 3.5×!", "good"], ["EAGLE-3 / MTP", "Zero tokenizer mismatch", "good"], ["SLA LATENCY", "-65% p50 TPOT", "good"]],
          ["draft", "target", "verify", "out"], [["draft", "target", "good"], ["target", "verify", "good"], ["verify", "out", "good"]],
          [{ from: "draft", to: "out", label: "EAGLE-3 / MTP 84% accept rate!", color: "emerald", stream: "3× code speed" }],
          { draft: ["Native MTP / EAGLE-3", "good"], out: ["88 tok/s exact 70B ✓", "good"] },
          ["Structured tasks like **code edits, JSON tool calls, SQL, and extractive RAG** have high token predictability (`α ≈ 0.82–0.90`), yielding **2.5× to 3.5× wall-clock speedups**! In 2025–2026, **`DeepSeek-V3` Multi-Token Prediction (`MTP`)** and **`EAGLE-3`** build lightweight hidden-state drafters right onto the target model itself!"],
          { tone: "tip", label: "N-GRAM PROMPT LOOKUP (0 DRAFT GPU RAM!)", text: "When editing code or summarizing docs, **Prompt Lookup Decoding** copies `n`-grams directly from the input prompt with **zero neural draft model**—hitting 3× speed on code diffs!" },
          ["+ `MTP` trains next-2-token heads natively during pretraining", "+ Prompt Lookup needs 0 MB extra VRAM on code-edit tasks"]
        ),
        sc("5 Techniques", "TUNING", "Dynamic draft length γ adaptation based on draft confidence entropy",
          [["HIGH CONF q>0.8", "Extend γ = 6..8", "good"], ["LOW CONF q<0.3", "Stop drafting early!", "good"], ["EXPECTED TOK", "(1 − α^(γ+1))/(1 − α)", "info"], ["SHARED VOCAB", "Mandatory!", "warn"]],
          ["draft", "target", "verify", "out"], [["draft", "target"], ["target", "verify", "good"], ["verify", "out", "good"]],
          [{ from: "draft", to: "target", label: "stop draft when entropy spikes!", color: "cyan", stream: "dynamic γ" }],
          { draft: ["Confidence-gated γ!", "good"], verify: ["Zero wasted draft steps", "good"] },
          ["Fixed `γ = 6` wastes 4 draft steps if the drafter was already confused (`max q = 0.22`) at step 2! **Dynamic Speculative Decoding** halts drafting the instant draft confidence drops below threshold `θ`, maximizing net speedup across mixed creative + structured prompts."],
          { label: "KEY IDEA", text: "Expected tokens per verify step follows the geometric series `(1 - α^{γ+1}) / (1 - α)`—climbing sharply as acceptance `α` rises from `0.6 -> 0.85`!" },
          ["+ Automatic fallback to `γ=1` when creative entropy spikes", "+ Supported natively in `vLLM --speculative-config`"]
        ),
        sc("6 Watch out", "TRAP", "At large batch sizes (B >= 64), Speculative Decoding can LOWER total throughput!",
          [["HIGH BATCH B=128", "Already compute-bound!", "bad"], ["5× VERIFY TOK", "5× more Tensor FLOPs!", "bad"], ["TOKENIZER DIFF", "Llama-2 vs Llama-3 ✗", "bad"], ["FIX", "Disable spec above QPS knee", "good"]],
          ["draft", "target", "verify", "out"], [["draft", "target", "bad"], ["target", "out", "bad"]],
          [{ from: "draft", to: "target", label: "128 × 6 = 768 tokens → Compute-bound stall!", color: "rose", stream: "compute overload" }],
          { target: ["Tensor Cores 100% maxed!", "bad"], out: ["Throughput drops @ B=128!", "bad"] },
          ["**Why Speculative Decoding works at low/medium batch and reverses at huge batch**: it trades *spare idle FLOPs* to save HBM bandwidth. When `Batch = 128` already saturates 100% of GPU Tensor Cores, multiplying active tokens by `6×` (`768` tokens) **slows the forward pass down linearly**! Smart schedulers disable speculation dynamically above a batch-size threshold!"],
          { tone: "warn", label: "WATCH OUT", text: "Standard Speculative Decoding requires Draft & Target to share the **exact same Tokenizer ID table**—and remember to truncate/rewind uncommitted KV slots on rejected tokens!" },
          ["! Hurts throughput when GPU is already 100% compute-bound", "! Uncleaned rejected KV cache entries corrupt subsequent tokens"]
        ),
        sc("7 Recap", "RECAP", "Turn spare GPU FLOPs into 2.5×–3.5× faster lossless generation",
          [["GUARANTEE", "100% Exact Target Dist", "good"], ["BEST FIT", "Low/Mid Batch + Code", "good"], ["MODERN DRAFTER", "EAGLE-3 / Native MTP", "good"], ["NEXT", "Ch 19: Medusa Heads!", "good"]],
          ["draft", "target", "verify", "out"], [["draft", "target", "good"], ["target", "verify", "good"], ["verify", "out", "good"]],
          [{ from: "draft", to: "target", label: "fast draft", color: "cyan", stream: "draft" }, { from: "verify", to: "out", label: "2.8× exact stream", color: "emerald", stream: "verified" }],
          { verify: ["Lossless p_target(x)", "good"], out: ["3× faster latency ✓", "good"] },
          ["What if you don't want to manage a separate Draft Model at all—can the Target Model grow lightweight **extra prediction heads** and verify a **whole tree of candidate phrases** at once? Next in **Chapter 19**: **Medusa Heads & Tree Attention**!"],
          { tone: "tip", label: "RECAP", text: "Pair `EAGLE-3` or native `MTP` with dynamic batch-aware throttling for 2.5–3× lower user latency at zero accuracy cost." },
          ["+ Exact mathematical equivalence via Modified Rejection Sampling"],
          { note: { title: "SPECULATIVE DECODING", lines: ["Why   : 5 tok verify ≈ 1 tok time", "Math  : Accept min(1, p/q) + resid", "Draft : EAGLE-3 / MTP / Lookup", "Limit : Throttle when B > 48!"] } }
        )
      ]
    },

    // ========================================================================
    // ID 15 (Ch 19): Medusa Heads
    // ========================================================================
    15: {
      zoneTitle: "SELF-DRAFTING MEDUSA HEADS & CUSTOM TREE ATTENTION MASK",
      entities: [
        { id: "trunk", kind: "llm",     x: -180, y: -35, color: "violet",  label: "Frozen LLM Trunk",  sub: "last hidden state h_t" },
        { id: "heads", kind: "adapter", x: -45,  y: -55, color: "amber",   label: "K=4 Medusa Heads",  sub: "predict t+2, t+3, t+4, t+5!" },
        { id: "tree",  kind: "router",  x: 65,   y: 60,  color: "emerald", label: "Candidate Tree",    sub: "64 paths in 1 Tree-Attn mask!" },
        { id: "gpu",   kind: "gpu",     x: 180,  y: -25, color: "slate",   label: "Longest Prefix Win", sub: "single-model 2.5× decode!" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "Deploying a separate Draft Model brings operational headaches in production",
          [["2 MODELS", "Split VRAM & Paged KV", "warn"], ["TOKENIZER", "Must match 100%", "warn"], ["DISTRIBUTED TP", "Awkward TP=8 tiny draft", "bad"], ["GOAL", "1 Self-Drafting Model!", ""]],
          ["trunk", "gpu"], [["trunk", "gpu", "bad"]],
          [{ from: "trunk", to: "gpu", label: "separate draft model complicates TP=8!", color: "rose", stream: "dual-model ops pain" }],
          { trunk: ["Main 70B @ TP=8", "info"], gpu: ["Tiny 0.5B hates TP=8!", "bad"] },
          ["In multi-GPU serving (`TP = 8`), sharding a tiny 0.5B standalone Draft Model across 8 GPUs incurs 80 layers of tiny `all_reduce` syncs—making the drafter disappointingly slow while forcing you to manage **two separate PagedAttention KV pools**!", "Can one single model draft its own future tokens in **one parallel step**?"],
          { label: "KEY IDEA", text: "Attach `K` lightweight 1-layer residual MLP **Medusa Heads** directly onto the Target Model's final hidden state `h_t`!" },
          ["! Standalone small drafters bottleneck on `TP=8` communication latency", "! Managing dual KV caches complicates serving schedulers"]
        ),
        sc("2 The idea", "IDEA", "One hidden state h_t predicts t+1, t+2, t+3, t+4 simultaneously!",
          [["EXTRA HEADS", "4 tiny SiLU MLPs", "good"], ["DRAFT STEPS", "1 simultaneous step!", "good"], ["VRAM OVERHEAD", "< 1.5% params", "good"], ["OPS COMPLEXITY", "Single model!", "good"]],
          ["trunk", "heads", "gpu"], [["trunk", "heads", "good"], ["heads", "gpu", "good"]],
          [{ from: "trunk", to: "heads", label: "final hidden vector h_t", color: "violet", stream: "shared trunk" }, { from: "heads", to: "gpu", label: "parallel guesses [t+2..t+5]!", color: "amber", stream: "4 Medusa heads" }],
          { heads: ["Head k predicts t+k+1!", "good"], gpu: ["Zero extra KV cache!", "good"] },
          ["**Medusa** (`Cai et al.`) freezes the base LLM (`Medusa-1`) and trains `K = 4` tiny 1-layer residual heads (`SiLU(W_1^{(k)} h_t) + h_t`) on top of `h_t` in just a few GPU hours: Head 0 is the original `lm_head` (`t+1`), Head 1 predicts `t+2`, Head 2 predicts `t+3`, Head 3 predicts `t+4`!"],
          { tone: "tip", label: "INDEPENDENT HEAD CHALLENGE", text: "Wait—because Head 2 (`t+3`) doesn't know which word Head 1 (`t+2`) just picked (`'return x'` vs `'if x'`), its single top-1 guess might mismatch Head 1! That's why Medusa pairs heads with **Tree Attention**!" },
          ["+ Zero sequential draft loop—all 4 heads fire in parallel", "+ Inherits exact `TP=8` layout and tokenizer automatically"],
          { note: { title: "MEDUSA vs EAGLE-3 / MTP", lines: ["Medusa  : Parallel independent heads", "TreeAttn: Verifies 64 branches in 1 pass", "EAGLE/MTP: Adds lightweight token chain"] } }
        ),
        sc("3 How it works", "FLOW", "Tree Attention verifies 64 candidate continuations in ONE forward pass!",
          [["CANDIDATE PATHS", "Top-k Cartesian Tree", "good"], ["PACKED TOKENS", "64 tree nodes", "good"], ["MASK", "Ancestor-only Tree Mask!", "good"], ["KV COMMIT", "Commit winning path!", "good"]],
          ["trunk", "heads", "tree", "gpu"], [["trunk", "heads"], ["heads", "tree", "good"], ["tree", "gpu", "good"]],
          [{ from: "heads", to: "tree", label: "top-3 × top-2 branches = 64 nodes", color: "amber", stream: "sparse tree" }, { from: "tree", to: "gpu", label: "1 non-causal Tree-Mask pass!", color: "emerald", stream: "Tree Attention" }],
          { tree: ["Node attends ONLY to ancestors!", "good"], gpu: ["Picks longest valid path!", "good"] },
          ["Instead of betting everything on a single linear chain `[top1, top1, top1]`, Medusa takes the **top-`k` predictions from each head** to build a compact **64-node Candidate Tree**!", "Using a custom **2D Tree Attention Mask** (each node attends to the prompt + **strictly its own parent ancestors**, ignoring sibling branches!) + **tree-depth RoPE positions**, the LLM verifies **all 64 candidate phrases in ONE 64-token forward pass**!"],
          { label: "KEY IDEA", text: "A 64-node tree packed into 1 forward pass gives dramatically higher acceptance length `E[τ]` than a 5-token linear chain!" },
          ["+ Sibling branches never pollute each other thanks to ancestor mask", "+ Tree-depth RoPE gives sibling candidates identical position `t+2`!"]
        ),
        sc("4 In action", "LIVE", "Typical Acceptance + EAGLE-3 / DeepSeek MTP evolution (2.3×–3.4× speedup!)",
          [["MEDUSA-1", "2.2× (Frozen trunk)", "good"], ["MEDUSA-2", "2.8× (Joint self-distill)", "good"], ["EAGLE-3", "3.4× (Feature chain!)", "good"], ["LATENCY", "-62% TPOT", "good"]],
          ["trunk", "heads", "tree", "gpu"], [["trunk", "heads", "good"], ["heads", "tree", "good"], ["tree", "gpu", "good"]],
          [{ from: "tree", to: "gpu", label: "accept 3.8 tokens / pass!", color: "emerald", stream: "verified branch" }],
          { tree: ["Dynamic Tree Pruning", "good"], gpu: ["2.8×–3.4× faster ✓", "good"] },
          ["**Typical Acceptance** further boosts creative-writing speed by accepting any natural high-probability branch whose token probability exceeds an entropy-adaptive floor. And **`EAGLE-2/3`** + **`DeepSeek MTP`** combine Medusa's single-model Tree Attention with 1 lightweight autoregressive feature-fusion step so Head 2 *does* see Token 1—reaching **`3.4×` lossless speed**!"],
          { tone: "tip", label: "WHY EAGLE-3 + TREE WON 2025–2026", text: "Feeding the embedding of drafted token `t+1` into a 1-layer feature predictor (`EAGLE-3` / `MTP`) cures Medusa's context-independence blind spot while keeping Tree Attention's parallel verification!" },
          ["+ `Medusa-1` needs zero base-model weight changes (`LoRA`-friendly!)", "+ `EAGLE-3` & `MTP` directly descend from Medusa + Tree Attention"]
        ),
        sc("5 Techniques", "TUNING", "Calibration-pruned sparse tree topologies & Self-Distillation training",
          [["FULL CARTESIAN", "10⁴ = 10,000 (Too big!)", "bad"], ["PRUNED TREE", "Top 64 high-acc nodes", "good"], ["LOSS", "KL Self-Distillation!", "good"], ["ROPE", "Shared depth offsets", "good"]],
          ["trunk", "heads", "tree", "gpu"], [["trunk", "heads"], ["heads", "tree", "good"], ["tree", "gpu", "good"]],
          [{ from: "heads", to: "tree", label: "keep top-64 highest E[accept] nodes", color: "cyan", stream: "pruned topology" }],
          { heads: ["Trained on KL(p_trunk || q_head)", "good"], tree: ["Optimal 64-node budget", "good"] },
          ["Never train Medusa heads on raw noisy human text—train them via **KL Self-Distillation against the base model's own probability distribution**, because at inference time the base model is the exact judge accepting or rejecting them!"],
          { label: "KEY IDEA", text: "Prune the Cartesian tree offline on calibration prompts to keep only the ~64 nodes with highest marginal acceptance per FLOP." },
          ["+ KL distillation aligns heads directly with the verifier", "+ `FlexAttention` / `FlashInfer` runs custom tree masks natively"]
        ),
        sc("6 Watch out", "TRAP", "Wrong RoPE positions on tree siblings or Typical-Acceptance quality drift!",
          [["LINEAR ROPE", "Assigns t+1..t+64! 💥", "bad"], ["TREE ROPE", "Depth t+depth(node) ✓", "good"], ["LOOSE TYPICAL", "Not exact lossless!", "warn"], ["FIX", "Strict Rejection for Math", "good"]],
          ["trunk", "heads", "tree", "gpu"], [["heads", "tree", "bad"], ["tree", "gpu", "bad"]],
          [{ from: "tree", to: "gpu", label: "linear pos 0..63 corrupts sibling RoPE!", color: "rose", stream: "RoPE tree bug" }],
          { tree: ["3 siblings all sit @ t+2!", "warn"], gpu: ["Pass explicit position_ids!", "bad"] },
          ["**Subtle kernel bug**: when packing 64 tree nodes into a flat 1D tensor `[node_0 .. node_63]`, default `position_ids = arange(64)` assigns node `#40` position `t+40` even though it represents **token `t+2`** of branch B! Always pass **tree-depth `position_ids`** AND gather only the winning branch's KV entries back into the cache!"],
          { tone: "warn", label: "WATCH OUT", text: "For strict math/code evals, use **Exact Rejection Sampling** rather than heuristic `Typical Acceptance`!" },
          ["! Flat sequential `position_ids` breaks tree verification completely", "! Must compact winning path `K, V` into contiguous cache positions"]
        ),
        sc("7 Recap", "RECAP", "Multi-head tree drafting turns 1 forward pass into 3–4 tokens—now meet 1,100 tok/s dLLMs!",
          [["MEDUSA", "K parallel MLP heads", "good"], ["VERIFY", "64-node Tree Attention", "good"], ["SUCCESSOR", "EAGLE-3 & Native MTP", "good"], ["NEXT", "Ch 20: Diffusion LLMs!", "good"]],
          ["trunk", "heads", "tree", "gpu"], [["trunk", "heads", "good"], ["heads", "tree", "good"], ["tree", "gpu", "good"]],
          [{ from: "trunk", to: "heads", label: "h_t", color: "violet", stream: "trunk" }, { from: "tree", to: "gpu", label: "2.8× single-model speed", color: "emerald", stream: "tree verify" }],
          { tree: ["Ancestor mask + depth RoPE", "good"], gpu: ["Zero 2nd model ✓", "good"] },
          ["Speculative Decoding and Medusa push left-to-right autoregressive models `3×` faster (`~150–250 tok/s`). What if we **abandon left-to-right autoregressive decoding completely** and unmask **64+ tokens simultaneously** at **`1,100 to 2,000 tokens/sec`**?! Next in **Chapter 20**: **Diffusion Language Models (`LLaDA`, `Mercury`, `Gemini Diffusion`)**!"],
          { tone: "tip", label: "RECAP", text: "Medusa pioneered single-model multi-token heads + Tree Attention—directly inspiring `EAGLE-3` and `DeepSeek MTP`." },
          ["+ Eliminates multi-model operational friction"],
          { note: { title: "MEDUSA HEADS SUMMARY", lines: ["Heads : K tiny MLPs on top of h_t", "Tree  : Ancestor mask + depth RoPE", "Train : KL self-distillation", "Next  : 2,000 tok/s Diffusion LLMs!"] } }
        )
      ]
    },

    // ========================================================================
    // ID 29 (Ch 20): Diffusion Language Models (dLLMs: LLaDA, Mercury & Gemini Diffusion)
    // ========================================================================
    29: {
      zoneTitle: "PARALLEL MASKED DIFFUSION LLM (LLaDA / MERCURY / GEMINI DIFFUSION)",
      entities: [
        { id: "mask",  kind: "tensor",  x: -185, y: -40, color: "amber",   label: "[MASK] Canvas",      sub: "256 slots initialized [M]" },
        { id: "bidir", kind: "llm",     x: -45,  y: -55, color: "violet",  label: "Bidirectional dLLM", sub: "NO causal mask (sees future!)" },
        { id: "remask",kind: "router",  x: 65,   y: 60,  color: "emerald", label: "Confidence Unmasker",sub: "locks top-k, remasks uncertain" },
        { id: "fast",  kind: "gpu",     x: 180,  y: -25, color: "slate",   label: "1,100–2,000 tok/s!", sub: "16 passes = 256 tokens!" }
      ],
      scenes: [
        sc("1 Scenario", "SETUP", "Left-to-right Autoregressive LLMs hit a hard serial wall & the Reversal Curse!",
          [["AR 256 TOKENS", "256 serial passes!", "bad"], ["SPEED CEILING", "~80–180 tok/s", "warn"], ["REVERSAL CURSE", "A→B ≠ B→A!", "bad"], ["INFILLING", "Awkward FIM hacks", "warn"]],
          ["mask", "fast"], [["mask", "fast", "bad"]],
          [{ from: "mask", to: "fast", label: "1... 2... 3... 256 sequential steps!", color: "rose", stream: "serial typewriter" }],
          { fast: ["Bolted left-to-right!", "bad"] },
          ["Every Autoregressive LLM writes like a typewriter bolted left-to-right: generating a 256-token Python function requires **256 serial passes**—and if token `#12` made a subtle type assumption that breaks line `#40`, the model cannot go back and revise token `#12`!", "Worse, causal masking creates the famous **Reversal Curse**: trained on `'Tom Cruise's mother is Mary Lee Pfeiffer'`, AR models fail `'Who is Mary Lee Pfeiffer's son?'`!"],
          { label: "KEY IDEA", text: "In 2025–2026, **Masked Diffusion LLMs (`LLaDA`, `Mercury`, `Gemini Diffusion`)** broke the serial wall—generating **whole blocks in ~10–16 parallel denoising passes**!" },
          ["! Serial 1-token decoding caps interactive coding & agent speed", "! Causal attention blinds early tokens to global downstream structure"]
        ),
        sc("2 The idea", "IDEA", "Start with a canvas of `[MASK]` tokens—unmask structural anchors everywhere at once!",
          [["PASS 1", "Locks def, :, return!", "good"], ["PASS 4", "Fills var names!", "good"], ["PASS 8", "Polishes edge cases!", "good"], ["OUTPUT SPEED", "1,109–2,000 tok/s!", "good"]],
          ["mask", "bidir", "remask", "fast"], [["mask", "bidir", "good"], ["bidir", "remask", "good"], ["remask", "fast", "good"]],
          [{ from: "mask", to: "bidir", label: "[MASK] × 256 canvas", color: "amber", stream: "masked canvas" }, { from: "bidir", to: "remask", label: "predict ALL 256 slots @ once!", color: "violet", stream: "parallel logits" }, { from: "remask", to: "fast", label: "unmask 32 tokens / pass!", color: "emerald", stream: "1,100+ tok/s" }],
          { bidir: ["Full bidirectional attention!", "good"], fast: ["8×–12× faster tok/s!", "good"] },
          ["**Masked Discrete Diffusion (`LLaDA-8B / LLaDA-2.0-100B`, Inception `Mercury`, `Gemini Diffusion`)** starts with `[Prompt] + [MASK, MASK, ..., MASK]`.", "Because there is **NO causal mask**, every slot attends left AND right across the whole canvas! Pass 1 locks in confident structural scaffolding (`def`, `{`, `}`, `return`) across lines 1, 10, and 25 simultaneously; Pass 2 fills signatures; Pass 8 finishes details—hitting **`1,100 to 2,000+ tokens/sec`**!"],
          { tone: "tip", label: "COMPUTE-BOUND SWEET SPOT!", text: "Generating 32 tokens per pass turns memory-starved `Vec×Mat` decoding into Tensor-Core-loving **`Mat×Mat` compute**—finally utilizing 100% of H100/MI300X silicon!" },
          ["+ Naturally solves any-order infilling & the Reversal Curse", "+ 8–12× faster wall-clock code & JSON generation"],
          { note: { title: "CANVAS UNMASKING IN 4 PASSES", lines: ["t=1.0 : [M] [M]  [M] [M]  [M] [M]", "t=0.6 : def [M]  (x) :    return [M]", "t=0.3 : def sqr  (x) :    return x*[M]", "t=0.0 : def sqr  (x) :    return x*x"] } }
        ),
        sc("3 How it works", "FLOW", "Principled ELBO Cross-Entropy (`1/t` weighting) + Low-Confidence Remasking!",
          [["FORWARD NOISE", "Mask each tok w/ prob t", "info"], ["LOSS WEIGHT", "(1 / t) Cross-Entropy!", "good"], ["REMASK STRATEGY", "Keep high p, remask low!", "good"], ["ANY-ORDER", "Emerges naturally!", "good"]],
          ["mask", "bidir", "remask", "fast"], [["mask", "bidir"], ["bidir", "remask", "good"], ["remask", "fast", "good"]],
          [{ from: "remask", to: "bidir", label: "remask low-confidence slots for t−Δt!", color: "cyan", stream: "iterative refinement" }],
          { remask: ["Lock confident, remask unsure!", "good"] },
          ["Unlike continuous Gaussian image diffusion, **`LLaDA` (Nie et al., 2025)** uses clean discrete absorbing-state `[MASK]` diffusion: sample masking ratio `t ~ Uniform(0, 1]`, mask each token independently with probability `t`, and minimize `1/t`-weighted Cross-Entropy on masked slots (a mathematically tight bound on negative log-likelihood!).", "During generation (`t: 1 -> 0`), **Low-Confidence Remasking** keeps the highest-confidence predicted tokens and re-masks uncertain slots so later passes resolve them cleanly!"],
          { label: "KEY IDEA", text: "Randomizing `t` across `(0, 1]` replaces BERT's fixed `15%` mask—turning masked language modeling into a true generative model!" },
          ["+ Exact likelihood bound (competitive perplexity with Llama-3!)", "+ Supports SFT & RL (`d1` / `DiffuGRPO`) post-training"]
        ),
        sc("4 In action", "LIVE", "Semi-Autoregressive Block Diffusion (`BD3-LM` / `LLaDA-2.0`) restores KV Caching!",
          [["PURE dLLM", "Fixed len, no KV cache", "warn"], ["BLOCK DIFFUSION", "AR across 64-tok blocks!", "good"], ["WITHIN BLOCK", "Parallel diffusion!", "good"], ["VARIABLE LEN", "Natural <EOS> stop ✓", "good"]],
          ["mask", "bidir", "remask", "fast"], [["mask", "bidir", "good"], ["bidir", "remask", "good"], ["remask", "fast", "good"]],
          [{ from: "bidir", to: "fast", label: "Cache past blocks + diffuse 64-tok block!", color: "emerald", stream: "Block Diffusion" }],
          { bidir: ["KV-Cached Block Diffusion!", "good"], fast: ["1,100+ tok/s + ∞ length ✓", "good"] },
          ["Pure full-sequence diffusion had two early caveats: fixed canvas length `L` and recomputing bidirectional attention over already-finished blocks. **Block Diffusion (`BD3-LMs`, ICLR 2025 Oral; `Fast-dLLM`; `LLaDA-2.0-100B` MoE)** gets the best of both worlds: **autoregressive KV caching across 64-token blocks** + **parallel bidirectional diffusion inside the active 64-token block**!"],
          { tone: "tip", label: "INSTANT DIFF EDITING (`Mercury Coder`)", text: "For IDE 'Apply Edit' on a 300-line file, a dLLM initializes the canvas with the existing file and runs 4 refinement passes—updating all 300 lines in **<200 milliseconds**!" },
          ["+ Restores KV caching on completed prefix & prior blocks", "+ Stops naturally as soon as `<EOS>` unmasks inside the current block"]
        ),
        sc("5 Techniques", "TUNING", "Step count NFE knob: trade speed (8 steps) vs deep reasoning (32 steps) live!",
          [["FAST MODE", "8 steps → 1,800 tok/s", "good"], ["QUALITY MODE", "32 steps → Max IQ", "good"], ["SELF-CORRECTION", "Revise earlier tokens!", "good"], ["JSON SCHEMA", "Anchor `{` `}` @ t=1!", "good"]],
          ["mask", "bidir", "remask", "fast"], [["mask", "bidir"], ["bidir", "remask", "good"], ["remask", "fast", "good"]],
          [{ from: "remask", to: "fast", label: "tune NFE steps 8 ↔ 32 on the fly!", color: "amber", stream: "test-time compute" }],
          { remask: ["Pre-fill JSON skeleton!", "good"] },
          ["Want guaranteed JSON structure? Pre-populate known schema keys (`{\"decision\": [MASK], \"score\": [MASK]}`) right onto the initial canvas before Step 1—the dLLM fills every `[MASK]` field simultaneously in 2–4 passes!"],
          { label: "KEY IDEA", text: "Number of Function Evaluations (`NFE` denoising steps) is a smooth runtime compute dial with zero model swap." },
          ["+ Zero-overhead template infilling by clamping known tokens on the canvas", "+ Remasking can revise an earlier token that conflicts with a later constraint!"]
        ),
        sc("6 Watch out", "TRAP", "The Parallel Conditional Independence Trap (`'New'` + `' Orleans'` → `'New York'`?!)",
          [["UNMASK TOO MANY", "64 slots in 1 jump!", "bad"], ["SLOT 1 PICKS", "\"New\" (for New York)", "warn"], ["SLOT 2 PICKS", "\"Orleans\" (for NOLA)!", "warn"], ["JOINT OUTPUT", "Chimera collision!", "bad"]],
          ["mask", "bidir", "remask", "fast"], [["bidir", "remask", "bad"], ["remask", "fast", "bad"]],
          [{ from: "bidir", to: "remask", label: "unmask 2 correlated slots at once → clash!", color: "rose", stream: "independence clash" }],
          { remask: ["Factorized marginal clash!", "bad"], fast: ["Needs ≥8–12 steps!", "warn"] },
          ["**The core mathematical nuance of dLLMs**: within a single pass, masked positions are sampled **conditionally independently** given the current canvas! Suppose `'San Francisco'` and `'Los Angeles'` are both 50/50 valid answers: if you unmask BOTH words in a 1-step jump, Slot 1 can sample `'San'` while Slot 2 independently samples `'Angeles'` -> **`'San Angeles'`**!", "Confidence-ordered unmasking (`unmask 'San' in Step k`, then `'Francisco'` becomes 99.9% certain in `Step k+1`!) eliminates chimera collisions cleanly!"],
          { tone: "warn", label: "WATCH OUT", text: "Never collapse multi-modal branches in `NFE = 1..2` steps—use confidence-sorted scheduling (`8–16` steps) so correlated tokens lock sequentially across passes!" },
          ["! 1-step parallel sampling mixes incompatible modes (`'San Angeles'`)", "+ Confidence-ranked unmasking resolves multi-token dependencies cleanly"]
        ),
        sc("7 Recap", "RECAP", "Module 3 Complete: MoE, Muon/mHC, AWQ/FP8, Speculative, Medusa & 2,000 tok/s dLLMs!",
          [["SPEED", "1,100–2,000 tok/s!", "good"], ["DIRECTION", "Bidirectional + Block KV", "good"], ["KILLER APP", "Code edits & JSON infill", "good"], ["NEXT MODULE", "M4 Decoding & Jev 1.14!", "good"]],
          ["mask", "bidir", "remask", "fast"], [["mask", "bidir", "good"], ["bidir", "remask", "good"], ["remask", "fast", "good"]],
          [{ from: "mask", to: "bidir", label: "[MASK] canvas", color: "amber", stream: "canvas" }, { from: "remask", to: "fast", label: "parallel block emit", color: "emerald", stream: "dLLM" }],
          { bidir: ["Solves Reversal Curse", "good"], fast: ["Module 3 Complete ✓", "good"] },
          ["That completes **Module 3**! Next in **Module 4 (Chapters 21–24)**: inspect how logits become choices—from `Temperature / Min-p`, `Logit Bias`, and `FSM Grammars` straight to **TypeSafe AI's `Jev 1.14` System One Typed Decision Model**!"],
          { tone: "tip", label: "MODULE 3 RECAP", text: "Use `MoE + Muon + mHC` to train giant brains cheaply, `AWQ/FP8 + Speculative/MTP` to accelerate AR models, and `Block dLLMs` for 1,000+ tok/s parallel generation!" },
          ["+ Complete command of 2025–2026 scale & speed architectures"],
          { note: { title: "DIFFUSION LLM SUMMARY", lines: ["How  : Iterative [MASK] unmasking", "Speed: 1,100–2,000 tok/s (Mat×Mat)", "Best : Block Diffusion (KV + dLLM)", "Trap : Chimera modes if NFE < 4!"] } }
        )
      ]
    }

  });
})();
