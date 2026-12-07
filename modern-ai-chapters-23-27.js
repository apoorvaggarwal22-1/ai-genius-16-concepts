// Verified Dec 2024 – Dec 2026 Breakthrough AI Chapters (IDs 23–27)
// 23: Multimodal ViT/CLIP | 24: TypeSafe Jev 1.14 (System One & RLCD) | 25: Byte Latent Transformer (BLT)
// 26: COCONUT Continuous Latent Thought | 27: DeepSeek MLA & Native Sparse Attention (NSA)

window.CONCEPTS_DATA.push(
  {
    id: 23,
    level: "L1",
    levelTitle: "Multimodal",
    isFrontier: true,
    eraTag: "Multimodal Core",
    title: "Vision Patchification & CLIP Spaces",
    tagline: "How images slice into 14×14 patch tokens—and why one screenshot eats 1,200+ LLM tokens",
    levers: ["Multimodal Token Cost", "2×2 Pixel-Shuffle", "Image-Text Alignment"],
    mlBridge: "Vision Transformers (ViT) and VLMs slice an H×W image into 14×14 pixel squares ('patches'), pool 2×2 neighbors via an MLP projector, and feed them into the exact same Transformer sequence as text tokens!",
    analogy: "Think of laying a checkerboard over a photo to cut out 14×14 pixel postage stamps, translating every 2×2 group of stamps into one 'visual word vector', and lining them up right next to your English prompt words!",
    mathSummary: "An H×W image sliced into P×P patches yields (H/P)·(W/P) raw patches (typically compressed 4× via 2×2 pooling before entering the LLM).",
    formula: "N_patches = (H / P) × (W / P)",
    simTitle: "Interactive 14×14 Patch-Grid Chopper & Multimodal Token Calculator",
    simSubtitle: "Slide image resolution from 336px to 1680px and toggle 2×2 Pixel-Shuffle pooling to watch visual KV-Cache cost and OCR legibility respond live.",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Resize wisely before sending screenshots to Multimodal LLMs or Jev Box primitives:
# 336x336 = ~144 tokens | 1008x1008 = ~1,296 tokens | 1680x1680 = ~3,600 tokens!
img.thumbnail((1024, 1024))`
  },
  {
    id: 24,
    level: "L5",
    levelTitle: "Oct 2026",
    isFrontier: true,
    eraTag: "★ Oct 2026 · System One",
    title: "System One Typed Decision Models (TypeSafe Jev 1.14 & RLCD)",
    tagline: "Machine-native AI that evaluates state and returns calibrated Choice, Score, Noul & Box decisions—zero generated text!",
    levers: ["$0.042/Mtok ($0 Output!)", "RLCD Calibrated Probabilities", "Parallel Speculative Fan-Out"],
    mlBridge: "Chat LLMs are trained with RLHF (optimizing human preference, causing sycophancy & mode dropping) or RLVR (slow System-2 reasoning). TypeSafe's Jev 1.14 introduces a 3rd post-training branch—RLCD (Reinforcement Learning for Calibrated Decisions)—turning state + typed questions into calibrated machine-native outputs in 1 round-trip!",
    analogy: "Using a chat LLM to route a ticket is like hiring a novelist to flip a light switch: they write '{\"switch\": \"ON\"}' one character at a time for $5/Mtok, with uncalibrated confidence. A System One model (Jev) is a dedicated fast-reflex neural circuit board: feed the state once, ask 6 typed questions (`Choice`, `Score`, `Noul`, `Box`) in parallel, and branch directly on `if answer.noul > 0.85:` in code!",
    mathSummary: "Ingests shared `state` (64k default / 262k long-context, text + images) once at $0.042/Mtok ($0 output!) and evaluates arbitrary parallel questions via RLCD-calibrated distributions (`p = 0.80` occurs ~80% of the time!).",
    formula: "Choice Confidence(K) = (K · max_i p_i - 1) / (K - 1)",
    simTitle: "Interactive System-One (`Jev 1.14`) Playground: Speculative Fan-Out, RLCD Calibration & Box Grounding",
    simSubtitle: "Send one shared State + 4 parallel typed primitives (`Choice`, `Score`, `Noul`, `Box`), adjust risk thresholds, and compare $0.042/Mtok Jev against RLHF Chat JSON!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# TypeSafe Jev 1.14 (POST /v1/systemone): 1 state + parallel typed questions ($0.042/Mtok, $0 output!)
resp = client.system_one(
    model="jev-1.14.0",  # Pin version so calibrated thresholds never drift!
    state={"ticket": msg, "screenshot": receipt_png},
    questions={
        "route":   Choice(instructions="Which team owns this?", criteria={"billing": "charges", "bug": "crash"}),
        "refund":  Noul(instructions="Does the user request a refund?"),
        "damage":  Box(instructions="Locate the damaged item in the photo"),
    },
)`
  },
  {
    id: 25,
    level: "L5",
    levelTitle: "Dec 2024",
    isFrontier: true,
    eraTag: "★ Dec 2024 · Meta AI",
    title: "Byte Latent Transformers (BLT) — Tokenizer-Free AI",
    tagline: "Delete fixed BPE vocabularies forever: dynamically group raw UTF-8 bytes into patches wherever entropy spikes",
    levers: ["Zero Tokenizer Bias", "Entropy-Adaptive FLOPs", "Character/Byte Robustness"],
    mlBridge: "In Chapter 1, fixed BPE tokenizers punished Hindi by 4× and spent the exact same 70B forward pass on predictable 'ation' as on a hard math digit! Meta's Byte Latent Transformer (BLT, Dec 2024) reads raw bytes (0..255) and starts a new latent patch ONLY when a small byte-model's next-byte entropy H(x_t) exceeds threshold θ_g!",
    analogy: "Standard BPE is driving at a locked 30 mph on both empty straight highways and icy hairpin turns. BLT puts an 'Entropy Speedometer' on raw bytes: cruise over predictable boilerplate ('https://www.', 'ing ') in giant 10-byte leaps using 1 Transformer step, then automatically downshift to 1-byte-per-step microscope precision on surprising digits, typos, or non-Latin scripts!",
    mathSummary: "A tiny byte-level LM computes Shannon entropy H(p_t) = -Σ p(b) log p(b) at each byte t. Patch boundaries trigger wherever H(p_t) > θ_g (or relative spike H_t - H_{t-1} > θ_r), routing dynamic byte patches through the heavy Latent Transformer!",
    formula: "H(x_t) = -Σ_{b=0}^{255} p(b | x_{<t}) log p(b | x_{<t}) > θ_g  ⇒  Start New Latent Patch!",
    simTitle: "Live BLT Entropy-Driven Byte Patcher vs. Static BPE Tokenizer",
    simSubtitle: "Slide the Entropy Patch Threshold θ_g and watch raw UTF-8 bytes dynamically fuse predictable suffixes into big patches while dedicating full compute to high-entropy code/math spikes!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Core BLT Dynamic Patching Rule: Allocate heavy Transformer compute ONLY at high-entropy byte boundaries!
# Predictable suffix "ation " (H = 0.12 bits) -> Merged into 1 patch (1 heavy pass for 6 bytes!)
# Unpredictable code/number "x=7" (H = 3.90 bits) -> Split into individual patches (full reasoning per byte!)`
  },
  {
    id: 26,
    level: "L5",
    levelTitle: "Dec 2024–2025",
    isFrontier: true,
    eraTag: "★ Dec 2024 · Meta AI",
    title: "COCONUT: Continuous Latent-Space Reasoning",
    tagline: "Stop forcing thoughts through 1 English word at a time—feed raw 4096-dim hidden states straight back for implicit BFS!",
    levers: ["Latent Superposition (BFS)", "3–5× Fewer Thinking Steps", "Beyond Verbal Bottlenecks"],
    mlBridge: "In standard Chain-of-Thought (Chapter 26), at every thinking step the LLM takes a rich 4,096-float hidden vector h_t, collapses it down to 1 single discrete English word ID via Softmax sampling, and re-embeds that 1 word—throwing away 99.9% of parallel hypotheses! COCONUT (Meta, Dec 2024) feeds raw h_t directly back as the next input embedding!",
    analogy: "Thinking in English words (`CoT`) is like a chess grandmaster forced to speak one committed move out loud per second—once you say 'Knight to f3', you've abandoned 'Bishop to c4'! `COCONUT` lets the grandmaster think silently inside continuous 4,096-dimensional vector space (`<bot> h_1 → h_2 → h_3 <eot>`), holding 5 candidate move trees in parallel superposition before speaking the final answer in words!",
    mathSummary: "Between `<bot>` (begin continuous thought) and `<eot>` (end continuous thought), bypass `LM_Head` + `Embed_Table` completely and set input embedding E_{t+1} = h_t^{(L)}. Multi-stage curriculum progressively replaces k verbal CoT sentences with k continuous latent vectors!",
    formula: "Standard CoT: e_{t+1} = Embed(Sample(Softmax(W_LM h_t)))   vs   COCONUT: e_{t+1} = h_t  (Differentiable BFS!)",
    simTitle: "Discrete Verbal CoT (Greedy Path Collapse) vs. COCONUT Continuous Thought Superposition",
    simSubtitle: "Step through a multi-branch logic/graph puzzle: watch verbal CoT commit to a dead-end word on Step 1 while COCONUT maintains parallel branch probabilities inside continuous vectors h_1..h_3!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# COCONUT Latent Reasoning Loop: Bypass Vocabulary Bottleneck Inside <bot> ... <eot>!
h_curr = transformer_trunk(prompt_embeds)[:, -1:, :]     # Shape: [B, 1, 4096]
for _ in range(num_continuous_thoughts):
    prompt_embeds = torch.cat([prompt_embeds, h_curr], dim=1)  # Feed raw continuous thought directly!
    h_curr = transformer_trunk(prompt_embeds)[:, -1:, :]
# Switch back to standard Language Mode after <eot> to emit concise final answer!`
  },
  {
    id: 27,
    level: "L5",
    levelTitle: "Dec 2024–2025",
    isFrontier: true,
    eraTag: "★ Dec 2024–Feb 2025 · DeepSeek",
    title: "Multi-Head Latent Attention (MLA) & Native Sparse Attention (NSA)",
    tagline: "Compress KV Cache by 93.3% via low-rank latent vectors (MLA) + speed up 64K attention 9× via 3-branch hardware sparsity (NSA)",
    levers: ["-93.3% KV Cache RAM (MLA)", "9×–11× Faster 64K (NSA)", "Higher Accuracy Than Dense!"],
    mlBridge: "Grouped-Query Attention (Chapter 10) shrank KV Cache 8× by sharing K/V heads. DeepSeek-V3's MLA (Dec 2024) goes way further: compressing ALL K & V heads into ONE tiny 512-float latent vector c_t^{KV} per token (93.3% smaller than MHA!) while absorbing decompression matrices into W_Q! Then DeepSeek's NSA (ACL 2025 Best Paper, Feb 2025) makes attention itself sparse & natively trainable!",
    analogy: "Standard KV Cache stores 64 full uncompressed RAW photographs per token in GPU RAM. **MLA** stores 1 tiny `.zip` latent vector (`512 floats`) in RAM—and through linear-algebra magic ('Matrix Absorption'), your Query reads the `.zip` file *directly without ever unzipping it back into RAM*! **NSA** adds a 3-lens camera: Lens 1 reads a zoomed-out summary of the whole book, Lens 2 zooms into the top-k relevant paragraphs, and Lens 3 reads the current sentence!",
    mathSummary: "MLA caches only c_t^{KV} = W^{DKV} h_t ∈ R^{512} plus a tiny 64-dim shared Decoupled RoPE key k_t^R (so RoPE doesn't block absorbing W^{UK} into W^Q!). NSA blends Coarse Token Compression + Fine Blockwise Selection + Sliding Window via learned gates!",
    formula: "MLA Cache/tok = [ c_t^{KV} (512d) ; k_t^R (64d) ] = 576 floats  vs  MHA = 16,384 floats (-96.5%!)",
    simTitle: "DeepSeek MLA Latent-Cache & Matrix-Absorption Explorer + 3-Branch NSA Visualizer",
    simSubtitle: "Compare MHA vs GQA vs MLA exact floats/token in VRAM, see why Decoupled RoPE unlocks zero-decompression decode, and inspect NSA's 3 hardware-aligned sparse branches!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Why DeepSeek MLA Never Materializes Uncompressed K in HBM During Decode:
# Standard: score = (q @ W_UQ) @ (W_UK @ c_kv)^T  --> associative regrouping:
# Absorbed: score = (q @ (W_UQ @ W_UK^T)) @ c_kv^T !  Cache ONLY 512-dim c_kv in VRAM!`
  }
);

