// ============================================================================
// 3D ISOMETRIC ANIMATED 7-SCENE STORYBOARDS — MODULE 1 & MODULE 2 (PART A)
// Covers Concept IDs: 2, 25, 23, 4, 6 (M1) and 10, 1, 11, 5, 17 (M2-A)
// ============================================================================

window.ATLAS_SCENES = window.ATLAS_SCENES || {};

// Helper to build compact, consistent 7-scene storyboards
function defScene(stepLabel, badge, headline, kpis, visible, links, packets, tags, paragraphs, callout, changes, extra) {
  return Object.assign({
    stepLabel, badge, headline, kpis, visible, links, packets, tags,
    captions: paragraphs,
    paragraphs, callout, changes
  }, extra || {});
}

Object.assign(window.ATLAS_SCENES, {

  // ==========================================================================
  // ID 2 (Ch 1): Tokenizer Bias
  // ==========================================================================
  2: {
    zoneTitle: "BPE TOKENIZATION PIPELINE",
    entities: [
      { id: "user",   kind: "engineer", x: -185, y: -40, color: "blue",    label: "Global User",  sub: "multilingual + math" },
      { id: "bpe",    kind: "router",   x: -60,  y: -55, color: "amber",   label: "BPE Tokenizer", sub: "100k merge table" },
      { id: "frag",   kind: "tensor",   x: 55,   y: 55,  color: "rose",    label: "Byte Fragments", sub: "split digits & scripts" },
      { id: "llm",    kind: "llm",      x: 170,  y: -25, color: "violet",  label: "LLM Backbone", sub: "per-token billing" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Why non-English users pay 4× more for the exact same meaning",
        [["ENGLISH TOK", "6 tokens", "good"], ["HINDI / TAMIL", "26 tokens", "bad"], ["LATENCY", "4.2× slower", "bad"], ["ARITHMETIC", "Brittle", "bad"]],
        ["user", "bpe", "llm"], [["user", "bpe"], ["bpe", "llm", "bad"]],
        [{ from: "user", to: "bpe", label: "UTF-8 prompt", color: "blue", stream: "raw text" }, { from: "bpe", to: "llm", label: "26 fragmented IDs!", color: "rose", stream: "inflated tokens" }],
        { bpe: ["English-heavy merges", "warn"], llm: ["4× KV & $ cost!", "bad"] },
        ["An LLM never sees words or letters directly. Before layer 1 runs, a deterministic **Byte-Pair Encoding (BPE)** table chops UTF-8 bytes into integer token IDs.", "Because training corpora skew heavily English, `'strawberry'` becomes 2–3 tokens while an equivalent Hindi, Tamil, or Arabic sentence explodes into **26 byte-level fragments**—multiplying API cost and latency by 4×!"],
        { label: "KEY IDEA", text: "Every extra token multiplies KV-cache RAM, prefill FLOPs, and autoregressive decode steps linearly." },
        ["! Non-Latin scripts suffer 3×–5× token fertility inflation", "! Context window fills up 4× sooner"]
      ),
      defScene("2 The idea", "IDEA", "BPE greedily merges frequent byte pairs into whole chunks",
        [["VOCAB SIZE", "100k–200k", ""], ["FREQUENT WORD", "1 token", "good"], ["RARE / CODE", "8+ tokens", "bad"], ["LEADING SPACE", "Different ID!", "warn"]],
        ["user", "bpe", "frag", "llm"], [["user", "bpe"], ["bpe", "frag"], ["frag", "llm"]],
        [{ from: "bpe", to: "frag", label: "[str][aw][berry]", color: "amber", stream: "subword merges" }],
        { bpe: ["Greedy pair merge", "info"], frag: ["Hides individual 'r's!", "warn"] },
        ["BPE starts from 256 raw bytes and iteratively merges the most frequent adjacent pair (`'t'+'h' -> 'th'`, `'th'+'e' -> ' the'`).", "Once merged into opaque integer ID `#4912`, the Transformer **cannot see the letters inside**—which is why models famously miscount the three `'r'`s in `'strawberry'`!"],
        { tone: "tip", label: "MENTAL MODEL", text: "Token IDs are sealed shipping crates: fast to move when whole, blind to individual characters packed inside." },
        ["+ Frequent English words pack into 1 crate", "! `'Hello'` and `' Hello'` map to completely unrelated IDs"],
        { note: { title: "BPE FERTILITY GAP", lines: ["\"Hello world\"  ██          2 tok", "\"नमस्ते दुनिया\"  ██████████ 11 tok", "\"   \" (4 spc)  ████        1–4 tok"] } }
      ),
      defScene("3 How it works", "FLOW", "Numbers and spaces split inconsistently across merge boundaries",
        [["38091 + 4", "Splits [380][91]", "bad"], ["DIGIT ALIGN", "Broken", "bad"], ["WHITESPACE", "Sensitive", "bad"], ["FIX", "1-digit split", "good"]],
        ["user", "bpe", "frag", "llm"], [["user", "bpe"], ["bpe", "frag", "bad"], ["frag", "llm"]],
        [{ from: "user", to: "bpe", label: "380912 + 7", color: "blue", stream: "math input" }, { from: "bpe", to: "frag", label: "[380][912]", color: "rose", stream: "uneven chunks" }, { from: "frag", to: "llm", label: "carry misaligned", color: "violet", stream: "attention" }],
        { frag: ["[380][912] ≠ [38][0912]", "bad"], llm: ["Carry math fails", "warn"] },
        ["Multi-digit numbers like `380912` get carved into arbitrary 2- and 3-digit tokens depending on historical corpus frequency.", "Modern frontier tokenizers (`Llama-3`, `DeepSeek-V3`, `GPT-4o` `o200k_base`) explicitly force **single-digit or consistent 3-digit RTL splitting** and expand vocabularies to `128k–200k` to slash multilingual fertility."],
        { label: "KEY IDEA", text: "Upgrading from 32k (`cl100k`) to 200k (`o200k_base`) cuts Hindi/Arabic/code token counts by 30–55% instantly." },
        ["+ Single-digit splitting aligns column addition", "+ 200k vocab reduces non-English tax"]
      ),
      defScene("4 In action", "LIVE", "Modern 200k tokenizer + clean prompt boundary formatting",
        [["VOCAB", "200k o200k", "good"], ["MULTILINGUAL", "-45% tokens", "good"], ["DIGIT MATH", "98% acc", "good"], ["TRAILING SPC", "Stripped ✓", "good"]],
        ["user", "bpe", "llm"], [["user", "bpe", "good"], ["bpe", "llm", "good"]],
        [{ from: "user", to: "bpe", label: "trimmed UTF-8", color: "emerald", stream: "clean prompt" }, { from: "bpe", to: "llm", label: "compact IDs", color: "blue", stream: "fast prefill" }],
        { bpe: ["200k balanced merges", "good"], llm: ["1.8× faster decode", "good"] },
        ["When you strip accidental trailing spaces on prompt templates and adopt a modern `200k` vocabulary, token counts drop dramatically across code, JSON, and non-Latin languages.", "Fewer tokens mean faster Time-To-First-Token, fewer decode steps, and higher reasoning accuracy within the same context budget."],
        { tone: "tip", label: "TIP", text: "Always benchmark **cost per completed task**, never just $/million tokens—a model with a better tokenizer often needs 35% fewer tokens!" },
        ["+ Trailing space bug eliminated", "+ 1.8× throughput boost on multilingual traffic"]
      ),
      defScene("5 Techniques", "TUNING", "Vocabulary surgery, byte fallback, and character-level tasks",
        [["BYTE FALLBACK", "Zero <UNK>", "good"], ["DOMAIN VOCAB", "+16k merges", "good"], ["SPELLING FIX", "Space chars", "good"], ["NEXT LEAP", "BLT (Ch 2)", ""]],
        ["user", "bpe", "frag", "llm"], [["user", "bpe"], ["bpe", "llm", "good"]],
        [{ from: "user", to: "bpe", label: "s t r a w b e r r y", color: "cyan", stream: "char-spaced" }, { from: "bpe", to: "llm", label: "10 letter tokens", color: "emerald", stream: "exact count" }],
        { bpe: ["UTF-8 byte fallback", "info"], llm: ["Counts 3 'r's!", "good"] },
        ["Need an LLM to do exact character manipulation, cipher solving, or DNA base-pair editing? Space-separating characters or running a lightweight Python tool exposes exact character boundaries.", "And in Chapter 2, we will see **Byte Latent Transformers (`BLT`)** eliminate fixed vocabularies altogether via dynamic entropy patching!"],
        { label: "KEY IDEA", text: "UTF-8 byte fallback guarantees zero `<UNK>` out-of-vocabulary crashes on any emoji or rare character." },
        ["+ Zero `<UNK>` tokens on arbitrary UTF-8", "+ Domain vocab extension shrinks Bio/Legal prompts"]
      ),
      defScene("6 Watch out", "TRAP", "Trailing whitespace & glitch tokens poison next-token probabilities",
        [["PROMPT END", "\"Answer: \"", "bad"], ["NEXT TOKEN", "Double space!", "bad"], ["GLITCH IDS", "Untrained rows", "bad"], ["GUARD", ".rstrip()", "good"]],
        ["user", "bpe", "frag", "llm"], [["user", "bpe", "bad"], ["bpe", "frag", "bad"], ["frag", "llm", "bad"]],
        [{ from: "user", to: "bpe", label: "\"Code: \" (trailing spc!)", color: "rose", stream: "bad boundary" }, { from: "bpe", to: "llm", label: "shifts distribution!", color: "rose", stream: "degraded logits" }],
        { bpe: ["Splits ' ' from next word!", "bad"], llm: ["-14% eval drop!", "bad"] },
        ["Ending a prompt with `\"Answer: \"` (with a trailing space!) forces the model NOT to use its normal space-prefixed tokens like `\" Yes\"`, silently tanking benchmark accuracy by 10–15%!", "Similarly, rare vocabulary tokens that appeared in the tokenizer corpus but were filtered out of model pretraining ('glitch tokens' like `SolidGoldMagikarp`) have random unlearned embeddings."],
        { tone: "warn", label: "WATCH OUT", text: "Never leave trailing spaces at the end of few-shot prefixes (`\"Output:\"` ✓ vs `\"Output: \"` ✗)." },
        ["! Trailing space breaks space-prefixed subwords", "! Glitch tokens trigger bizarre hallucinations"]
      ),
      defScene("7 Recap", "RECAP", "Tokenization shapes cost, fairness, arithmetic, and context length",
        [["CORE RULE", "Measure fertility", "good"], ["WHITESPACE", "Strip trailing", "good"], ["DIGITS", "Split cleanly", "good"], ["FRONTIER", "200k / BLT", "good"]],
        ["user", "bpe", "frag", "llm"], [["user", "bpe", "good"], ["bpe", "llm", "good"]],
        [{ from: "user", to: "bpe", label: "UTF-8 input", color: "blue", stream: "input" }, { from: "bpe", to: "llm", label: "optimal IDs", color: "emerald", stream: "tokens" }],
        { bpe: ["1st stage of every LLM", "good"], llm: ["Predicts token IDs", "info"] },
        ["**Tokenizer Bias** is the hidden lens in front of every LLM: BPE merge statistics dictate how many tokens a language costs, whether digits align, and why character puzzles fail.", "Next up in **Chapter 2**: see how Meta's **Byte Latent Transformer (`BLT`)** replaces fixed tokenizers with dynamic Shannon-entropy byte patches!"],
        { tone: "tip", label: "CHEAT SHEET", text: "Inspect tokenization first whenever non-English latency spikes, JSON indentation eats your context, or character/math prompts misfire." },
        ["+ Inspect token boundaries with `tiktoken`", "+ Strip trailing prompt spaces", "+ Benchmark task cost, not raw $/Mtok"],
        { note: { title: "CHAPTER 1 RECAP", lines: ["What : BPE merges bytes -> IDs", "Risk : 4x non-English cost & math split", "Trap : Trailing space \"Answer: \"", "Next : Byte Latent Transformer (BLT)"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 25 (Ch 2): Byte Latent Transformers (BLT)
  // ==========================================================================
  25: {
    zoneTitle: "DYNAMIC SHANNON-ENTROPY BYTE PATCHING (BLT)",
    entities: [
      { id: "bytes",  kind: "tensor",  x: -185, y: -35, color: "cyan",    label: "Raw UTF-8 Bytes", sub: "256 byte values (no BPE!)" },
      { id: "ent",    kind: "router",  x: -65,  y: -55, color: "amber",   label: "Entropy Model",   sub: "lightweight byte predictor" },
      { id: "patch",  kind: "adapter", x: 45,   y: 55,  color: "emerald", label: "Dynamic Patches", sub: "1–16 bytes / patch" },
      { id: "global", kind: "llm",     x: 170,  y: -25, color: "violet",  label: "Latent Backbone", sub: "FLOPs on hard twists!" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Fixed BPE wastes heavy Transformer FLOPs on predictable boilerplate",
        [["VOCAB TABLE", "128k static", "bad"], ["NOISE ROBUST", "Fragile", "bad"], ["BOILERPLATE", "Burns FLOPs", "bad"], ["BYTE NAIVE", "4× too long", "bad"]],
        ["bytes", "global"], [["bytes", "global", "bad"]],
        [{ from: "bytes", to: "global", label: "every raw byte = O(N²)", color: "rose", stream: "naive byte stream" }],
        { bytes: ["4× longer than tokens", "warn"], global: ["O(N²) attention wall!", "bad"] },
        ["Training a standard Transformer directly on raw UTF-8 bytes sounds dreamy—zero tokenizer bias, full character awareness—until `O(N^2)` attention hits a **4.5× longer sequence** and melts your GPUs!", "Yet fixed BPE tokenizers waste identical 80-layer Transformer compute predicting `'tion'` after `'atten'` as choosing the crucial architectural decision word!"],
        { label: "KEY IDEA", text: "Not all bytes carry equal information: predictable suffixes need tiny compute; high-entropy branch points need heavy compute." },
        ["! Naive byte Transformers explode sequence length 4.5×", "! Fixed BPE freezes arbitrary subword splits forever"]
      ),
      defScene("2 The idea", "IDEA", "Group raw bytes dynamically wherever next-byte Shannon entropy spikes!",
        [["TOKENIZER", "Eliminated!", "good"], ["EASY SPAN", "12 bytes → 1 patch", "good"], ["SURPRISE", "New patch cut!", "good"], ["FLOPS", "-50% saved", "good"]],
        ["bytes", "ent", "patch", "global"], [["bytes", "ent"], ["ent", "patch", "good"], ["patch", "global", "good"]],
        [{ from: "bytes", to: "ent", label: "byte stream", color: "cyan", stream: "raw UTF-8" }, { from: "ent", to: "patch", label: "H(b_t) > θ_g cut!", color: "amber", stream: "entropy boundary" }],
        { ent: ["Spikes at word starts!", "info"], patch: ["Variable-width patches", "good"] },
        ["Meta's **Byte Latent Transformer (`BLT`, Dec 2024)** runs a tiny byte-level language model ahead of the main Transformer to measure **next-byte Shannon entropy `H(b_t)`**.", "Whenever `H(b_t)` stays low (predictable continuation like `'elligence'` after `'int'`), bytes merge into ONE wide patch; the instant entropy spikes above threshold `θ_g`, BLT starts a new patch!"],
        { tone: "tip", label: "SHANNON ALLOCATION", text: "BLT allocates heavy latent Transformer calls strictly in proportion to information surprise!" },
        ["+ Zero fixed vocabulary lookup table", "+ Compute scales dynamically with byte unpredictability"],
        { note: { title: "SHANNON ENTROPY PATCHING", lines: ["\"import numpy as np\" -> 2 patches!", "\"x = 7 * 9 + 3\"      -> 7 patches!", "Cut rule: H(b_t) > θ_g"] } }
      ),
      defScene("3 How it works", "FLOW", "Local Cross-Attention pools bytes into patches and decodes back to UTF-8",
        [["ENCODER", "Hash n-grams + CrossAttn", "good"], ["BACKBONE", "Heavy Latent Layers", "good"], ["DECODER", "Patch → UTF-8 bytes", "good"], ["CHAR VISION", "100% exact", "good"]],
        ["bytes", "ent", "patch", "global"], [["bytes", "ent"], ["ent", "patch"], ["patch", "global", "good"]],
        [{ from: "bytes", to: "patch", label: "n-gram byte hash", color: "cyan", stream: "byte encode" }, { from: "patch", to: "global", label: "latent patch P_j", color: "violet", stream: "heavy compute" }],
        { patch: ["Cross-Attn pooling", "info"], global: ["80% of FLOPs here!", "good"] },
        ["A lightweight **Local Byte Encoder** combines raw byte embeddings with fast hashed byte `3..8`-grams and uses Cross-Attention to pool each variable-length byte span into one latent vector `P_j`.", "The heavy **Global Latent Transformer** reasons across patches `P_1..P_M`, and a lightweight **Local Byte Decoder** cross-attends back to emit exact UTF-8 bytes!"],
        { label: "KEY IDEA", text: "Because local encoders/decoders see every byte directly, BLT never loses character spelling or multilingual byte structure." },
        ["+ Local encoder preserves exact character detail", "+ Global latent backbone runs at subword speed"]
      ),
      defScene("4 In action", "LIVE", "Matches Llama-3 at 8B scale with 50% fewer inference FLOPs",
        [["INFERENCE FLOPs", "-50% vs BPE", "good"], ["CUTE SPELLING", "+25 pts win!", "good"], ["NOISY TEXT", "Rock-solid", "good"], ["MULTILINGUAL", "Fair byte parity", "good"]],
        ["bytes", "ent", "patch", "global"], [["bytes", "ent", "good"], ["ent", "patch", "good"], ["patch", "global", "good"]],
        [{ from: "bytes", to: "ent", label: "typos + code + Hindi", color: "emerald", stream: "any UTF-8" }, { from: "patch", to: "global", label: "compact patches", color: "blue", stream: "50% fewer FLOPs" }],
        { ent: ["Adaptive patch size", "good"], global: ["Beats BPE on typos!", "good"] },
        ["At 8B parameters and 4T training tokens, `BLT` matches `Llama-3` quality while slashing inference FLOPs by up to **50%**—and crushes BPE tokenizers by **+25+ points** on character manipulation (`CUTE`), noisy typos, and low-resource scripts!"],
        { tone: "tip", label: "NEW SCALING AXIS", text: "With BLT you can increase **patch size** AND **model width** simultaneously without changing your inference FLOP budget!" },
        ["+ Unlocked 3rd scaling law axis: Patch Size", "+ Immune to adversarial capitalization/typo perturbations"]
      ),
      defScene("5 Techniques", "TUNING", "Tuning entropy threshold θ_g trades latency against fine-grained reasoning",
        [["LOW θ_g", "Smaller patches (Max IQ)", ""], ["HIGH θ_g", "Wider patches (2× fast)", "good"], ["HASH N-GRAMS", "3–8 byte context", "good"], ["MONOTONICITY", "Causal entropy", "good"]],
        ["bytes", "ent", "patch", "global"], [["bytes", "ent"], ["ent", "patch"], ["patch", "global"]],
        [{ from: "ent", to: "patch", label: "tune θ_g live!", color: "amber", stream: "compute dial" }],
        { ent: ["Causal byte entropy", "info"], patch: ["4.5 to 8 bytes/patch", "good"] },
        ["Unlike a BPE vocabulary—which is permanently frozen before step 1 of pretraining—BLT's patch granularity threshold `θ_g` is a smooth dial between ultra-fast wide patching on easy text and fine byte-by-byte deliberation on dense math or code!"],
        { label: "KEY IDEA", text: "Dynamic compute allocation at the input layer complements test-time reasoning at the output layer." },
        ["+ Adjust average bytes-per-patch from 4.5 to 8.0", "+ Causal relative entropy `H(b_t) - H(b_{t-1})` also supported"]
      ),
      defScene("6 Watch out", "TRAP", "High-entropy random UUIDs or encrypted blobs spawn 1 patch per byte",
        [["RANDOM HEX", "Max entropy!", "bad"], ["PATCHES", "1 byte = 1 patch", "bad"], ["LATENCY", "Spikes on hashes", "warn"], ["FIX", "Max-patch cap / span", "good"]],
        ["bytes", "ent", "patch", "global"], [["bytes", "ent", "bad"], ["ent", "patch", "bad"], ["patch", "global", "bad"]],
        [{ from: "bytes", to: "ent", label: "a9f83c71b2e0...", color: "rose", stream: "high-entropy hex" }, { from: "ent", to: "patch", label: "every byte spikes!", color: "rose", stream: "patch flood" }],
        { ent: ["H(b_t) maxed out!", "bad"], global: ["Cap patch density!", "warn"] },
        ["What happens if a user pastes a 4 KB base64 cryptographic key or random hex dump? Because every random character has maximal Shannon entropy, naive thresholding creates **1 patch per single byte**!", "Production BLT pipelines pair entropy thresholding with entropy-monotonicity rules and span budget guards on incompressible blobs."],
        { tone: "warn", label: "WATCH OUT", text: "Base64 images, UUIDs, and compressed hex strings have maximal entropy—guard against 1:1 byte-patch blowups!" },
        ["! Random hex strings trigger maximum patch density", "+ Cap/detect incompressible binary blobs upstream"]
      ),
      defScene("7 Recap", "RECAP", "Tokenizer-free AI allocates FLOPs where information actually lives",
        [["VOCABULARY", "None (256 bytes)", "good"], ["PATCH RULE", "Shannon Entropy", "good"], ["SAVINGS", "Up to 50% FLOPs", "good"], ["SPELLING", "+25 pts vs BPE", "good"]],
        ["bytes", "ent", "patch", "global"], [["bytes", "ent", "good"], ["ent", "patch", "good"], ["patch", "global", "good"]],
        [{ from: "bytes", to: "patch", label: "UTF-8 -> Dynamic Patches", color: "emerald", stream: "BLT flow" }, { from: "patch", to: "global", label: "Latent reasoning", color: "blue", stream: "compute" }],
        { patch: ["Dynamic byte spans", "good"], global: ["Tokenizer-free LLM", "good"] },
        ["**Byte Latent Transformers (`BLT`)** heal Chapter 1's Tokenizer Bias at the root: raw UTF-8 bytes enter directly, Shannon entropy groups predictable spans into wide patches, and heavy Transformer layers fire only when uncertainty demands it."],
        { tone: "tip", label: "RECAP", text: "Next in Chapter 3: how **Vision Patchification & CLIP/SigLIP** turn 2D images into tokens inside the exact same sequence!" },
        ["+ Eliminates BPE multilingual & character blindness", "+ Halves inference FLOPs on predictable spans"],
        { note: { title: "BLT CHEAT SHEET", lines: ["Input : Raw UTF-8 bytes (0..255)", "Split : Entropy H(b_t) > θ_g", "Win   : -50% FLOPs, +25pt spelling", "Trap  : Base64 / random hex blobs"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 23 (Ch 3): Vision Patchification & CLIP Spaces
  // ==========================================================================
  23: {
    zoneTitle: "VISION TRANSFORMER (ViT) & CONTRASTIVE MULTIMODAL LAB",
    entities: [
      { id: "img",   kind: "tensor",  x: -185, y: -45, color: "blue",    label: "RGB Image",      sub: "224×224 or Hi-Res tiles" },
      { id: "vit",   kind: "adapter", x: -60,  y: -55, color: "emerald", label: "16×16 Patchifier", sub: "Conv2d stride=16 → 196 tok" },
      { id: "proj",  kind: "router",  x: 55,   y: 55,  color: "amber",   label: "MLP Projector",  sub: "PixelShuffle 4× compress" },
      { id: "llm",   kind: "llm",     x: 175,  y: -25, color: "violet",  label: "Shared Space / VLM", sub: "CLIP / SigLIP2 / Qwen-VL" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Raw pixels overwhelm attention: 1024×1024 = 1,048,576 pixels!",
        [["RAW PIXELS", "1.05M tokens!", "bad"], ["SELF-ATTN O(N²)", "1.1 Trillion ops!", "bad"], ["VRAM", "Instant OOM", "bad"], ["OCR DETAIL", "Lost if shrunk", "bad"]],
        ["img", "llm"], [["img", "llm", "bad"]],
        [{ from: "img", to: "llm", label: "1,048,576 pixels!", color: "rose", stream: "raw pixel flood" }],
        { img: ["1024 × 1024 RGB", "warn"], llm: ["O(N²) crash!", "bad"] },
        ["If you fed every pixel of a `1024×1024` screenshot as a token into Self-Attention, `N = 1,048,576` would require **1.1 trillion attention pairs per layer**—instantly crashing an 80 GB GPU!", "Yet shrinking an invoice down to `224×224` blurs tiny 8pt prices into unreadable mush. How do modern VLMs see crisp text AND stay fast?"],
        { label: "KEY IDEA", text: "Vision Transformers (`ViT`) convert non-overlapping `16×16` pixel squares into 'visual words'—shrinking sequence length by `256×`!" },
        ["! Per-pixel attention is 256² = 65,536× too expensive", "! Naive downsampling destroys small OCR text"]
      ),
      defScene("2 The idea", "IDEA", "ViT slices images into 16×16 patches = 196 visual tokens!",
        [["IMAGE", "224×224×3", ""], ["PATCH", "16×16×3 = 768d", "good"], ["SEQ LENGTH", "196 tokens!", "good"], ["SPEEDUP", "65,536× attn!", "good"]],
        ["img", "vit", "llm"], [["img", "vit", "good"], ["vit", "llm", "good"]],
        [{ from: "img", to: "vit", label: "14×14 grid", color: "blue", stream: "RGB patches" }, { from: "vit", to: "llm", label: "196 vectors (d=768)", color: "emerald", stream: "visual tokens" }],
        { vit: ["Conv2d(k=16, s=16)", "good"], llm: ["Standard Transformer!", "info"] },
        ["A single `nn.Conv2d(3, 768, kernel_size=16, stride=16)` slices a `224×224` image into `14 × 14 = 196` patches and linearly projects each `16×16×3` square into a `768`-dim token embedding!", "Add 2D positional embeddings (2D-RoPE in `Qwen2.5-VL`) and a standard Transformer processes images identically to words!"],
        { tone: "tip", label: "ELEGANT EQUIVALENCE", text: "Flattening a `16×16×3` patch + Linear layer is mathematically identical to a non-overlapping `stride=16` convolution." },
        ["+ Sequence shrinks from 50,176 pixels to 196 patches", "+ Identical Self-Attention hardware kernels as text"],
        { note: { title: "PATCHIFICATION MATH", lines: ["224×224 pixels -> 50,176 px", "÷ (16×16 patch) ->    196 tokens!", "Each patch vec  ->    768 floats"] } }
      ),
      defScene("3 How it works", "FLOW", "CLIP InfoNCE vs SigLIP Sigmoid aligns image and text embeddings",
        [["DIAGONAL", "Matched pairs ↑", "good"], ["OFF-DIAGONAL", "B²−B negatives ↓", ""], ["SIGLIP", "Pairwise Sigmoid", "good"], ["BATCH SYNC", "Zero all-gather!", "good"]],
        ["img", "vit", "llm"], [["img", "vit"], ["vit", "llm", "good"]],
        [{ from: "vit", to: "llm", label: "cos(v_i, t_i) / τ", color: "violet", stream: "contrastive align" }],
        { vit: ["L2-normalized v_i", "info"], llm: ["SigLIP2 shared space", "good"] },
        ["**CLIP** trains dual Image + Text encoders on millions of `(image, caption)` pairs by maximizing diagonal cosine similarity inside an `N×N` batch matrix via temperature-scaled InfoNCE (`1/τ`).", "**`SigLIP / SigLIP 2`** replaces global batch Softmax with **independent pairwise Sigmoid loss**—eliminating massive cross-GPU `all_gather` bottlenecks and improving small-batch stability!"],
        { label: "KEY IDEA", text: "Learnable temperature `1/τ` sharpens contrastive gradients, and SigLIP removes global batch normalization overhead." },
        ["+ Enables zero-shot image search & classification", "+ SigLIP scales cleanly across thousands of GPUs"]
      ),
      defScene("4 In action", "LIVE", "Modern VLMs bridge ViT patches straight into LLM token space",
        [["HI-RES", "Dynamic AnyRes", "good"], ["COMPRESSION", "4× PixelShuffle", "good"], ["TOKENS / TILE", "64–256 tok", "good"], ["OCR / CHARTS", "Razor-sharp ✓", "good"]],
        ["img", "vit", "proj", "llm"], [["img", "vit", "good"], ["vit", "proj", "good"], ["proj", "llm", "good"]],
        [{ from: "img", to: "vit", label: "native aspect tiles", color: "blue", stream: "AnyRes tiles" }, { from: "vit", to: "proj", label: "2×2 merge", color: "emerald", stream: "PixelShuffle" }, { from: "proj", to: "llm", label: "aligned d_model", color: "violet", stream: "VLM prefix" }],
        { proj: ["4× fewer KV tokens!", "good"], llm: ["Reads text + charts!", "good"] },
        ["Modern Vision-Language Models (`Qwen2.5-VL`, `InternVL-3`, `Gemma-3`, `Llama-3.2-Vision`) split high-res documents into **Dynamic Native-Resolution Tiles** + 1 global thumbnail, then apply **`2×2` PixelShuffle / MLP pooling** to compress visual tokens `4×` before feeding the LLM!"],
        { tone: "tip", label: "PRODUCTION WIN", text: "PixelShuffle `2×2` merges 4 adjacent ViT patches into 1 wide vector—cutting LLM prefill & KV cache cost by 75%!" },
        ["+ Preserves tiny 8pt invoice digits via AnyRes tiles", "+ 4× KV-cache savings via spatial token merging"]
      ),
      defScene("5 Techniques", "TUNING", "ColPali late interaction & Matryoshka visual embeddings",
        [["PDF RAG", "ColPali visual patches", "good"], ["OCR PIPELINE", "Replaced!", "good"], ["2D-ROPE", "Native aspect ratio", "good"], ["VIDEO", "3D tubelets (2×16×16)", "good"]],
        ["img", "vit", "proj", "llm"], [["img", "vit"], ["vit", "proj"], ["proj", "llm", "good"]],
        [{ from: "proj", to: "llm", label: "MaxSim patch match", color: "cyan", stream: "ColPali RAG" }],
        { vit: ["3D Tubelets for Video", "info"], llm: ["Visual PDF retrieval", "good"] },
        ["Instead of brittle PDF->OCR->Chunk pipelines that mangle tables and charts, **`ColPali` / `ColQwen2`** embeds page screenshots directly as visual patch vectors and scores queries via fast `MaxSim` late interaction!"],
        { label: "KEY IDEA", text: "For video, `3D Tubelets` (`2 frames × 16 × 16`) pack temporal motion right into the patchifier." },
        ["+ Visual RAG keeps table layout, colors, and diagrams", "+ 2D-RoPE handles arbitrary portrait/panorama ratios"]
      ),
      defScene("6 Watch out", "TRAP", "The Modality Gap: CLIP image vectors & text vectors live on separate cones!",
        [["IMG vs IMG", "cos ≈ 0.82", "warn"], ["IMG vs TEXT", "cos ≈ 0.28!", "bad"], ["NAIVE THRESH", "Drops all images!", "bad"], ["FIX", "Calibrate per-pair", "good"]],
        ["img", "vit", "proj", "llm"], [["img", "vit"], ["vit", "llm", "bad"]],
        [{ from: "vit", to: "llm", label: "cos(img, txt) = 0.28!", color: "rose", stream: "modality cone gap" }],
        { vit: ["Image cone", "warn"], llm: ["Text cone (+0.5 offset!)", "bad"] },
        ["Even in a well-trained CLIP model, image embeddings cluster in one narrow cone of the hypersphere while text embeddings cluster in a **separate cone** (**Modality Gap**, Liang et al.)!", "A true matching photo+caption pair typically scores `cosine ≈ 0.26–0.32`, while two random texts score `0.65`! Never mix text-text and image-text cosine thresholds in hybrid search!"],
        { tone: "warn", label: "WATCH OUT", text: "Applying a `cosine > 0.70` text RAG threshold to CLIP image search returns **zero results** every time!" },
        ["! Image-text cosine tops out around ~0.30–0.35", "+ Normalize scores separately per modality pair"]
      ),
      defScene("7 Recap", "RECAP", "Patches + Contrastive Alignment unify pixels and tokens",
        [["PATCHIFY", "16×16 → 1 token", "good"], ["ALIGN", "CLIP / SigLIP 2", "good"], ["HI-RES", "AnyRes + 4× Shuffle", "good"], ["TRAP", "Modality Gap ~0.28", "warn"]],
        ["img", "vit", "proj", "llm"], [["img", "vit", "good"], ["vit", "proj", "good"], ["proj", "llm", "good"]],
        [{ from: "img", to: "vit", label: "RGB", color: "blue", stream: "pixels" }, { from: "proj", to: "llm", label: "Unified tokens", color: "emerald", stream: "multimodal" }],
        { vit: ["256× sequence shrink", "good"], llm: ["Sees + reads together", "good"] },
        ["**Vision Patchification & SigLIP/CLIP** turn pixels into tokens so one unified Transformer can read code, inspect charts, and search images.", "Next in **Chapter 4**: why high-dimensional embedding spaces harbor the **Cosine Similarity Trap**!"],
        { tone: "tip", label: "RECAP", text: "Use AnyRes + PixelShuffle for OCR/charts, SigLIP 2 for contrastive alignment, and separate thresholds per modality." },
        ["+ 16×16 Conv2d turns images into token sequences", "+ PixelShuffle cuts VLM KV cache by 4×"],
        { note: { title: "VISION & CLIP SUMMARY", lines: ["ViT    : 16×16 patch -> 1 token", "SigLIP : Pairwise sigmoid align", "VLM    : AnyRes + 2×2 PixelShuffle", "Trap   : CLIP cos(img,txt) ≈ 0.28"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 4 (Ch 4): Cosine Similarity Trap
  // ==========================================================================
  4: {
    zoneTitle: "ANISOTROPIC EMBEDDING HYPERSPHERE & RAG RETRIEVAL",
    entities: [
      { id: "query", kind: "engineer", x: -185, y: -40, color: "blue",    label: "User Query",    sub: "\"NOT eligible for refund\"" },
      { id: "enc",   kind: "llm",      x: -60,  y: -55, color: "violet",  label: "Bi-Encoder",    sub: "1536-d dense vector" },
      { id: "cone",  kind: "memory",   x: 55,   y: 55,  color: "amber",   label: "Vector Index",  sub: "narrow anisotropic cone!" },
      { id: "hit",   kind: "shield",   x: 175,  y: -25, color: "emerald", label: "Hybrid + Whiten", sub: "BM25 + Dense + Rerank" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Two completely unrelated sentences score 0.84 cosine similarity!",
        [["RANDOM PAIR", "cos = 0.79!", "bad"], ["NEGATION", "\"NOT\" = 0.96!", "bad"], ["PRECISION@5", "41% noisy", "bad"], ["HALLUCINATION", "High risk", "bad"]],
        ["query", "enc", "cone"], [["query", "enc"], ["enc", "cone", "bad"]],
        [{ from: "query", to: "enc", label: "embed query", color: "blue", stream: "query" }, { from: "enc", to: "cone", label: "everything > 0.78!", color: "rose", stream: "compressed cone" }],
        { enc: ["Mean bias μ ≠ 0", "warn"], cone: ["Narrow banana cone!", "bad"] },
        ["In ML 101, two random vectors in `R^1536` should be nearly orthogonal (`cosine ≈ 0.0`). So engineers set `if cosine > 0.75: match!` in production—and watch **completely unrelated documents flood their RAG prompt**!", "Worse, `\"User IS eligible for refund\"` and `\"User is NOT eligible for refund\"` score **`0.96` cosine similarity**—inverting company policy!"],
        { label: "KEY IDEA", text: "Pretrained Transformer embeddings are **anisotropic**: they pack into a narrow cone sharing a large non-zero mean direction `μ`." },
        ["! Arbitrary threshold `cos > 0.75` passes irrelevant noise", "! Antonyms & negations sit right next to each other"]
      ),
      defScene("2 The idea", "IDEA", "Why anisotropy & hubness warp high-dimensional vector search",
        [["SHARED MEAN μ", "Dominates dot prod", "bad"], ["HUB VECTOR", "Top-5 for everything!", "bad"], ["NORMS ||v||", "Erased by cosine", "warn"], ["FIX", "Center + Hybrid", "good"]],
        ["query", "enc", "cone"], [["query", "enc"], ["enc", "cone", "bad"]],
        [{ from: "enc", to: "cone", label: "v = μ_shared + δ_meaning", color: "amber", stream: "anisotropy" }],
        { cone: ["Hubs hijack Top-K!", "bad"] },
        ["Write each embedding as `v = μ_shared + δ_meaning`. When `||μ_shared||` is 3× larger than `δ_meaning`, `cos(u, v)` mostly measures how well both vectors align with the dominant corpus mean!", "In `d=1536`, **Hubness** also emerges: generic boilerplate chunks sit near the cone center and appear as nearest neighbors to **thousands of unrelated queries**."],
        { tone: "tip", label: "GEOMETRIC INTUITION", text: "Subtracting corpus mean `v - μ` (centering/whitening) spreads the narrow cone back across the sphere!" },
        ["+ Explains why raw cosine scores cluster in `[0.72, 0.92]`", "! Generic disclaimer chunks become 'rogue hubs'"],
        { note: { title: "COSINE SCORE ILLUSION", lines: ["Unrelated pair : cos = 0.78", "Negated policy : cos = 0.96 (!)", "True paraphrase: cos = 0.91", "-> Rank order < raw cutoff!"] } }
      ),
      defScene("3 How it works", "FLOW", "Centering/Whitening + Reciprocal Rank Fusion (BM25 + Dense)",
        [["CENTERING", "v' = v − μ", "good"], ["LEXICAL", "BM25 exact SKU/NOT", "good"], ["FUSION", "RRF (k=60)", "good"], ["RERANK", "Cross-Encoder (Ch 5)", "good"]],
        ["query", "enc", "cone", "hit"], [["query", "enc"], ["enc", "cone"], ["cone", "hit", "good"]],
        [{ from: "query", to: "hit", label: "BM25 exact terms", color: "cyan", stream: "sparse BM25" }, { from: "cone", to: "hit", label: "centered dense top-50", color: "emerald", stream: "dense ANN" }],
        { cone: ["Mean-centered ANN", "info"], hit: ["RRF Hybrid Fusion", "good"] },
        ["First, calibrate retrieval on **relative rank and z-score**, or apply **mean-centering / PCA whitening** (`Σ^{-1/2}(v - μ)`). Second, fuse dense embeddings with **BM25 lexical search** via Reciprocal Rank Fusion (`1 / (60 + rank)`) so exact SKUs, error codes, and keywords never slip through!"],
        { label: "KEY IDEA", text: "Dense vectors capture synonyms; BM25 captures exact IDs; Cross-Encoders (Chapter 5) verify logic and negation." },
        ["+ Whitening restores full directional dynamic range", "+ RRF combines dense + BM25 without fragile weight tuning"]
      ),
      defScene("4 In action", "LIVE", "Matryoshka Embeddings (MRL) + Hybrid Search at millisecond latency",
        [["PRECISION@5", "41% → 88%", "good"], ["INDEX RAM", "-75% (MRL 384d)", "good"], ["LATENCY", "9 ms", "good"], ["HUB NOISE", "Eliminated ✓", "good"]],
        ["query", "enc", "cone", "hit"], [["query", "enc", "good"], ["enc", "cone", "good"], ["cone", "hit", "good"]],
        [{ from: "query", to: "enc", label: "query", color: "blue", stream: "query" }, { from: "cone", to: "hit", label: "clean top candidates", color: "emerald", stream: "hybrid hit" }],
        { enc: ["Matryoshka first 512d", "good"], hit: ["88% Precision@5!", "good"] },
        ["Modern **Matryoshka Representation Learning (`MRL`)** trains nested prefixes (`first 256d`, `512d`, `1536d`) to be independently isotropic and useful—letting you search fast `256d` vectors first and rescore with full precision!"],
        { tone: "tip", label: "MATRYOSHKA TRICK", text: "Never slice `v[:256]` on a non-MRL embedding model! Only MRL-trained models pack coarse-to-fine semantics in prefix dims—and always re-L2-normalize after slicing!" },
        ["+ 4× smaller HNSW RAM with <1% recall loss", "+ Rogue boilerplate hubs suppressed"]
      ),
      defScene("5 Techniques", "TUNING", "Task instruction prefixes & CSLS anti-hubness scoring",
        [["TASK PREFIX", "\"query: \" vs \"passage: \"", "good"], ["ANTI-HUB", "CSLS neighborhood", "good"], ["QUANTIZED ANN", "Binary / Int8 rescore", "good"], ["ABSTAIN", "Z-score margin", "good"]],
        ["query", "enc", "cone", "hit"], [["query", "enc"], ["enc", "cone"], ["cone", "hit", "good"]],
        [{ from: "query", to: "enc", label: "Instruct: Retrieve policy...", color: "violet", stream: "asymmetric prefix" }],
        { enc: ["Asymmetric query/doc", "info"], hit: ["CSLS hub penalty", "good"] },
        ["Asymmetric retrieval models (`E5`, `BGE`, `Qwen3-Embedding`) expect **distinct prefixes** for short questions vs long documents, projecting them into complementary regions of the sphere. For massive indices, **CSLS** subtracts each document's average k-NN similarity to penalize hubs!"],
        { label: "KEY IDEA", text: "A 6-word question and a 400-word paragraph shouldn't use symmetric phrasing—always pass the model's asymmetric task prefix." },
        ["+ Asymmetric prefixes add +4–8 nDCG@10", "+ CSLS neutralizes boilerplate hub documents"]
      ),
      defScene("6 Watch out", "TRAP", "Mixing unnormalized dot-product indexes or swapping embedding versions",
        [["NORM MISMATCH", "L2 vs Cosine", "bad"], ["MODEL BUMP", "v2 query × v3 doc!", "bad"], ["RECALL", "Drops to 0%!", "bad"], ["FIX", "Version-lock index", "good"]],
        ["query", "enc", "cone", "hit"], [["query", "enc", "bad"], ["enc", "cone", "bad"]],
        [{ from: "enc", to: "cone", label: "v3 query vs v2 index!", color: "rose", stream: "space mismatch" }],
        { enc: ["embed-v3.1", "warn"], cone: ["Stale v3.0 vectors!", "bad"] },
        ["Two classic production outages: (1) querying an `inner-product` FAISS/Milvus index without `L2-normalizing` vectors first (long documents win purely via vector magnitude!), and (2) upgrading query embedding weights without re-embedding the corpus—even a minor checkpoint bump rotates the vector space!"],
        { tone: "warn", label: "WATCH OUT", text: "Store `embedding_model_id` + `dim` + `normalized=true` in index metadata and block mismatched queries at startup!" },
        ["! Querying old vectors with a new model yields random garbage", "! Slicing MRL vectors without re-normalizing breaks cosine"]
      ),
      defScene("7 Recap", "RECAP", "Treat cosine as a coarse candidate funnel—never a logic oracle",
        [["TRAP", "Anisotropy + Negation", "warn"], ["FIX 1", "Center / MRL + Norm", "good"], ["FIX 2", "BM25 + Dense RRF", "good"], ["FIX 3", "Cross-Encoder (Ch 5)", "good"]],
        ["query", "enc", "cone", "hit"], [["query", "enc", "good"], ["enc", "cone", "good"], ["cone", "hit", "good"]],
        [{ from: "query", to: "enc", label: "query", color: "blue", stream: "input" }, { from: "cone", to: "hit", label: "calibrated top-50", color: "emerald", stream: "candidates" }],
        { cone: ["Fast O(log N) recall", "info"], hit: ["Ready for Reranker!", "good"] },
        ["Bi-encoder cosine similarity gives unbeatable sub-10ms candidate recall over 100M documents, as long as you respect anisotropy, hubness, and negation blindness.", "Next in **Chapter 5**: plug in **Cross-Encoder Reranking** to inspect `(Query, Document)` token-by-token!"],
        { tone: "tip", label: "RECAP", text: "Never hardcode `cosine > 0.75` without corpus calibration—pair Hybrid RRF recall with Cross-Encoder reranking." },
        ["+ Calibrate cutoffs on empirical score percentiles", "+ Combine BM25 + Dense + Cross-Encoder"],
        { note: { title: "COSINE TRAP PLAYBOOK", lines: ["Why  : Narrow cone + negation blind", "Fix  : Mean-center + Hybrid BM25", "MRL  : Re-normalize sliced dims!", "Next : Cross-Encoder Reranking"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 6 (Ch 5): Cross-Encoder Reranking
  // ==========================================================================
  6: {
    zoneTitle: "TWO-STAGE RETRIEVAL FUNNEL (BI-ENCODER → CROSS-ENCODER)",
    entities: [
      { id: "corpus", kind: "memory",  x: -185, y: -40, color: "cyan",    label: "10M Doc Store",  sub: "HNSW + BM25 index" },
      { id: "bi",     kind: "adapter", x: -65,  y: -55, color: "blue",    label: "Stage 1 Bi-Encoder", sub: "10M → Top-50 (8 ms)" },
      { id: "cross",  kind: "router",  x: 55,   y: 55,  color: "emerald", label: "Cross-Encoder",  sub: "[CLS] Q [SEP] D full attn!" },
      { id: "llm",    kind: "llm",     x: 175,  y: -25, color: "violet",  label: "Reader LLM",     sub: "gets gold Top-5!" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Why Stage-1 Bi-Encoders compress away multi-hop & negation logic",
        [["CORPUS", "10,000,000 docs", ""], ["BI-ENCODER", "Single vector bottleneck", "warn"], ["NEGATION TRAP", "Ranks wrong policy #1", "bad"], ["NAIVE CROSS", "38 hours / query!", "bad"]],
        ["corpus", "bi", "llm"], [["corpus", "bi"], ["bi", "llm", "bad"]],
        [{ from: "corpus", to: "bi", label: "50 rough candidates", color: "blue", stream: "Stage-1 recall" }, { from: "bi", to: "llm", label: "noisy top-5!", color: "rose", stream: "wrong order" }],
        { bi: ["No Q↔D token attention!", "warn"], llm: ["Hallucinates from #1!", "bad"] },
        ["A Bi-Encoder embeds Document `D` **weeks before** seeing User Query `Q`—forcing a 500-word contract into one fixed vector without knowing what the user will ask!", "Yet running a full Transformer jointly on `[Q, D]` across 10,000,000 documents would take **hours per single search**!"],
        { label: "KEY IDEA", text: "Single-vector embeddings are lossy summaries; joint token-to-token attention is precise but cannot scan millions of docs alone." },
        ["! Bi-Encoder never attends between query words and doc words", "! Full cross-attention over 10M docs is computationally impossible"]
      ),
      defScene("2 The idea", "IDEA", "Two-Stage Funnel: fast Bi-Encoder narrows 10M → 50, Cross-Encoder nails Top-5!",
        [["STAGE 1", "10M → 50 (8 ms)", "good"], ["STAGE 2", "50 → 5 (28 ms)", "good"], ["TOTAL LATENCY", "36 ms!", "good"], ["NDCG@5", "+18 pts jump!", "good"]],
        ["corpus", "bi", "cross", "llm"], [["corpus", "bi", "good"], ["bi", "cross", "good"], ["cross", "llm", "good"]],
        [{ from: "corpus", to: "bi", label: "ANN recall", color: "cyan", stream: "Stage 1" }, { from: "bi", to: "cross", label: "50 (Q, D) pairs", color: "blue", stream: "candidates" }, { from: "cross", to: "llm", label: "Top-5 gold!", color: "emerald", stream: "reranked" }],
        { bi: ["Fast O(log N)", "info"], cross: ["1 GPU batch of 50!", "good"] },
        ["By chaining **Stage 1 (Bi-Encoder + BM25 → Top-50)** into **Stage 2 (Cross-Encoder Reranker → Top-5)**, all 50 `[Query ⊕ Doc_i]` pairs run as **one parallel mini-batch on GPU in ~25 ms**!", "You get 99.9% of full Cross-Encoder accuracy at `0.0005%` of the compute!"],
        { tone: "tip", label: "THE GOLDEN RATIO", text: "Retrieve `K=50..100` cheaply, rerank in 1 GPU batch, and pass only the crispest `Top 5` chunks into your expensive LLM!" },
        ["+ Cuts LLM prompt tokens by 10× (pass 5 chunks, not 50!)", "+ Boosts answer accuracy dramatically"],
        { note: { title: "2-STAGE LATENCY BUDGET", lines: ["Stage 1 (10M -> 50) :   8 ms", "Stage 2 (50 -> 5)   :  28 ms", "Saved LLM prefill   : -180 ms!", "Net pipeline        : FASTER!"] } }
      ),
      defScene("3 How it works", "FLOW", "Every query token attends directly to every document token across all layers",
        [["INPUT", "[CLS] Q [SEP] D", "good"], ["ATTENTION", "Full (|Q|+|D|)²", "good"], ["SPOTS 'NOT'", "Layer-by-layer", "good"], ["SCORE", "Calibrated logit s_i", "good"]],
        ["bi", "cross", "llm"], [["bi", "cross"], ["cross", "llm", "good"]],
        [{ from: "bi", to: "cross", label: "[Q: refund? | D: NOT eligible]", color: "violet", stream: "joint tokens" }, { from: "cross", to: "llm", label: "score = 0.994 ✓", color: "emerald", stream: "verified match" }],
        { cross: ["Q↔D cross-attention!", "good"], llm: ["Exact policy chunk", "good"] },
        ["Inside the Cross-Encoder (`bge-reranker-v2-m3`, `Cohere Rerank 3.5`, `Qwen3-Reranker`), query token `'without'` attends directly to document token `'except'`, resolving multi-clause conditions, version numbers (`v2.4` vs `v2.5`), and negations effortlessly."],
        { label: "KEY IDEA", text: "Cross-Attention computes `O(|Q| · |D|)` token interactions across every layer before compressing to a relevance scalar." },
        ["+ Distinguishes `v2.4` from `v2.5` and `allow` from `deny`", "+ Outputs comparable relevance logits"]
      ),
      defScene("4 In action", "LIVE", "Reranking shrinks LLM context noise and slashes 'Lost in the Middle' errors",
        [["LLM CONTEXT", "25k → 2.5k tok", "good"], ["LLM COST", "-85% saved!", "good"], ["HALLUCINATION", "-62% drop", "good"], ["THROUGHPUT", "High", "good"]],
        ["corpus", "bi", "cross", "llm"], [["corpus", "bi", "good"], ["bi", "cross", "good"], ["cross", "llm", "good"]],
        [{ from: "cross", to: "llm", label: "Top-5 crisp chunks", color: "emerald", stream: "clean context" }],
        { cross: ["Filters 45 distractors!", "good"], llm: ["Focused & 6× cheaper!", "good"] },
        ["Stuffing 50 unreranked chunks into a 128k LLM costs a fortune and triggers 'Lost-in-the-Middle' distraction. Letting a compact 0.6B Cross-Encoder prune 50 chunks down to 5 **pays for its own GPU cost 5× over** in saved LLM prefill tokens!"],
        { tone: "tip", label: "COST PARADOX", text: "Adding a Stage-2 Reranker usually makes your overall RAG pipeline **both cheaper and faster** end-to-end!" },
        ["+ Saves 90% of reader-LLM input tokens", "+ Eliminates conflicting distractor paragraphs"]
      ),
      defScene("5 Techniques", "TUNING", "ColBERT MaxSim late interaction vs Cross-Encoders vs System-1 Jev",
        [["COLBERTv2", "Precomputed token vecs", "good"], ["RERANKER", "0.5B–4B Cross-Attn", "good"], ["LISTWISE", "RankGPT / Setwise", ""], ["TYPED GATE", "Jev 1.14 Score (Ch 24)", "good"]],
        ["corpus", "bi", "cross", "llm"], [["corpus", "bi"], ["bi", "cross", "good"], ["cross", "llm", "good"]],
        [{ from: "bi", to: "cross", label: "adaptive K=30..100", color: "amber", stream: "candidate pool" }],
        { cross: ["FP16 + padding-free batch", "good"] },
        ["Need sub-10ms reranking? **ColBERT** precomputes per-token document vectors offline and runs fast `MaxSim` at query time. Need rubric-aware relevance gating? Combine Cross-Encoders or a **System-1 Decision Model (`Jev 1.14`, Chapter 24)**!"],
        { label: "KEY IDEA", text: "Pack variable-length `(Q, D)` pairs without pad-token waste (FlashAttention varlen) to 3× reranker batch throughput!" },
        ["+ Sort/unpad `(Q, D)` batch by length to avoid padding waste", "+ Use relevance floor to trigger clean 'I don't know' abstention"]
      ),
      defScene("6 Watch out", "TRAP", "Rerankers cannot rescue a document that Stage 1 never retrieved!",
        [["STAGE 1 RECALL@50", "Missed doc!", "bad"], ["RERANKER", "0% chance to see it!", "bad"], ["MAXSEQ TRUNC", "512-tok clip!", "warn"], ["FIX", "Hybrid Stage 1 + 1k chunks", "good"]],
        ["corpus", "bi", "cross", "llm"], [["corpus", "bi", "bad"], ["bi", "cross", "bad"]],
        [{ from: "corpus", to: "bi", label: "gold doc ranked #140!", color: "rose", stream: "Stage-1 miss" }],
        { bi: ["Dropped before Stage 2!", "bad"], cross: ["Can only reorder Top-50", "warn"] },
        ["**Recall@K ceiling**: if your Bi-Encoder ranks the true answer at `#140` and you only pass `Top-50` to the Cross-Encoder, the Cross-Encoder never even sees it! Also watch `max_length=512` silent truncation on older BERT rerankers!"],
        { tone: "warn", label: "WATCH OUT", text: "Always measure `Stage-1 Recall@K` separately from `Stage-2 nDCG@5`—and ensure chunk size fits the reranker's `max_length`!" },
        ["! Silent 512-token truncation chops off the end of long chunks", "! Stage-2 cannot invent recall missed by Stage-1"]
      ),
      defScene("7 Recap", "RECAP", "Module 1 Complete: Tokens, Bytes, Vision, Embeddings & Reranking!",
        [["STAGE 1", "Hybrid BM25 + Dense", "good"], ["STAGE 2", "Cross-Encoder Batch", "good"], ["LATENCY", "~35 ms total", "good"], ["NEXT MODULE", "M2 Attention & KV!", "good"]],
        ["corpus", "bi", "cross", "llm"], [["corpus", "bi", "good"], ["bi", "cross", "good"], ["cross", "llm", "good"]],
        [{ from: "corpus", to: "bi", label: "10M → 50", color: "cyan", stream: "recall" }, { from: "bi", to: "cross", label: "50 → 5", color: "emerald", stream: "precision" }, { from: "cross", to: "llm", label: "grounded answer", color: "violet", stream: "generation" }],
        { bi: ["Broad net", "info"], cross: ["Sharp filter", "good"], llm: ["Clean context", "good"] },
        ["That completes **Module 1**! Raw text/bytes/images become tokens, embeddings retrieve fast candidates, and Cross-Encoders deliver razor-sharp context.", "Next in **Module 2 (Chapter 6)**: step inside the Transformer to see how **RoPE Scaling** encodes position up to 1M+ tokens!"],
        { tone: "tip", label: "MODULE 1 RECAP", text: "Two-stage retrieval (`Hybrid ANN/BM25` → `Batched Cross-Encoder` → `Top-5`) is the gold standard for production RAG." },
        ["+ 10M docs narrowed to 5 verified chunks in ~35 ms", "+ Ready for Module 2: Attention, KV Cache & Neural Memory"],
        { note: { title: "RERANKING CHEAT SHEET", lines: ["Stage 1 : Hybrid ANN+BM25 (Top 50)", "Stage 2 : Cross-Encoder (Top 5)", "Bonus   : -85% LLM token cost!", "Trap    : Stage-1 Recall@K ceiling"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 10 (Ch 6): RoPE Scaling
  // ==========================================================================
  10: {
    zoneTitle: "ROTARY POSITION EMBEDDING (RoPE) CLOCK-DIAL GEOMETRY",
    entities: [
      { id: "toks",  kind: "tensor",  x: -185, y: -40, color: "blue",    label: "Token Positions", sub: "m = 0 … 128,000" },
      { id: "rope",  kind: "router",  x: -55,  y: -55, color: "violet",  label: "2D RoPE Rotator", sub: "rotate (q, k) by m·θ_i" },
      { id: "yarn",  kind: "adapter", x: 55,   y: 55,  color: "emerald", label: "YaRN / NTK Scale", sub: "preserve high-freq, stretch low" },
      { id: "attn",  kind: "llm",     x: 175,  y: -25, color: "indigo",  label: "Long-Context Attn", sub: "q_mᵀ k_n = f(m − n)!" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Trained at 4,096 tokens—perplexity explodes to gibberish at token 4,200!",
        [["TRAINED CTX", "4,096 tokens", ""], ["TEST PROMPT", "16,384 tokens", "warn"], ["OOD ANGLES", "Never seen!", "bad"], ["PERPLEXITY", "4.8 → 940.0 💥", "bad"]],
        ["toks", "rope", "attn"], [["toks", "rope"], ["rope", "attn", "bad"]],
        [{ from: "toks", to: "rope", label: "m = 12,000!", color: "rose", stream: "OOD position" }, { from: "rope", to: "attn", label: "unseen phase angles!", color: "rose", stream: "garbled Q·K" }],
        { rope: ["θ_low wraps past train!", "bad"], attn: ["Attention collapses!", "bad"] },
        ["Transformers process all tokens in parallel, so without position encoding `'Dog bites man'` equals `'Man bites dog'`. **RoPE** encodes position by rotating Query and Key vector pairs in 2D planes.", "But if a model only ever saw rotation angles up to `m = 4,096` during training, feeding `m = 12,000` twists slow-frequency planes into **unseen out-of-distribution angles**—and output collapses into nonsense!"],
        { label: "KEY IDEA", text: "Attention logits blow up instantly when slow RoPE frequency channels rotate into unseen quadrant combinations." },
        ["! Naive extrapolation past `L_train` fails catastrophically", "! Slow-rotating dimensions never completed a full `2π` circle in training"]
      ),
      defScene("2 The idea", "IDEA", "RoPE turns absolute rotations (m·θ, n·θ) into exact relative distance (m − n)·θ!",
        [["PAIR DIM", "(2i, 2i+1) plane", "good"], ["QUERY ROT", "R(m·θ_i) q", "info"], ["KEY ROT", "R(n·θ_i) k", "info"], ["DOT PRODUCT", "Depends on (m−n)!", "good"]],
        ["toks", "rope", "attn"], [["toks", "rope", "good"], ["rope", "attn", "good"]],
        [{ from: "toks", to: "rope", label: "pos m & pos n", color: "blue", stream: "positions" }, { from: "rope", to: "attn", label: "cos((m−n)θ_i)", color: "violet", stream: "relative angle" }],
        { rope: ["32+ clock hands!", "info"], attn: ["Relative offset m−n!", "good"] },
        ["RoPE pairs dimensions `(0,1), (2,3), ...` like **multi-speed clock hands**: fast second-hands (`i=0`, `θ_0 = 1.0`) resolve adjacent words, while slow hour-hands (`θ_i = base^{-2i/d}`) track chapter-wide distance.", "Because `R(mθ)^T R(nθ) = R((n - m)θ)`, two tokens 5 words apart have the **exact same relative angle** whether at token 10 or token 100,000!"],
        { tone: "tip", label: "CLOCK-HAND INTUITION", text: "Fast RoPE dims = local grammar (`m-n = 1..5`); slow RoPE dims = long-range retrieval (`m-n = 10,000`)." },
        ["+ Preserves compatible `Q, K` caching (unlike `O(N^2)` relative bias tables!)", "+ Norm-preserving orthogonal rotation (`||Rq|| = ||q||`)"],
        { note: { title: "MULTI-SPEED ROPE HANDS", lines: ["Dim 0  (Fast) : 1 rev / 6 tokens", "Dim 32 (Mid)  : 1 rev / 1,200 tok", "Dim 62 (Slow) : 1 rev / 62,000 tok", "Base θ_0      : 10k -> 500k–1M!"] } }
      ),
      defScene("3 How it works", "FLOW", "Why Position Interpolation blurs local words—and how NTK / YaRN fixes it!",
        [["LINEAR PI", "θ/s blurs local!", "warn"], ["NTK-AWARE", "Scale base b·s^(d/d-2)", "good"], ["YARN RAMP", "0 stretch on fast dims!", "good"], ["TEMP √t", "Restores logit entropy", "good"]],
        ["toks", "rope", "yarn", "attn"], [["toks", "rope"], ["rope", "yarn", "good"], ["yarn", "attn", "good"]],
        [{ from: "rope", to: "yarn", label: "split freq bands", color: "amber", stream: "wavelength bands" }, { from: "yarn", to: "attn", label: "crisp local + 128k global", color: "emerald", stream: "YaRN scaled" }],
        { yarn: ["Fast=1×, Slow=1/s×!", "good"], attn: ["Sharp local + long ctx!", "good"] },
        ["Naive **Linear Position Interpolation (`m -> m/s`)** squashes ALL clock hands equally—crowding adjacent words 8× closer together and blurring local code syntax!", "**`YaRN` / `Llama-3` RoPE** leaves high-frequency hands **100% untouched** (local grammar stays razor-sharp!), interpolates only ultra-slow dimensions that would go out-of-bounds, and rescales attention temperature `√t`!"],
        { label: "KEY IDEA", text: "Never squash high-frequency RoPE dimensions—they already completed hundreds of full `2π` rotations during pretraining!" },
        ["+ Zero degradation on short-prompt coding & math", "+ Extends 8k models cleanly to 128k+ with minimal continued training"]
      ),
      defScene("4 In action", "LIVE", "128k to 1M+ Needle-in-a-Haystack retrieval with Base-500k + YaRN",
        [["CONTEXT", "128k – 1M tok", "good"], ["NEEDLE RECALL", "99.4%", "good"], ["SHORT BENCH", "Zero loss ✓", "good"], ["EXTRA PARAMS", "0 bytes!", "good"]],
        ["toks", "rope", "yarn", "attn"], [["toks", "rope", "good"], ["rope", "yarn", "good"], ["yarn", "attn", "good"]],
        [{ from: "toks", to: "yarn", label: "m = 118,400", color: "blue", stream: "128k pos" }, { from: "yarn", to: "attn", label: "retrieves needle @ #412!", color: "emerald", stream: "exact recall" }],
        { rope: ["Base θ = 500,000+", "good"], attn: ["128k Green Board ✓", "good"] },
        ["Modern backbones (`Llama-3.1/4`, `Qwen2.5/3`, `DeepSeek-V3`) raise RoPE base frequency from `10,000` to `500,000–10,000,000` and combine frequency-band scaling (`YaRN` / `iRoPE`) for rock-solid retrieval across hundreds of thousands of tokens!"],
        { tone: "tip", label: "ZERO PARAMETER COST", text: "RoPE is pure trigonometry (`cos`, `sin`)—scaling context adds **zero** trainable weight parameters!" },
        ["+ Precompute `cos/sin` tables once in GPU SRAM", "+ Compatible with FlashAttention & PagedAttention"]
      ),
      defScene("5 Techniques", "TUNING", "NoPE + iRoPE interleaved layers (Llama-4) & Decoupled RoPE in MLA",
        [["iROPE", "Interleave RoPE + NoPE", "good"], ["MLA ROPE", "Decoupled d_R=64 slice", "good"], ["2D/3D ROPE", "Images & Video (M-RoPE)", "good"], ["FINE-TUNE", "~1k steps locks in", "good"]],
        ["toks", "rope", "yarn", "attn"], [["toks", "rope"], ["rope", "yarn"], ["yarn", "attn", "good"]],
        [{ from: "yarn", to: "attn", label: "3 RoPE : 1 NoPE layer", color: "cyan", stream: "iRoPE hybrid" }],
        { yarn: ["M-RoPE (t, h, w) for video", "info"], attn: ["10M+ length gen!", "good"] },
        ["Two 2025–2026 breakthroughs extend RoPE even further: **`iRoPE` (`Llama-4`)** interleaves standard RoPE layers with position-free **`NoPE`** layers to unlock 10M-token generalization, while **DeepSeek `MLA` (Ch 11)** isolates RoPE onto a tiny decoupled `64-d` slice so the compressed KV cache stays position-agnostic!"],
        { label: "KEY IDEA", text: "Multimodal `M-RoPE` (`Qwen2.5-VL`) splits dimensions into `(time, height, width)` planes so 1D text, 2D images, and 3D video share one unified RoPE!" },
        ["+ `iRoPE` eliminates hard attention length walls", "+ `M-RoPE` unifies text, image, and video coordinates"]
      ),
      defScene("6 Watch out", "TRAP", "Applying RoPE BEFORE KV-cache read or forgetting attention-logit √t scaling",
        [["CACHE ORDER", "Cache post-RoPE K!", "warn"], ["RING SHIFT", "Wrong offset!", "bad"], ["FLAT SOFTMAX", "No √t temp fix", "bad"], ["EFFECTIVE CTX", "RULER < Claimed!", "warn"]],
        ["toks", "rope", "yarn", "attn"], [["toks", "rope", "bad"], ["yarn", "attn", "bad"]],
        [{ from: "rope", to: "attn", label: "entropy dilutes over 128k!", color: "rose", stream: "unscaled softmax" }],
        { yarn: ["Missing √t = 0.1 ln(s)+1!", "bad"], attn: ["Blurry long retrieval", "bad"] },
        ["At `128k` context, Softmax sums over `32×` more keys than at `4k`, diluting peak attention probability unless YaRN's **`√t` attention scaling (`0.1 ln(s) + 1`)** sharpens Q/K! Also: if sliding/evicting KV tokens (Chapter 8), never reuse stale post-RoPE keys at shifted positions without re-rotating!"],
        { tone: "warn", label: "WATCH OUT", text: "Always validate claimed `128k` context on multi-hop **RULER** benchmarks, not just single-needle lookup!" },
        ["! Missing `√t` scale flattens long-context attention peaks", "! Evicting middle tokens shifts positions if keys cached post-RoPE"]
      ),
      defScene("7 Recap", "RECAP", "Frequency-aware RoPE unlocks 128k–10M context at zero parameter cost",
        [["MECHANISM", "2D (q,k) rotation", "good"], ["SCALING", "YaRN / Base 500k+", "good"], ["FRONTIER", "iRoPE & M-RoPE", "good"], ["NEXT", "Ch 7: KV Cache!", "good"]],
        ["toks", "rope", "yarn", "attn"], [["toks", "rope", "good"], ["rope", "yarn", "good"], ["yarn", "attn", "good"]],
        [{ from: "toks", to: "rope", label: "position m", color: "blue", stream: "pos" }, { from: "yarn", to: "attn", label: "relative Q·K", color: "emerald", stream: "attention" }],
        { yarn: ["Fast intact, slow stretched", "good"], attn: ["Long-context ready!", "good"] },
        ["Now that the Transformer knows *where* every token sits across 128,000+ positions, **Chapter 7 (`KV Cache`)** tackles the next giant bottleneck: how to generate tokens without recomputing `O(N^2)` history on every single word!"],
        { tone: "tip", label: "RECAP", text: "Keep high-frequency RoPE dims unstretched (`YaRN`), pair with `√t` logit scaling, and verify effective length on RULER." },
        ["+ Relative distance from pure 2D rotations", "+ Seamless bridge into KV Caching (Chapter 7)"],
        { note: { title: "ROPE SCALING SUMMARY", lines: ["Core : q_mᵀ k_n = f(m − n)", "Trap : Linear PI blurs local words", "Fix  : YaRN + Base 500k + √t scale", "2026 : iRoPE (NoPE) & M-RoPE"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 1 (Ch 7): KV Cache
  // ==========================================================================
  1: {
    zoneTitle: "AUTOREGRESSIVE DECODING & GPU KV CACHE ENGINE",
    entities: [
      { id: "prompt", kind: "tensor",  x: -185, y: -40, color: "blue",    label: "Token Stream",   sub: "Step t = 1 … 4,096" },
      { id: "qkv",    kind: "llm",     x: -55,  y: -55, color: "violet",  label: "Q / K / V Proj", sub: "only NEW token x_t!" },
      { id: "kv",     kind: "memory",  x: 55,   y: 60,  color: "emerald", label: "KV Cache (HBM)", sub: "stores K_{1..t}, V_{1..t}" },
      { id: "gpu",    kind: "gpu",     x: 175,  y: -25, color: "slate",   label: "GPU Decode",     sub: "memory-bandwidth bound" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Without KV Cache, generating 2,000 tokens recomputes the entire past 2,000 times!",
        [["COMPLEXITY", "O(T²) total FLOPs!", "bad"], ["STEP 2,000", "Re-runs 1,999 old tok", "bad"], ["LATENCY", "38.4 sec!", "bad"], ["WASTED WORK", "99.9% redundant", "bad"]],
        ["prompt", "qkv", "gpu"], [["prompt", "qkv", "bad"], ["qkv", "gpu", "bad"]],
        [{ from: "prompt", to: "qkv", label: "re-send ALL 1..t tokens!", color: "rose", stream: "redundant prefill" }, { from: "qkv", to: "gpu", label: "O(t²) matmul!", color: "rose", stream: "stalled decode" }],
        { qkv: ["Recomputes K_1..K_{t-1}!", "bad"], gpu: ["status:busy", "bad"] },
        ["Suppose an LLM generates a 2,000-token answer one token at a time. Without caching, to predict token `#2000`, the Transformer re-feeds tokens `1..1999` through every `W_K` and `W_V` matrix across all 80 layers—**getting the exact same numbers it computed 20 milliseconds ago**!", "Total generation cost balloons cubically/quadratically, turning snappy chat into a 40-second crawl."],
        { label: "KEY IDEA", text: "Under a causal mask, past tokens `1..t-1` can NEVER attend to future token `t`—so their `K` and `V` vectors never change!" },
        ["! Step `t` repeats 100% of Steps `1..t-1` projections", "! Generation slows down noticeably with every paragraph"],
        { overrides: { gpu: { status: "oom", sub: "99% wasted FLOPs!" } } }
      ),
      defScene("2 The idea", "IDEA", "Save past Key & Value vectors in GPU HBM—compute only for the 1 newest token!",
        [["NEW PROJECTION", "1 token (q_t, k_t, v_t)", "good"], ["STEP FLOPs", "O(t²) → O(t)!", "good"], ["LATENCY", "38.4s → 1.9s!", "good"], ["TRADE-OFF", "Costs HBM RAM", "warn"]],
        ["prompt", "qkv", "kv", "gpu"], [["prompt", "qkv"], ["qkv", "kv", "good"], ["kv", "gpu", "good"]],
        [{ from: "prompt", to: "qkv", label: "1 new token x_t", color: "blue", stream: "single token" }, { from: "qkv", to: "kv", label: "append (k_t, v_t)", color: "emerald", stream: "cache write" }, { from: "kv", to: "gpu", label: "q_t · K_{1..t}ᵀ", color: "violet", stream: "cached decode" }],
        { qkv: ["Only 1×d matmul!", "good"], kv: ["Append-only K, V", "good"] },
        ["**KV Cache** splits inference into two distinct phases: **Prefill** (process the user prompt in parallel and populate `K, V` in GPU HBM) and **Decode** (pass ONLY the 1 newly sampled token `x_t`, append `(k_t, v_t)`, and dot single vector `q_t` against cached `K_{1..t}`)!", "Why don't we cache `Q_{1..t-1}`? Because old queries are never needed again once their next token has been emitted!"],
        { tone: "tip", label: "WHY NO 'Q CACHE'?", text: "At step `t`, we only predict token `t+1` from `q_t`—past queries `q_1..q_{t-1}` already did their job!" },
        ["+ Drops per-step projection FLOPs by `t×`", "+ Turns matrix-matrix multiply into fast vector-matrix dot"],
        { note: { title: "PREFILL vs DECODE", lines: ["Prefill : Compute-bound (Mat×Mat)", "Decode  : Bandwidth-bound (Vec×Mat)", "Cached  : K & V only (never Q!)"] } }
      ),
      defScene("3 How it works", "FLOW", "Exact KV Cache memory formula: 2 × Layers × KV_Heads × d_head × Seq × Batch",
        [["LLAMA-70B MHA", "2.5 MB / token!", "bad"], ["WITH GQA-8", "0.31 MB / token!", "good"], ["32K × BATCH 16", "160 GB KV RAM!", "warn"], ["BOTTLENECK", "HBM Bandwidth", "warn"]],
        ["qkv", "kv", "gpu"], [["qkv", "kv"], ["kv", "gpu", "good"]],
        [{ from: "qkv", to: "kv", label: "2 × L × H_kv × d_h × FP16", color: "amber", stream: "KV footprint" }, { from: "kv", to: "gpu", label: "stream 3.3 TB/s HBM", color: "cyan", stream: "bandwidth bound" }],
        { kv: ["Grows linearly with T×B!", "warn"], gpu: ["Tensor Cores 95% idle!", "info"] },
        ["During Decode, for every single generated token, the GPU must haul **all model weights + the entire KV Cache** from HBM into SRAM just to do `1` vector multiply—leaving Tensor Cores waiting on memory bandwidth!", "And at long contexts (`32k–128k`) and large batches, **KV Cache easily grows larger than the 70B model weights themselves**!"],
        { label: "KEY IDEA", text: "KV bytes per token = `2 (K+V) × n_layers × n_kv_heads × d_head × bytes_per_elem`." },
        ["+ Grouped-Query Attention (`GQA`, 8 KV heads vs 64 Q heads) shrinks KV cache `8×`!", "! Decode speed is governed by HBM GB/s, not peak TFLOPS"]
      ),
      defScene("4 In action", "LIVE", "20× end-to-end generation speedup with GQA + FP8 KV Cache",
        [["THROUGHPUT", "22× higher!", "good"], ["TTFT (PREFILL)", "140 ms", "good"], ["TPOT (DECODE)", "11 ms / tok", "good"], ["FP8 KV", "-50% VRAM", "good"]],
        ["prompt", "qkv", "kv", "gpu"], [["prompt", "qkv", "good"], ["qkv", "kv", "good"], ["kv", "gpu", "good"]],
        [{ from: "prompt", to: "qkv", label: "token t", color: "blue", stream: "decode step" }, { from: "kv", to: "gpu", label: "FP8 GQA KV stream", color: "emerald", stream: "fast HBM read" }],
        { kv: ["GQA + FP8 (-16× vs MHA!)", "good"], gpu: ["90 tok/sec!", "good"] },
        ["Combining **KV Cache + Grouped-Query Attention (`8×` shrink) + FP8 KV quantization (`2×` shrink)** cuts KV memory **16×** vs classic Multi-Head Attention—unlocking huge concurrent batch sizes on a single GPU!"],
        { tone: "tip", label: "BANDWIDTH = SPEED", text: "Shrinking KV cache in half (`FP16 -> FP8`) doesn't just fit 2× more users—it cuts HBM read bytes in half, directly accelerating decode tok/s!" },
        ["+ 16× smaller KV footprint than naive FP16 MHA", "+ Direct latency win during memory-bound decode"]
      ),
      defScene("5 Techniques", "TUNING", "The entire M2 Ecosystem builds on KV Cache: Prefix, Paged, MLA & Titans",
        [["CROSS-TURN", "Prefix Cache (Ch 9)", "good"], ["ZERO FRAG", "PagedAttn (Ch 10)", "good"], ["93% SHRINK", "DeepSeek MLA (Ch 11)", "good"], ["O(1) STATE", "Mamba-2 / Titans", "good"]],
        ["prompt", "qkv", "kv", "gpu"], [["prompt", "qkv"], ["qkv", "kv", "good"], ["kv", "gpu", "good"]],
        [{ from: "kv", to: "gpu", label: "paged + shared KV blocks", color: "violet", stream: "vLLM / SGLang" }],
        { kv: ["Foundation of LLM serving", "info"] },
        ["Almost every modern inference invention you'll meet in Chapters 8–14 exists to tame KV Cache: **Attention Sinks** (infinite streaming), **Prefix Caching** (cross-request reuse), **PagedAttention** (virtual-memory blocks), and **DeepSeek MLA** (`93%` latent compression)!"],
        { label: "KEY IDEA", text: "Understanding KV Cache turns 10 seemingly separate LLM papers into one unified memory-hierarchy story." },
        ["+ Unifies vLLM, SGLang, TensorRT-LLM, and MLA", "+ Explains separate Input vs Output token API pricing"]
      ),
      defScene("6 Watch out", "TRAP", "Pre-allocating contiguous `max_seq_len` KV slabs wastes 70% of GPU RAM!",
        [["MAX_SEQ", "32,768 reserved", "bad"], ["ACTUAL LEN", "420 tokens", "warn"], ["WASTED HBM", "72% empty zeros!", "bad"], ["FIX", "PagedAttention (Ch 10)", "good"]],
        ["prompt", "qkv", "kv", "gpu"], [["qkv", "kv", "bad"], ["kv", "gpu", "bad"]],
        [{ from: "qkv", to: "kv", label: "reserve 32k upfront -> OOM!", color: "rose", stream: "internal fragmentation" }],
        { kv: ["72% empty reserved slots!", "bad"], gpu: ["Batch capped at 4!", "bad"] },
        ["If you naively allocate a contiguous `torch.zeros(batch, max_len=32768, ...)` tensor per request because you don't know when `<EOS>` will appear, **60–80% of your expensive HBM sits completely unused**—limiting concurrency to a trickle!"],
        { tone: "warn", label: "WATCH OUT", text: "Never ship contiguous max-length KV tensors in multi-user serving—use PagedAttention (`vLLM` / `SGLang`, Chapter 10)!" },
        ["! Contiguous KV reservation causes severe internal fragmentation", "+ Paged 16-token blocks cut KV waste under 4%"],
        { overrides: { gpu: { status: "oom", sub: "Fragmented HBM!" } } }
      ),
      defScene("7 Recap", "RECAP", "KV Cache trades HBM memory to turn O(T²) generation into O(T)",
        [["SAVED", "K & V (never Q)", "good"], ["PREFILL", "Compute-bound", "info"], ["DECODE", "Bandwidth-bound", "info"], ["NEXT", "Ch 8: Attention Sink!", "good"]],
        ["prompt", "qkv", "kv", "gpu"], [["prompt", "qkv", "good"], ["qkv", "kv", "good"], ["kv", "gpu", "good"]],
        [{ from: "prompt", to: "qkv", label: "1 new token", color: "blue", stream: "input" }, { from: "kv", to: "gpu", label: "fast cached decode", color: "emerald", stream: "output" }],
        { kv: ["2·L·H_kv·d·T bytes", "good"], gpu: ["Linear-time decode ✓", "good"] },
        ["**KV Cache** is why autoregressive LLMs can stream 100 tokens/second in real time. Next in **Chapter 8**: what happens when a live stream runs for 1,000,000 tokens and you try to evict Token `#0`? Meet the **Attention Sink**!"],
        { tone: "tip", label: "RECAP", text: "Size GPU capacity around `Weights + Peak_Batch_KV_Cache`, use GQA + FP8 KV, and serve with paged blocks." },
        ["+ Eliminates redundant historical K/V projections", "+ Sets the stage for StreamingLLM, Prefix Cache & PagedAttention"],
        { note: { title: "KV CACHE CHEAT SHEET", lines: ["Saves : Past K, V across all layers", "Speed : O(T²) -> O(T) total FLOPs", "Bound : Decode = HBM GB/s bound", "Shrink: GQA (8x) + FP8 (2x) + MLA"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 11 (Ch 8): Attention Sink
  // ==========================================================================
  11: {
    zoneTitle: "STREAMING LLM: ATTENTION SINK + ROLLING KV WINDOW",
    entities: [
      { id: "sink",   kind: "shield",  x: -185, y: -50, color: "emerald", label: "Sink Tokens [0..3]", sub: "pinned garbage-collector dump!" },
      { id: "evict",  kind: "tensor",  x: -55,  y: 60,  color: "amber",   label: "Evicted Middle",     sub: "tokens 4 … t−1024 dropped" },
      { id: "win",    kind: "memory",  x: 60,   y: -55, color: "cyan",    label: "Rolling Window",     sub: "latest 1,024 local tokens" },
      { id: "llm",    kind: "llm",     x: 175,  y: -15, color: "violet",  label: "SoftmaxΣ = 1.0",     sub: "StreamingLLM infinite decode" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Evict Token #0 from a sliding window—and model perplexity explodes 1,000×!",
        [["CACHE CAP", "4,096 tokens", ""], ["AT TOKEN 4,097", "Drop Token #0!", "bad"], ["PERPLEXITY", "5.1 → 5,420 💥", "bad"], ["OUTPUT", "Instant gibberish!", "bad"]],
        ["evict", "win", "llm"], [["win", "llm", "bad"]],
        [{ from: "win", to: "llm", label: "Token #0 evicted → CRASH!", color: "rose", stream: "broken softmax" }],
        { win: ["Tokens [1..4097] only", "warn"], llm: ["Softmax destabilizes!", "bad"] },
        ["Suppose a voice assistant runs continuously for 4 hours. Full KV Cache would OOM, so you keep a **Sliding Window** of the latest `4,096` tokens.", "Everything works beautifully until token `4,097`—the exact instant **Token `#0` (`<BOS>` / `'The'`)** falls off the left edge of the window, the model starts babbling incoherent garbage! Why would losing ONE old word `'The'` break everything?!"],
        { label: "KEY IDEA", text: "Token `#0` wasn't storing crucial meaning—it was absorbing 35–60% of every head's unused Softmax probability!" },
        ["! Naive sliding-window KV eviction fails immediately past `W`", "! Recomputing `W` tokens from scratch on every step is `200×` slower"]
      ),
      defScene("2 The idea", "IDEA", "Softmax MUST sum to 1.0—even when a head finds nothing relevant to attend to!",
        [["SOFTMAX LAW", "Σ_j α_ij = 1.000", "warn"], ["NO-OP HEAD", "Needs a safe dump!", "info"], ["UNIVERSAL VIS", "Token #0 seen by ALL!", "good"], ["SINK SHARE", "40%–70% attn mass", ""]],
        ["sink", "win", "llm"], [["sink", "llm", "good"], ["win", "llm", "good"]],
        [{ from: "sink", to: "llm", label: "absorbs 55% 'no-op' mass!", color: "emerald", stream: "attention sink" }, { from: "win", to: "llm", label: "45% active context", color: "blue", stream: "local window" }],
        { sink: ["Visible to 100% of tokens!", "good"], llm: ["Clean no-op parking!", "good"] },
        ["In a 32-head layer, maybe 4 heads attend to relevant nouns while 28 heads have **nothing useful to trigger on** at this token. Yet `∑ exp(s_j) / Z` **mathematically forces every head to hand out `100%` of its probability**!", "Because causal masking makes **Token `#0` the ONLY token visible to every position in the sequence**, pretraining learns to push a giant key bias onto initial tokens + near-zero value `v_0 ≈ 0` as a universal **Attention Sink**!"],
        { tone: "tip", label: "GARBAGE-COLLECTOR ANALOGY", text: "Sink tokens are a `NULL` parking lot: delete the parking lot and 28 idle heads redistribute noise over real words!" },
        ["+ Explains why `'The'` or `\\n` gets massive attention in BERTViz/heatmaps", "+ Value `v_0` has tiny norm so attending to it adds ~0 perturbation"],
        { note: { title: "WHERE ATTENTION GOES", lines: ["Tokens 0..3 (Sinks) : █████████ 54%", "Middle 3,000 tokens : █          6%", "Recent 256 tokens   : ███████   40%"] } }
      ),
      defScene("3 How it works", "FLOW", "StreamingLLM: Pin 4 initial Sink tokens + roll 1,020 recent window tokens!",
        [["PINNED SINKS", "4 tokens [0..3]", "good"], ["SLIDING WIN", "1,020 recent tok", "good"], ["ROPE POS", "In-cache [0..1023]!", "good"], ["STREAM LEN", "4,000,000+ tok!", "good"]],
        ["sink", "evict", "win", "llm"], [["sink", "llm", "good"], ["win", "llm", "good"]],
        [{ from: "sink", to: "llm", label: "pos [0,1,2,3] pinned", color: "emerald", stream: "4 sinks" }, { from: "win", to: "llm", label: "pos [4..1023] re-rotated", color: "cyan", stream: "rolling window" }],
        { sink: ["4 sinks (never evicted!)", "good"], evict: ["Safely evicted", "info"], win: ["Cache-relative RoPE!", "good"] },
        ["**StreamingLLM** (Xiao et al.) fixes infinite generation with zero retraining: permanently pin the **first `4` initial tokens** (`[0, 1, 2, 3]`, since some heads split sink duty across 2–4 start tokens), evict the middle, and assign **in-cache RoPE positions `[0..W+3]`** (cache pre-RoPE keys!) so positions never drift OOD!"],
        { label: "KEY IDEA", text: "Cache **pre-RoPE** keys so when the window slides by 1, recent tokens cleanly receive contiguous RoPE angles `4..W+3`!" },
        ["+ 22× faster than sliding-window recomputation", "+ Stable perplexity past 4,000,000 continuous tokens!"]
      ),
      defScene("4 In action", "LIVE", "24/7 voice agents & live log monitors run in constant O(1) GPU memory",
        [["VRAM USAGE", "Flat 1.2 GB forever!", "good"], ["LATENCY", "Constant 9 ms/tok", "good"], ["UPTIME", "Unlimited tokens", "good"], ["RETRAINING", "None needed ✓", "good"]],
        ["sink", "win", "llm"], [["sink", "llm", "good"], ["win", "llm", "good"]],
        [{ from: "sink", to: "llm", label: "sink denominator Z", color: "emerald", stream: "sink stability" }, { from: "win", to: "llm", label: "live transcript stream", color: "blue", stream: "active window" }],
        { sink: ["Constant memory!", "good"], llm: ["Zero drift @ 4M tok ✓", "good"] },
        ["With `4 Sinks + W Rolling Window`, GPU KV memory stays **100% flat forever**—whether a live meeting agent runs for 10 minutes or 10 hours!"],
        { tone: "tip", label: "LEARNABLE SINK / GPT-OSS", text: "Newer architectures (`GPT-OSS`, `Qwen3-Next` gated attention, `Softmax-1`) add a dedicated learnable scalar sink bias per head so even Token `#0` doesn't have to distort its embedding!" },
        ["+ Learnable per-head sink scalar (`exp(b_sink)`) built into modern kernels", "+ Also heals massive activation outliers in INT8 quantization (Ch 17)!"]
      ),
      defScene("5 Techniques", "TUNING", "Dedicated Sink Token pretraining + Heavy-Hitter (H2O) KV compression",
        [["DEDICATED SINK", "1 special <SINK> tok", "good"], ["H2O / SNAPKV", "Keep sinks + top keys", "good"], ["GATED ATTN", "Sigmoid gate kills sink!", "good"], ["QUANT WIN", "Isolates outliers", "good"]],
        ["sink", "evict", "win", "llm"], [["sink", "llm", "good"], ["win", "llm", "good"]],
        [{ from: "sink", to: "llm", label: "Sinks + Top Heavy-Hitters", color: "violet", stream: "KV eviction policy" }],
        { sink: ["Always exempt [0..3]!", "good"], win: ["+ High-score keys", "info"] },
        ["KV-cache compression algorithms (`H2O`, `SnapKV`, `Quest`) combine **pinned sink tokens** + **recent local window** + **top high-attention 'Heavy-Hitter' entity tokens**—compressing KV cache `5×` while keeping key facts alive!"],
        { label: "KEY IDEA", text: "In **NeurIPS 2025 Best Paper (`Gated Attention`, Qwen3-Next)**, adding a post-SDPA sigmoid gate naturally eliminates attention sinks AND massive activation outliers!" },
        ["+ Connects StreamingLLM directly to 2025 Gated Attention breakthroughs", "+ Protects KV eviction policies from crashing"]
      ),
      defScene("6 Watch out", "TRAP", "StreamingLLM is NOT infinite memory—evicted facts are forgotten!",
        [["USER NAME @ #50", "Evicted @ #2,000!", "bad"], ["ASK @ #5,000", "\"What's my name?\" → ✗", "bad"], ["SYS PROMPT", "Must pin ALL of it!", "warn"], ["FIX", "Pin SysPrompt + RAG/Titans", "good"]],
        ["sink", "evict", "win", "llm"], [["sink", "llm"], ["evict", "llm", "bad"], ["win", "llm"]],
        [{ from: "evict", to: "llm", label: "fact @ #50 gone from KV!", color: "rose", stream: "evicted fact" }],
        { evict: ["Dropped = Forgotten!", "bad"], llm: ["Fluent, NOT omniscient!", "warn"] },
        ["**Critical distinction**: StreamingLLM gives **infinite generation stability** (the model stays coherent forever), NOT **infinite recall**! Once a user's name at token `#50` enters `Evicted Middle`, the model cannot recall it unless you pin the system summary or pair it with RAG / **Titans Neural Memory (Chapter 14)**!"],
        { tone: "warn", label: "WATCH OUT", text: "Pin your **entire System Prompt** (not just 4 tokens!) if your agent must obey system rules across a 50-turn chat!" },
        ["! Evicted middle tokens cannot be recalled without external memory", "+ Pin `[0 .. len(system_prompt)]` + rolling conversation tail"]
      ),
      defScene("7 Recap", "RECAP", "4 Sink Tokens keep Softmax stable across infinite streams",
        [["ROOT CAUSE", "Softmax Σ=1 no-op dump", "info"], ["FIX", "4 Sinks + Local Window", "good"], ["ROPE RULE", "Cache pre-RoPE keys!", "good"], ["NEXT", "Ch 9: Prefix Caching!", "good"]],
        ["sink", "win", "llm"], [["sink", "llm", "good"], ["win", "llm", "good"]],
        [{ from: "sink", to: "llm", label: "4 pinned sinks", color: "emerald", stream: "sinks" }, { from: "win", to: "llm", label: "rolling window", color: "blue", stream: "recent" }],
        { sink: ["Prevents Softmax blowup", "good"], llm: ["Infinite fluency ✓", "good"] },
        ["Now you know why Token `#0` carries massive attention AND how to stream forever in flat RAM. Next in **Chapter 9**: how **Prefix Caching** reuses KV blocks *across thousands of separate API requests* to cut costs by 90%!"],
        { tone: "tip", label: "RECAP", text: "Never evict tokens `[0..3]`, cache pre-RoPE keys when sliding windows, and pin system instructions." },
        ["+ Solves sliding-window perplexity collapse", "+ Links Softmax geometry to quantization outliers & gated attention"],
        { note: { title: "ATTENTION SINK SUMMARY", lines: ["Why  : Softmax Σ=1 needs NULL dump", "Fix  : Keep 4 sinks + W local tok", "RoPE : Rotate in-cache positions", "Note : Stability ≠ recalling evicted"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 5 (Ch 9): Prefix Caching
  // ==========================================================================
  5: {
    zoneTitle: "RADIX-TREE CROSS-REQUEST KV PREFIX CACHE (SGLang / vLLM)",
    entities: [
      { id: "reqs",  kind: "engineer", x: -185, y: -40, color: "blue",    label: "1,000 API Calls", sub: "same 12k system prompt + docs" },
      { id: "radix", kind: "router",   x: -60,  y: -55, color: "emerald", label: "Radix / Hash Trie", sub: "16-token block SHA match" },
      { id: "pool",  kind: "memory",   x: 55,   y: 55,  color: "cyan",    label: "Shared KV Pool",  sub: "read-only refcount KV blocks" },
      { id: "gpu",   kind: "gpu",      x: 175,  y: -25, color: "slate",   label: "Prefill Engine",  sub: "computes ONLY suffix Δ!" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "1,000 requests resend the exact same 12,000-token system prompt + codebase!",
        [["SHARED PREFIX", "12,000 tokens", ""], ["UNIQUE SUFFIX", "40 tokens (0.3%!)", "warn"], ["TTFT", "2,100 ms!", "bad"], ["WASTED GPU", "99.7% duplicate!", "bad"]],
        ["reqs", "gpu"], [["reqs", "gpu", "bad"]],
        [{ from: "reqs", to: "gpu", label: "recompute 12,040 tok × 1,000!", color: "rose", stream: "duplicate prefill" }],
        { reqs: ["99.7% identical prefix!", "warn"], gpu: ["2.1s TTFT bottleneck!", "bad"] },
        ["Every agentic loop, coding copilot, or RAG endpoint prepends a massive **12,000-token System Prompt + Tool Schemas + Reference Docs** ahead of a tiny 40-token user message.", "Without cross-request caching, your GPU burns `99.7%` of its prefill TFLOPS recomputing the **exact same `K` and `V` tensors** 1,000 times a minute!"],
        { label: "KEY IDEA", text: "Under causal masking (`j <= i`), token `i`'s KV tensors depend **100% deterministically** on prefix `tokens[0..i]`—and zero on what follows!" },
        ["! Stateless inference throws away reusable KV tensors after every call", "! Multi-turn agents re-pay full context prefill on every tool call"],
        { overrides: { gpu: { status: "oom", sub: "99.7% duplicate prefill!" } } }
      ),
      defScene("2 The idea", "IDEA", "Hash 16-token blocks into a Radix Tree—skip prefill on matched prefixes!",
        [["CACHE HIT", "12,000 / 12,040 tok", "good"], ["COMPUTED", "Only 40 new tok!", "good"], ["TTFT", "2,100ms → 42ms!", "good"], ["API DISCOUNT", "-75% to -90% $!", "good"]],
        ["reqs", "radix", "pool", "gpu"], [["reqs", "radix"], ["radix", "pool", "good"], ["pool", "gpu", "good"]],
        [{ from: "reqs", to: "radix", label: "hash prefix blocks", color: "blue", stream: "block lookup" }, { from: "pool", to: "gpu", label: "zero-copy KV pointers!", color: "emerald", stream: "cache hit" }],
        { radix: ["99.7% Prefix Hit!", "good"], pool: ["Shared read-only KV", "good"], gpu: ["Prefills 40 tok in 42ms!", "good"] },
        ["**Automatic Prefix Caching (`vLLM APC`, `SGLang RadixAttention`, Anthropic/OpenAI Prompt Caching)** hashes 16-token blocks `(parent_hash, token_ids[0..15])` into a **Radix Trie**.", "Request `#2..#1000` match all 750 prefix blocks instantly, point their page tables at the **already-computed KV blocks**, and run prefill ONLY on the 40 new user tokens!"],
        { tone: "tip", label: "EXACT MATHEMATICAL EQUIVALENCE", text: "Prefix caching is **lossless**—the logits are bit-for-bit identical to recomputing the full 12,040 tokens!" },
        ["+ 50× faster Time-To-First-Token (`TTFT`)", "+ Up to 90% lower cloud API input billing"],
        { note: { title: "PROMPT ORDERING LAW", lines: ["[1. Static System + Tools] <- HIT!", "[2. Shared Repo / Docs   ] <- HIT!", "[3. Chat History         ] <- HIT!", "[4. Dynamic User Query   ] <- Calc"] } }
      ),
      defScene("3 How it works", "FLOW", "RadixAttention automatically shares system prompts, multi-turn history & branches",
        [["SYS PROMPT", "Shared by all users", "good"], ["MULTI-TURN", "Turn N reuses Turn N-1", "good"], ["TREE SEARCH", "Shared CoT branches", "good"], ["EVICTION", "LRU leaf blocks", "info"]],
        ["reqs", "radix", "pool", "gpu"], [["reqs", "radix"], ["radix", "pool", "good"], ["pool", "gpu", "good"]],
        [{ from: "radix", to: "pool", label: "refcount++ on shared branch", color: "cyan", stream: "Radix trie" }, { from: "reqs", to: "gpu", label: "40 suffix tokens", color: "violet", stream: "delta prefill" }],
        { radix: ["Longest-prefix match", "info"], pool: ["LRU evicts cold leaves", "good"] },
        ["`SGLang`'s **RadixAttention** treats GPU KV memory like an operating-system page cache organized as a prefix tree: System Prompts form the root, RAG documents form branches, and multi-turn agent tool loops extend leaves—with LRU evicting cold leaf blocks when HBM fills up."],
        { label: "KEY IDEA", text: "One Radix Tree unifies System Prompt caching, Multi-Turn chat reuse, Few-Shot caching, and Best-of-N tree branching!" },
        ["+ Zero manual cache-key management in `vLLM --enable-prefix-caching`", "+ Copy-on-Write protects shared blocks if branches diverge"]
      ),
      defScene("4 In action", "LIVE", "Agentic 15-step tool loop drops from $0.90 & 28s down to $0.11 & 1.8s!",
        [["15-STEP AGENT", "Append-only history", "good"], ["CACHE HIT RATE", "94.2%", "good"], ["TOTAL COST", "$0.90 → $0.11", "good"], ["E2E LATENCY", "28s → 1.8s!", "good"]],
        ["reqs", "radix", "pool", "gpu"], [["reqs", "radix", "good"], ["radix", "pool", "good"], ["pool", "gpu", "good"]],
        [{ from: "reqs", to: "radix", label: "append tool result #14", color: "emerald", stream: "append-only turn" }, { from: "pool", to: "gpu", label: "reuse steps 1..13 KV!", color: "blue", stream: "instant hit" }],
        { radix: ["Append-only = 94% hit!", "good"], gpu: ["Sub-100ms per step!", "good"] },
        ["In a 15-step coding agent (`Claude Code`, `GitHub Copilot`), keeping conversation history strictly **append-only** means Step 15 reuses the cached KV tensors of Steps 1–14—turning a sluggish expensive loop into instant interactive speed!"],
        { tone: "tip", label: "AGENT GOLDEN RULE", text: "Never mutate or re-sort tool definitions mid-conversation—keep prefixes strictly append-only!" },
        ["+ Makes 50k-token repo-context coding agents economically viable", "+ Frees GPU compute for 8× higher QPS"]
      ),
      defScene("5 Techniques", "TUNING", "Host CPU DRAM / NVMe KV offloading & CacheBlend non-prefix fusion",
        [["L1 CACHE", "GPU HBM (ns)", "good"], ["L2 CACHE", "Host CPU RAM (PCIe)", "good"], ["ROUTING", "Prefix-aware LB!", "good"], ["TTL", "5m – 1h warm keepalive", "info"]],
        ["reqs", "radix", "pool", "gpu"], [["reqs", "radix"], ["radix", "pool"], ["pool", "gpu", "good"]],
        [{ from: "pool", to: "gpu", label: "DMA stream from CPU RAM", color: "amber", stream: "L2 KV Tier" }],
        { pool: ["HBM + 512 GB Host RAM!", "good"], gpu: ["DMA faster than prefill!", "good"] },
        ["Even if a 50k-token document KV block gets evicted from GPU HBM, copying its precomputed KV block back over PCIe5/NVLink from **512 GB Host CPU RAM (`LMCache` / `Mooncake`)** is still **5–10× faster** than recomputing 80 Transformer layers!"],
        { label: "KEY IDEA", text: "In multi-replica clusters, use **Prefix-Aware Load Balancing** (hash first 256 tokens to sticky replica) to double fleet hit rate!" },
        ["+ Disaggregated KV pools (`Mooncake`) share prefixes cluster-wide", "+ Sticky prefix routing prevents duplicate cache warming across pods"]
      ),
      defScene("6 Watch out", "TRAP", "Putting `Current Time: 14:03:22` on Line 1 invalidates 100% of the cache!",
        [["LINE 1", "\"Now: 14:03:22.419\"", "bad"], ["TOKENS 2..12k", "Causal mask poisoned!", "bad"], ["CACHE HIT", "99.7% → 0.0% 💥", "bad"], ["BILL SPIKE", "10× overnight!", "bad"]],
        ["reqs", "radix", "pool", "gpu"], [["reqs", "radix", "bad"], ["reqs", "gpu", "bad"]],
        [{ from: "reqs", to: "radix", label: "Byte #12 changed → MISS!", color: "rose", stream: "prefix busted!" }, { from: "reqs", to: "gpu", label: "recompute ALL 12,000 tok!", color: "rose", stream: "10× cost spike" }],
        { radix: ["0% HIT (Line 1 changed!)", "bad"], gpu: ["Full recompute!", "bad"] },
        ["**The #1 million-dollar prompt engineering bug**: putting a dynamic timestamp (`Current UTC: 2026-12-06T14:03:22Z`), random `request_id`, or `dict` with randomized JSON key order at the **top** of the system prompt!", "Because causal attention lets every subsequent token attend back to Line 1, changing token `#5` invalidates **every single KV vector from token `#5` to `#12,000`**!"],
        { tone: "warn", label: "WATCH OUT", text: "Put `sort_keys=True` on tool schemas, move timestamps/user metadata to the **very bottom** just before the user message, and isolate tenant caches against timing side-channels!" },
        ["! Dynamic header at token #5 busts 100% of downstream KV blocks", "+ Move dynamic context (`date`, `user_name`) to the final suffix!"]
      ),
      defScene("7 Recap", "RECAP", "Static-first prompt architecture gives 50× faster TTFT & 90% savings",
        [["ORDER", "Static → Shared → Dynamic", "good"], ["ENGINE", "Radix / Hash KV Blocks", "good"], ["TTFT WIN", "Up to 50× faster", "good"], ["NEXT", "Ch 10: PagedAttention!", "good"]],
        ["reqs", "radix", "pool", "gpu"], [["reqs", "radix", "good"], ["radix", "pool", "good"], ["pool", "gpu", "good"]],
        [{ from: "reqs", to: "radix", label: "prefix match", color: "blue", stream: "lookup" }, { from: "pool", to: "gpu", label: "instant KV reuse", color: "emerald", stream: "hit" }],
        { radix: ["Zero-recompute prefix", "good"], gpu: ["Suffix-only prefill ✓", "good"] },
        ["How can `Shared KV Pool` share 16-token prefix blocks across 50 concurrent requests without copying gigabytes of tensors? Next in **Chapter 10**: **`PagedAttention`, Continuous Batching & GQA**!"],
        { tone: "tip", label: "RECAP", text: "Design every prompt from **most static** at the top to **most dynamic** at the very bottom." },
        ["+ Lossless cross-request KV reuse", "+ Directly powered by PagedAttention virtual memory (Chapter 10)"],
        { note: { title: "PREFIX CACHE SUMMARY", lines: ["Rule : Static top -> Dynamic bottom", "Bug  : Timestamp on Line 1 = 0% hit", "Keys : json.dumps(sort_keys=True)", "Scale: Prefix-aware load balancer"] } }
      )
    ]
  },

  // ==========================================================================
  // ID 17 (Ch 10): PagedAttention, Continuous Batching & GQA
  // ==========================================================================
  17: {
    zoneTitle: "OS VIRTUAL MEMORY FOR GPUs: PAGEDATTENTION + CONTINUOUS BATCHING",
    entities: [
      { id: "sched", kind: "engineer", x: -185, y: -40, color: "blue",    label: "Iteration Scheduler", sub: "slot-level continuous batch" },
      { id: "ptbl",  kind: "router",   x: -60,  y: -55, color: "indigo",  label: "Block Page Table",    sub: "logical → physical 16-tok IDs" },
      { id: "hbm",   kind: "memory",   x: 55,   y: 55,  color: "emerald", label: "Physical HBM Pages",  sub: "<4% waste + CoW sharing" },
      { id: "gpu",   kind: "gpu",      x: 175,  y: -25, color: "slate",   label: "GQA Decode Engine",   sub: "4–10× higher throughput!" }
    ],
    scenes: [
      defScene("1 Scenario", "SETUP", "Static batching + contiguous KV tensors leave GPUs 75% wasted!",
        [["KV WASTE", "60%–80% unused!", "bad"], ["STATIC BATCH", "Waits for slowest!", "bad"], ["MAX CONCURRENCY", "Only 6 users!", "bad"], ["THROUGHPUT", "180 tok/s", "bad"]],
        ["sched", "gpu"], [["sched", "gpu", "bad"]],
        [{ from: "sched", to: "gpu", label: "Req A done @ 30 tok → waits 970 steps!", color: "rose", stream: "static pad bubble" }],
        { sched: ["Head-of-line stall!", "bad"], gpu: ["75% HBM empty zeros!", "bad"] },
        ["Naive HuggingFace `model.generate()` serving hits two walls simultaneously: **(1) Static Batching** pads short 30-token answers waiting for a 1,000-token essay in the same batch, and **(2) Contiguous KV Allocation** pre-reserves `max_tokens` per user, wasting **60–80% of HBM**!"],
        { label: "KEY IDEA", text: "Because decode is memory-bandwidth bound, small batch sizes starve Tensor Cores—wasting HBM directly kills throughput!" },
        ["! Finished requests sit idle in static batches", "! External & internal HBM fragmentation caps batch size"],
        { overrides: { gpu: { status: "oom", sub: "Batch starved (B=6)!" } } }
      ),
      defScene("2 The idea", "IDEA", "Borrow OS Virtual Memory: non-contiguous 16-token physical KV blocks!",
        [["BLOCK SIZE", "16 tokens / page", "good"], ["KV WASTE", "75% → <3.8%!", "good"], ["ACTIVE BATCH", "6 → 48 users!", "good"], ["COPY-ON-WRITE", "Zero-copy forks!", "good"]],
        ["sched", "ptbl", "hbm", "gpu"], [["sched", "ptbl"], ["ptbl", "hbm", "good"], ["hbm", "gpu", "good"]],
        [{ from: "sched", to: "ptbl", label: "alloc page on demand", color: "blue", stream: "virtual alloc" }, { from: "ptbl", to: "hbm", label: "Logical [0,1,2] → Phys [#41,#7,#19]", color: "emerald", stream: "page table" }],
        { ptbl: ["OS Virtual Page Table!", "good"], hbm: ["Zero external frag!", "good"] },
        ["`vLLM`'s **PagedAttention** (Kwon et al., SOSP '23) partitions GPU HBM into fixed **16-token KV pages**. Requests allocate one 16-token block **only when token `#17`, `#33`, ... is actually generated**!", "Internal waste exists only inside the single partially-filled tail block (`<4%` total), immediately multiplying concurrent batch size by **4–8×**!"],
        { tone: "tip", label: "OS ANALOGY", text: "Just as Linux maps contiguous virtual addresses to scattered 4 KB RAM frames, PagedAttention maps logical sequence positions to scattered 16-token HBM blocks!" },
        ["+ Eliminates external fragmentation completely", "+ Parallel sampling (`n=4`) shares prompt pages via `refcount` Copy-on-Write"],
        { note: { title: "THREE SERVING PILLARS", lines: ["1. PagedAttn   : <4% HBM KV waste", "2. Cont. Batch : Immediate slot swap", "3. GQA (8 KV)  : 8x smaller KV/tok"] } }
      ),
      defScene("3 How it works", "FLOW", "Iteration-level Continuous Batching + Chunked Prefill",
        [["SLOT RECYCLE", "1 token step!", "good"], ["CHUNK PREFILL", "512-tok slices", "good"], ["DECODE JITTER", "Eliminated ✓", "good"], ["GPU UTIL", "94% saturated!", "good"]],
        ["sched", "ptbl", "hbm", "gpu"], [["sched", "ptbl", "good"], ["ptbl", "hbm", "good"], ["hbm", "gpu", "good"]],
        [{ from: "sched", to: "ptbl", label: "Req A <EOS> → insert Req E NOW!", color: "cyan", stream: "continuous batch" }, { from: "hbm", to: "gpu", label: "fused gather+attn kernel", color: "violet", stream: "paged kernel" }],
        { sched: ["Zero bubble scheduling!", "good"], gpu: ["Prefill + Decode piggyback!", "good"] },
        ["**Continuous Batching** (Orca) schedules at the **single-token step**: the millisecond Request A emits `<EOS>`, its pages return to the free list and waiting Request E steps into its slot on the very next forward pass!", "**Chunked Prefill** (`Sarathi-Serve`) slices long 8k prefills into `512`-token chunks piggybacked alongside active decode tokens—preventing latency hiccups mid-stream!"],
        { label: "KEY IDEA", text: "Piggybacking compute-heavy prefill chunks with bandwidth-heavy decode tokens saturates BOTH Tensor Cores and HBM bandwidth simultaneously!" },
        ["+ Zero idle padding bubbles when early requests finish", "+ Smooth inter-token streaming latency (ITL) under heavy prefill load"]
      ),
      defScene("4 In action", "LIVE", "Grouped-Query Attention (GQA) + PagedAttention = 8× higher QPS per GPU!",
        [["MHA → GQA-8", "-87.5% KV bytes", "good"], ["CONCURRENCY", "48–128 requests", "good"], ["THROUGHPUT", "1,650 tok/s (9×!)", "good"], ["QUALITY", "99.8% of MHA", "good"]],
        ["sched", "ptbl", "hbm", "gpu"], [["sched", "ptbl", "good"], ["ptbl", "hbm", "good"], ["hbm", "gpu", "good"]],
        [{ from: "hbm", to: "gpu", label: "8 KV heads shared by 64 Q heads!", color: "emerald", stream: "GQA broadcast" }],
        { hbm: ["8× smaller pages!", "good"], gpu: ["1,650 tok/s!", "good"] },
        ["Adding **Grouped-Query Attention (`GQA`)**—where 8 Query heads share 1 Key-Value head (`Llama-3 70B`: 64 Q / 8 KV)—cuts each 16-token page's size by **`8×`** AND works cleanly across multi-GPU Tensor Parallelism (`TP=8`)!"],
        { tone: "tip", label: "WHY GQA > MQA AT TP=8", text: "Multi-Query Attention (`1` KV head) forces KV duplication across 8 GPUs; `GQA-8` gives each of the 8 GPUs 1 dedicated KV head with zero duplication!" },
        ["+ 8× more tokens fit inside the exact same HBM pool", "+ Ideal match for 8-GPU Tensor Parallelism"]
      ),
      defScene("5 Techniques", "TUNING", "Copy-on-Write branching, Preemption vs Swap, and Disaggregated P/D",
        [["COW FORK", "refcount > 1 clone", "good"], ["PREEMPTION", "Recompute or CPU swap", "info"], ["DISAGG P/D", "Prefill pods ↔ Decode pods", "good"], ["FP8 KV", "Doubles page pool", "good"]],
        ["sched", "ptbl", "hbm", "gpu"], [["sched", "ptbl"], ["ptbl", "hbm", "good"], ["hbm", "gpu", "good"]],
        [{ from: "ptbl", to: "hbm", label: "CoW fork only tail block!", color: "amber", stream: "Copy-on-Write" }],
        { ptbl: ["Shared GRPO / Beam prefix", "good"], hbm: ["Clone 1 block on diverge", "info"] },
        ["When **GRPO RL (Ch 26)** samples `G = 16` rollouts for one math prompt, all 16 rollouts share the prompt's physical KV pages (`refcount = 16`), allocating private pages **only where their generated answers diverge**! And at hyperscale (`Dynamo`, `Mooncake`), **Disaggregated Prefill/Decode** separates prefill GPUs from decode GPUs altogether."],
        { label: "KEY IDEA", text: "Copy-on-Write makes Best-of-N, Tree-of-Thoughts, and GRPO group rollouts nearly free on prompt memory!" },
        ["+ Massive memory win for RL rollout generation", "+ Disaggregated P/D eliminates prefill-decode interference completely"]
      ),
      defScene("6 Watch out", "TRAP", "KV Preemption Thrashing when all 64 concurrent requests grow long at once!",
        [["ALL 64 GROW", "Free pages = 0!", "bad"], ["PREEMPTION", "Evict & recompute loop!", "bad"], ["P99 LATENCY", "Spikes 12×!", "bad"], ["FIX", "Watermark + max_num_seqs", "good"]],
        ["sched", "ptbl", "hbm", "gpu"], [["sched", "ptbl", "bad"], ["ptbl", "hbm", "bad"], ["hbm", "gpu", "bad"]],
        [{ from: "hbm", to: "sched", label: "0 free pages → Preempt Req #64!", color: "rose", stream: "page thrashing" }],
        { hbm: ["100% Pages Full!", "bad"], gpu: ["Preemption thrash!", "bad"] },
        ["Because PagedAttention allocates pages lazily as outputs grow, admitting 64 requests that ALL suddenly generate 8,000-token reasoning traces can exhaust the free page pool mid-generation—forcing the scheduler to **preempt (pause/evict & later recompute)** low-priority requests and spiking `p99` tail latency!"],
        { tone: "warn", label: "WATCH OUT", text: "Monitor `gpu_cache_usage_perc` and `num_preemptions` in Prometheus—keep steady-state KV pool below ~85% watermark!" },
        ["! Over-admission causes swap/recompute thrashing on long reasoning spikes", "+ Tune `gpu_memory_utilization` & `max_num_batched_tokens`"],
        { overrides: { gpu: { status: "busy", sub: "Preemption spike!" } } }
      ),
      defScene("7 Recap", "RECAP", "PagedAttention + Continuous Batching + GQA power modern LLM serving",
        [["PAGED ATTN", "<4% KV waste", "good"], ["CONT. BATCH", "Slot-level reuse", "good"], ["GQA-8", "8× smaller KV", "good"], ["NEXT", "Ch 11: DeepSeek MLA!", "good"]],
        ["sched", "ptbl", "hbm", "gpu"], [["sched", "ptbl", "good"], ["ptbl", "hbm", "good"], ["hbm", "gpu", "good"]],
        [{ from: "sched", to: "ptbl", label: "continuous slots", color: "blue", stream: "scheduler" }, { from: "hbm", to: "gpu", label: "paged GQA blocks", color: "emerald", stream: "serving" }],
        { ptbl: ["Virtual KV pages", "good"], gpu: ["9× serving QPS ✓", "good"] },
        ["Can we shrink KV Cache **even smaller than GQA**—while actually achieving **higher modeling quality than full Multi-Head Attention**?! Yes! Next in **Chapter 11**: **DeepSeek's Multi-Head Latent Attention (`MLA`) & Native Sparse Attention (`NSA`)**!"],
        { tone: "tip", label: "RECAP", text: "Always deploy behind `vLLM`, `SGLang`, or `TensorRT-LLM` with PagedAttention, Chunked Prefill, and Prefix Caching enabled." },
        ["+ Turned 1 GPU into the capacity of 8 naive GPUs", "+ Ready for Chapter 11: 93% KV compression via Matrix Absorption (`MLA`)"],
        { note: { title: "SERVING ENGINE SUMMARY", lines: ["Pages : 16-tok non-contiguous HBM", "Sched : Iteration-level + Chunked", "Heads : GQA shares 1 KV per 8 Q", "Watch : Prometheus num_preemptions"] } }
      )
    ]
  }

});
