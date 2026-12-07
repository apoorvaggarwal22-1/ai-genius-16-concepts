// Verified Dec 2024 – Dec 2026 Breakthrough AI Chapters (IDs 28–31) + 6-Module 31-Chapter Master Flow!
// 28: Google Titans Test-Time Memory & Engram O(1) Lookup | 29: Diffusion LLMs (LLaDA, Mercury, Gemini Diffusion)
// 30: V-JEPA 2 / VL-JEPA World Models & Hybrid Mamba-2 (Nemotron-H) | 31: Muon Optimizer & mHC Hyper-Connections

window.CONCEPTS_DATA.push(
  {
    id: 28,
    level: "L5",
    levelTitle: "2025–2026",
    isFrontier: true,
    eraTag: "★ Jan 2025–Jan 2026 · Google & DeepSeek",
    title: "Test-Time Neural Memory (Titans) & Engram O(1) Lookup",
    tagline: "Update neural memory weights LIVE at inference via 'Surprise' gradients (Titans) + O(1) N-gram hash lookup (Engram)",
    levers: ["2M–10M+ Context Scaling", "Test-Time Weight Updates", "O(1) Factual Lookup (Engram)"],
    mlBridge: "Standard Transformers freeze all weights at `model.eval()` and stuff history into a growing KV Cache. Google's Titans (Jan 2025) makes long-term memory a deep MLP whose weights update AT TEST TIME via gradient descent on 'surprise' ||∇ℓ(M_{t-1}; x_t)||! Complementing this, Engram (Jan 2026) offloads static facts into O(1) hashed N-gram lookup tables alongside MoE!",
    analogy: "Human brains have 3 memory tiers: (1) Short-term working attention (~7 items = Self-Attention), (2) Long-term episodic memory that vividly records *surprising* events while forgetting boring commutes (**Titans** surprise-gradient + weight decay!), and (3) Instant reflex recall of facts like 'Paris -> France' (**Engram** O(1) hash table)!",
    mathSummary: "Titans updates memory weights M_t = (1 - α_t) M_{t-1} + S_t where surprise momentum S_t = η_t S_{t-1} - θ_t ∇ℓ(M_{t-1}; k_t, v_t). Engram hashes {2,3}-gram prefixes into multi-billion-parameter O(1) tables gated by current hidden states!",
    formula: "M_t = (1 - α_t) M_{t-1} + S_t ,   S_t = η_t S_{t-1} - θ_t ∇_M || M_{t-1}(k_t) - v_t ||²",
    simTitle: "Live Google Titans 'Surprise-Gradient' Memory Updater & Engram O(1) Lookup Lab",
    simSubtitle: "Stream tokens past a 2M-token horizon: watch boring filler get decayed away (`1 - α_t`) while surprising plot twists trigger high gradient spikes (`S_t`) into neural memory!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Google Titans Core Idea: Gradient = Surprise! Memorize surprising (k_t, v_t) pairs AT TEST TIME!
pred_v = memory_mlp(k_t)
surprise_grad = torch.autograd.grad(((pred_v - v_t) ** 2).sum(), memory_mlp.parameters())
# Update fast-weights M_t with momentum S_t (captures surrounding context!) + decay (1 - alpha_t)`
  },
  {
    id: 29,
    level: "L5",
    levelTitle: "2025–2026",
    isFrontier: true,
    eraTag: "★ 2025–2026 · LLaDA / Mercury / Gemini",
    title: "Diffusion Language Models (dLLMs: LLaDA, Mercury & Gemini Diffusion)",
    tagline: "Break the 1-token-at-a-time speed wall: iteratively unmask whole paragraphs in parallel at 1,100–2,000 tokens/sec!",
    levers: ["1,100–2,000 tok/s Speed!", "Bidirectional Any-Order", "Solves the Reversal Curse"],
    mlBridge: "For 7 years, every major LLM was Autoregressive (left-to-right, 1 token per pass). In 2025–2026, Masked Diffusion LLMs (`LLaDA-8B/2.0-100B`, Inception Labs' `Mercury` at 1,109 tok/s, and `Gemini Diffusion` at up to 2,000 tok/s) start from a canvas of `[MASK]` tokens and unmask dozens of tokens simultaneously in ~10 bidirectional passes!",
    analogy: "An Autoregressive LLM writes code like a typewriter bolted left-to-right: to write a 60-token function, it must strike 60 keys one after another—and if line 1 needed an import discovered on line 12, too bad! A **Diffusion LLM (`dLLM`)** sketches the entire 60-token function canvas at once: Pass 1 locks in `def`, `return`, and brackets everywhere; Pass 2 fills variable names; Pass 4 polishes edge cases—finishing 8× faster!",
    mathSummary: "Forward process independently masks each token x_0^i to `[MASK]` with probability t ∈ (0, 1]. A bidirectional Transformer (NO causal mask!) predicts all masked tokens simultaneously, locking in the highest-confidence predictions at each reverse step!",
    formula: "L_dLLM(θ) = -E_{t ~ U(0,1), x_t} [ (1 / t) Σ_{i : x_t^i = [MASK]} log p_θ(x_0^i | x_t) ]",
    simTitle: "Autoregressive Left-to-Right Typewriter vs. Parallel Diffusion LLM (`dLLM`) Canvas Unmasker",
    simSubtitle: "Click '▶ Run Parallel Denoising Step' and watch a 16-token Python snippet materialize across ALL positions simultaneously (`1,100+ tok/s`) vs slow 1-by-1 autoregressive decoding!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Masked Diffusion LLM Reverse Step (LLaDA / Mercury Confidence-Based Parallel Remasking):
logits = bidirectional_transformer(canvas_ids)            # Full bidirectional attention (no causal mask!)
probs = torch.softmax(logits, dim=-1)
conf, pred_ids = probs.max(dim=-1)                        # Unmask top-k highest-confidence [MASK] slots at once!`
  },
  {
    id: 30,
    level: "L5",
    levelTitle: "2025–2026",
    isFrontier: true,
    eraTag: "★ 2025–2026 · Meta V-JEPA 2 & Nemotron-H",
    title: "Latent World Models (V-JEPA 2 / VL-JEPA) & Hybrid Mamba-2",
    tagline: "Predict physics & actions in abstract embedding space (never raw pixels!) + O(1)-memory Mamba-Transformer hybrids",
    levers: ["Zero-Shot Robot Planning", "No Pixel-Noise Waste (JEPA)", "O(1) State Memory (Mamba-2)"],
    mlBridge: "Pixel video generators (`Sora`) burn 95% of compute predicting unpredictable water ripples or grass blades, while Transformers burn O(N) KV memory on long streams. Meta's V-JEPA 2 (Jun 2025) & VL-JEPA (2026) predict future states strictly in abstract latent space, while Hybrid Mamba-2 (`Nemotron-H`, 2025) interleaves O(1)-state SSM layers with 10% Attention for 3× speed!",
    analogy: "When you catch a baseball, your brain does NOT render every individual stitch on the leather ball in photorealistic 4K pixels (`Pixel Diffusion`)—your brain predicts the ball's **abstract trajectory & velocity** (`V-JEPA 2` Latent World Model)! And to watch a 2-hour video stream without running out of memory, **Mamba-2** acts like a selective rolling summary register (`O(1)` memory) punctuated by occasional crisp photographic snapshots (1-in-10 Attention layers)!",
    mathSummary: "JEPA encodes context x -> s_x = E_θ(x) and target y -> s_y = Ē_θ(y) (Exponential Moving Average stop-grad target encoder prevents collapse to 0!), minimizing ||P_φ(s_x, a) - sg(s_y)||_1 in latent space! Mamba-2 updates fixed state h_t = Ā_t h_{t-1} + B̄_t x_t in O(1) RAM!",
    formula: "JEPA World Loss = || Predictor_φ(E_θ(x_t), action_t) - stop_grad( E_EMA(x_{t+1}) ) ||_1",
    simTitle: "V-JEPA 2 Latent World-Model & Collapse-Guard Lab + Hybrid Mamba-2 Memory Explorer",
    simSubtitle: "Compare Pixel Generation vs V-JEPA 2 Latent Planning, test what happens if you turn OFF the EMA Stop-Gradient target encoder (Collapse!), and inspect 9:1 Mamba-Attention hybrids!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# V-JEPA 2 Core Loop: Predict in Abstract Latent Space + Update Target Encoder via EMA (No Collapse!)
pred_latent = predictor(online_encoder(video_ctx), action_emb)
with torch.no_grad():
    target_latent = ema_target_encoder(video_future)      # Stop-gradient prevents trivial constant 0!
loss = F.l1_loss(pred_latent, target_latent)              # Zero pixel decoder needed!`
  },
  {
    id: 31,
    level: "L5",
    levelTitle: "2025–2026",
    isFrontier: true,
    eraTag: "★ 2025–2026 · Kimi-K2 / GLM-5 / DeepSeek-V4",
    title: "Muon Orthogonalized Optimizer & mHC Hyper-Connections",
    tagline: "The two biggest neural-backbone upgrades since AdamW & ResNet: Newton–Schulz matrix orthogonalization + 4-lane Sinkhorn residuals",
    levers: ["35% Faster Pretraining (Muon)", "Half Optimizer RAM vs AdamW", "4-Stream Residual Stability (mHC)"],
    mlBridge: "Since 2017, almost every LLM used two sacred cows: `AdamW` optimizer and single-stream residual `x + F(x)`. In 2025–2026, `Kimi-K2 (1T)`, `GLM-5`, and `DeepSeek-V4` replaced AdamW on 2D matrices with **Muon** (orthogonalizing momentum via 5 Newton–Schulz matrix steps so rare singular directions aren't drowned out!), while `DeepSeek-V4` upgraded residuals to **mHC** (4 parallel streams stabilized via Sinkhorn doubly-stochastic matrices)!",
    analogy: "**Why AdamW Wastes Rare Skills:** Standard 2D gradient matrices have 1 booming megaphone direction ('common English grammar') and 500 quiet whispers ('subtle math/code patterns'). AdamW scales element-by-element, letting the megaphone dominate. **Muon** runs a 5-step GPU matrix equalizer (**Newton–Schulz**) that sets *every* singular direction to volume `1.0`—learning rare skills 30% faster! Meanwhile, **mHC** upgrades a 1-lane highway (`x + F(x)`) into a **4-lane highway** whose lane-change matrix is mathematically constrained (rows & cols sum to `1.0`) so traffic never explodes across 100 layers!",
    mathSummary: "Muon maintains 1 momentum buffer M_t (half Adam's 2 buffers!) and applies 5 odd-polynomial Newton–Schulz iterations X_{k+1} = aX_k + b(X_k X_k^T)X_k + c(X_k X_k^T)^2 X_k to snap M_t onto the orthogonal manifold U V^T! mHC projects N×N residual mixing onto the Birkhoff polytope via Sinkhorn–Knopp!",
    formula: "Muon Update:  W_{t+1} = W_t - η · NewtonSchulz_5(M_t)  ≈  W_t - η · (U_t V_tᵀ)  [All singular values → 1!]",
    simTitle: "AdamW Skewed Singular Spectrum vs. Muon Newton–Schulz Equalizer & 4-Stream mHC Lab",
    simSubtitle: "Step Newton–Schulz iterations `k = 0 → 5` to watch skewed gradient singular values `[18.0, 2.1, 0.08, 0.01]` snap cleanly to `[1.0, 1.0, 1.0, 1.0]`, and compare unconstrained HC explosion vs Sinkhorn mHC!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Muon Optimizer 5-Step Newton-Schulz Orthogonalization (Runs Purely in BF16 Tensor-Core Matmuls!):
def zeropower_via_newtonschulz5(G: torch.Tensor, steps: int = 5) -> torch.Tensor:
    X = G.bfloat16() / (G.norm() + 1e-7)
    if G.size(0) > G.size(1): X = X.T
    for _ in range(steps):
        A = X @ X.T
        X = 3.4445 * X - 4.7750 * (A @ X) + 2.0315 * (A @ A @ X)  # Pushes all singular values -> 1!
    return X.T if G.size(0) > G.size(1) else X`
  }
);

// ============================================================================
// MASTER 6-MODULE, 31-CHAPTER PEDAGOGICAL FLOW (100% Modern AI + Dec 2024–2026 Frontier!)
// ============================================================================
window.PEDAGOGICAL_MODULES = [
  {
    code: "M1",
    shortLabel: "M1 · Tokens, Bytes & Vision",
    title: "Module 1 — Tokenization, Byte-Latent Patching, Vision & RAG (Ch 1–5)",
    color: "#0284c7",
    conceptIds: [2, 25, 23, 4, 6]
  },
  {
    code: "M2",
    shortLabel: "M2 · Attention & Neural Memory",
    title: "Module 2 — Position, KV/MLA/NSA Attention, Flash/Ring & Titans/Engram Memory (Ch 6–14)",
    color: "#059669",
    conceptIds: [10, 1, 11, 5, 17, 27, 18, 14, 28]
  },
  {
    code: "M3",
    shortLabel: "M3 · Scale, Muon & Diffusion LLMs",
    title: "Module 3 — MoE, Muon/mHC Backbones, Quantization & Speculative / Diffusion LLMs (Ch 15–20)",
    color: "#d97706",
    conceptIds: [12, 31, 19, 9, 15, 29]
  },
  {
    code: "M4",
    shortLabel: "M4 · Decoding & System-1 Jev",
    title: "Module 4 — Sampling, Logit Surgery, FSM Grammars & System-1 Decision Models (Jev) (Ch 21–24)",
    color: "#4f46e5",
    conceptIds: [3, 8, 20, 24]
  },
  {
    code: "M5",
    shortLabel: "M5 · LoRA, RLVR & Latent Thought",
    title: "Module 5 — LoRA Adaptation, Reasoning RL (GRPO) & Continuous Latent Thought (COCONUT) (Ch 25–27)",
    color: "#7c3aed",
    conceptIds: [7, 21, 26]
  },
  {
    code: "M6",
    shortLabel: "M6 · World Models & Trust",
    title: "Module 6 — JEPA World Models, Mamba-2 Hybrids, Privacy & Provable Safety (Ch 28–31)",
    color: "#e11d48",
    conceptIds: [30, 16, 13, 22]
  }
];

(function rebuildMasterFlowModern31() {
  let ch = 1;
  window.FLOW_ORDERED_IDS = [];
  window.PEDAGOGICAL_MODULES.forEach(mod => {
    mod.conceptIds.forEach(cid => {
      const item = window.CONCEPTS_DATA.find(x => x.id === cid);
      if (item) {
        item.chapterNum = ch++;
        item.moduleCode = mod.code;
        item.moduleShort = mod.shortLabel;
        item.moduleTitle = mod.title;
        item.moduleColor = mod.color;
        item.originTag = item.eraTag || (item.isFrontier ? "★ 2025–2026 Frontier" : `Original PDF #${item.id}`);
        window.FLOW_ORDERED_IDS.push(cid);
      }
    });
  });
  window.ARCH_LANES = window.PEDAGOGICAL_MODULES.map(m => ({
    title: m.title,
    color: m.color,
    items: m.conceptIds
  }));
})();