Object.assign(window.DEEP_CHAPTERS, {
  23: {
    intuitionStory: [
      "In Chapter 1, you saw how text words split into BPE tokens. Now suppose a user uploads a **1680×1120 screenshot** of an invoice or app UI into a multimodal model (`GPT-4o`, `Claude`, `Qwen2.5-VL`, or `TypeSafe Jev 1.14`) and asks a 5-word question. That single screenshot quietly consumes **2,400+ input tokens**!",
      "How does a Transformer—invented strictly for 1D chains of vectors—'see' a 2D image? Through **14×14 Patchification** (Vision Transformers / ViT) and **2×2 Spatial Pooling**, while multimodal retrieval (`CLIP` / `SigLIP`) aligns images and text into one shared vector sphere."
    ],
    analogyExpanded: [
      "Feeding 2,000,000 raw pixels into \\(O(N^2)\\) attention would crash any GPU instantly. Instead, a Vision Transformer lays a checkerboard grid over your photo, cutting out `14×14` pixel postage stamps (**Patches**), merges every `2×2` block of 4 stamps via a tiny MLP projector into 1 'visual word vector', and splices those visual vectors right next to your English words!",
      "Doubling image width AND height multiplies visual tokens by **4×** (`(2W × 2H)`). That explains why cropping to a region-of-interest or downscaling thumbnails when fine 6pt OCR isn't needed slashes multimodal latency and cost by 75%+!"
    ],
    ml101DeepDive: [
      "Mathematically, slicing an \\(H \\times W \\times 3\\) image into non-overlapping \\(P \\times P\\) patches (`P = 14`) is implemented as a single `Conv2d(in=3, out=d_vit, kernel_size=14, stride=14)` layer, yielding \\((H/14) \\times (W/14)\\) patch embeddings.",
      "Modern VLMs (`Qwen2.5-VL`, `InternVL`, `Llama-3.2-Vision`) apply **2×2 Pixel-Shuffle / Spatial Pooling** after the ViT encoder—concatenating 4 adjacent ViT vectors and projecting them to `d_llm = 4096`, cutting LLM KV-Cache footprint by **4×** while preserving layout awareness via **2D-RoPE (`M-RoPE`)** (extending Chapter 6's 1D rotation clock into `(row, col)` 2D coordinates!).",
      "For million-scale visual search, **CLIP / SigLIP** trains dual image & text encoders so matching `(photo_i, caption_i)` pairs maximize cosine similarity along the batch diagonal."
    ],
    toyExample: {
      title: "Exact Visual Token Math: 336px Thumbnail vs. 1680px Full Screenshot",
      prose: ["Trace `P = 14` patch slicing + `2×2` pooling on two real image sizes:"],
      trace: `• 336 × 336 Cropped Thumbnail:
  Raw ViT patches = (336/14) × (336/14) = 24 × 24 = 576  ──(÷4 pooling)──►  144 LLM Tokens!

• 1680 × 1120 Full Retina Desktop Screenshot:
  Raw ViT patches = (1680/14) × (1120/14) = 120 × 80 = 9,600  ──(÷4 pooling)──►  2,400 LLM Tokens!
  (10 historical screenshots in an agent loop = 24,000 KV tokens!)`
    },
    guidedExperiments: [
      "Slide '1. Input Image Resolution' from `336×336` to `1680×1680` and watch LLM tokens jump **25×** (`144 → 3,600` tokens)!",
      "Toggle '2. Projector Spatial Pooling' to see how `2×2 Pixel-Shuffle` cuts LLM visual KV Cache by 75%.",
      "Switch Task to `Dense Invoice OCR` at `336px` to see why tiny text blurs below `840px`."
    ],
    detailedSteps: [
      "Use Low-Res (`336–512px`) for Scene/Style Classification and High-Res Tiling (`1024px+`) Only for Dense OCR & UI Grounding.",
      "Evict or Downsample Old Screenshots in Browser-Agent Loops: Keep only the latest screenshot at full resolution.",
      "Use 2D Bounding-Box Primitives (`Jev 1.14 Box` in Chapter 24!) when software needs normalized `{top, bottom, left, right}` coordinates rather than chat prose."
    ],
    mathNarrative: "Visual token count scales quadratically with linear image dimensions—making resolution hygiene your #1 multimodal cost lever:",
    symbols: [
      ["H × W, P = 14", "Image pixel dimensions divided by ViT square patch size (14px)."],
      ["÷ 4 (2×2 Pool)", "Merges 2×2 adjacent ViT tokens into 1 LLM hidden token."],
      ["τ (CLIP Temp)", "Contrastive Softmax temperature aligning image and text vectors."]
    ],
    warStoryExpanded: [
      "A browser-automation startup appended full `2560×1440` screenshots at every step of a 12-click checkout agent—burning 33,000 visual tokens per turn and hitting 9s latency.",
      "Cropping active viewports and downsampling historical turns to `448px` cut visual token spend by **78%** and latency to **2.1s** with zero accuracy drop."
    ],
    whenToUseExpanded: [
      "Document OCR, UI/screenshot agents, visual catalog tagging, and SigLIP/CLIP cross-modal search.",
      "Sizing multimodal KV Cache VRAM and API token budgets."
    ],
    trapsExpanded: [
      "Uploading raw 4000×3000 phone photos without resizing.",
      "Keeping dozens of full-res historical images in multi-turn agent context."
    ]
  },

  24: {
    intuitionStory: [
      "Stop and think about what 95% of backend engineers actually use LLMs for inside production software: **NOT chatting with a human!** They call an LLM inside an `if/else` statement to **make a narrow software decision**: *'Which queue owns this ticket (`billing`, `bug`, or `account`)?'*, *'Does this RAG passage actually support the cited claim (`yes`/`no`)?'*, *'How frustrated is this user (`0..3`)?'*, or *'Where is the dent on this car photo (`bounding box`)?'*",
      "Using a conversational chatbot (`GPT` / `Claude`, trained via **RLHF** to sound pleasing to humans) for machine-to-machine control flow has three painful flaws: (1) you pay $3–$15/Mtok + output latency to generate JSON strings character-by-character just to parse one boolean; (2) **RLHF causes Mode Dropping & Sycophancy**, making chat models notoriously **miscalibrated** (`'99% sure!'` when only 65% accurate!); and (3) asking 5 follow-up triage questions takes multiple round-trips or fragile mega-schemas.",
      "Released in **October 2026**, **TypeSafe AI's `Jev 1.14`** introduced a brand-new foundation model class called **`System One` Typed Decision Models**, trained via **`RLCD` (Reinforcement Learning for Calibrated Decisions)**: you send `state` + typed question primitives to `POST /v1/systemone` at **$0.042 per million input tokens ($42/Btok) and $0.00 output cost**, and get back **mathematically typed, calibrated decisions and probabilities** in a single fast round-trip!"
    ],
    analogyExpanded: [
      "Borrowing Daniel Kahneman's *Thinking, Fast and Slow*: **System 2 Reasoning Models (`o3`, `DeepSeek-R1`, trained with `RLVR`)** are deliberate philosophers who write 3 pages of scratchpad algebra—awesome for Olympiad math, overkill for routing 10,000 support tickets a minute! **Chatbots (`RLHF`)** are charming talk-show hosts trained to write prose humans enjoy reading.",
      "**`System One` Models (`Jev 1.14`, trained with `RLCD`)** are **Machine-Native Intelligence**—built strictly for the **99% AI-to-Software interface**! Jev physically *cannot* write prose, essays, or malformed JSON. You hand Jev your `state` (a support ticket, JSON record, RAG chunk, or car photo) plus a dictionary of typed `questions` (**`Choice`**, **`Score`**, **`Noul`**, **`Box`**), and Jev evaluates **all of them in parallel against the shared state in one shot** (**Speculative Fan-Out**), returning exact typed fields (`answers.refund.noul == 0.94`) your Python/TypeScript `if` statements branch on directly!"
    ],
    ml101DeepDive: [
      "Let's compare the **Three Post-Training Paradigms** of modern foundation models: (1) **`RLHF`** optimizes human preference rankings—great for chat, but causes **mode dropping** (collapsing base-model probability diversity into narrow, overconfident modes). (2) **`RLVR` (Chapter 26)** optimizes verifiable reasoning chains—great for math/code, slow & expensive. (3) **`RLCD` (Reinforcement Learning for Calibrated Decisions)** trains `Jev` directly against real outcome calibration so **when Jev outputs `0.20`, the event happens ~20% of the time; when Jev outputs `0.80`, it happens ~80% of the time**!",
      "Look at `Jev 1.14`'s **Four Typed Primitives**: (1) **`Choice`**: picks 1 of up to 255 labeled `criteria` options, returning `choice`, `probabilities` across every option, and derived `confidence` (for \\(K\\) options, \\(\\text{confidence} = \\frac{K \\cdot p_{\\max} - 1}{K - 1}\\), mapping uniform \\(1/K \\to 0.0\\) and certainty \\(1.0 \\to 1.0\\)!). (2) **`Score`**: evaluates ordered descriptive levels (e.g. `['routine', 'today', 'urgent', 'critical']`), returning expected numeric `score` (e.g. `2.4`), per-level `probabilities`, and `confidence`. (3) **`Noul`**: evaluates a binary yes/no condition and returns calibrated yes-probability `noul` \\(\\in [0, 1]\\). (4) **`Box`** *(new in Jev 1.14!)*: locates an object in an input image and returns normalized `{top, bottom, left, right} ∈ [0, 1]` + `confidence`!",
      "Look at the systems architecture superpower: **Shared-State Speculative Fan-Out & Dual Context Budgets**! Jev ingests `state` **once** (caching its prefix internally!) and evaluates all questions against `state` **in parallel** (`64k` default per-request budget for `state + all questions`, `32k` per-question budget for `state + longest question`; both expandable to **`262k` tokens** via header `TypeSafe-Danger-Zone-Long-Context: true` at the exact same `$0.042/Mtok` price!). And notice how you customize Jev: **zero LoRA or weight fine-tuning**—one shared RLCD-calibrated model serves everyone, customized purely through `state`, `criteria`, and **Composite Scoring** in code!"
    ],
    toyExample: {
      title: "Speculative Fan-Out + Risk-Scaled Thresholds + Companion Noul in 1 Request ($0.000026!)",
      prose: [
        "Trace a single 620-token customer ticket evaluated on 4 parallel questions at $0.042 / 1M input tokens ($0 output!):"
      ],
      trace: `POST /v1/systemone  (model = "jev-1.14.0", input_tokens = 620 → Total Cost = $0.000026! Output = $0.00!)
State: "I was double-charged $89 on my invoice! Attached photo of duplicate receipt line."

Parallel Questions Sent in ONE Round-Trip (Speculative Fan-Out!):
  1. route      (Choice: billing | bug | account) → choice="billing", probs={billing:0.96, bug:0.01, account:0.03}, conf=0.94
  2. any_fit    (Companion Noul: "Does ANY route option fit?") → noul = 0.98  (Catches out-of-scope spam if < 0.40!)
  3. bug_sev    (Speculative Score: [low, med, critical])      → score = 0.2  (Ignored in code since route != "bug"!)
  4. dup_charge (Noul: "Evidence of duplicate charge?")        → noul = 0.93
  5. line_box   (Jev 1.14 Box: "Highlight duplicate charge")   → box = {top:0.41, bottom:0.52, left:0.12, right:0.88}

Risk-Scaled Branching in Deterministic Code:
• Low-stakes action (route to billing queue):  p = 0.96 > 0.67  →  Auto-route!
• High-stakes action (auto-issue $89 refund):  require dup_charge.noul > 0.95 → 0.93 is medium-high → Queue 1-click human approve!`
    },
    guidedExperiments: [
      "Switch '1. Input Ticket / Image State' across the 3 realistic scenarios (*Double-Charge Receipt*, *Ambiguous Out-of-Scope Spam*, *Car Bumper Claim Photo*) and inspect all 4 `Jev 1.14` primitives (`Choice`, `Score`, `Noul`, `Box`) returning in **1 parallel round-trip**!",
      "Watch **Companion Noul** on the *Out-of-Scope Spam* scenario: notice how a forced 3-way `Choice` has to pick *something*, whereas pairing it with `any_option_fits: Noul` drops to `noul = 0.08`, cleanly rejecting out-of-distribution inputs!",
      "Slide '2. High-Stakes Action Probability Threshold' from `0.65` to `0.95` and compare the **10M-Decision Monthly Bill**: `Jev 1.14` (`$252/mo` at `$0.042/Mtok`, `$0` output!) vs a frontier chat LLM (`~$18,000+/mo`)!"
    ],
    detailedSteps: [
      "Pack Speculative Follow-Up Questions Into ONE Request (`Speculative Fan-Out`): Don't call an API once to classify `'bug vs billing'` and a second time to score `'bug_severity'`! Because Jev evaluates questions in parallel against the cached `state` with **$0 output token cost**, ask all 5 branch questions upfront and simply ignore `bug_severity` in your `if/else` when `choice == 'billing'`—cutting round-trip latency in half!",
      "Pair Closed-Set `Choice` With a `Companion Noul` for Open-World Traffic: A `Choice` across `['billing', 'bug', 'account']` must sum to `1.0` even if a user sends a pizza recipe! Adding a `Noul` asking *'Does this message belong to billing, bug, or account?'* catches `none_of_the_above` cleanly.",
      "Scale Probability Cutoffs With Action Reversibility & Pin Version IDs (`jev-1.14.0`): Use moderate thresholds (`p > 0.67`) for reversible UI suggestions, strict thresholds (`p > 0.93+`) for money/destructive actions, and **always pin `model: 'jev-1.14.0'`** (rather than floating alias `jev-latest`) so calibrated cutoffs never shift silently when a new version ships!",
      "Use `Screen With a Noul First` + `SDE Cascades` Ahead of Heavy System-2 Models: Screen 100% of RAG chunks, moderation events, or citations with Jev at `$0.042/Mtok` first, escalating <10% of genuinely hard reasoning tasks to expensive System-2 `RLVR` models!"
    ],
    mathNarrative: "RLCD aligns predicted probabilities p̂ with empirical reality P(Correct | p̂ = p) ≈ p, while Choice Confidence normalizes top-option concentration onto [0, 1]:",
    symbols: [
      ["RLCD", "Reinforcement Learning for Calibrated Decisions—TypeSafe's 3rd post-training path alongside RLHF & RLVR."],
      ["Choice / Score / Noul / Box", "Jev 1.14's four fixed-schema decision primitives (categorical, ordinal scale, yes/no prob, 2D bbox)."],
      ["$0.042 / Mtok ($0 out)", "Input-only pricing ($42 per billion tokens); 64k/32k default context, 262k with Long-Context header."],
      ["Confidence vs Prob", "Prob measures P(option i is right); Confidence = (K·p_max - 1)/(K - 1) measures overall concentration."]
    ],
    warStoryExpanded: [
      "An autonomous FinOps & customer-operations platform was spending $34,000/month calling a general chat LLM across 12,000,000 daily events just to run 3 sequential checks: (Step 1) classify intent, (Step 2) verify whether retrieved RAG policy paragraphs supported the draft answer, and (Step 3) gate whether to auto-execute or escalate to human support.",
      "Two headaches plagued them: sequential chat calls added 1.9 seconds of p95 latency, and RLHF mode-dropping caused the chat LLM's self-reported confidence to cluster at `0.95` even on hallucinated citations!",
      "Migrating those judgment gates to **TypeSafe `jev-1.14.0`** (`POST /v1/systemone`) collapsed 3 sequential LLM calls into **1 Speculative Fan-Out request** (`1 Choice + 3 citation-verification Nouls + 1 frustration Score`), slashed decision spend by **96% (from $34,000/mo down to ~$1,100/mo)** thanks to `$0.042/Mtok` input + `$0` output tokens, and gave calibrated probabilities their deterministic Python thresholds could trust."
    ],
    whenToUseExpanded: [
      "Routing, intent classification, content moderation, LLM guardrail screening, RAG passage relevance filtering, and citation hallucination verification.",
      "High-volume agent control flow ('Should the agent call this tool, ask the user, or escalate to a System-2 model?').",
      "Visual bounding-box localization (`Box` in `jev-1.14.0`) + multimodal document/receipt triage."
    ],
    trapsExpanded: [
      "Asking Jev to write customer-facing emails or generate code—System One models **decide**, they do not generate prose! Pair Jev (for fast calibrated routing & verification) with an LLM (for writing the final prose reply).",
      "Using floating alias `jev-latest` instead of pinned `jev-1.14.0` when your production code has tuned numerical probability cutoffs like `if refund.noul > 0.88:`!",
      "Exceeding the `32k` per-question or `64k` per-request budget on huge contracts without passing `TypeSafe-Danger-Zone-Long-Context: true` (up to `262k`, noting model jaggedness on ultra-long states)."
    ]
  },

  25: {
    intuitionStory: [
      "Think back to Chapter 1 (**Tokenizer Bias**): why on earth does a 2026 supercomputer still start every single AI call with a frozen 1994 compression table (**BPE**) that chops Hindi words into 6 pieces, breaks when a user makes a 1-letter typo, can't count the `'r'`s in `'strawberry'`, and spends the **exact same 70-billion-parameter forward pass** predicting `'ing'` after `'walk'` (99.9% obvious!) as predicting the crucial `'7'` in a cryptographic hash?!",
      "In **December 2024**, Meta AI published **Byte Latent Transformer (`BLT`)**—proving for the first time at 8B scale that you can **delete the tokenizer completely**, feed raw UTF-8 bytes (`0..255`) straight in, match Llama-3 BPE training FLOPs & quality, AND get native immunity to typos, character puzzles, and multilingual script penalties!",
      "How did BLT solve the quadratic \\(O(N^2)\\) explosion that killed every previous byte-level model? By grouping bytes **dynamically based on information entropy (surprise)**!"
    ],
    analogyExpanded: [
      "Why did feeding raw bytes fail in the past? Because `'hello world'` is 11 bytes instead of 2 tokens (`5×` longer sequence = `25×` slower \\(O(N^2)\\) attention!). Fixed BPE solved length by gluing frequent English chunks together **statically once before pretraining**—blind to context.",
      "**Byte Latent Transformer (`BLT`)** replaces static vocabulary lookup with a tiny, blazing-fast **Entropy Radar** scanning raw bytes on the fly! When bytes are dead-obvious continuations—like `'p-h-i-l-o-s-o-p-h-y'` after `'p-h-i-l-o'` or indentation spaces `'        '` in Python—entropy approaches `0.0 bits`, so BLT sweeps **8–12 easy bytes into ONE single Latent Patch** (spending just 1 heavy Transformer step!). The *instant* uncertainty spikes—at the start of a brand-new word, a math digit, or a plot twist—entropy jumps above threshold \\(\\theta_g\\), triggering a **new Latent Patch** so the heavy Transformer devotes full brainpower right where surprise lives!"
    ],
    ml101DeepDive: [
      "Let's trace BLT's 3-tier architecture! **Tier 1 — Lightweight Local Byte Encoder + Entropy Model:** A tiny byte-level LM computes next-byte probability distribution \\(p(x_t \\mid x_{<t})\\) over the 256 possible UTF-8 bytes and calculates **Shannon Entropy** \\(H(x_t) = -\\sum_{b=0}^{255} p(b \\mid x_{<t}) \\log_2 p(b \\mid x_{<t})\\). Whenever \\(H(x_t) > \\theta_g\\) (global threshold) or \\(H(x_t) - H(x_{t-1}) > \\theta_r\\) (monotonic spike), BLT places a patch boundary! Lightweight cross-attention + byte n-gram hash embeddings pool the variable-length byte span into 1 patch vector.",
      "**Tier 2 — Heavy Global Latent Transformer (`90%` of FLOPs):** Operates *exclusively* over those compressed **Latent Patches**—not individual bytes! By tuning \\(\\theta_g\\) so average patch size matches ~4.5 bytes (or even 6–8 bytes!), the heavy Transformer runs at **the exact same sequence length and FLOP budget as BPE**!",
      "**Tier 3 — Lightweight Local Byte Decoder:** Cross-attends from output byte positions back to the refined Latent Patches to emit exact raw UTF-8 bytes (`0..255`). Bonus scaling law discovered by BLT: with BPE, vocabulary is frozen forever; with BLT, you can **increase patch size at inference time** to trade slight accuracy for immediate **50% FLOP savings** on easy text!"
    ],
    toyExample: {
      title: "Tracing Dynamic Entropy Patching Across Predictable Text vs. Hard Math/Code",
      prose: ["Watch how 22 raw bytes get grouped by BLT's Entropy Radar (threshold θ_g = 1.5 bits) vs blind BPE:"],
      trace: `Raw Bytes:  "def calculate_sum(x=79)"   (23 UTF-8 bytes)

Byte-by-Byte Next-Byte Shannon Entropy H(x_t):
  'd'(3.8★) 'e'(0.4) 'f'(0.1) ' '(0.1)  → Patch 1: ["def "]         (4 bytes, 1 heavy step!)
  'c'(4.1★) 'a'(0.9) 'l'(0.5) 'c'(0.2) 'u'(0.1) 'l'(0.05) 'a'(0.04) 't'(0.03) 'e'(0.02) '_' (0.3)
                                        → Patch 2: ["calculate_"]   (10 predictable bytes in JUST 1 step!)
  's'(3.2★) 'u'(0.4) 'm'(0.2) '('(0.3)  → Patch 3: ["sum("]         (4 bytes, 1 step)
  'x'(3.6★) '='(1.1)                    → Patch 4: ["x="]           (2 bytes, 1 step)
  '7'(3.3★)                             → Patch 5: ["7"]            (1 byte — FULL 70B step on first digit!)
  '9'(3.3★) ')'(0.4)                    → Patch 6: ["9)"]           (Full 70B compute spent on unpredictable math!)`
    },
    guidedExperiments: [
      "Switch '1. Input Byte Stream' between *Python Code + Digits*, *Multilingual Hindi/English*, and *Noisy Typos / 'strawberry'*: look at the colored dynamic byte patches vs blue vertical entropy bars!",
      "Drag '2. Entropy Patch Threshold (θ_g)' from `0.8 bits (Fine-Grained — More Compute)` to `2.6 bits (Coarse Fast Patches — 2× Less FLOPs)`: watch predictable suffixes fuse into wide green patches while unpredictable digits stay isolated!",
      "Notice why BLT nails `'How many r's in strawberry?'` and noisy OCR typos: the local byte encoder/decoder sees **every literal UTF-8 byte**, never hiding letters inside opaque integer token ID `68142`!"
    ],
    detailedSteps: [
      "Why Next-Byte Entropy Beats Whitespace Splitting: Splitting purely on spaces fails on code, URLs, Chinese/Japanese (no spaces!), and long German compounds. Entropy splits naturally at **morpheme and information boundaries** in every language on earth!",
      "Byte N-Gram Hash Embeddings Boost Local Encoders: Hashing trailing 3-byte to 8-byte windows into fast embedding tables gives the tiny local byte encoder rich subword context at \\(O(1)\\) lookup cost.",
      "Inference-Time Patch-Size Dial: Unlike BPE (where tokenization is permanently baked into embedding matrix `W_vocab`), BLT lets you raise \\(\\theta_g\\) dynamically on easy summarization tasks to cut heavy-backbone calls by 40%+.",
      "Eliminates Multilingual UTF-8 Token Gouging: Because patches trigger on *information surprise* rather than ASCII alphabet bias, semantically equivalent sentences across scripts converge toward fair patch counts."
    ],
    mathNarrative: "Shannon entropy H(x_t) measures exact information content in bits—allocating O(1) Transformer FLOPs per bit of surprise rather than per arbitrary BPE chunk:",
    symbols: [
      ["x_t ∈ {0..255}", "Raw UTF-8 byte at position t—zero vocabulary size tuning, zero `<unk>` tokens ever."],
      ["H(x_t) (Bits)", "Next-byte Shannon entropy predicted by a tiny auxiliary byte LM (~100M params)."],
      ["θ_g (Threshold)", "Entropy cutoff triggering a new Latent Patch boundary for the heavy global Transformer."]
    ],
    warStoryExpanded: [
      "On character-manipulation, spelling/OCR noise (`CUTE` benchmark), and low-resource multilingual benchmarks, standard 8B BPE models suffer 25–40% accuracy drops whenever words are perturbed by 1 character typo (because `'transfer'` `[token 9412]` mutates into `'trnasfer'` `[tokens 491, 882, 310]`, destroying learned embeddings!).",
      "Training **BLT-8B** end-to-end on raw bytes matched Llama-3-8B on standard reasoning/coding at equal FLOPs while beating tokenized Llama-3 by **+8 to +25 points** on noisy-input robustness, character manipulation, and low-resource translation—establishing the blueprint for post-BPE foundation models."
    ],
    whenToUseExpanded: [
      "Understanding next-generation tokenizer-free foundation models (`BLT`, `MegaByte`, multimodal raw-byte streams).",
      "Domains plagued by OCR noise, genomic/protein sequences, binary protocols, code diffs, and morphologically rich languages."
    ],
    trapsExpanded: [
      "Using a *bidirectional* model to decide patch boundaries during causal training—patch boundaries MUST depend strictly on causal past bytes \\(x_{<t}\\) so they don't leak future bytes!",
      "Skipping byte n-gram embeddings in the lightweight local encoder (hurts convergence speed)."
    ]
  },

  26: {
    intuitionStory: [
      "In Chapter 20, we saw how `DeepSeek-R1` and `o1` boost math/code accuracy by writing thousands of English reasoning words inside `<think> ... </think>` tags (**Verbal Chain-of-Thought**). Now stop and ask a deep first-principles question: **Were human English words really designed to be the internal scratchpad of a 4,096-dimensional neural network?!**",
      "Think about the bottleneck! At the end of Layer 80, the Transformer holds a rich **4,096-float vector \\(h_t\\)** (~8,192 bytes of nuanced geometric relationships!). Standard CoT forces the model to **squash all 4,096 floats down into ONE single English word ID** (~2 bytes of information!), sample one word greedily, and throw the other 99.9% of alternative possibilities in the trash! Plus, half the tokens inside `<think>` are pure grammar filler (`'Wait, let me check if'`—7 forward passes with near-zero math content!).",
      "In **December 2024**, Meta AI introduced **`COCONUT` (Chain of Continuous Thought)**: inside a thinking block `<bot> ... <eot>`, **unplug the vocabulary head completely** and feed the raw 4,096-float hidden vector \\(h_t\\) **straight back in as the next step's input embedding**!"
    ],
    analogyExpanded: [
      "Imagine solving a maze where Path A, Path B, and Path C branch out from the entrance. **Verbal Chain-of-Thought (`CoT`)** forces you to shout ONE committed direction out loud at Step 1 (`'I choose Left Hallway A!'`). If Hallway A hits a dead end 15 steps later, you just burned 150 tokens walking down a dead end and have to write `'Oops, backtrack!'`",
      "**`COCONUT` (Continuous Thought)** lets your brain stay in **quantum-like vector superposition**: because \\(h_1 \\in \\mathbb{R}^{4096}\\) is a continuous vector—not a single discrete word—\\(h_1 = 0.5 \\vec{v}_{\\text{Path A}} + 0.35 \\vec{v}_{\\text{Path B}} + 0.15 \\vec{v}_{\\text{Path C}}\\) **explores all three hallways simultaneously in 1 forward pass!** On Step 2, \\(h_2\\) prunes dead-end Path A automatically in vector space, performing **implicit Breadth-First Search (BFS)** in just 3–6 silent continuous vectors before switching back to English after `<eot>` to print the clean final answer!"
    ],
    ml101DeepDive: [
      "Look at how surgically minimal the architectural change is! A standard Transformer has two modes in `COCONUT`: (1) **Language Mode** (normal): hidden state \\(h_t\\) multiplies `LM_Head` \\(\\to\\) Softmax \\(\\to\\) token \\(x_{t+1}\\) \\(\\to\\) `Embed(x_{t+1})`. (2) **Latent Mode** (triggered as soon as the model emits special token `<bot>`): skip `LM_Head` and `Embed` completely! Directly append \\(h_t\\) to the input embedding sequence for step \\(t+1\\), repeat for \\(c\\) continuous thoughts (e.g., \\(c = 3\\text{–}6\\)), emit `<eot>`, and output the final English answer!",
      "Crucial ML training question: *How do you train `COCONUT` if continuous thoughts aren't supervised words?* If you train from scratch with zero guidance, latent vectors collapse or act as extra shallow layers. Meta solved this via **Multi-Stage Progressive Curriculum Training**: Stage 0 trains standard verbal CoT (`[Step 1 text] [Step 2 text] [Step 3 text] → Answer`). Stage 1 deletes `[Step 1 text]` and replaces it with \\(k\\) continuous `<thought>` vectors while still supervising `[Step 2 text] [Step 3 text] → Answer` via cross-entropy (gradients flow smoothly right through differentiable \\(h_t\\)!). Stage 2 replaces Step 2, Stage 3 replaces Step 3—teaching latent thoughts to compress multi-branch search natively!",
      "When researchers decoded `COCONUT`'s intermediate continuous vectors \\(h_1, h_2\\) with the vocabulary lens (`Softmax(W_LM h_1)`), they confirmed the stunning BFS hypothesis: **\\(h_1\\) placed top probability on ALL valid first-hop graph neighbors simultaneously**, narrowing cleanly to the unique valid target path by \\(h_3\\)!"
    ],
    toyExample: {
      title: "Graph Reachability Puzzle: Verbal CoT Dead-End vs. COCONUT 3-Vector Latent BFS",
      prose: ["Suppose Alice connects to {Bob, Carol, Dan}, and ONLY Carol's 2nd hop reaches Target 'Zoe':"],
      trace: `• Standard Verbal CoT (Commits to 1 discrete word per step — Greedy Depth-First):
  Tokens: "Let's check Alice → Bob → Eve (Dead end! 14 tokens). Wait, try Alice → Dan → Max (Dead end! 14 tokens).
           Now try Alice → Carol → Zoe! Answer: Yes."   →  42 Sequential Forward Passes!

• COCONUT Latent Mode (<bot> [h₁] [h₂] <eot> "Answer: Yes"):
  - Vector h₁ encodes superposition:  0.34·e("Bob") + 0.33·e("Carol") + 0.33·e("Dan")   [1 pass checks all 3!]
  - Vector h₂ advances ALL 3 fronts:  0.05·e("Eve") + 0.90·e("Zoe"★)  + 0.05·e("Max")   [Dead ends die automatically!]
  - Emits <eot> → "Answer: Yes"  →  Solved in 5 total passes (8× fewer tokens & higher logical accuracy!)`
    },
    guidedExperiments: [
      "Toggle '1. Reasoning Mode' between `Verbal Chain-of-Thought (Discrete Token Bottleneck)` and `✓ COCONUT Continuous Latent Thought (BFS Superposition)` on the multi-branch planning graph!",
      "Step through `Thought Step 1 → Step 2 → Step 3`: watch Verbal CoT pick one red dead-end branch first (wasting 28 tokens backtracking!), while `COCONUT` lights up **all 3 frontier nodes simultaneously in purple superposition** at `h₁` and converges straight onto the green goal at `h₂`!",
      "Slide '2. Latent Thought Vectors (c)' from `0 (No-CoT)` to `6`: watch planning accuracy jump while generated output tokens stay tiny!"
    ],
    detailedSteps: [
      "When Continuous Latent Reasoning Beats Verbal CoT: Tasks with **high branching uncertainty** (logical deduction, graph planning, theorem search, lookahead puzzles, **`VL-JEPA`** continuous multimodal prediction) benefit massively from holding superpositions before committing to words.",
      "When Verbal CoT Still Wins: Exact multi-digit arithmetic (`84937 × 9281`) or writing long verbatim code drafts often benefits from externalizing exact discrete digits into KV Cache as scratchpad memory—leading 2026 **Hybrid Latent+Verbal Reasoners** to mix silent latent vectors with concise verbal checkpoints!",
      "Zero KV-Cache Bloat From Filler Prose: 6 continuous vectors occupy just **6 KV Cache slots**, whereas 300 words of chatty `'Hmm, wait, alternatively...'` burn 300 KV slots!",
      "Safety / Interpretability Tradeoff: Because continuous vectors \\(h_t\\) aren't plain English text, chain-of-thought monitorability requires probing (`Logit Lens` / Sparse Autoencoders) rather than reading raw `<think>` strings."
    ],
    mathNarrative: "Skipping Softmax + argmax preserves the full continuous R^d vector space—turning sequential token chains into fully differentiable recurrent state search:",
    symbols: [
      ["h_t ∈ R^d", "Continuous 'thought' vector from the final Transformer layer fed directly as step t+1 input."],
      ["<bot>, <eot>", "Special boundary tokens toggling the Transformer into and out of Continuous Latent Mode."],
      ["Superposition", "Linear combination Σ α_i v_i encoding multiple candidate reasoning branches inside one vector."]
    ],
    warStoryExpanded: [
      "On Meta's `ProsQA` (multi-hop logical graph reasoning where premature first-step guesses trap verbal CoT in dead ends), standard Supervised CoT achieved `77.5%` accuracy while burning **142 reasoning tokens** per question.",
      "Switching to **`COCONUT`** with just **6 continuous latent thoughts** pushed accuracy up to **`97.0%` (+19.5 points!)** while slashing generated tokens from **142 down to just 9 tokens**—proving that English words are an interface for humans, not the ultimate ceiling for neural reasoning."
    ],
    whenToUseExpanded: [
      "Multi-step planning, lookahead search, query routing, and ultra-low-latency reasoning where generating 500 `<think>` tokens violates latency SLAs.",
      "Understanding 2025–2026 latent-reasoning & continuous-embedding models (`COCONUT`, `Latent-R1`, `VL-JEPA`)."
    ],
    trapsExpanded: [
      "Training continuous thoughts end-to-end from scratch without progressive CoT-removal curriculum (gradients vanish or collapse into identity no-ops).",
      "Assuming latent thoughts are human-readable audit logs without attaching a trained linear/SAE probe."
    ]
  },

  27: {
    intuitionStory: [
      "Remember in Chapter 10 how **Grouped-Query Attention (`GQA`)** cut KV Cache by 8× (`64 heads → 8 KV heads`)? When DeepSeek engineered their **671-billion-parameter `DeepSeek-V3` and `DeepSeek-R1`** (Dec 2024–Jan 2025), even GQA wasn't enough to serve millions of 128K-context reasoning chats cheaply! Worse, shrinking 64 heads down to 8 GQA heads slightly *hurts* model intelligence compared to full 64-head MHA.",
      "Could you shrink KV Cache by **93.3% (nearly 3× smaller than GQA!)** AND simultaneously achieve **HIGHER intelligence than uncompressed 64-head MHA**?! Yes—with **`MLA` (Multi-Head Latent Attention)**! And two months later (**February 2025**, winning the **ACL 2025 Best Paper Award**), DeepSeek unveiled **`NSA` (Native Sparse Attention)**—slashing 64K attention compute itself by **9× to 11×**!",
      "Together, **MLA + NSA** represent the state-of-the-art 2025–2026 blueprint for efficient frontier attention."
    ],
    analogyExpanded: [
      "**How `MLA` Beats `GQA`:** Imagine storing 64 high-res security camera angles per second. `GQA` throws away 56 cameras and keeps 8 cameras—smaller storage, blinder angles! **`MLA`** keeps all 64 camera angles, compresses their shared scene into **one tiny 512-number `.zip` latent vector \\(c_t^{KV}\\)** in GPU RAM, and—here is the genius linear-algebra trick—**absorbs the unzip matrix directly into your Query lens (`W_Q`)** so at decode time, you NEVER unzip \\(c_t^{KV}\\) back into 64 heads in HBM!",
      "**How `NSA` Beats Naive Sparse Attention:** Earlier 'sparse attention' hacks tried dropping random tokens at inference time—which broke pretraining and ran *slowly* on GPUs because scattered single tokens waste Tensor Core tiles! **`NSA`** trains 3 hardware-aligned lenses *from Day 1 of pretraining*: **(1) Coarse Lens** (summarizes 32-token blocks into 1 gist token), **(2) Fine Selected Lens** (picks top-k whole contiguous 64-token blocks for FlashAttention speed!), and **(3) Local Sliding Lens** (reads the latest 512 tokens sharply)!"
    ],
    ml101DeepDive: [
      "Let's check the exact linear algebra that makes **MLA** work—and why RoPE nearly ruined it! Without RoPE, compressing hidden state \\(h_t\\) into low-rank latent \\(c_t^{KV} = W^{DKV} h_t \\in \\mathbb{R}^{512}\\) and reconstructing \\(k_t = W^{UK} c_t^{KV}\\) lets you rewrite the attention dot product at decode time by associative multiplication: \\(q_t^\\top k_j = (W^Q h_t)^\\top (W^{UK} c_j^{KV}) = \\big((W^{UK})^\\top W^Q h_t\\big)^\\top c_j^{KV}\\)! Look at that: you pre-multiply \\((W^{UK})^\\top W^Q\\) into a single Query matrix, so **you NEVER materialize \\(k_j\\) or \\(v_j\\) in HBM—you only ever cache tiny 512-float \\(c_j^{KV}\\)!**",
      "*Why did RoPE almost break that?* Because putting position-dependent rotation matrix \\(R_{t-j}\\) *between* \\(W^Q\\) and \\(W^{UK}\\) (`W_Q^T · R_{t-j} · W_UK`) depends on `t - j`, blocking you from merging `W_Q` and `W_UK`! DeepSeek solved this with **Decoupled RoPE**: keep the main `512`-float \\(c_t^{KV}\\) un-rotated (absorbable!), and concatenate just **one tiny shared `64`-float rotated key \\(k_t^R\\)** solely to carry position info! Total cache per token = `512 + 64 = 576` floats (vs `16,384` in 64-head MHA—a **96.5% reduction**!).",
      "Then **`NSA` (Native Sparse Attention)** tackles prefill & long-context \\(O(N^2)\\) compute: an MLP compresses blocks for global awareness (`K_cmp`), uses those coarse scores to select the top-\\(n\\) contiguous 64-token blocks (`K_slc`, sharing blocks across GQA groups so SRAM loads stay minimal!), adds a 512-token local window (`K_win`), and blends all 3 outputs with learned sigmoid gates—outperforming full dense attention on **7 out of 9 reasoning/math benchmarks** at **9× faster forward / 6× faster backward speed** at 64K!"
    ],
    toyExample: {
      title: "KV-Cache Memory Per Token: MHA vs. GQA vs. DeepSeek MLA (64 Heads, d_head=128, BF16)",
      prose: ["Count the exact bytes stored per token per layer across the three architectures:"],
      trace: `• Standard MHA (64 K heads + 64 V heads × 128 dim × 2 bytes):
  128 × 128 × 2 = 32,768 bytes / token / layer!

• Llama-3 GQA (8 K heads + 8 V heads × 128 dim × 2 bytes):
  16 × 128 × 2  =  4,096 bytes / token / layer   (8.0× smaller, but shares identical K/V across 8 heads)

• DeepSeek MLA (1 Compressed Latent c_t^{KV} [512d] + 1 Shared Decoupled RoPE k_t^R [64d] × 2 bytes):
  (512 + 64) × 2 = 1,152 bytes / token / layer!  (28.4× smaller than MHA, 3.5× smaller than GQA, HIGHER MMLU!)`
    },
    guidedExperiments: [
      "Switch '1. Attention Architecture' across `1. Standard MHA`, `2. GQA (8 KV Heads)`, `3. DeepSeek MLA (576d Latent)`, and `4. MLA + Native Sparse Attention (NSA)` at `64K Context`: watch KV VRAM per user plunge **28×** while 64K latency drops **9×**!",
      "Toggle '2. Decoupled RoPE Matrix Absorption' OFF vs ON: see why naive RoPE inside compressed KV forces you to decompress all 64 heads back into HBM at every decode token—and how Decoupled RoPE keeps decode fast!",
      "Inspect the **3 NSA Branches** (`Coarse Summary` + `Top-k Selected Blocks` + `Local Window`) lighting up on a 64K sequence."
    ],
    detailedSteps: [
      "Matrix Absorption Is What Makes MLA Fast at Decode: During prefill (compute-bound), uncompressing \\(c_t^{KV}\\) is fine; during memory-bound decode, fold \\(W^{UK}\\) into \\(W^Q\\) and \\(W^{UV}\\) into \\(W^O\\) so HBM bandwidth drops by >70%!",
      "Why NSA Beats Post-Hoc KV Eviction (`H2O` / `SnapKV`): Post-hoc eviction throws tokens away from a model that *expected* dense attention—degrading multi-step reasoning. NSA trains end-to-end with differentiable coarse-compression + block-selection from step 0.",
      "Contiguous 64-Token Block Sparsity Aligns With Tensor Cores: GPU MMA instructions operate on `64×64` / `128×64` tiles—selecting 16 individual scattered tokens wastes 95% of a tile, whereas selecting whole 64-token blocks runs at full FlashAttention speed!"
    ],
    mathNarrative: "Low-rank joint KV projection + associative matrix absorption eliminates KV head redundancy; blockwise differentiable selection eliminates quadratic context waste:",
    symbols: [
      ["c_t^{KV} ∈ R^{512}", "Joint compressed latent vector storing information for all 64 K & V heads in RAM."],
      ["k_t^R ∈ R^{64}", "Tiny decoupled RoPE key carrying rotary position angles without blocking W_UK absorption."],
      ["NSA 3-Branch Gate", "Learned per-head weights g_cmp, g_slc, g_win blending Global Gist + Selected Blocks + Local Window."]
    ],
    warStoryExpanded: [
      "Serving a 671B MoE model (`DeepSeek-V3/R1`) at 128K context under traditional MHA would demand **over 400 GB of KV Cache for a single user**—making commercial API pricing completely unviable!",
      "Combining **MLA** (shrinking KV Cache down to ~70 KB/token across all 61 layers!) with **FP8 KV quantization** allowed DeepSeek to price frontier reasoning APIs ~10×–25× cheaper per million tokens than dense competitors—triggering an industry-wide migration toward Latent & Native Sparse Attention in 2025–2026."
    ],
    whenToUseExpanded: [
      "Understanding why modern 2025–2026 open-weight giants (`DeepSeek-V3/R1/V4`, `Kimi`) serve 128K+ contexts at tiny VRAM footprints.",
      "Serving MLA models on `SGLang` / `vLLM` (ensure fused **MLA Matrix-Absorption kernels** like `FlashMLA` are enabled!)."
    ],
    trapsExpanded: [
      "Running `DeepSeek-V3/R1` on an outdated inference engine that hasn't implemented `W_UK` weight absorption—re-inflating HBM reads back to full 64-head MHA!",
      "Applying post-hoc sparse-attention heuristics to dense models on multi-hop reasoning without testing multi-needle recall."
    ]
  }
});
