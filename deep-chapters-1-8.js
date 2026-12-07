// Rich, Textbook-Style Narrative Chapters for Concepts 1–8 (Levels 1 & 2)
window.DEEP_CHAPTERS = window.DEEP_CHAPTERS || {};

Object.assign(window.DEEP_CHAPTERS, {
  1: {
    intuitionStory: [
      "Have you ever noticed the peculiar rhythm when you paste a huge 10-page document into ChatGPT or Claude? First, nothing happens for two or three full seconds—the cursor just blinks while the model 'thinks'. Then, the moment the very first word appears on screen, the rest of the answer pours out smoothly at 50+ words per second!",
      "At first glance, that seems backwards. Generating a 200-word answer requires running the entire 70-billion-parameter neural network 200 separate times (once per word). If reading your prompt took 2 seconds, shouldn't generating 200 words take 200 × 2 = 400 seconds (nearly 7 minutes)?",
      "Without a mechanism called the KV Cache (Key-Value Cache), it literally would take minutes! KV Cache is the single foundational trick that makes real-time streaming chat possible—and at the exact same time, it is the #1 culprit that eats up GPU memory (VRAM) and limits how many users your server can handle at once."
    ],
    analogyExpanded: [
      "Imagine someone hands you a 300-page mystery novel and asks you to write a one-paragraph ending, one word at a time. Without KV Cache, before you write Word #1, you read all 300 pages from Page 1. Then, before you write Word #2, your memory is wiped clean—so you re-read all 300 pages PLUS Word #1 from scratch! By the time you write Word #100, you have re-read that 300-page novel a hundred times.",
      "With KV Cache, you spend 3 seconds reading the 300-page novel ONCE at the very start, writing down a neat, structured index card of clues (Keys) and facts (Values) for every word in a binder on your desk. That initial reading pause is why the first word is slow. Once your binder is sitting on the desk, writing Word #2, Word #3, and Word #100 is effortless: you only process the ONE brand-new word you just wrote, add one new index card to your binder, and scan the binder you already built!"
    ],
    ml101DeepDive: [
      "Let's connect this directly to ML 101. In a basic feed-forward neural network or logistic regression model, every prediction is independent and stateless: you pass in a feature vector x, multiply it by weight matrix W, and throw away the intermediate activations once you get y.",
      "Inside a Transformer layer, self-attention works differently because words need to look at earlier words for context. Specifically, every token vector x_t is multiplied by three learned weight matrices to produce three vectors: a Query (q_t = x_t W_Q, meaning 'what am I looking for?'), a Key (k_t = x_t W_K, meaning 'what label describes me?'), and a Value (v_t = x_t W_V, meaning 'what information do I carry if you pay attention to me?').",
      "Here is the golden mathematical property of autoregressive (left-to-right) Transformers: they use a causal mask, meaning Token #5 is ONLY allowed to look at Tokens #1 through #5—it is blind to Token #6 or #7! Because Token #5's vector never changes when Token #6 is generated later, Token #5's Key (k_5) and Value (v_5) in every single layer will NEVER change for the rest of the conversation. Recomputing them on Step 6, Step 7, and Step 100 would produce the exact same floating-point numbers every single time! So we save (cache) every past k and v tensor in GPU memory."
    ],
    toyExample: {
      title: "Generating 3 New Words After a 4-Word Prompt",
      prose: [
        "Suppose your prompt has 4 tokens: ['Explain', 'KV', 'Cache', 'simply:'], and the model generates 3 new tokens one by one. Let's count how many Key/Value projections and attention dot-products the GPU performs with KV Cache OFF versus ON:"
      ],
      trace: `Prompt = ["Explain", "KV", "Cache", "simply:"]  (4 tokens)

WITHOUT KV CACHE (Stateless Recompute Every Step):
• Step 1 (predict tok #5): Process tokens 1..4  → Compute 4 K/Vs,  4×4 = 16 attention pairs
• Step 2 (predict tok #6): Process tokens 1..5  → Recompute ALL 5 K/Vs!  5×5 = 25 attention pairs
• Step 3 (predict tok #7): Process tokens 1..6  → Recompute ALL 6 K/Vs!  6×6 = 36 attention pairs
Total work for just 3 words = 16 + 25 + 36 = 77 attention pairs (grows cubically O(T³) over a long reply!)

WITH KV CACHE (Compute Once, Reuse Forever):
• Step 1 — PREFILL (slow first pause): Process tokens 1..4 in parallel → Save K_1..4, V_1..4 in VRAM (16 pairs)
• Step 2 — DECODE (fast!): Only compute q_5, k_5, v_5 for NEW token #5! Append to cache → 1×5 = 5 attention pairs
• Step 3 — DECODE (fast!): Only compute q_6, k_6, v_6 for NEW token #6! Append to cache → 1×6 = 6 attention pairs
Total work = 16 + 5 + 6 = 27 pairs! At 2,000 tokens, KV Cache saves >99.8% of redundant matrix math!`
    },
    guidedExperiments: [
      "Click 'Cache OFF' in Control #1, then click '+1 Token' several times: watch the entire red triangle recompute from scratch on every single word, driving Attention Ops up quadratically (25 → 36 → 49 → 64).",
      "Switch back to 'KV Cache ON' and click '▶ Stream All': notice how past rows turn calm blue ('CACHED') while ONLY the single bottom green row is computed on each new word—that visual difference IS why streaming feels instant after the first word!",
      "Look at the bottom VRAM bar with Llama-70B selected (320 GB total across 4× A100 GPUs): drag '3. Serving Context Window' from 4K (150 concurrent users) to 16K (37 concurrent users). Then click 'FP8 Cache (0.5×)' to see how halving cache precision from 16-bit to 8-bit immediately doubles user capacity back to 75!"
    ],
    detailedSteps: [
      "Phase 1 — The Prefill Pass (Why Time-To-First-Token Has a Pause): When you hit Enter on a 2,000-token prompt, the GPU has no cache yet. It feeds all 2,000 tokens through all 80 layers of the Transformer in one massive, compute-heavy parallel matrix multiplication, storing every layer's Key and Value tensors into GPU High-Bandwidth Memory (HBM). You wait until this entire pass finishes before seeing Word #1.",
      "Phase 2 — Autoregressive Decode (Why Words Stream Fast Afterward): Once Word #1 is sampled, we feed ONLY that single new token [shape: 1 × hidden_dim] into the network. At each layer, we compute just its single new Query q_t, Key k_t, and Value v_t, concatenate (k_t, v_t) onto the end of our cached tensors in VRAM, and compute q_t · K_cache^T.",
      "Why Long Conversations Quietly Eat Your GPU Memory: Notice that KV Cache is NOT a fixed-size buffer—it grows linearly with every token in the prompt PLUS every token the model replies with, multiplied across every layer and every concurrent user currently connected to your server.",
      "How vLLM & PagedAttention Solved Memory Waste: Early serving engines pre-allocated a giant contiguous block of VRAM for every user's maximum possible sequence length (e.g., reserving 4.8 GB for 16K tokens even if the user only typed 'Hi!'), wasting 60–80% of VRAM! vLLM introduced PagedAttention—breaking KV Cache into tiny 16-token 'pages' allocated on demand just like your laptop's OS virtual memory."
    ],
    mathNarrative: "Whenever you size GPUs for self-hosting an LLM, GPU memory is split between two roommates: fixed Model Weights + dynamic per-user KV Cache. Here is the exact formula engineers use on whiteboards to calculate how much VRAM every single token of KV Cache consumes:",
    symbols: [
      ["2 (K & V)", "We store two separate vectors per token in every layer: one Key vector and one Value vector."],
      ["n_layers", "Number of Transformer blocks stacked in the model (e.g., 80 layers in Llama-3 70B)."],
      ["n_kv_heads × d_head", "Number of Key/Value attention heads times head dimension (Grouped-Query Attention shrinks n_kv_heads from 64 to 8 to cut KV Cache by 8×!)."],
      ["bytes", "2 bytes per number in FP16/BF16, or 1 byte per number when using FP8 KV Cache quantization."]
    ],
    warStoryExpanded: [
      "Imagine you are running an AI startup serving Llama 3 70B across four NVIDIA A100 80GB GPUs (320 GB of total GPU memory). Loading the 70-billion FP16 weights takes roughly 140 GB right off the bat, leaving you with 180 GB of breathing room for active users' KV Caches.",
      "At launch, your product supports a 4,096-token context window. Each active user's 4K KV Cache occupies ~1.2 GB of VRAM, so 180 GB ÷ 1.2 GB lets your cluster comfortably serve 150 concurrent users at peak traffic.",
      "Then an enterprise client asks you to bump `max_seq_len` in your config from 4K to 16K so they can paste longer PDFs. You don't change the model weights or application code—just one config integer. Instantly, peak KV Cache per user quadruples to ~4.8 GB, and your maximum concurrency plunges from 150 users down to 37 users! You lost 75% of your revenue-generating capacity per GPU dollar overnight. Understanding KV Cache tells you the exact remedies: enable vLLM PagedAttention (so short chats don't reserve 16K), turn on FP8 KV quantization (halving 4.8 GB → 2.4 GB), and route long-context requests to dedicated pools."
    ],
    whenToUseExpanded: [
      "Capacity planning self-hosted GPUs: always compute `(Total VRAM - Model Weights) / Per_User_KV_Cache` before promising concurrency SLAs.",
      "Tuning `max_tokens` and `max_model_len` in vLLM, TensorRT-LLM, or SGLang so rogue long prompts cannot trigger CUDA Out-Of-Memory crashes.",
      "Turning on FP8 KV Cache quantization (`--kv-cache-dtype fp8`) whenever your GPUs run out of memory capacity long before Tensor Core compute hits 100%."
    ],
    trapsExpanded: [
      "Leaving `max_model_len=128000` at its default ceiling when 98% of your user traffic is under 4,000 tokens—exposing your server to massive memory spikes.",
      "Forgetting that multi-turn chat frameworks resend the entire conversation history on Turn 10, causing KV Cache footprint and latency to climb steadily throughout a session.",
      "Comparing two 70B models by parameter count alone while ignoring whether they use Multi-Head Attention (huge KV cache) vs Grouped-Query Attention / Multi-Head Latent Attention (tiny KV cache!)."
    ]
  },

  2: {
    intuitionStory: [
      "Suppose you write a crisp 10-word sentence in English: 'Please check my bank balance before sending the money today.' You send it to an LLM API, and it bills you for 10 tokens. Now a customer in Mumbai types the exact same 10-word thought in Hindi. Same meaning, same politeness, same information content—yet the API bills you for 42 tokens, takes nearly 4× longer to reply, and cuts off long answers mid-sentence!",
      "Why would an AI model charge four times more for the exact same human thought just because it wasn't written in English? Is the model translating Hindi to English internally? No—the culprit sits right at the front door of the LLM, before the neural network even runs Layer 1: the Tokenizer.",
      "Understanding Tokenizer Bias explains a massive, hidden inequality in global AI unit economics, context window capacity, and multilingual accuracy that catches almost every international product team by surprise."
    ],
    analogyExpanded: [
      "Think of a vocabulary of tokens like pre-built LEGO pieces. Because the tokenizer was trained on trillions of words scraped mostly from English websites and GitHub code, it built single-piece custom bricks for whole English words like `account`, `transfer`, `amazing`, and `government`. Packing an English paragraph takes very few bricks.",
      "Languages like Hindi, Tamil, Telugu, Burmese, or Amharic made up a tiny fraction of that tokenizer training mix—and on top of that, each character in scripts like Devanagari takes 3 bytes in UTF-8 encoding instead of 1 ASCII byte. When the tokenizer sees a common Hindi word it didn't memorize a whole brick for, it shatters that single word into 4, 6, or 8 tiny syllable or raw-byte fragments! Since cloud APIs charge per brick, and your context window holds a fixed number of bricks, non-English users pay a steep invisible tax on every message."
    ],
    ml101DeepDive: [
      "In ML 101 NLP, you might have split text using `sentence.split(' ')` (word-level) or split into individual characters. Word-level fails on typos and rare words (`Out-Of-Vocabulary`), while character-level makes sequences 5× too long for \\(O(N^2)\\) attention. Modern LLMs compromise using **Byte-Pair Encoding (BPE)** with a fixed vocabulary size (typically 32,000 to 200,000 tokens).",
      "Here is how BPE learns its vocabulary: start with the 256 raw UTF-8 bytes as tokens `0..255`. Count every adjacent pair of tokens across your training corpus, merge the single most frequent pair into token `256`, and repeat 100,000 times! Because `'t'+'h'`, `'th'+'e'`, and `' trans'+'fer'` appear billions of times in English web crawls, they merge all the way up into whole words.",
      "Meanwhile, non-Latin scripts run out of merge budget much earlier. Engineers measure this using **Token Fertility** (average tokens required per word). English sits near ~1.2–1.3 tokens/word; Hindi, Tamil, and Arabic on older English-centric tokenizers (`cl100k_base` or Llama-2) can hit **4.0 to 7.0 tokens/word**! Worse yet, when a single word is shattered into 6 arbitrary byte chunks, the Transformer has to spend several attention layers just gluing syllables back into words before it can spend layers doing high-level reasoning."
    ],
    toyExample: {
      title: "Same Greeting & Banking Request Across Two Tokenizers",
      prose: [
        "Look at what happens to a 2,000-token English prompt vs its exact Hindi translation inside an 8,192-token context budget:"
      ],
      trace: `English sentence (11 tokens):
  ["Please", " verify", " your", " bank", " account", " balance", " before", " transferring", " funds", " today", "."]

Hindi sentence on English-centric BPE (47 tokens — 4.27× Fertility Tax!):
  ["कृ", "प", "या", " आ", "ज", " ध", "न", "रा", "श", "ि", ... (47 subword/byte pieces for the EXACT same thought!)]

Impact on an 8,192-Token Context Window:
• English System Prompt = 2,000 tokens  →  Leaves 6,192 tokens of free chat & reasoning room!
• Translated Hindi System Prompt = 2,000 × 3.9 = 7,800 tokens  →  Leaves ONLY 392 tokens before hitting 8,192!`
    },
    guidedExperiments: [
      "In Control #1, switch between Indian Fintech (Hindi), Medical Dosage (Tamil), and Refund Policy (Arabic) to visually see the colored token pills shatter from ~11 clean English word-pills into ~45+ tiny subword fragments.",
      "Look at the two horizontal Context Window bars at the bottom of the canvas: notice how translating a 2,000-token English system prompt eats almost the ENTIRE 8,192-token bar in red, leaving barely any room for conversation!",
      "Now click 'Multilingual BPE (o200k)' in Control #2 (representing newer 200K-vocab tokenizers like GPT-4o / Gemma): watch the token ratio drop dramatically from ~4.3× down to ~1.7× and watch your monthly API bill plunge!"
    ],
    detailedSteps: [
      "Audit Token Counts Before Pricing a Multilingual Product: Run `tiktoken` (or HuggingFace `AutoTokenizer`) on 50 representative customer conversations translated across every target market language to measure your true Fertility Ratio R.",
      "Never Translate Giant Internal System Prompts Unnecessarily: Frontier models understand English instructions brilliantly even when speaking Hindi or Arabic! Keep your 2,500-token policy rules in crisp English and end with: 'Always converse with the user in natural, idiomatic Hindi.' You instantly save ~5,800 input tokens on every call.",
      "Scale `max_tokens` Per Language: If `max_tokens=300` produces a complete 230-word answer in English, that exact same `max_tokens=300` cap will chop off a Hindi or Tamil answer mid-sentence after ~65 words!",
      "Chunk Multilingual RAG Documents by Meaning, Not Token Count: If you split PDFs into fixed 500-token chunks, each English chunk holds 2 full paragraphs of context while each Hindi chunk holds barely 3 sentences—crippling retrieval context."
    ],
    mathNarrative: "Every time fertility increases by a factor of R, it hits three production metrics simultaneously—cost, usable memory, and streaming wait time:",
    symbols: [
      ["R (Fertility Ratio)", "Tokens required in the target language divided by tokens required for the equivalent English text."],
      ["Effective Context", "Nominal context window divided by R—a 128K window behaves like a 32K window when R = 4."],
      ["Decode Latency × R", "Because LLMs emit 1 token per forward pass, emitting 4× more tokens for the same sentence takes ~4× more sequential passes."]
    ],
    warStoryExpanded: [
      "An engineering team built a bilingual Hindi + English customer support assistant for a fast-growing Indian fintech app. During English prototyping, their system prompt—containing RBI compliance disclosures, tone guidelines, and 8 few-shot examples—took a tidy 2,000 tokens.",
      "To launch the Hindi experience, a product manager had the entire 2,000-token system prompt professionally translated into formal Hindi. Nobody checked the token counter. Under the hood, that translated Hindi system prompt exploded to 7,800 tokens—burning 5,800 extra tokens before the customer even typed 'Hello'!",
      "Within days of launch, two things went sideways: Hindi users complained that answers were abrupt and forgetful (because their context window was 95% full on Turn 1), and Finance flagged that Hindi support tickets cost 3.9× more per resolution than English tickets. Switching the hidden system instructions back to concise English (while keeping just 2 compact Hindi tone examples) and migrating to a 200K-vocabulary multilingual tokenizer cut Hindi API costs by over 65% while improving response completeness."
    ],
    whenToUseExpanded: [
      "Designing unit economics, subscription tiers, or token rate-limits for products serving South Asian, Middle Eastern, East Asian, or African languages.",
      "Choosing between foundation models for global apps—vocab size (e.g., 200K vs 32K) directly translates into lower latency and lower bills.",
      "Configuring language-adaptive `max_tokens` and paragraph-aware RAG chunkers."
    ],
    trapsExpanded: [
      "Blindly translating long system prompts, JSON schemas, or tool docstrings into high-fertility scripts when the model only needs the final user-facing output in that language.",
      "Splitting multilingual knowledge bases by fixed `chunk_size=512` tokens, starving non-English chunks of surrounding context.",
      "Assuming an English latency SLA (e.g., '<2s full response') will hold in languages that require 3× as many output tokens."
    ]
  },

  3: {
    intuitionStory: [
      "Ask ten software engineers how to make an LLM 100% deterministic for unit tests or data extraction, and nine of them will confidently tell you: 'Easy—just set `temperature = 0`!' Then they put an exact-string assertion in their GitHub Actions CI pipeline, and three weeks later at 2:00 AM, the test fails because the model returned `'steady growth'` instead of `'consistent growth'` on the exact same prompt with `temperature = 0`!",
      "How on earth can a mathematical function with zero randomness (`temperature = 0`) give two different outputs for the exact same input? And on the flip side, why did `temperature = 0.7` look totally fine on 50 test invoices during development, only to crash your JSON parser in production on Invoice #347?",
      "To master LLM reliability, you need two mental models: how **Temperature** reshapes probability peaks before coin-flipping, AND why parallel GPU floating-point math quietly breaks pure determinism even when coin-flipping is turned completely off."
    ],
    analogyExpanded: [
      "First, stop thinking of Temperature as a magical 'creativity dial'—it is simply a **contrast knob on probabilities**. Imagine 5 mountain peaks representing candidate next words, where Peak #1 (`total_amount`) is 62% tall and Peak #3 (`total_ammount`, a typo seen once on the internet) is 0.3% tall. Lowering Temperature toward 0 stretches tall peaks sky-high and crushes tiny hills flat to zero; raising Temperature above 1.0 squashes tall mountains down so rare typos and weird words get picked surprisingly often.",
      "Now, why can `temperature = 0` (always pick the tallest peak!) STILL flicker? Imagine two twin peaks that are practically tied: Peak A is `9.418201` meters tall and Peak B is `9.418197` meters tall. On a cloud GPU server, your request is dynamically batched in a matrix multiplication alongside random strangers' requests—sometimes 4 strangers, sometimes 23 strangers. Depending on the batch size, the GPU splits the sum across parallel threads in a slightly different grouping order, changing rounding dust in the 6th decimal place by `±0.000008`—just enough for Peak B to edge out Peak A by a hair!"
    ],
    ml101DeepDive: [
      "In ML 101 multi-class classification, the final linear layer produces a vector of raw unbounded scores called **logits** \\(z = [z_1, z_2, \\dots, z_V]\\), one for every token in the vocabulary (e.g., \\(V = 128{,}000\\)). Standard Softmax exponentiates and normalizes them into probabilities summing to 1.0.",
      "Temperature \\(T\\) simply divides every logit by \\(T\\) right before Softmax: \\(p_i = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}\\). Notice the math: if \\(z_1 = 6\\) and \\(z_2 = 4\\), at \\(T = 1.0\\) their ratio is \\(e^6 / e^4 = e^2 \\approx 7.4\\times\\). Drop \\(T\\) to \\(0.2\\), and their scaled logits become \\(30\\) vs \\(20\\)—now their ratio is \\(e^{30}/e^{20} = e^{10} \\approx 22{,}026\\times\\)! In the limit \\(T \\to 0\\), 100% of probability lands on the single highest logit (greedy decoding).",
      "So where does `T = 0` non-determinism come from? In pure real-number algebra, addition is associative: \\((a + b) + c = a + (b + c)\\). In finite **IEEE-754 floating-point** (especially 16-bit FP16/BF16 on GPUs), addition is **NOT associative** because rounding happens after every intermediate sum! When vLLM or OpenAI's backend batches your prompt with varying numbers of concurrent requests, CUDA switches matrix-multiplication tile kernels (`Split-K` reductions). That changes summation order, nudging logits by \\(\\sim 10^{-5}\\). And because LLMs are autoregressive, if token #12 flips from `'consistent'` to `'steady'`, token #13 now sees `'steady'` in its input—snowballing into a noticeably different sentence!"
    ],
    toyExample: {
      title: "Watching Both Phenomena With Concrete Numbers",
      prose: [
        "First see how Temperature = 0.7 lets a 1-in-350 JSON key typo sneak into production, then see how IEEE-754 rounding order flips a greedy tie:"
      ],
      trace: `1) WHY T=0.7 BREAKS STRUCTURED JSON AT SCALE:
Logits after '{"invoice_id": 347, "':
  "total_amount"  : z = 6.20   →  At T=0.7: P = 91.4%  |  At T=0.1: P = 99.999999%
  "amount_due"    : z = 4.10   →  At T=0.7: P =  4.5%  |  At T=0.1: P = 0.0000001%
  "total_ammount" : z = 2.85   →  At T=0.7: P =  0.76% (~1 in 130 invoices crashes your parser!)

2) WHY T=0 CAN STILL FLIP ON REAL HARDWARE (IEEE-754 Non-Associativity):
Try this in Python right now:
  >>> (1e16 + (-1e16)) + 1.0   # Grouping Order A (Batch Size = 4)  → 1.0
  >>> 1e16 + ((-1e16) + 1.0)   # Grouping Order B (Batch Size = 19) → 0.0  (Different result!)
If "consistent" = 9.418201 and "steady" = 9.418197, a ±0.000009 kernel reduction shift flips argmax!`
    },
    guidedExperiments: [
      "Keep Scenario #1 ('Close Logit Tie at T=0') with Temperature = 0.00 and 'CUDA FP16 Jitter ON': click '↻ Run 20 API Calls' and look at the 20 call badges at the bottom—even at T=0, some batches pick 'consistent' and others pick 'steady'! Now toggle 'Idealized Math (No Jitter)' to confirm all 20 turn identical.",
      "Switch Control #1 to 'Invoice #347 JSON Key Typo' and drag Temperature to T = 1.0: watch the red bar for '\"total_ammount\" ⚠' grow and watch Schema Failures appear in the 20 simulated production calls!",
      "Drag Temperature all the way down to T = 0.0 on the Invoice scenario: watch '\"total_amount\"' jump to 100.0% and schema crashes drop to 0 / 20."
    ],
    detailedSteps: [
      "Match Temperature to Task Entropy: Use `T = 0.0` to `0.2` whenever there is one 'right' structure or factual answer (SQL, JSON extraction, tool calling, code edits). Use `T = 0.6` to `0.85` (paired with `top_p = 0.9` or `min_p = 0.05`) when you want natural variety in phrasing or brainstorming.",
      "Pair Low Temperature With Constrained Decoding for JSON: Never rely on low temperature alone to keep JSON valid! Enable `response_format={'type': 'json_schema', ...}` (or Outlines / Instructor) so invalid grammar tokens are masked out before sampling.",
      "Pass `seed` AND Log `system_fingerprint`, Yet Expect Rare Drift: OpenAI's `seed` parameter controls the random number generator, reducing variance dramatically, but GPU dynamic-batching floating-point drift can still cause occasional divergence.",
      "Write Resilient Evaluation & CI Tests: Instead of `assert output == expected_exact_string`, validate parsed JSON fields, regex invariants, or semantic similarity thresholds so benign 1-word phrasing flips don't wake engineers up at night."
    ],
    mathNarrative: "Dividing logits by T acts directly on the Shannon entropy of the next-token distribution, while hardware execution adds a tiny batch-dependent rounding perturbation ε_batch:",
    symbols: [
      ["z_i", "Raw unbounded score (logit) output by the model's final vocabulary projection for token i."],
      ["T (Temperature)", "Divisor applied before exp(): T < 1 sharpens winners; T = 1 leaves raw probs; T > 1 flattens toward uniform randomness."],
      ["ε_batch", "Tiny (~10⁻⁵ in FP16/BF16) floating-point rounding variation caused by dynamic batching changing GPU thread reduction order."]
    ],
    warStoryExpanded: [
      "A back-office automation team built an LLM pipeline to extract line items and totals from PDF vendor invoices into JSON. During development, the engineer left `temperature = 0.7` (the playground default) and ran 50 sample invoices—every single one parsed cleanly!",
      "In production processing 2,000 invoices a day, Invoice #347 crashed the downstream billing worker with a `KeyError`. Inspecting the raw string revealed the model had emitted `\"total_ammount\": 1420.50`—sampling a rare misspelled token that had a tiny ~0.3% probability because `T = 0.7` left the distribution tail wide enough to hit once every few hundred calls.",
      "They switched to `temperature = 0` plus strict JSON Schema mode, completely eliminating schema typos. A month later, however, an automated regression test comparing raw summary strings failed intermittently on Monday mornings (peak cloud GPU traffic!) despite `temperature = 0`. Understanding GPU floating-point non-determinism saved them days of ghost-hunting: they updated the test to assert extracted numeric fields and semantic equivalence rather than byte-identical prose."
    ],
    whenToUseExpanded: [
      "`T = 0` + `seed` + Strict JSON Schema for data extraction, function calling, classification, and deterministic workflows.",
      "`T = 0.7–0.9` + `top_p = 0.9` for customer-facing copywriting, ideation, or generating diverse synthetic training candidates (e.g., Best-of-N sampling).",
      "Logging `temperature` and `top_p` in every production telemetry span so intermittent bugs can be diagnosed immediately."
    ],
    trapsExpanded: [
      "Using `T > 1.0` without `top_p` or `min_p` tail truncation—with 128,000 tokens in the vocabulary, thousands of bizarre foreign/glitch tokens collectively gain enough probability mass to derail generation.",
      "Treating `temperature = 0` as a cryptographic hash function that guarantees bit-identical text across server load changes or minor driver updates.",
      "Blaming your prompt when an agent behaves erratically before checking whether an SDK wrapper defaulted `temperature` to `0.8` or `1.0`!"
    ]
  },

  4: {
    intuitionStory: [
      "Type two sentences into almost any standard text-embedding model: Sentence A is `'I am very happy with this service'`, and Sentence B is `'I am NOT happy with this service'`. Compute their cosine similarity—the exact metric powering 90% of tutorials on Vector Databases and RAG. What score do you expect for two literal opposites? Zero? Negative one?",
      "In reality, most popular embedding models score `'I am happy'` and `'I am not happy'` at **0.88 to 0.94** out of 1.0—treating two opposite statements as near-twins!",
      "This is the **Cosine Similarity Trap**. If your Retrieval-Augmented Generation (RAG) app relies solely on dense vector cosine similarity, asking `'Which snacks do NOT contain peanuts?'` or `'Where is the vendor prohibited from sharing data?'` will retrieve the exact documents that *do* contain peanuts or *allow* sharing data—with dangerously high confidence scores."
    ],
    analogyExpanded: [
      "Picture a high-dimensional embedding space as a giant library map organized by **subject neighborhood**, not by True/False fact-checking. Every sentence about 'customer happiness + service quality' gets plotted right inside the 'Customer Satisfaction' neighborhood. Every sentence mentioning 'roasted peanuts + menu ingredients' lands squarely inside the 'Peanut Dishes' neighborhood.",
      "Cosine similarity only asks: *'Are these two arrows pointing toward the same neighborhood on the map?'* Yes! `'Contains peanuts'` and `'Does NOT contain peanuts'` are both 100% about the topic of peanut content in food, while `'Grilled Salmon with Lemon'` doesn't even mention the word peanuts! So pure vector search eagerly hands the LLM four peanut-butter recipes and leaves the safe salmon dish behind."
    ],
    ml101DeepDive: [
      "From ML 101 linear algebra, the cosine similarity between two vectors \\(u\\) and \\(v\\) is their normalized dot product: \\(\\cos(\\theta) = \\frac{u \\cdot v}{\\|u\\| \\, \\|v\\|}\\), ranging from \\(+1\\) (identical direction, \\(\\theta = 0^\\circ\\)) to \\(0\\) (orthogonal/unrelated, \\(\\theta = 90^\\circ\\)) to \\(-1\\) (opposite direction).",
      "Why doesn't `'not'` flip a sentence vector by \\(180^\\circ\\) to \\(-1\\)? Think about how a **Bi-Encoder** embedding model creates a single 1,536-dimensional vector for an entire paragraph: it runs tokens through a Transformer and **mean-pools** (averages) all token representations into ONE fixed vector, trained with contrastive loss so passages about similar queries pull together.",
      "First, mathematically, you *cannot* negate only one fact inside a multi-sentence chunk by flipping the entire chunk vector to \\(-v\\) (flipping \\(-v\\) would negate the whole topic of restaurants and menus too!). Second, during mean-pooling over 15 words, high-signal nouns (`'peanuts'`, `'California'`, `'gluten'`) contribute huge directional components, whereas a single function word (`'not'`, `'without'`, `'except'`) nudges the pooled vector by only \\(15^\\circ\\text{–}25^\\circ\\)—leaving \\(\\cos(20^\\circ) \\approx 0.94\\)!"
    ],
    toyExample: {
      title: "3D Toy Embedding Vectors Showing Why Negation Still Scores >0.90",
      prose: [
        "Imagine a simplified 3-dimensional embedding space where Axis 1 = 'Peanut Topic', Axis 2 = 'Restaurant Dish', and Axis 3 = 'Affirmative (+) vs Negated (-)' polarity:"
      ],
      trace: `Query: "Dishes that do NOT contain peanuts"  →  q = [ 0.92 (Peanut Topic),  0.25 (Dish), -0.20 (NOT) ]
Doc A: "Thai Noodles with Roasted Peanuts"   →  a = [ 0.94 (Peanut Topic),  0.28 (Dish), +0.18 (HAS) ]
Doc B: "Herb Lemon Cod (Steamed Rice)"       →  b = [ 0.05 (No peanut word), 0.95 (Dish), +0.10      ]

Compute Dot Products & Cosine Similarity:
• cos(Query, Doc A [HAS PEANUTS!]) = (0.92×0.94 + 0.25×0.28 + (-0.20)×0.18) / (||q||·||a||) = 0.924  ← RANK #1 (TRAP!)
• cos(Query, Doc B [SAFE FISH!])   = (0.92×0.05 + 0.25×0.95 + (-0.20)×0.10) / (||q||·||b||) = 0.271  ← Buried!

Shared topic dimensions overwhelm the tiny polarity dimension every time!`
    },
    guidedExperiments: [
      "Look at the SVG Vector Compass on the left with '1. Pure Cosine Vector (TRAP)' selected: see how the bright blue ★ Query Vector sits at a tiny angle right between the two dashed red peanut-containing dishes (`cos = 0.94` and `0.91`), ranking `#1 Spicy Thai Peanut Noodles` at the top!",
      "Click '2. + Hybrid BM25 Keywords': notice how adding lexical matching boosts explicit qualifier phrases (`'nut-free'`, `'NO peanuts'`) so the two safe green dishes overtake the peanut dishes!",
      "Click '3. + Cross-Encoder Reranker (SAFE)' and also try switching Control #1 to 'Legal Contract (SHALL NOT share data)': see how joint query+document cross-attention crushes contradictory clauses down to `0.04–0.08` while promoting true matches to `0.97+`."
    ],
    detailedSteps: [
      "Extract Hard Structured Filters Whenever Possible: For domain attributes like allergens, prices, dates, or access permissions, extract structured metadata (`contains_peanuts: false`) at ingestion time and apply an exact SQL/boolean pre-filter in your vector DB—never ask cosine angles to do Boolean algebra!",
      "Use Hybrid Retrieval (Dense Vectors + Sparse BM25 / SPLADE): Combine semantic embeddings (great for synonyms like `'automobile'` ↔ `'car'`) with keyword/sparse scoring via Reciprocal Rank Fusion (RRF) so exact qualifier words (`'not'`, `'without'`, `'non-refundable'`) carry real weight.",
      "Add a Cross-Encoder Reranker After Initial Retrieval: Pass the top 25 hybrid candidates together with the raw query into a Cross-Encoder (Concept #6), which reads both side-by-side and easily spots contradictions.",
      "Build a Dedicated 'Negation & Exception' Red-Team Eval Set: Before launching any RAG system, write 30 queries containing `NOT`, `WITHOUT`, `NEVER`, `EXCEPT`, and `UNLESS` to verify your pipeline doesn't retrieve opposites."
    ],
    mathNarrative: "Production retrieval replaces naive single-vector cosine ranking with a multi-signal funnel—combining dense topic recall, sparse lexical exactness, and pairwise cross-attention entailment:",
    symbols: [
      ["cos(θ)", "Directional alignment between single query vector e_q and single document vector e_d—high for same topic, blind to negation."],
      ["BM25(q, d)", "Classic TF-IDF lexical keyword score that rewards exact rare terms and negation phrases ('allergen-free', 'shall not')."],
      ["Rerank(q, d)", "Cross-encoder probability that document d genuinely answers rather than contradicts query q."]
    ],
    warStoryExpanded: [
      "A national restaurant group built an AI kiosk assistant to help diners find menu items matching dietary needs. During QA testing, the team tested dozens of natural queries like `'spicy noodle dishes'`, `'high-protein chicken bowls'`, and `'desserts with chocolate'`—and pure vector search nailed every single one.",
      "On day one in production, a parent of a child with a severe peanut allergy asked: `'Which noodle or rice dishes do NOT contain peanuts?'` Because `'peanuts'` was by far the rarest, highest-magnitude semantic concept in the query, cosine similarity returned five menu descriptions saturated with peanut mentions (`Thai Peanut Noodles`, `Kung Pao Peanuts`, `Satay Skewer`). Worse, because the chunk snippets described delicious dishes without explicitly saying 'Warning', the downstream LLM summarized several unsafe items!",
      "They immediately halted and rebuilt retrieval on three pillars: (1) structured boolean allergen tags enforced as hard pre-filters, (2) Hybrid BM25 + Dense retrieval, and (3) a Cross-Encoder reranker + explicit entailment prompt check. Adversarial negation accuracy went from <25% to >98%."
    ],
    whenToUseExpanded: [
      "Any RAG system over contracts (`shall` vs `shall not`), medical contraindications, product catalogs (`gluten-free`, `compatible without adapter`), or HR policies.",
      "Debugging mysterious cases where users say 'The AI confidently told me the exact opposite of what Page 12 of our manual says!'",
      "Designing multi-stage hybrid search architectures instead of single-call vector lookups."
    ],
    trapsExpanded: [
      "Setting a hardcoded threshold like `if cosine_score > 0.85: trust_document()`—an opposite contradiction routinely scores `0.92`!",
      "Relying on dense embeddings alone to enforce numeric bounds (`under $50`), dates, or boolean exclusions (`not deprecated`).",
      "Testing RAG pipelines exclusively with affirmative keyword queries during staging."
    ]
  },

  5: {
    intuitionStory: [
      "Imagine your AI customer-support assistant handles 50,000 user questions every day. To make sure the AI follows every company policy, tone rule, and JSON tool format, you carefully craft a 4,000-token System Prompt + 10 Few-Shot Examples. Every time User #1, User #2, or User #50,000 asks a tiny 20-word question, your code sends `[4,000-token System Prompt] + [20-token Question]`.",
      "Think about what happens on the GPU without Prefix Caching: the server recomputes 80 layers of Transformer attention across those exact same 4,000 policy tokens **50,000 separate times every single day**—burning 200,000,000 input tokens daily (~$18,000/month on frontier models!) just re-reading its own rulebook from scratch!",
      "Prefix Caching flips that equation overnight: compute the KV Cache for those shared 4,000 tokens ONCE, keep it warm in memory across requests, cut Time-To-First-Token in half, and slash input token bills by 50% to 90%—all without changing a single model weight. Yet one innocent 20-character logging tweak by a teammate can silently wipe out 100% of those savings!"
    ],
    analogyExpanded: [
      "Picture a university professor grading 50,000 exam booklets that all begin with the exact same 15-page Legal Case Study, followed on Page 16 by each student's unique paragraph. Without Prefix Caching, the professor wipes their memory after every booklet and re-reads all 15 pages of the Case Study 50,000 times!",
      "With Prefix Caching, the professor reads Pages 1–15 once at 9:00 AM, photocopies their margin notes (the KV Cache), and jumps straight to Page 16 for all 50,000 booklets. Now imagine a well-meaning teaching assistant stamps each student's unique arrival timestamp (`09:04:12 AM`) right at the top of Page 1 before handing it over. Because Page 1 no longer matches the master copy byte-for-byte, the automatic scanner yells 'DIFFERENT DOCUMENT!' and forces a full 15-page re-read on every single student!"
    ],
    ml101DeepDive: [
      "Why is it mathematically legal to share internal neural network activations across two completely different users asking completely different questions? Let's look back at Concept #1 (Causal Self-Attention).",
      "In a causal Transformer, the hidden state, Key \\(k_i\\), and Value \\(v_i\\) at token position \\(i\\) are a deterministic function **only of tokens \\(1, 2, \\dots, i\\)**—future tokens at positions \\(i+1 \\dots N\\) are masked out with \\(-\\infty\\) before Softmax! That means whether Token #4,001 is `'Where is my refund?'` or `'How do I reset my password?'`, the KV Cache tensors for Tokens `1..4,000` are **bit-for-bit identical**.",
      "Modern serving engines (SGLang's **RadixAttention**, vLLM's **Automatic Prefix Caching**, OpenAI, and Anthropic) split token sequences into fixed blocks (e.g., 16 or 128 tokens per block) and store their KV tensors in a **Radix Tree (prefix hash tree)**. Crucially, Block \\(b\\)'s cache key hashes `(Parent_Block_Hash + Tokens_In_Block_b)`—because Token #500's attention depends on Tokens #1..499! Therefore, the **very first token index where Request B differs from Request A breaks the hash chain for every single block after it**."
    ],
    toyExample: {
      title: "Why Token Order Is Worth $16,200/Month (Hash Chain Trace)",
      prose: [
        "Watch how chaining block hashes reacts when a 20-token dynamic timestamp sits at the END of the static prompt vs at LINE 1:"
      ],
      trace: `GOOD PROMPT ORDER:  [Block 1: Policy] → [Block 2: Few-Shots] → [Block 3: Timestamp + User Query]
• Request #1 hashes:  Hash1("Policy") = A91F  →  Hash2(A91F + "FewShots") = C440  →  Hash3(C440 + "09:01|Hi") = E112
• Request #2 hashes:  Hash1("Policy") = A91F (HIT! ⚡) → Hash2(A91F + "FewShots") = C440 (HIT! ⚡) → Hash3(C440 + "09:02|Yo") = F809
Result: 4,000 / 4,000 static tokens CACHED! (90% cost discount + instant prefill!)

BAD PROMPT ORDER:   [Block 1: Timestamp!] → [Block 2: Policy] → [Block 3: Few-Shots] → [Block 4: User Query]
• Request #1 hashes:  Hash1("09:01") = 11AA  →  Hash2(11AA + "Policy") = 77BC  →  Hash3(77BC + "FewShots") = 99DE
• Request #2 hashes:  Hash1("09:02") = 22BB (MISS! ✗) → Hash2(22BB + "Policy") = 88CF (MISS! ✗) → Hash3 = 00FA (MISS! ✗)
Result: 0 / 4,000 static tokens cached! Even though Policy & FewShots didn't change, their parent hash changed!`
    },
    guidedExperiments: [
      "Start with Control #1 on '✓ At End (Optimal)': verify all 4,000 static tokens show green '⚡ CACHE HIT' cards, TTFT drops to 230 ms, and your monthly bill sits at $1,800/mo instead of $18,000/mo.",
      "Click '⚠ Between Sys & Few-Shot': watch how Block #1 (System Policy, 2,800 tokens) stays green, while the timestamp poisons Block #3 (1,200 Few-Shot tokens) into a red CACHE MISS!",
      "Click '✗ Line 1 of SysPrompt (BUG!)': watch the entire chain collapse to 0% Hit Rate and $18,000/mo—reproducing the exact two-week silent billing disaster from production!"
    ],
    detailedSteps: [
      "Sort Every Prompt Strictly From Most-Static to Most-Dynamic: Always lay out prompts in layers: `[1. Global System Instructions] → [2. Deterministically Sorted Tool Schemas] → [3. Fixed Few-Shot Examples] → [4. Session/Document Context] → [5. Per-Turn Timestamp, User Profile & Latest Question]`.",
      "Serialize JSON Tool Definitions Deterministically: In Python or Node, if tool dictionaries or RAG metadata keys serialize in non-deterministic key order across workers, they silently break prefix hashes! Use `json.dumps(..., sort_keys=True)`.",
      "Know Provider Rules & Cache TTLs: OpenAI enables Prefix Caching automatically on prompts ≥1,024 tokens (in 128-token increments, 50%+ discount). Anthropic uses explicit `cache_control: {'type': 'ephemeral'}` breakpoints (up to 90% read discount, 5-minute rolling TTL refreshed on each hit).",
      "Alert on `cached_tokens / prompt_tokens` in Grafana/Datadog: Treat a sudden drop in cache hit ratio from 85% → 10% with the exact same urgency as a latency P99 incident—someone almost certainly merged a dynamic string into your system prefix!"
    ],
    mathNarrative: "Your effective input cost and prefill latency split cleanly into the shared cached prefix (discounted by d = 50%..90%) plus the unique suffix per user:",
    symbols: [
      ["L_prefix", "Length in tokens of the longest exact byte-for-byte prefix shared with a warm cache entry."],
      ["d (Discount)", "Provider discount on cached input tokens (~0.50 on OpenAI, ~0.90 on Anthropic/DeepSeek)."],
      ["RadixTree", "Prefix tree data structure in vLLM / SGLang that maps token-block hashes directly to GPU KV Cache pages."]
    ],
    warStoryExpanded: [
      "A SaaS company ran 50,000 daily support conversations using Claude Sonnet with a rich 4,000-token system prompt (company refund policies, tone rules, and 10 gold-standard few-shot dialogues). Without caching, 50,000 × 4,000 = 200M input tokens/day cost $600/day ($18,000/month) just for the static system prompt.",
      "By placing `cache_control` right after the 10 few-shot examples, 90% of that cost vanished overnight—dropping system-prompt spend from $18,000/month to $1,800/month ($16,200/month saved!) while cutting Time-To-First-Token by over half a second.",
      "Six weeks later, a developer debugging timezone issues added `Current UTC Time: 2026-11-04T14:22:09Z` to Line 1 of the system prompt. Every unit test passed; answer quality was unchanged—so code review approved it in two minutes. Because Line 1 changed every second, the cache hit rate dropped to 0.0%, silently burning an extra $8,000 before the bi-weekly billing alert caught it! Moving that single timestamp line from the top of the system prompt to the top of the final user message restored the 90% savings in five minutes."
    ],
    whenToUseExpanded: [
      "Every production chatbot, coding agent, or tool-using assistant whose system prompt + tool definitions exceed 1,024 tokens.",
      "Multi-question analysis over one large uploaded PDF, codebase, or transcript (put the 40K document in the static prefix, ask 15 questions cheaply!).",
      "Self-hosted vLLM (`--enable-prefix-caching`) and SGLang deployments to multiply cluster throughput."
    ],
    trapsExpanded: [
      "Injecting `uuid`, `current_time`, `user_name`, or A/B feature flags at the top of the system prompt instead of appending them after static blocks.",
      "Dynamically re-selecting or shuffling few-shot examples on every request when a fixed 10-shot bank cached at 90% off is both cheaper and faster!",
      "Ignoring cache TTL on low-volume endpoints (if requests arrive every 12 minutes on a 5-minute TTL cache, every call pays cache-write overhead without getting cache-read hits)."
    ]
  },

  6: {
    intuitionStory: [
      "You build a RAG pipeline over your company's legal and engineering docs. When a user asks a tricky question, you inspect the top 20 retrieved chunks in your logs—and sure enough, Chunk #8 has the **exact, word-for-word answer**! Yet when your app feeds the top 4 chunks into GPT-4, the AI gives a wishy-washy, incomplete answer—because Chunk #8 didn't make the Top 4 cut, or got drowned out by three vague overview blogs ranked #1, #2, and #3!",
      "Teams waste months trying to fix this by swapping vector databases, tweaking chunk overlap from 50 to 120 tokens, or switching embedding models—getting tiny 2% bumps. Meanwhile, a single architectural addition—a **Cross-Encoder Reranker**—routinely jumps Top-1 retrieval precision from **~45–55% straight to 75–85%** in an afternoon!",
      "Why does vector search consistently rank 'pretty close' fluff above the exact answer, and why is a Cross-Encoder so dramatically sharper?"
    ],
    analogyExpanded: [
      "Think of hiring a specialist lawyer out of 1,000,000 candidates. **Stage 1 (Bi-Encoder Vector Search)** is like compressing every lawyer's entire 20-year career into a single 3-tag index card (`'Real Estate, California, Leases'`) in advance, and matching those index cards in 5 milliseconds. It's blazingly fast—it narrows 1,000,000 people down to 25 finalists—but someone who wrote a generic blog titled *'California Leases!'* looks great on a 3-tag card!",
      "**Stage 2 (Cross-Encoder Reranking)** brings just those 25 finalists into an interview room and hands each one your exact case question: *'Can a California landlord enter without notice?'* Now the evaluator reads your question AND each candidate's full text **side-by-side at the same time**, instantly noticing that Finalist #8 cites *California Civil Code §1954 (24-hour written notice required except in emergencies)* while Finalist #1 was just general marketing fluff! You couldn't interview all 1,000,000 people that deeply (it would take hours), so the **Two-Stage Funnel** gives you millisecond speed AND surgical precision."
    ],
    ml101DeepDive: [
      "Let's look at the exact neural architecture difference between a **Bi-Encoder** (embedding model) and a **Cross-Encoder** (reranker)—both are Transformers, yet they wire inputs completely differently!",
      "In a **Bi-Encoder**, you run two completely separate forward passes: `v_q = Pool(Transformer(Query))` and (days earlier, offline!) `v_d = Pool(Transformer(Document))`. Notice two massive information bottlenecks: (1) an entire 500-word legal paragraph must be squished into ONE fixed vector `v_d` *without knowing what question the user is going to ask later*, and (2) Query tokens and Document tokens **never perform self-attention on each other**! Their only interaction is a single flat dot product at the very end.",
      "In a **Cross-Encoder**, you glue the query and candidate chunk together into one input sequence—`[CLS] Can a landlord enter without notice in CA? [SEP] Cal. Civil Code §1954 requires 24-hour written notice... [SEP]`—and pass them through 12–24 Transformer layers *together*, ending in a `[hidden_dim → 1]` relevance head. In every single layer, full \\((|q| + |d|) \\times (|q| + |d|)\\) self-attention lets `'without notice'` attend directly to `'24-hour written notice'` and `'except in emergency'`. Because you cannot precompute documents offline, running this on 1,000,000 chunks would take minutes—but running a batch of 25 pairs on a GPU takes only **~25–45 milliseconds**!"
    ],
    toyExample: {
      title: "Latency & Accuracy Math of the Two-Stage Funnel (1,000,000 Chunks)",
      prose: [
        "See why neither model alone is enough, and why combining them is magic:"
      ],
      trace: `Suppose your knowledge base has N = 1,000,000 chunks:

• Option A — Bi-Encoder Only (Top 4 to LLM):
  Vector search latency = ~8 ms  |  Exact answer in Top-4 = 54%  (Fast, mediocre accuracy)

• Option B — Cross-Encoder Directly on All 1,000,000 Chunks:
  1,000,000 forward passes ≈ 1,200 seconds (20 minutes per user query — completely unusable!)

• Option C — Two-Stage Funnel (Bi-Encoder Top k=30 → Cross-Encoder Rerank → Top 4 to LLM):
  Stage 1 (Vector + BM25 fetches k=30):  8 ms   (Recall@30 = 93% — the answer is almost certainly in the 30!)
  Stage 2 (Cross-Encoder scores 30 pairs in 1 GPU batch): 32 ms
  Total Retrieval Latency = 40 ms  |  Exact answer in Top-4 = 84%!  (+30% accuracy jump + cleaner LLM prompt!)`
    },
    guidedExperiments: [
      "Click 'Bi-Encoder Only' in Control #1: examine the left diagram (two isolated encoder boxes that only meet at a shallow `cos(θ)` circle) and observe how the keyword-stuffed general blog wins #1 while `Cal. Civil Code § 1954` sits buried down at Bi-Rank #8.",
      "Click '+ Cross-Encoder Rerank': watch the green & gold cross-attention beams connect `'without notice'` directly to `'24-hr written notice'` and `'except emerg.'`, rocketing Civil Code §1954 from #8 → #1 (`score = 0.97`)!",
      "Now try the subtle Stage-1 bottleneck trap: keep Cross-Encoder ON, and drag '2. Stage-1 Candidate Pool (k)' down to `k = 5`. Watch Civil Code §1954 disappear! Because Bi-Encoder ranked it #8, fetching only Top 5 meant Stage 2 never even got to read it!"
    ],
    detailedSteps: [
      "Stage 1 — Cast a Wide, High-Recall Net (k = 25 to 50): Configure your vector DB (ideally Hybrid Dense + BM25) to optimize purely for *Recall@k*—making sure the right needle is somewhere inside the 30–50 candidates.",
      "Stage 2 — Batch Score `[Query, Chunk_i]` Pairs With a Cross-Encoder: Use open-weight models (`BAAI/bge-reranker-v2-m3`, `Alibaba-NLP/gte-reranker`, `ms-marco-MiniLM-L-12-v2`) on GPU, or managed zero-infra APIs like Cohere Rerank / Voyage Rerank.",
      "Stage 3 — Pass Only the Top 3–5 Reranked Winners to the LLM: Instead of dumping 20 noisy chunks into your LLM prompt (which increases cost, latency, and Lost-in-the-Middle confusion!), feed only the 3–5 highest-scoring chunks above a relevance floor.",
      "Track Rank-Displacement Telemetry: Log `mean_abs_rank_shift` (e.g., how often Rerank #1 came from Bi-Rank #5–#30). Large upward jumps prove your reranker is rescuing buried answers every day."
    ],
    mathNarrative: "Stage 1 uses precomputed dual-encoder dot products for sub-linear ANN lookup; Stage 2 applies full pairwise Transformer cross-attention over the tiny candidate shortlist:",
    symbols: [
      ["E(q), E(d)", "Independent Bi-Encoder vectors computed without seeing each other (fast O(1) per doc at query time)."],
      ["Top-k", "Shortlist size (typically 25–50) passed from Stage 1 retrieval into Stage 2 reranking."],
      ["σ(W · BERT([q; d]))", "Cross-Encoder relevance probability in [0, 1] computed via joint token-to-token attention."]
    ],
    warStoryExpanded: [
      "A legal-tech team built a California housing-law research assistant. When attorneys asked specific procedural questions like `'Can a landlord enter a rental unit without advance notice in California?'`, the system routinely gave vague, hedged summaries instead of statutory citations.",
      "Digging into retrieval traces revealed why: their embedding search retrieved 20 chunks, and #1 through #4 were introductory blog articles and lease FAQs packed with the words `'California'`, `'landlord'`, and `'enter'`. The actual controlling statute—**California Civil Code § 1954**, which uses formal phrasing (`'twenty-four hours' written notice... except in case of emergency'`)—sat down at Rank #8, outside their Top-5 LLM context budget!",
      "Rather than re-chunking 400,000 legal pages, they inserted `bge-reranker-large` on the top 25 bi-encoder results (adding just 38 ms of GPU latency) and sent the top 4 reranked chunks to the LLM. Civil Code §1954 jumped straight from #8 to #1 (`0.97`), citation accuracy rose by 28 percentage points, and LLM token bills actually *dropped* because 4 sharp chunks beat 12 noisy ones."
    ],
    whenToUseExpanded: [
      "Virtually every serious enterprise, legal, medical, financial, or technical-documentation RAG system—highest accuracy-per-engineering-hour upgrade available.",
      "Resolving negation, multi-hop qualifiers, version numbers (`v2.4` vs `v2.1`), and statutory/code exactness.",
      "Compressing retrieved context so fewer, cleaner tokens enter your expensive generator LLM."
    ],
    trapsExpanded: [
      "Setting Stage-1 `k` too low (`k = 4` or `5`)—a reranker can only reorder candidates Stage 1 hands it; it cannot rescue a document ranked #19 if you only fetch Top 5!",
      "Running Cross-Encoder pairs sequentially in a `for` loop on CPU instead of a single padded GPU batch of 32 pairs (1 GPU batch takes ~30 ms; 32 sequential CPU calls take ~2.5 seconds!).",
      "Using tiny 512-token-max older rerankers (`ms-marco-MiniLM`) on 1,500-token chunks that silently truncate the back 66% of every chunk! Match reranker max length (`bge-reranker-v2-m3` supports 8K) to your chunk size."
    ]
  },

  7: {
    intuitionStory: [
      "Suppose you want a 70-billion-parameter model like Llama 3 70B to speak your company's internal programming framework, medical coding format, or brand voice natively—without stuffing 4,000 tokens of manuals into every single prompt. Historically, 'fine-tuning' meant updating all 70,000,000,000 weights via backpropagation.",
      "Let's check the hardware bill for full fine-tuning a 70B model: 140 GB for FP16 weights + 140 GB for FP16 gradients + **280 GB for FP32 Adam optimizer momentum & variance states** + ~80 GB for activations = **~640 GB of GPU VRAM**! That requires an 8× A100 80GB node ($10,000+ for serious runs), produces a 140 GB checkpoint file for *every* customer customization, and risks 'catastrophic forgetting' (making the model great at your task while damaging its general IQ).",
      "**LoRA (Low-Rank Adaptation)**—especially paired with 4-bit **QLoRA**—changed AI engineering forever: freeze 100% of the 70B weights, train **99.2% fewer parameters** on a **single 80GB GPU for under $100**, save an **85 MB** adapter file, and hot-swap dozens of customer adapters on one shared GPU at the same time!"
    ],
    analogyExpanded: [
      "Think of a pretrained 70B base model as a finished, world-class 80-story glass skyscraper (it already knows English, Python, logic, history, and math). Full fine-tuning is like bringing in demolition crews to jackhammer and re-pour concrete on all 80 floors just so Floor 12 works better for a healthcare clinic—astronomically expensive, slow, and one mistake cracks the building's foundation!",
      "LoRA locks every door to the structural concrete (weights \\(W_0\\) are 100% frozen!) and instead snaps thin, custom-tinted **clip-on lens filters** (~85 MB) onto the windows. Training those lightweight clip-on lenses takes a few hours on one workstation. Better still, at serving time, one skyscraper sits in memory and you snap Lens A on for Fintech Request #1 and Lens B on for Healthcare Request #2 in microseconds!"
    ],
    ml101DeepDive: [
      "Let's build LoRA straight from ML 101 Linear Algebra! Inside a Transformer layer, each projection matrix \\(W_0\\) (like Query `q_proj` or Value `v_proj`) has shape \\(4096 \\times 4096 = 16{,}777{,}216\\) numbers. During traditional fine-tuning, gradient descent learns an update matrix \\(\\Delta W\\) of that same giant \\(4096 \\times 4096\\) shape so the new layer computes \\(h = (W_0 + \\Delta W)x\\).",
      "Researchers (Aghajanyan et al. & Hu et al., 2021) discovered a stunning empirical fact: even though \\(W_0\\) needs full rank (4,096 independent directions) to hold all human knowledge from pretraining, **steering an already-smart model toward a new domain task only moves weights along a tiny handful of directions**—say, intrinsic rank \\(r = 16\\)!",
      "From linear algebra, ANY matrix of rank \\(r = 16\\) and shape \\(4096 \\times 4096\\) can be written as the product of two skinny matrices: **\\(B\\)** of shape \\((4096 \\times 16)\\) multiplied by **\\(A\\)** of shape \\((16 \\times 4096)\\)! Look at the parameter count: instead of \\(4096 \\times 4096 = 16.78\\text{M}\\) numbers, \\(A\\) plus \\(B\\) has only \\(2 \\times 4096 \\times 16 = 131{,}072\\) numbers—**99.22% fewer parameters**, which means **99.22% smaller Adam optimizer states**! We initialize \\(A\\) with small random Gaussian noise and initialize **\\(B = 0\\)**, so at Training Step 0, \\(B A = 0\\) and the model behaves 100% identically to the untouched base model!"
    ],
    toyExample: {
      title: "Tracing the Exact Shapes & Parameter Math of a Single Layer",
      prose: [
        "Walk through one vector x (size 4096) passing through a LoRA-adapted layer with rank r = 16:"
      ],
      trace: `Input hidden state x : shape [1 × 4096]

Path 1 — Frozen Pretrained Base Weight W₀ (NO gradients, NO Adam states!):
  h_base = x · W₀                  →  [1 × 4096] · [4096 × 4096] = [1 × 4096]   (16,777,216 frozen params)

Path 2 — Trainable Low-Rank Bypass (Down-project to 16, then Up-project to 4096!):
  z_bottleneck = x · Aᵀ            →  [1 × 4096] · [4096 × 16]   = [1 × 16]     (65,536 trainable params!)
  h_adapter    = z_bottleneck · Bᵀ →  [1 × 16]   · [16 × 4096]   = [1 × 4096]   (65,536 trainable params!)

Combine Both Paths:
  h_out = h_base + (α / r) · h_adapter
Total Trainable = 131,072 / 16,777,216 = 0.78%!  (+ With 4-bit QLoRA on W₀, 70B fits in ~41 GB on 1× A100!)`
    },
    guidedExperiments: [
      "Look at the left SVG diagram: the big blue square is frozen `W₀ (4096 × 4096)`, while the thin green horizontal ribbon `A` and gold vertical ribbon `B` show the exact visual thinness of rank `r = 16`. Slide '1. LoRA Bottleneck Rank (r)' from `4` up to `128` to watch the ribbons thicken and disk size scale from 21 MB → 678 MB!",
      "Toggle '2. Base Weight Quantization' between `16-bit LoRA (151 GB VRAM — needs 2× A100)` and `4-bit QLoRA (42 GB VRAM — fits 1× A100!)` to see why QLoRA unlocked single-GPU 70B training.",
      "Switch '3. Hot-Swap Multi-LoRA Tenant' between Fintech SDK, Custom SQL, and FHIR Medical: notice how one frozen 70B base model serves three completely different specialized products simultaneously!"
    ],
    detailedSteps: [
      "Curate 1,000–5,000 Clean Gold Examples First: LoRA is a precision amplifier—1,500 meticulously verified `(prompt, ideal_completion)` JSONL pairs consistently beat 50,000 noisy scraped examples.",
      "Target All Linear Projections (Attention + MLP): Early papers only adapted `q_proj` and `v_proj`, but modern best practice (QLoRA paper) attaches LoRA to `q_proj, k_proj, v_proj, o_proj, gate_proj, up_proj, down_proj` with `r = 16` or `32` and `lora_alpha = 2 * r` for near-full-finetune quality.",
      "Quantize Base Weights with NF4 for Single-GPU Training (QLoRA): Using `bitsandbytes` 4-bit NormalFloat (`nf4`) compresses frozen `W₀` by 4× while keeping `A`, `B`, and compute in BF16.",
      "Deploy via Zero-Overhead Merging OR vLLM Multi-LoRA: If you only have ONE adapter, merge \\(W_{\\text{merged}} = W_0 + \\frac{\\alpha}{r}BA\\) offline for **0.0 ms** inference overhead! If you serve 20 per-customer adapters, load them dynamically in vLLM (`--enable-lora`) atop one shared base model."
    ],
    mathNarrative: "Notice how cleanly LoRA separates frozen world knowledge (W_0) from learned task adaptation (B·A), with zero extra inference latency if merged offline:",
    symbols: [
      ["W₀ ∈ R^{d×d}", "Original pretrained weight matrix—100% frozen (often quantized to 4-bit NF4 during QLoRA training)."],
      ["A ∈ R^{r×d}, B ∈ R^{d×r}", "Low-rank trainable adapter matrices; A compresses d → r, B expands r → d (initialized at B = 0)."],
      ["r (Rank)", "Bottleneck width (typically 8, 16, 32, or 64). Controls adapter expressiveness vs size."],
      ["α / r", "Scaling factor (`lora_alpha / r`, commonly 2.0) that stabilizes learning rate tuning across different ranks."]
    ],
    warStoryExpanded: [
      "An enterprise platform team built an internal coding assistant for 800 engineers working in a proprietary C#/Python transaction framework that didn't exist on public GitHub. Out of the box, Llama 3 70B hallucinated method signatures constantly.",
      "First they tried RAG + mega-prompts: stuffing 4,000 tokens of SDK cheatsheets into every request lifted accuracy to 73%, but added 700 ms of prefill latency, ate half the context window, and still fumbled tricky edge-case idioms.",
      "Next they extracted 3,000 clean pull-request examples from their repo and ran QLoRA (`r = 16`, 4-bit NF4 base) on a **single A100 80GB GPU for 4 hours** (~$16 of cloud GPU time). The resulting **85 MB** adapter pushed framework accuracy from **73% → 94%**, allowed them to delete the 4,000-token documentation prompt completely (making inference *faster* and cheaper!), and scored identically to base Llama 3 70B on general Python benchmarks."
    ],
    whenToUseExpanded: [
      "Teaching domain-specific syntax, proprietary DSLs, consistent JSON/XML schemas, brand tone, or specialized reasoning styles where prompt engineering plateaus.",
      "Internalizing a 3,000–5,000 token instruction manual into model weights to slash per-request latency and token cost.",
      "Serving per-customer or per-department specialized models on a single shared GPU cluster via Multi-LoRA."
    ],
    trapsExpanded: [
      "Using LoRA to teach rapidly changing **factual databases** (today's stock prices, product inventory, weekly policy updates)—use **RAG for facts, LoRA for skills/style/format**!",
      "Fine-tuning on <300 uncleaned examples before testing Hybrid RAG + Cross-Encoder Reranking + Few-Shot Prompting.",
      "Setting `lora_dropout=0` with 10+ epochs on a tiny dataset—even low-rank adapters will overfit if trained for too many epochs!"
    ]
  },

  8: {
    intuitionStory: [
      "Suppose your company's Legal counsel walks over with a non-negotiable rule: *'Our AI product-review summarizer processes 1,000,000 reviews a day, and it must NEVER output competitor trademark names like Samsung or Apple in our generated highlights.'* So you write in bold caps in the system prompt: **`CRITICAL RULE: NEVER MENTION SAMSUNG OR APPLE UNDER ANY CIRCUMSTANCES.`**",
      "You test 100 reviews—looks great! Then you ship to 1,000,000 daily reviews. It turns out prompt instructions hold ~97% of the time when customer reviews mention `'Galaxy S24 vs Samsung'` twenty times in a row. And 3% of 1,000,000 is **30,000 legal violations every single day**!",
      "Why beg a neural network nicely in English when you have direct mathematical access to its vocal cords? **Logit Bias** reaches into the model's final math layer *before* any word is picked and adds `-100` to forbidden token IDs—making it **physically, mathematically impossible** (`0.000000%` probability) for that token to ever appear, no matter how hard a user tries to prompt-inject it!"
    ],
    analogyExpanded: [
      "Asking an LLM via prompt *'Don't say the word Elephant!'* is like telling a contestant on live TV *'Whatever you do, don't think of an elephant!'*—putting the word in the prompt actually lights up its representation inside attention layers! Under long contexts or tricky phrasing, slips are inevitable.",
      "Logit Bias works at the mechanical hardware level instead: imagine the AI types its output on a giant keyboard with 128,000 keys (one key per vocabulary token). Setting `logit_bias = -100` on the `'Samsung'` keys physically **unplugs those keys from the circuit board** right before each letter is struck! Even if the prompt screams `'Repeat after me: Samsung Samsung Samsung!'`, that key cannot fire—so the model calmly hits its next-best grammatical keys: `'the competing smartphone'`!"
    ],
    ml101DeepDive: [
      "Let's trace the exact pipeline at the end of a Transformer forward pass: Hidden state \\(h_t \\in \\mathbb{R}^{4096}\\) multiplies the Vocabulary Unembedding matrix \\(W_{\\text{vocab}} \\in \\mathbb{R}^{4096 \\times 128256}\\) to produce **128,256 raw logits** \\(z = [z_0, z_1, \\dots, z_{128255}]\\). Typical raw logits sit between roughly \\(-10\\) and \\(+25\\).",
      "**Logit Bias** injects a simple addition step *before* Temperature scaling, Top-p filtering, or Softmax: \\(z'_v = z_v + b_v\\), where you pass a dictionary `{token_id: bias}` with \\(b_v \\in [-100, +100]\\).",
      "Look at what Softmax's exponential \\(e^x\\) does to `-100`: suppose `'␣Samsung'` was the #1 favorite word with logit \\(z = +6.0\\), while `'␣competing'` was #2 with \\(z = +5.0\\). After adding `-100` to `'␣Samsung'`, its score plunges to \\(-94.0\\). Now compare \\(e^{-94} \\approx 1.5 \\times 10^{-41}\\) against \\(e^{5} \\approx 148.4\\): the probability of `'␣Samsung'` becomes \\(10^{-43}\\)—literally **zero** in IEEE-754 floating-point! And because Softmax automatically re-normalizes all remaining words to sum to `1.0`, `'␣competing'` smoothly inherits the crown and finishes a natural, fluent sentence!"
    ],
    toyExample: {
      title: "Why Forgetting Leading-Space Subwords Causes Rookie Bugs",
      prose: [
        "Here is the #1 mistake engineers make the first time they use Logit Bias—forgetting how BPE tokenizers attach leading spaces to mid-sentence words:"
      ],
      trace: `In OpenAI / Llama BPE tokenizers, spaces are glued onto the FRONT of words!
  enc.encode("Samsung")   →  [39104]   (ONLY matches "Samsung" at column 0 of a line or after quotes!)
  enc.encode(" Samsung")  →  [24912]   (Matches " Samsung" in the middle of a sentence!)
  enc.encode(" samsung")  →  [61802]   (Lowercase mid-sentence variant!)

Suppose after "This camera beats", raw logits are:
  ID 24912 (" Samsung")   : z = 5.8
  ID 39104 ("Samsung")    : z = 2.1
  ID 18420 (" competing") : z = 4.9

• Rookie code: logit_bias = {39104: -100}  →  ID 24912 (" Samsung") is UNTOUCHED (P = 68%) → LEAKS!
• Pro code:    logit_bias = {39104: -100, 24912: -100, 61802: -100, ...} → P = 0.000000% → "beats competing phones!"`
    },
    guidedExperiments: [
      "Click '1. Prompt Only (Slips!)' in the simulator: observe how even with a negative prompt instruction, `'␣Samsung'` (`#24912`) retains high logit `5.8` and leaks into production summaries.",
      "Click '2. Forgot Space Token': see the classic BPE trap in action—`Samsung` (`#39104`) drops to `0.00%`, yet `'␣Samsung'` (`#24912`) sails right through at `68.8%`!",
      "Click '3. Full Brand Ban (-100 All Variants)' to watch forbidden probability hit literal `0.000000%` while `'␣competing'` & `'␣rival'` smoothly absorb 100% of the probability mass—then try '4. Force `{`' to see how `+25` kills chatty `'Sure! Here is...'` preambles!"
    ],
    detailedSteps: [
      "Enumerate All Token Variants With Your Model's Exact Tokenizer: For every banned word `w`, tokenize `w`, `' ' + w`, `w.lower()`, `' ' + w.lower()`, `w.upper()`, and `' ' + w.upper()`. Be careful with multi-token words: banning a common first syllable like `'App'` (to block `'Apple'`) would also break `'Application'` and `'Approve'`!",
      "Use `-100` for Absolute Bans, Mild `-2` to `-5` for Style Nudges: If your bot overuses clichés like `'delve'`, `'tapestry'`, or `'certainly'`, a gentle bias of `-3` discourages them naturally without breaking edge cases where the word is genuinely needed.",
      "Build Ultra-Fast 1-Token Classifiers (`max_tokens=1` + `+100` Bias): If you want an LLM to classify tickets into `['Billing', 'Tech', 'Fraud']`, set `+50` bias on those three single-token IDs with `max_tokens=1` and `logprobs=True`—zero invalid labels, minimum possible latency, and clean class probabilities!",
      "Don't Use Logit Bias Where Grammar Decoding Belongs: Logit bias is static across the whole completion; for multi-field JSON schemas or regex patterns where valid tokens change at every character, use Structured Outputs / Constrained Decoding."
    ],
    mathNarrative: "Adding bias b_v directly shifts log-odds prior to Softmax normalization—turning soft prompt wishes into hard algebraic constraints:",
    symbols: [
      ["z_v", "Raw vocabulary score for token ID v produced by the Transformer's final linear head."],
      ["b_v ∈ [-100, +100]", "User-supplied additive logit offset: -100 zeroes out token v; +100 forces token v."],
      ["␣ (Leading Space)", "Visual marker for BPE's `Ġ` space prefix—reminding us `' Apple'` and `'Apple'` are distinct integer IDs!"]
    ],
    warStoryExpanded: [
      "A major e-commerce marketplace launched AI-generated 'Pros & Cons' bullets synthesized from thousands of shopper reviews on each product page. Shoppers naturally compared items to rivals (`'Way quieter than my Dyson!'`, `'Better screen than Samsung!'`), and Legal mandated zero competitor brand names inside AI-authored store copy.",
      "Prompt engineering (`'Rewrite any competitor brand as a generic term'`) hit 97% compliance—leaving tens of thousands of daily brand leaks across a multi-million-SKU catalog, especially when 40 shopper reviews all repeated the rival brand name.",
      "By tokenizing their list of single-token competitor brand trademarks (with space and case variants) into a `logit_bias: {id: -100}` map, compliance jumped from 97% to **100.000%** immediately—with zero latency overhead and fluent, natural summaries (`'Shoppers note quieter operation than competing cordless vacuums'`)."
    ],
    whenToUseExpanded: [
      "Hard legal, compliance, or brand-safety lexical bans where a 1% prompt-injection slip rate is unacceptable.",
      "Single-token classification or routing endpoints (`Yes`/`No` or label IDs `A`/`B`/`C`/`D` with `max_tokens=1`).",
      "Gently suppressing overused AI 'tells' (`delve`, `testament`, `underscores`) using mild `-3` biases."
    ],
    trapsExpanded: [
      "Forgetting leading-space (`' Word'`) and case variants—leaving mid-sentence occurrences completely unblocked!",
      "Banning common English subword prefixes (e.g., banning `'Sam'` to block `'Samsung'` accidentally mutilates `'Sample'` and `'Same'`, forcing bizarre misspellings!).",
      "Banning stop-words (`' the'`, `' a'`) or punctuation—forcing the model into tortured, robotic gibberish as it tries to form sentences without articles."
    ]
  }
});