// Add 4 Dec-2024–Dec-2026 Frontier Outage & Architecture Drills to Quiz (16 Total!)
window.QUIZ_DATA.push(
  {
    q: "Incident #13: Your backend calls a chat LLM ($5/Mtok + output latency) 10,000,000 times/day just to evaluate support tickets on 4 structured checks (team choice, urgency 0..3, refund yes/no, and receipt bounding box), and RLHF mode-dropping makes its self-reported confidence overconfident! Which late-2026 model class is purpose-built for this?",
    options: [
      "A System One Typed Decision Model (TypeSafe Jev 1.14, trained with RLCD) evaluating Choice, Score, Noul & Box in 1 Speculative Fan-Out call at $0.042/Mtok ($0 output)",
      "Increasing chat Temperature to 1.6 and parsing regexes",
      "Running 4 sequential Chain-of-Thought prompts per ticket",
      "Disabling KV Cache"
    ],
    answer: 0,
    conceptId: 24,
    explain: "TypeSafe's Jev 1.14 (`POST /v1/systemone`) is trained via RLCD (Reinforcement Learning for Calibrated Decisions) rather than RLHF chat preferences—ingesting `state` once ($0.042/Mtok, $0 output) and returning calibrated `Choice`, `Score`, `Noul`, and `Box` primitives in one round-trip."
  },
  {
    q: "Incident #14: You serve a 671B MoE model (`DeepSeek-V3/R1`) at 128K context. Standard 64-head MHA would require >400 GB of KV Cache per user, and applying naive RoPE inside compressed KV blocks would force slow HBM decompression at every decode token! What solved both?",
    options: [
      "Multi-Head Latent Attention (MLA): compressing all K/V into a 512d latent vector c_t^{KV} + a tiny 64d Decoupled RoPE key so W_UK absorbs into W_Q!",
      "Converting weights to 64-bit float",
      "Deleting Attention Sink token #0",
      "Using unscaled linear RoPE"
    ],
    answer: 0,
    conceptId: 27,
    explain: "DeepSeek's MLA caches only a 512-dim joint latent vector plus a 64-dim shared Decoupled RoPE key (-96.5% vs MHA), allowing decompression matrix W_UK to fold directly into W_Q during decode without ever materializing full K heads in HBM!"
  },
  {
    q: "Incident #15: You need a code-generation model to emit whole 80-token functions at >1,100 tokens/sec on a single H100 AND edit middle-out without suffering the left-to-right 'Reversal Curse'. Which 2025–2026 architecture breaks the 1-token-per-pass wall?",
    options: [
      "Masked Diffusion Language Models (dLLMs like LLaDA, Inception Mercury, and Gemini Diffusion) unmasking high-confidence tokens in parallel across a bidirectional canvas",
      "Setting batch_size = 1 on an unquantized RNN",
      "Using pure BM25 without a neural network",
      "Adding Logit Bias -100 to spaces"
    ],
    answer: 0,
    conceptId: 29,
    explain: "Diffusion LLMs start from a canvas of `[MASK]` tokens and run ~8–16 bidirectional Transformer passes, locking in dozens of high-confidence tokens simultaneously to reach 1,100–2,000 tok/s!"
  },
  {
    q: "Incident #16: Why did 2025–2026 frontier pretraining runs (`Kimi-K2` 1T, `GLM-5`, `DeepSeek-V4`) replace `AdamW` on 2D hidden matrices with `Muon`, AND why did `V-JEPA 2` avoid reconstructing video pixels?",
    options: [
      "Muon uses 5 Newton–Schulz steps to orthogonalize momentum (amplifying rare singular directions 30% faster!), while V-JEPA 2 predicts in abstract EMA latent space instead of wasting compute on unpredictable pixel noise",
      "Muon deletes all gradients randomly, and V-JEPA 2 converts video to MP3",
      "AdamW cannot run on GPUs",
      "Both rely on fixed 1990s BPE tables"
    ],
    answer: 0,
    conceptId: 31,
    explain: "Muon equalizes singular values of 2D momentum updates via fast Newton–Schulz iterations (1 momentum buffer instead of Adam's 2, ~30% better sample efficiency), while V-JEPA 2's EMA stop-gradient target encoder learns physical world dynamics in latent space without pixel reconstruction waste!"
  }
);

// ============================================================================
// DEEP 6-PART NARRATIVE CHAPTERS FOR CONCEPTS 28–31 (DEC 2024 – DEC 2026)
// ============================================================================
Object.assign(window.DEEP_CHAPTERS, {
  28: {
    intuitionStory: [
      "Think about how strange standard LLMs actually are once `model.eval()` is called: **every single weight in their brain is frozen in ice!** Whether you talk to the model for 5 minutes or 5 weeks, its neural weights never learn a single new memory—its *only* way to remember Page 1 of your codebase is to hold raw KV Cache vectors in GPU RAM (`O(N)` memory) and re-scan them at every token!",
      "Meanwhile, recurrent/SSM models squeeze 1,000,000 tokens into one small fixed-size vector—cheap, but lossy! Between **January 2025 and January 2026**, two landmark memory architectures broke this stalemate from opposite ends: **Google's `Titans` (`Learning to Memorize at Test Time`, Jan 2025)** and **DeepSeek's `Engram` (`Conditional Memory via Scalable Lookup`, Jan 2026, `arXiv:2601.07372`)**!",
      "Together, they give AI a realistic **3-Tier Brain**: Attention for crisp short-term working focus, **`Titans`** for surprise-driven **test-time weight learning** over 2M+ tokens, and **`Engram`** for **\\(O(1)\\) hash-lookup factual memory**!"
    ],
    analogyExpanded: [
      "How does *your* human memory survive 30 years without keeping a 10-terabyte video recording of every boring Tuesday commute? **Because your brain uses SURPRISE to decide what to write into long-term synapses!** When 999 normal cars drive past, your brain decays them away (`forgetting gate`). When a purple elephant walks down Main Street, a massive **surprise spike** fires, writing not just the elephant—but also the 10 seconds right around it (`momentum`)—into long-term neural connections! That is literally **Google `Titans`**!",
      "Now think about static encyclopedic facts (`'Capital of France'`, `'Python dict.get syntax'`). Why burn expensive 70B MoE matrix multiplications reconstructing static N-gram facts from scratch on every call? **`Engram` (Jan 2026)** bolts a massive multi-billion-parameter **\\(O(1)\\) Hash-Lookup Dictionary** onto early Transformer layers: hash the trailing 2-gram and 3-gram tokens in nanoseconds, fetch the exact factual memory vector in \\(O(1)\\) FLOPs, gate it with current context, and save your neural layers for *actual reasoning*!"
    ],
    ml101DeepDive: [
      "Let's inspect the exact math of **Google `Titans`** (extending Stanford/UC Berkeley's **Test-Time Training `TTT`**)! Instead of a flat matrix state like Mamba, Titans makes long-term memory a **deep Multi-Layer Perceptron \\(M_\\theta\\)** (with 2–4 hidden layers!). As token \\(x_t\\) streams in during *inference*, Titans projects \\(k_t = x_t W_K\\) and \\(v_t = x_t W_V\\), checks how surprised current memory \\(M_{t-1}\\) is via associative loss \\(\\ell(M_{t-1}; x_t) = \\| M_{t-1}(k_t) - v_t \\|_2^2\\), and **takes an actual gradient-descent step on \\(M\\)'s weights AT TEST TIME**:",
      "\\(S_t = \\eta_t S_{t-1} - \\theta_t \\nabla_M \\ell(M_{t-1}; x_t)\\) (Surprise Momentum!) followed by \\(M_t = (1 - \\alpha_t) M_{t-1} + S_t\\) (Adaptive Weight-Decay Forgetting!). Look how clean every term is: if \\(x_t\\) was totally predictable, \\(\\nabla_M \\ell \\approx 0\\) (memory isn't polluted!). If \\(x_t\\) is a shocking new API rule on Page 400, \\(\\|\\nabla_M \\ell\\|\\) spikes huge, writing \\((k_t \\to v_t)\\) directly into \\(M_t\\)'s weights, while momentum \\(\\eta_t\\) keeps recording the follow-up explanation tokens! Even better, computing mini-batch chunked gradients lets Titans run as fast parallel GPU matmuls!",
      "Now pair that with **`Engram` (`arXiv:2601.07372`, Jan 2026)**: MoE scales capacity via *conditional computation*, whereas Engram scales capacity via **conditional \\(O(1)\\) lookup**! At Layer 2 and Layer 6, Engram compresses token IDs semantically, hashes local `{2, 3}`-grams across multiple hash heads to retrieve static embeddings from a `5.7B+` table (offloadable even to host DRAM with async prefetch!), and fuses them via a context-dependent gate—outperforming pure iso-FLOP MoE-27B on MMLU (`+3.4`), BBH reasoning (`+5.0`), and Multi-Query Needle-in-a-Haystack (`97.0%` vs `84.2%`)!"
    ],
    toyExample: {
      title: "Tracing Titans Surprise-Gradient Memory Over 4 Streaming Chunks",
      prose: ["Watch how Titans' fast-weights M_t react to boring boilerplate vs a sudden secret passcode at Token #850,000:"],
      trace: `• Token #849,990 ("The standard terms apply..."):
  Memory M predicts v_t accurately → Loss ℓ = 0.002 → Surprise Grad ||∇ℓ|| ≈ 0.01  (Ignored! Zero memory clutter!)

• Token #850,000 ("CRITICAL OVERRIDE: Vault Code is 7741-Omega"):
  Memory M did NOT expect "7741-Omega"! → Loss ℓ = 8.40 → Surprise Grad ||∇ℓ|| = 6.20 ★ HUGE SPIKE!
  Momentum S_t surges → Writes mapping ("Vault Code" → "7741-Omega") directly into MLP weights M_t!

• Token #2,100,000 (1.25 Million tokens later! Question: "What is the Vault Code?"):
  Query q = "Vault Code" runs forward pass M_t(q) → Outputs "7741-Omega" in O(1) memory without a 2M KV Cache!`
    },
    guidedExperiments: [
      "Click through the streaming events in the **Titans Live Memory Simulator** below (`Routine Boilerplate`, `★ Surprising Secret Rule`, `Follow-up Context`, `Noisy Distractor`, `Recall at 2M Tokens`): watch the orange **Surprise Gradient `||∇ℓ||`** bar, purple **Momentum `S_t`**, and **Stored Neural Synapses** update live!",
      "Slide '1. Adaptive Decay / Forgetting Gate (α_t)' from `0.00 (Never Forget → Memory Saturates!)` to `0.08 (Optimal Selective Decay)`: see why forgetting stale trivia keeps capacity open across multi-million-token streams!",
      "Toggle '2. Engram O(1) N-Gram Lookup Table' ON: see how offloading static N-gram facts to \\(O(1)\\) hash tables frees up neural layers for deeper reasoning (+5.0 BBH!)."
    ],
    detailedSteps: [
      "3 Flavors of Titans Integration (`MAC`, `MAG`, `MAL`): `Titans-MAC` (Memory as Context) retrieves historical vectors from \\(M_{t-1}\\) and concatenates them with persistent tokens + local sliding-window attention—scaling cleanly past **2,000,000+ tokens** on `BABILong` where GPT-4 and Llama-3.1+RAG drop off!",
      "Deeper Memory MLPs Beat Flat Linear Matrices: Linear RNN states (`Mamba` / `DeltaNet`) are equivalent to a 1-layer matrix memory optimized with dot-product loss; giving \\(M_\\theta\\) **2 to 4 nonlinear MLP layers** dramatically expands associative storage capacity.",
      "Engram's Prefetch Advantage Over MoE: In MoE, you don't know which expert a token needs until Layer `ℓ`'s hidden state is computed! In **Engram**, N-gram indices depend ONLY on known input token IDs—so PCIe/CXL can **prefetch embeddings from cheap CPU RAM asynchronously** zero-stalling the GPU!"
    ],
    mathNarrative: "Test-time gradient descent turns inference itself into continuous online learning inside fast-weight parameters M_t, while Engram adds O(1) hashed table capacity:",
    symbols: [
      ["∇_M ℓ(M_{t-1}; x_t)", "Test-time 'Surprise' gradient measuring how unexpected token x_t was to memory M_{t-1}."],
      ["S_t (Momentum)", "Exponentially smoothed surprise gradient capturing tokens immediately following a surprise."],
      ["1 - α_t (Decay)", "Data-dependent forgetting gate erasing outdated facts when memory capacity fills."],
      ["Engram Hash", "Multi-head O(1) lookup over compressed {2, 3}-gram token histories."]
    ],
    warStoryExpanded: [
      "On extreme long-context reasoning (`BABILong` at **2,000,000 tokens**, requiring multi-fact synthesis buried across novel-length distractors), standard retrieval-augmented LLMs and fixed-vector SSMs degraded below 45% accuracy because RAG missed subtle cross-page state transitions while fixed vectors overwrote early facts.",
      "**`Titans`** (even at <800M parameters!) outperformed giant frontier baselines past **2M tokens** because its deep neural memory MLP actively wrote surprising state transitions into weights via test-time gradients—while in January 2026, **`Engram-27B`** proved that shifting 25% of MoE expert parameters into an \\(O(1)\\) N-gram lookup memory jumped Multi-Query Needle-in-a-Haystack from **84.2% to 97.0%** at identical FLOPs."
    ],
    whenToUseExpanded: [
      "Understanding 2025–2026 ultra-long-context (`2M–10M+` token) and continual-memory foundation architectures (`Titans`, `TTT-MLP`, `MIRAS`, `Engram`).",
      "Hardware co-design: offloading deterministic N-gram lookup tables (`Engram`) to large host DRAM while keeping GPU HBM lean."
    ],
    trapsExpanded: [
      "Confusing Titans' *ephemeral per-session test-time fast weights* with permanent global weight fine-tuning—\\(M_t\\) resets cleanly between independent users so User A never leaks data to User B!",
      "Setting forgetting decay \\(\\alpha_t = 0\\) on infinite streams (eventually saturating MLP capacity)."
    ]
  },

  29: {
    intuitionStory: [
      "From GPT-1 in 2018 through GPT-4 and Llama-3 in 2024, one iron law ruled language AI: **Autoregression**—generating text strictly left-to-right, **one single token per forward pass**. Even with Speculative Decoding (Chapter 18) and Medusa (Chapter 19), you were still tethered to a sequential left-to-right chain, topping out around 100–250 tokens/sec on frontier-class models.",
      "Then in **2025–2026**, the dam broke! **Masked Diffusion Language Models (`dLLMs`)** exploded onto the scene: **`LLaDA-8B`** (Feb 2025) & **`LLaDA 2.0` (100B MoE, Dec 2025)** proved from-scratch diffusion rivals Llama-3; **Inception Labs' `Mercury Coder`** (Jun 2025) hit **1,109 tokens/sec** on a single H100; and Google's **`Gemini Diffusion`** (May 2025) hit **1,479 to 2,000 tokens/sec**—generating entire 200-line React components in the blink of an eye (~0.1 seconds)!",
      "How on earth can a neural network write an entire coherent Python file **in parallel all at once** instead of left-to-right?!"
    ],
    analogyExpanded: [
      "Compare two artists painting a mural. **An Autoregressive LLM** is forced to paint through a tiny 1-inch cardboard pinhole moving strictly from top-left to bottom-right: it paints pixel `(0,0)`, then `(0,1)`—never allowed to sketch the whole outline first, and never allowed to look ahead at the right edge while painting the left edge!",
      "**A Diffusion LLM (`LLaDA` / `Mercury` / `Gemini Diffusion`)** starts with a canvas of 128 blank gray `[MASK]` tiles and **sees the entire canvas bidirectionally at once**! **Step 1:** Lock in the 20 easiest structural anchors across the whole file (`def`, `:`, `return`, `{`, `}`). **Step 2:** Fill in function names and loop headers (`for item in cart:`) on lines 3 AND 14 simultaneously! **Step 4:** Fill in arithmetic expressions; **Step 8:** Polish final variable names! In just **8–16 parallel passes**, all 128 tokens snap into crisp focus—**8×–10× faster** on GPU Tensor Cores!"
    ],
    ml101DeepDive: [
      "Wait—in image diffusion (`Stable Diffusion` / `Flux`), you add continuous Gaussian noise \\(\\mathcal{N}(0, \\sigma^2 I)\\) to RGB floats. Words are discrete integers—how do you 'diffuse' discrete tokens?! While early continuous-embedding diffusion struggled at scale, **2025's breakout winner is Absorbing Masked Discrete Diffusion** (`MDLM` / `LLaDA`, Nie et al. 2025)!",
      "Look how shockingly simple training is! Sample a random masking ratio \\(t \\sim \\text{Uniform}(0, 1]\\) (say \\(t = 0.60\\)). Independently replace 60% of tokens in clean sequence \\(x_0\\) with `[MASK]` to get corrupted \\(x_t\\). Feed \\(x_t\\) into a **Bidirectional Transformer (exact same architecture as Llama, EXCEPT delete the causal triangle mask so every position attends left AND right!)**, and minimize weighted cross-entropy \\(\\frac{1}{t}\\) on predicting the masked tokens! That objective is a **rigorous variational upper bound on negative log-likelihood**—just as principled as autoregressive perplexity!",
      "At **inference time**, start with `[Prompt] + [MASK] × L`. Run 1 parallel forward pass (remember Chapter 9 & 18: GPUs chew through 128 parallel tokens at full Tensor-Core utilization!). Every `[MASK]` slot outputs a probability distribution: **unmask the top \\(L / S\\) most confident tokens** (keep uncertain slots as `[MASK]`—called **Low-Confidence Remasking**!), and repeat \\(S \\approx 12\\) times! Bonus superpower: because training saw every possible masking pattern in every direction, **`LLaDA` crushed GPT-4o on the 'Reversal Curse'** (*trained on 'Tom Cruise's mother is Mary Lee Pfeiffer', asked 'Who is Mary Lee Pfeiffer's son?'*) and performs native code infilling/editing with zero special training!"
    ],
    toyExample: {
      title: "4-Pass Parallel Unmasking of an 8-Token Code Expression (vs. 8 Sequential AR Passes)",
      prose: ["Watch how Confidence-Guided Parallel Unmasking generates 8 tokens in just 4 parallel GPU passes:"],
      trace: `Prompt: "Square evens:"   Canvas init (Pass 0):  [MASK]  [MASK]  [MASK]  [MASK]  [MASK]  [MASK]  [MASK]  [MASK]

• Pass 1 (Structural skeleton hits >0.95 confidence first — unmask 2 anchors anywhere!):
  Canvas →   [      [MASK]  [MASK]  for     [MASK]  in     [MASK]  ]          (3 tokens locked in 1 pass!)

• Pass 2 (Loop variable & list name lock in across left & right simultaneously!):
  Canvas →   [      [MASK]  [MASK]  for     x       in     nums    ]          (2 more locked!)

• Pass 3 (Math expression & filter condition lock in together!):
  Canvas →   [      x**2    if      for     x       in     nums    ] → refined to:
             [      x**2    for     x       in      nums   if      x%2==0 ]   (All 8 tokens done in 4 passes!)`
    },
    guidedExperiments: [
      "Click '▶ Step 1 Denoising Round' (or '⚡ Auto-Denoise Full Snippet') in the simulator below: watch the **Parallel `dLLM` Canvas** lock in green structural tokens at the beginning, middle, and end *simultaneously*, while the **Autoregressive Cursor** crawls slowly left-to-right one token at a time!",
      "Slide '1. Denoising Steps Budget (S)' between `4 Steps (Ultra-Fast ~1,800 tok/s)` and `16 Steps (Max Precision ~700 tok/s)`: notice that `dLLMs` give you a **smooth runtime Speed-vs-Quality knob** that autoregressive models simply don't have!",
      "Switch Scenario to `Reversal Curse & Middle-Out Code Edit` to see why bidirectional attention nails fill-in-the-middle edits effortlessly."
    ],
    detailedSteps: [
      "Why GPUs Love `dLLMs` (Compute-Bound vs. Memory-Bound!): Remember Chapter 18: 1-token autoregressive decode wastes 90% of GPU compute waiting on HBM bandwidth! Evaluating 128 `[MASK]` tokens simultaneously turns decoding into a **dense, parallel Tensor-Core matmul**—explaining how `Mercury` & `Gemini Diffusion` hit **1,100–2,000 tok/s**!",
      "Semi-Autoregressive Block Diffusion (`Block-dLLM` / `BD3-LM`): To support arbitrary-length answers *and* reuse KV Cache on finished paragraphs, 2025–2026 hybrid block-diffusion generates text in **32- or 64-token blocks**—caching finished past blocks via KV Cache while diffusing all 64 tokens inside the active block in parallel!",
      "Variance-Reduced RL & DPO on Diffusion LLMs (`LLaDA 1.5` / `d1`, 2025): Post-training preference alignment and verifiable code RL (`RLVR`) now work directly on `dLLMs` via Monte-Carlo ELBO reward estimators.",
      "Where `dLLMs` Shine Brightest Today: Whole-file code edits (`Cursor` / instant diff application), structured JSON generation, boilerplate-heavy synthesis, UI generation, and low-latency voice/agent loops."
    ],
    mathNarrative: "Integrating masked cross-entropy weighted by 1/t over t ∈ (0, 1] yields an exact generative likelihood bound without any left-to-right factorization order:",
    symbols: [
      ["t ∈ (0, 1]", "Masking noise level: fraction of tokens currently hidden as `[MASK]` on the canvas."],
      ["1 / t Weight", "Exact continuous-time discrete diffusion ELBO weight balancing easy (low-t) and hard (high-t) steps."],
      ["Low-Conf Remask", "Sampling trick keeping high-confidence tokens fixed while re-masking uncertain slots for the next pass."]
    ],
    warStoryExpanded: [
      "Whole-file IDE code-editing ('Apply AI edit to 400-line `server.ts`') used to torture developers: waiting 400 tokens ÷ 60 tok/s = **6.7 seconds** watching a cursor crawl down the file just to change 12 lines!",
      "Deploying commercial **Diffusion Code LLMs (`Mercury Coder` / `Seed-Diffusion` / `Gemini Diffusion`)** in 2025–2026 dropped whole-file rewrite latency from **6.7 seconds down to ~0.35 seconds (>1,100 tok/s)**—making full-file AI code refactoring feel as instantaneous as local autocomplete."
    ],
    whenToUseExpanded: [
      "Sub-second whole-file code generation/editing, structured JSON/SQL synthesis, and parallel text infilling.",
      "Tasks requiring bidirectional constraint satisfaction (puzzles, templates, fill-in-the-middle, reversal symmetry)."
    ],
    trapsExpanded: [
      "Unmasking tokens *uniformly at random* during reverse steps instead of **Confidence-Guided / Entropy-Guided Unmasking** (random unmasking locks in premature conflicting choices on adjacent words, causing grammar glitches like `'they is'`!).",
      "Running naive full-sequence bidirectional diffusion over 32K prompt prefixes without **Block-Diffusion KV Caching** (`Prefilling-dLLM`)."
    ]
  },

  30: {
    intuitionStory: [
      "Watch a 1-year-old human baby drop a toy block: long before learning a single English word, the baby understands gravity, object permanence, occlusion (the block didn't vanish when it rolled behind the couch!), and 3D physics. Meanwhile, text LLMs memorize encyclopedias yet hallucinate basic physical cause-and-effect, and pixel-diffusion video generators (`Sora` / `Veo`) burn **megawatts of GPU power** trying to predict the exact random pixel shimmer of every blade of grass and water ripple!",
      "Yann LeCun and Meta AI argued that **reconstructing every raw pixel (or raw surface word) is a terrible objective for understanding the physical world**—giving birth to **Joint-Embedding Predictive Architectures (`JEPA`)**, culminating in **`V-JEPA 2` (June 2025)** for zero-shot robot planning from internet video and **`VL-JEPA` (2025–2026)** for continuous multimodal prediction!",
      "Alongside JEPA in 2025–2026, **Hybrid State-Space architectures (`Mamba-2` + Attention in NVIDIA's `Nemotron-H`)** solved continuous streaming memory—giving embodied and streaming AI **`O(1)` constant state memory at 3× throughput**!"
    ],
    analogyExpanded: [
      "**Why Pixel Generation ≠ World Understanding (`V-JEPA 2`):** Suppose a self-driving car sees a pedestrian step toward a crosswalk on a windy autumn day. A **Pixel Video Generator** spends 98% of its neural capacity trying to draw the exact fluttering trajectory of 400 dead leaves blowing across the asphalt! **`V-JEPA 2`** throws away the pixel decoder completely: it encodes the scene into an **abstract semantic state \\(s_t\\)** and predicts the **future abstract state \\(\\hat{s}_{t+1}\\)** given steering/brake action \\(a_t\\)! Unpredictable leaf-flutter is ignored automatically; pedestrian trajectory & collision physics are captured with surgical precision!",
      "**Wait—The 'Collapse' Trap!** If you train a network `Encoder(x) ≈ Encoder(y)` with no pixel loss, why doesn't the encoder cheat by outputting `0.000` for *every* video in the universe (`0 == 0`, Loss = `0`!)? **`V-JEPA 2`** defeats collapse cleanly using an **asymmetric Exponential Moving Average (`EMA`) Target Encoder with `stop_gradient`** + high-ratio multi-block spatiotemporal masking!"
    ],
    ml101DeepDive: [
      "Let's trace both **V-JEPA 2 / VL-JEPA** and **Hybrid Mamba-2 (`Nemotron-H`)** mathematically! In **`V-JEPA 2`** (1.2B ViT trained on 1M+ hours of unlabeled internet video, followed by post-training an Action-Conditioned Predictor on <62 hours of robot trajectories!), we mask huge 3D tubes of video (~90% masked!). Online Context Encoder \\(E_\\theta\\) sees only the 10% visible patches; Target Encoder \\(\\bar{E}_{\\bar{\\theta}}\\) (whose weights are a slow moving average \\(\\bar{\\theta} \\leftarrow \\tau \\bar{\\theta} + (1-\\tau)\\theta\\), \\(\\tau \\approx 0.996\\), with **no gradients flowing into \\(\\bar{E}\\)**!) encodes the masked target tubes; and Predictor \\(P_\\phi(E_\\theta(x), \\Delta_{\\text{pos}})\\) minimizes \\(L_1\\) distance in latent space!",
      "For robot control, given current camera frame \\(x_t\\) and goal image \\(x_{\\text{goal}}\\), `V-JEPA 2-AC` rolls out candidate action sequences \\((a_1, \\dots, a_H)\\) *inside fast latent space* via **Model-Predictive Control (MPC / Cross-Entropy Method)** to pick the action sequence minimizing \\(\\|\\hat{s}_{t+H} - \\bar{E}(x_{\\text{goal}})\\|_1\\)—achieving zero-shot pick-and-place in brand-new labs! And **`VL-JEPA` (2025–2026)** extends JEPA to Vision-Language: instead of generating caption words one token at a time, it predicts the **continuous target-text embedding** directly via InfoNCE, matching standard VLMs with **8× fewer trainable parameters**!",
      "Meanwhile, for long temporal/text streams, **Selective State-Space Models (`Mamba-2`, Gu & Dao)** compress history into a fixed-size recurrent state \\(h_t = \\bar{A}_t h_{t-1} + \\bar{B}_t x_t\\) where decay \\(\\bar{A}_t\\) and input gate \\(\\bar{B}_t\\) are **functions of current token \\(x_t\\)** (Structured State-Space Duality lets training run as fast parallel matrix chunks while inference uses **\\(O(1)\\) memory**!). Because pure fixed-size states slightly blur exact copy/recall over 100K tokens, **2025 Hybrids (`NVIDIA Nemotron-H`, `Jamba`, `IBM Granite-4`)** use **~90% Mamba-2 layers + ~10% Full Attention layers**—delivering **3× faster throughput and ~90% smaller KV Cache** with 100% dense-Transformer recall!"
    ],
    toyExample: {
      title: "Why Naive Joint Embedding Collapses to Zero—and How EMA + Action Rollout Works",
      prose: ["Trace (1) the Collapse Trap without EMA stop-grad, and (2) 3-step Latent MPC Robot Planning:"],
      trace: `1) THE REPRESENTATION COLLAPSE TRAP:
• Broken Symmetric Loss:  min_θ || E_θ(x) - E_θ(y) ||₁   →  Optimizer sets E_θ(everything) = [0, 0, 0]! Loss = 0.00! (Useless!)
• V-JEPA 2 Fix:           min_{θ,φ} || P_φ(E_θ(90%-masked x)) - stop_grad( E_EMA(y) ) ||₁
  Because E_EMA moves slowly (τ = 0.996) and P_φ must predict specific masked positions z, constant-0 is impossible!

2) ZERO-SHOT ROBOT PLANNING IN V-JEPA 2 LATENT SPACE (Goal s_goal = [0.80, 0.90]):
  Candidate Action Plan A ("Move Left + Grip"):   Rollout P_φ(s_0, A) → ŝ_3 = [0.15, 0.40]  (Dist to goal = 1.15 ✗)
  Candidate Action Plan B ("Move Right + Lower"): Rollout P_φ(s_0, B) → ŝ_3 = [0.79, 0.88]  (Dist to goal = 0.03 ✓ EXECUTE!)`
    },
    guidedExperiments: [
      "Toggle '1. Target Encoder Protection' from `✓ EMA Stop-Gradient ON (τ = 0.996)` to `✗ Shared Gradients (No Stop-Grad)`: watch all latent state vectors collapse into a single dead `[0, 0]` dot at the center!",
      "Compare `Pixel Generation (Draws Every Leaf — 4,200 ms)` vs `✓ V-JEPA 2 Latent MPC Planner (38 ms)` on the robot arm reach-and-grasp rollout!",
      "Slide '2. Hybrid Architecture Mix (`Nemotron-H`)' from `100% Attention` → `90% Mamba-2 + 10% Attention` → `100% Mamba-2`: see why the **90/10 Mamba-Attention Hybrid** hits the sweet spot of **3× speed, -90% KV RAM, AND 99% Needle-in-a-Haystack recall**!"
    ],
    detailedSteps: [
      "Use Generative Models When Humans View the Output; Use JEPA When Machines Plan/Act: Diffusion & LLMs remain king when the deliverable *is* an image, video, or essay; JEPA dominates perception, video retrieval, anomaly detection, and embodied planning.",
      "High Spatiotemporal Masking Ratio (~85–90%) Is Mandatory in Video JEPA: Video frames change slowly over 30 fps—if you only mask 30% of patches, the model cheats via trivial pixel interpolation instead of learning object physics!",
      "Adopt Mamba-Attention Hybrids (`Nemotron-H` / `Granite-4` / `Jamba`) for Long-Context Edge & High-Throughput Serving: Keeping just 4–6 full attention layers inside a 56-layer Mamba-2 + MoE stack eliminates 90% of KV Cache VRAM with zero loss on exact retrieval."
    ],
    mathNarrative: "Replacing generative likelihood log p(y|x) with latent L1 prediction ||P_φ(E(x), a) - sg(Ē(y))||_1 discards unpredictable surface entropy while preserving causal dynamics:",
    symbols: [
      ["E_θ, Ē_{EMA}", "Trainable Context Encoder vs slow Exponential-Moving-Average (`stop_grad`) Target Encoder."],
      ["P_φ(s_x, a)", "Action-conditioned Latent World Predictor forecasting next abstract world state."],
      ["h_t = Ā_t h_{t-1} + B̄_t x_t", "Mamba-2 Selective State-Space recurrence (`O(1)` memory per layer, zero KV Cache!)."]
    ],
    warStoryExpanded: [
      "Robotics teams trying to plan physical manipulation using video-diffusion generators (`predict next 16 RGB frames given robot action`) hit a brutal latency wall: generating 64 candidate future video trajectories at pixel resolution took **18+ seconds per single robot wrist movement**!",
      "Switching to **`V-JEPA 2-AC`** (planning 64 candidate trajectories directly inside compressed ViT latent space via Cross-Entropy Method without ever decoding pixels) cut planning latency into real-time sub-second control and achieved **65–80% zero-shot pick-and-place success** on unseen objects in uncalibrated environments."
    ],
    whenToUseExpanded: [
      "Video understanding, temporal action localization, physical world modeling, and embodied robotics (`V-JEPA 2`).",
      "Serving long-context workloads at 3× throughput and 10× smaller KV footprint via **Hybrid Mamba-2 + Attention** (`Nemotron-H`, `Jamba`)."
    ],
    trapsExpanded: [
      "Using a **100% pure SSM (`0` attention layers)** on tasks requiring exact verbatim copying of a 32-character UUID from 50,000 tokens ago—always include ~1-in-8 full Attention layers (`Hybrid SSM`) for exact in-context copying!",
      "Masking random individual 16×16 video patches instead of **large contiguous multi-frame 3D blocks** when training a JEPA."
    ]
  },

  31: {
    intuitionStory: [
      "For nearly a decade, two pieces of deep-learning bedrock seemed untouchable: **(1) `AdamW` (2017)** was the universal optimizer for training every Transformer, and **(2) `x + F(x)` single-lane Residual Connections (ResNet, 2015)** wired every layer together.",
      "Between **mid-2025 and 2026**, frontier labs overturned BOTH! First, Moonshot's **`Kimi-K2` (1 Trillion params)**, **`GLM-5`**, and **`DeepSeek-V4`** ditched `AdamW` on 2D hidden matrices in favor of **`Muon` (`MomentUm Orthogonalized by Newton–Schulz`)**—training **25% to 35% faster per token** while using **half the momentum memory**! Second, in **December 2025 (`arXiv:2512.24880`)**, DeepSeek introduced **`mHC` (Manifold-Constrained Hyper-Connections)** (adopted inside **`DeepSeek-V4`** in 2026)—expanding the single residual stream into **4 parallel lanes** stabilized via **Sinkhorn–Knopp doubly-stochastic matrices**!",
      "Understanding **Muon + mHC** takes you straight into the engine room of how 2026 1-trillion-parameter frontier models are actually built."
    ],
    analogyExpanded: [
      "**Why `Muon` Crushes `AdamW` on 2D Matrices:** When a Transformer computes a `4096 × 4096` weight gradient matrix \\(G\\), 95% of its energy points along just 2 or 3 dominant singular directions ('common syntax'), while 500 subtle directions ('rare coding idioms, multi-step logic') have tiny `0.001` singular values! `AdamW` normalizes each individual scalar coordinate `[i, j]` independently—so those 2 loud singular directions still steamroll the 500 quiet directions! **`Muon`** treats the momentum buffer as a *true 2D geometric operator*: it runs **5 fast matrix multiplications (`Newton–Schulz`)** that stretch every singular value—big AND small—to **exact `1.0`**! Suddenly all 4,096 directions learn at full, equal speed!",
      "**Why `mHC` Upgrades Residual Streams Safely:** Expanding `x + F(x)` into 4 parallel residual lanes (`Hyper-Connections`) gives layers 4× richer bandwidth—EXCEPT unconstrained `4×4` mixing matrices multiply across 100 layers (`1.2^100 = 82,000,000×`!), blowing up gradients! **`mHC`** projects every `4×4` residual mixing matrix onto **Doubly Stochastic Matrices** (every row and column is non-negative and sums strictly to **`1.0`** via **Sinkhorn–Knopp**)—mathematically guaranteeing signal norm can NEVER explode across any depth!"
    ],
    ml101DeepDive: [
      "Let's check the astonishingly clean math of **Muon** (Keller Jordan et al.; Bernstein & Newhouse; Kimi-K2 `MuonClip`)! Given momentum matrix \\(M_t = \\mu M_{t-1} + G_t\\) with Singular Value Decomposition \\(M_t = U \\Sigma V^\\top\\), the ideal spectrally normalized update is the polar factor \\(U V^\\top\\) (replacing diagonal singular values \\(\\Sigma = \\text{diag}(\\sigma_1, \\dots, \\sigma_d)\\) with the identity matrix \\(I\\)!).",
      "*Wait—isn't computing exact `torch.linalg.svd()` super slow on GPUs?!* YES—exact SVD is slow! **Muon's genius** is replacing SVD with **5 iterations of an odd cubic/quintic Newton–Schulz polynomial**: starting from Frobenius-normalized \\(X_0 = M_t / \\|M_t\\|_F\\), iterate \\(X_{k+1} = a X_k + b (X_k X_k^\\top) X_k + c (X_k X_k^\\top)^2 X_k\\) for \\(k = 1..5\\)! Look at what is inside that formula: **ONLY `BF16` matrix multiplications (`X @ X.T`)**—which run at 989 TFLOPS on GPU Tensor Cores (`<0.5%` wall-clock overhead!), pushing every singular value in `(0, 1]` onto `~1.0`! (Note: 1D/lookup params like `embed_tokens`, `RMSNorm`, and `lm_head` still use standard `AdamW`, and at 1T scale `Kimi-K2` added **`QK-Clip` (`MuonClip`)** to bound max attention logits!)",
      "Now look at **`mHC` (`arXiv:2512.24880`, Dec 2025)**: widen hidden state \\(x \\in \\mathbb{R}^d\\) into \\(n = 4\\) parallel streams \\(X \\in \\mathbb{R}^{4 \\times d}\\). Before Attention/MoE, a non-negative `4→1` map aggregates the 4 streams; after Attention/MoE, a `1→4` map distributes output back, while the skip path mixes streams via `4×4` matrix \\(H_{\\text{res}}\\). Applying ~10 alternating row/column normalizations (**Sinkhorn–Knopp algorithm**) forces \\(H_{\\text{res}}\\) onto the **Birkhoff polytope** (\\(\\sum_j H_{ij} = 1, \\sum_i H_{ij} = 1, H_{ij} \\ge 0\\)). Because convex combinations have spectral norm \\(\\le 1\\) and are closed under matrix multiplication (\\(H^{(L)} \\cdots H^{(1)}\\) is *still* doubly stochastic!), identity-mapping stability holds across 100+ layers—delivering `+2.1%` BBH & `+2.3%` DROP reasoning gains at just `6.7%` training overhead!"
    ],
    toyExample: {
      title: "Watching 5 Newton–Schulz Steps Equalize Skewed Singular Values + Sinkhorn 4×4 Stability",
      prose: ["Trace the polynomial map f(σ) = 3.44σ - 4.78σ³ + 2.03σ⁵ on both a giant singular value (0.90) and a tiny rare-skill singular value (0.08):"],
      trace: `1) MUON NEWTON-SCHULZ SINGULAR-VALUE EQUALIZER (Normalized Initial Spectrum: σ = [0.90, 0.35, 0.08]):
  • Step 0 (Raw Momentum):  σ = [ 0.900 (Loud syntax!),  0.350,  0.080 (Quiet rare math skill — 11× weaker!) ]
  • Step 1:                 σ = [ 0.946,                 0.999,  0.273 ]
  • Step 3:                 σ = [ 0.992,                 0.871,  0.898 ]
  • Step 5 (Muon Update!):  σ = [ 0.985,                 1.012,  0.994 ]  ← ALL DIRECTIONS LEARN AT EQUAL ~1.0 SPEED!

2) UNCONSTRAINED HYPER-CONNECTIONS vs. SINKHORN mHC ACROSS 80 LAYERS:
  • Unconstrained 4×4 Residual (max eig = 1.15):   After 80 layers → 1.15⁸⁰ = 71,750× SIGNAL EXPLOSION (NaN Crash!)
  • Doubly-Stochastic mHC (row sums = col sums = 1): After 80 layers → Max eigenvalue = EXACT 1.000! (Rock-solid!)`
    },
    guidedExperiments: [
      "Click through `Newton–Schulz Step 0 → Step 5` (or slide Steps `0..5`) in the **Muon Spectrum Equalizer** below: watch 4 wildly uneven gradient singular values `[0.92, 0.40, 0.14, 0.04]` rise together onto the flat green `1.0` line!",
      "Compare Optimizer Memory Buffers: `AdamW` stores `m_t` AND `v_t` (`2×` model size), whereas **`Muon` stores ONLY `M_t` (`1×`—saving 50% optimizer state RAM on 2D weights!)**.",
      "Toggle '2. Multi-Stream Residual (`n = 4`)' between `Unconstrained HC (Explodes at Layer 45!)` and `✓ Sinkhorn Doubly-Stochastic mHC (`DeepSeek-V4`)` to watch forward/backward signal norms stay flat at `1.0` across 80 layers!"
    ],
    detailedSteps: [
      "Apply Muon ONLY to Hidden 2D Matrix Weights (`W_Q, W_K, W_V, W_O, MLP`): Token embedding tables (`embed_tokens`), `lm_head`, and 1D `RMSNorm` scales are lookup/elementwise vectors—always route 2D matrices to `Muon` and 1D/embedding params to `AdamW`!",
      "Scale Muon Learning Rate by Matrix Aspect Ratio \\(\\sqrt{\\max(1, d_{\\text{out}} / d_{\\text{in}})}\\) + Add `QK-Clip` at Giant Scale: Moonshot's `Kimi-K2` discovered that at 1-Trillion scale, Muon's aggressive orthogonal updates can occasionally push max attention logits >100; rescaling `W_Q, W_K` whenever max logit exceeds threshold \\(\\tau = 100\\) (`MuonClip`) gave **zero loss spikes** across 15.5T tokens!",
      "Fuse Sinkhorn–Knopp Into Custom TileLang / Triton Kernels for `mHC`: Widening residual streams \\(4\\times\\) increases HBM bandwidth unless stream mixing + RMSNorm are fused on-chip in SRAM (tying right back to **Chapter 12: FlashAttention IO-Awareness**!)."
    ],
    mathNarrative: "Muon replaces coordinate-wise adaptive preconditioning (Adam) with spectral matrix orthogonalization; mHC replaces scalar skip connections with Birkhoff-polytope convex stream mixing:",
    symbols: [
      ["NewtonSchulz_5(M)", "5-step BF16 matrix polynomial approximating polar factor U V^T without slow SVD."],
      ["MuonClip", "Kimi-K2's max-attention-logit rescaling guard enabling 1T-parameter spike-free Muon runs."],
      ["mHC (4×4 Sinkhorn)", "Manifold-Constrained Hyper-Connections keeping 4 parallel residual streams norm-preserving."]
    ],
    warStoryExpanded: [
      "Training a 1-Trillion-parameter MoE (`Kimi-K2`) on 15.5 Trillion tokens under traditional `AdamW` faced two massive walls: token-efficiency diminishing returns and giant dual-buffer optimizer memory overhead.",
      "Adopting **`MuonClip`** boosted token efficiency by ~25–35% across math, coding, and reasoning benchmarks with **zero training loss spikes**, while in late 2025–2026 **`GLM-5`** and **`DeepSeek-V4`** (`Muon` + `4-stream mHC`) cemented orthogonalized matrix optimizers and manifold-constrained multi-stream residuals as the new standard foundation-model recipe."
    ],
    whenToUseExpanded: [
      "Pretraining or continued pretraining of Transformers, Vision Transformers, and Diffusion models (`PyTorch DeepSpeed Muon` / `torch.optim.Muon`).",
      "Designing stable deep multi-stream Transformer backbones (`mHC`)."
    ],
    trapsExpanded: [
      "Applying `Muon` directly to `nn.Embedding` or `lm_head` vocabulary matrices—orthogonalizing a sparse vocabulary lookup table ruins rare-token embeddings! Keep embeddings on `AdamW`.",
      "Using unconstrained learnable residual mixing matrices (`HC` without Sinkhorn projection `mHC`) at >30 layers—guaranteed gradient explosion at scale!"
    ]
  }
});
