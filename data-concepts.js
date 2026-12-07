// Rich pedagogical dataset for all 16 AI Genius Concepts + Architecture Map + Diagnostic Quiz
window.CONCEPTS_DATA = [
  {
    id: 1,
    level: "L1",
    levelTitle: "Starter",
    title: "KV Cache",
    tagline: "Why the first token is slow, and all following tokens stream fast",
    levers: ["Latency (TTFT vs ITL)", "VRAM Capacity", "Serving Concurrency"],
    mlBridge: "In ML 101, matrix multiplication is stateless: if you feed X into a layer, it computes XW from scratch. In causal self-attention, token t never changes past tokens 1..(t-1)—meaning their Key (K = XW_K) and Value (V = XW_V) projections are mathematically identical on every future step!",
    analogy: "Imagine reading a 300-page mystery novel to write one sentence at the end. Without KV Cache, you re-read all 300 pages from Page 1 before writing every single word. With KV Cache, you take margin notes (Keys & Values) once while reading the prompt (slow first pause), then just glance at your notes for each new word (fast streaming).",
    mathSummary: "Uncached generation recomputes all past K, V at every step t (total O(T^3) work across T tokens). Caching stores K_{1..t-1}, V_{1..t-1} in GPU HBM so step t only computes q_t, k_t, v_t in O(t).",
    formula: "Step t:  q_t = x_t W_Q,   K_t = concat(K_cache, x_t W_K)\nVRAM/tok = 2 (K&V) × n_layers × n_kv_heads × d_head × bytes",
    simTitle: "Interactive Prefill/Decode Matrix Animator & GPU Capacity Calculator",
    simSubtitle: "Step through token generation with KV Cache OFF vs ON, then test how 4K → 16K context slashes concurrent users on 4× A100 GPUs.",
    howItWorks: [
      "Phase 1 — Prefill (Time-To-First-Token pause): The GPU processes all P prompt tokens in parallel, computing K and V tensors across all L transformer layers and saving them into GPU VRAM.",
      "Phase 2 — Autoregressive Decode (Fast streaming): For token P+1, the model only feeds the single newest token [1 × d] through W_Q, W_K, W_V, appends the new (k, v) row to the cache, and takes the dot product q_new · K_cached^T.",
      "Linear VRAM Growth: Every additional token in a conversation appends another slice across every layer. Longer chats = linearly larger KV Cache per active user.",
      "Serving Bottleneck (PagedAttention & FP8): Frameworks like vLLM split KV Cache into non-contiguous memory pages (like OS virtual memory) to eliminate fragmentation, and quantize KV tensors from FP16 (2 bytes) to FP8 (1 byte) to double user capacity."
    ],
    warStory: "Serving Llama 3 70B on 4× A100 80GB GPUs (320 GB total VRAM): Model weights take ~140 GB, leaving ~180 GB for KV Cache. At 4K context (~1.2 GB cache/user), you serve 150 concurrent users. A customer asks for 16K context: KV Cache jumps 4× to ~4.8 GB/user—dropping capacity to just 37 concurrent users! Same model, same GPUs, 75% capacity lost purely from context window configuration.",
    whenToUse: [
      "Tuning max_tokens and max_model_len on self-hosted vLLM / TGI / SGLang clusters",
      "Capacity planning GPU VRAM for multi-user chat or long-context agents",
      "Enabling FP8 KV Cache quantization when GPU memory hits OOM before compute saturates"
    ],
    whenNotOrTrap: [
      "Setting max_seq_len to 128K 'just in case' when 99% of requests use <4K tokens",
      "Forgetting that multi-turn chat histories re-grow KV Cache on every turn",
      "Ignoring GQA (Grouped-Query Attention) ratios when comparing model serving footprints"
    ],
    codePlaybook: `# vLLM Production Serving: Cap context & halve KV VRAM with FP8 cache
vllm serve meta-llama/Meta-Llama-3-70B-Instruct \\
  --tensor-parallel-size 4 \\
  --max-model-len 8192 \\
  --kv-cache-dtype fp8 \\
  --gpu-memory-utilization 0.92`
  },
  {
    id: 2,
    level: "L1",
    levelTitle: "Starter",
    title: "Tokenizer Bias",
    tagline: "Why Hindi costs ~4× more tokens (and shrinks context 4× faster) than English",
    levers: ["API Cost", "Effective Context Window", "Multilingual Quality"],
    mlBridge: "In ML 101, text is turned into integer IDs via a vocabulary lookup. Modern LLMs use Byte-Pair Encoding (BPE), a greedy compression algorithm trained mostly on English web text. Frequent English words merge into 1 token; rarer non-Latin scripts fragment into raw Unicode bytes!",
    analogy: "Think of packing suitcases with custom-molded compartments designed for English shoes: one English boot fits in 1 slot. When you pack Indian ethnic wear or Tamil script, it doesn't fit the English molds—so the airline forces you to cut it into 4–8 tiny pieces, charging you baggage fees per piece AND filling up your suitcase 4× faster!",
    mathSummary: "Token fertility F(lang) = Tokens / Word. Because API cost C ∝ N_tokens and effective context L_eff = L_max / FertilityRatio, a 3.9× fertility penalty multiplies cost by 3.9× and divides usable memory by 3.9×.",
    formula: "Fertility Ratio R = Tokens(Translation) / Tokens(English)\nEffective Context = Nominal_Window / R ,   Bill = Base_Bill × R",
    simTitle: "Live Multilingual BPE Subword Splitter & Context/Cost Calculator",
    simSubtitle: "Inspect how identical meanings split into tokens across English, Hindi, Tamil, and Arabic—and simulate the exact Indian Fintech budget impact.",
    howItWorks: [
      "BPE Merge Training: During tokenizer training, byte pairs that appear billions of times ('t'+'h' → 'th' → 'the', 'amazing') earn dedicated single-token IDs.",
      "Byte-Fallback Fragmentation: Scripts like Devanagari (Hindi) or Tamil use multi-byte UTF-8 characters (3 bytes per glyph) with fewer learned merges, so a single 5-letter word splits into 4–8 subword/byte tokens.",
      "Double Penalty (Input + Output): You pay more to send prompts AND the model must run 4× more sequential forward passes to generate the same answer—making non-English responses 4× slower too!",
      "Reasoning Squeeze: If max_tokens=500, English fits ~380 words of rich explanation while Hindi gets cut off mid-sentence after ~95 words."
    ],
    warStory: "An Indian fintech customer-support bot uses a 2,000-token English system prompt + few-shot examples inside a 4K window (leaving 2,000 tokens for chat). Translated directly into Hindi, that exact same system prompt bloats to 7,800 tokens—overflowing 4K immediately, or leaving tiny room on 8K while driving API bills 3.9× higher! Fix: keep internal system instructions in concise English (instructing 'Respond in natural Hindi') or switch to a multilingual-optimized tokenizer like GPT-4o (`o200k_base`).",
    whenToUse: [
      "Building any product serving Hindi, Tamil, Arabic, Korean, Thai, or low-resource languages",
      "Setting language-aware max_tokens limits so responses never truncate mid-sentence",
      "Designing RAG document chunking by semantic paragraphs/characters rather than raw token count"
    ],
    whenNotOrTrap: [
      "Translating huge English system prompts & few-shot examples word-for-word into high-fertility scripts",
      "Assuming English benchmark scores or English API unit-economics carry over to global markets",
      "Chunking multilingual PDFs at fixed 512 tokens (creates 4× smaller semantic chunks for Hindi!)"
    ],
    codePlaybook: `import tiktoken
enc = tiktoken.get_encoding("cl100k_base") # Compare vs "o200k_base" (GPT-4o)
en = "Please verify your bank account balance before transferring funds."
hi = "कृपया धनराशि ट्रांसफर करने से पहले अपने बैंक खाते की शेष राशि की जांच करें।"
print("EN tokens:", len(enc.encode(en)), "| HI tokens:", len(enc.encode(hi)))`
  },
  {
    id: 3,
    level: "L1",
    levelTitle: "Starter",
    title: "Temperature Sampling",
    tagline: "Why temperature=0 still isn't 100% deterministic on real GPUs",
    levers: ["Output Reliability", "JSON / Schema Safety", "CI Test Reproducibility"],
    mlBridge: "In ML 101 classification, softmax turns raw logits z_i into probabilities p_i = exp(z_i) / Σ exp(z_j). Temperature T simply divides logits before softmax: z_i / T. As T → 0, softmax approaches argmax—EXCEPT GPU parallel floating-point math isn't associative: (a + b) + c ≠ a + (b + c)!",
    analogy: "Temperature is a 'probability microscope zoom'. Low T zooms in until the tallest mountain peak towers over everything; high T flattens all hills so the model wanders onto rare side trails. Why can T=0 still flicker? Because 1,000 GPU threads add tiny decimals in dynamic batch orders—if two words are tied at 9.41820 vs 9.41819, rounding dust in the 6th decimal place flips the winner!",
    mathSummary: "Dividing logits by T sharpens (T < 1) or flattens (T > 1) entropy. Even with greedy argmax (T = 0), dynamic batching changes CUDA reduction order, perturbing logits by ε ≈ 10^-5.",
    formula: "p_i(T) = exp(z_i / T) / Σ_j exp(z_j / T)\nGPU Float Trap: (a ⊕ b) ⊕ c ≠ a ⊕ (b ⊕ c)  ⇒  argmax(z + ε_batch) can flip!",
    simTitle: "Softmax Probability Sculptor & GPU Floating-Point Non-Determinism Lab",
    simSubtitle: "Adjust Temperature & Top-p, then run 20 simulated GPU calls to see why Invoice #347 broke at T=0.7 AND why CI tests still occasionally flip at T=0.",
    howItWorks: [
      "Logit Scaling: Before sampling, raw scores z are divided by T. At T=1.0, original probabilities are preserved; at T=0.2, a 60% vs 25% lead sharpens to >99% vs <1%.",
      "Greedy Decoding (T=0): Picks argmax_i(z_i) directly without random coin flips.",
      "Why T=0 Still Flips in Production: Cloud APIs use continuous dynamic batching—your prompt might share a matrix-multiply kernel with 7 other users on Run 1 and 19 users on Run 2. Different CUDA tile split-K reductions accumulate FP16/BF16 rounding in different orders.",
      "Cascade Effect: Once a single close tie flips at token #14 ('However' vs 'Still'), every subsequent token conditions on that new word, diverging the rest of the paragraph!"
    ],
    warStory: "An invoice extraction pipeline worked on 50 test invoices at T=0.7. On production Invoice #347, it emitted JSON key 'total_ammount' (typo token had 0.3% probability), crashing the parser! Switching to T=0 + strict JSON schema fixed parsing—until a month later when an exact-string CI test randomly failed on identical inputs due to GPU dynamic-batch non-determinism. Fix: T=0 + seed + constrained JSON schema + semantic/fuzzy assertions in CI.",
    whenToUse: [
      "T = 0 to 0.2 + Constrained Schema (JSON mode / Structured Outputs) for extraction, SQL, tool calls, and code",
      "T = 0.7 to 0.9 + top_p = 0.9 for creative writing, brainstorming, and diverse phrasing",
      "Semantic/field-level assertions (never brittle exact-string equality) in LLM unit tests"
    ],
    whenNotOrTrap: [
      "Using T > 1.0 in production without top_p/min_p truncation (invites low-probability gibberish tokens)",
      "Assuming T=0 + seed=42 gives cryptographic bit-for-bit determinism across GPU load changes",
      "Relying on low temperature alone instead of Grammar/Schema enforcement for valid JSON"
    ],
    codePlaybook: `# Production Structured Extraction: T=0 + Seed + Strict Schema
resp = client.chat.completions.create(
    model="gpt-4o-mini",
    temperature=0,
    seed=42,
    response_format={"type": "json_schema", "json_schema": INVOICE_SCHEMA},
    messages=[{"role": "user", "content": invoice_text}]
)`
  },
  {
    id: 4,
    level: "L1",
    levelTitle: "Starter",
    title: "Cosine Similarity Trap",
    tagline: "Why 'not happy' matches 'happy' (0.92+)—and why naive vector search fails negation",
    levers: ["RAG Precision", "Safety & Compliance", "Hybrid Retrieval"],
    mlBridge: "In ML 101, cosine similarity cos(θ) = (u · v)/(||u|| ||v||) measures whether two feature vectors point in the same direction. Dense text embeddings cluster documents by topical co-occurrence ('peanuts', 'gluten', 'liability')—NOT formal Boolean truth tables!",
    analogy: "Vector search is like a librarian who organizes books purely by subject shelf. If you ask for 'Recipes WITHOUT peanuts', the librarian hears 'Recipes + Peanuts!' and proudly hands you 'The Ultimate Peanut Butter Cookbook' because it sits squarely on the Peanut shelf!",
    mathSummary: "Adding 'NOT' changes 1 token out of 10, rotating the pooled sentence vector by only ~20° (cos 20° ≈ 0.94). Dense single-vector compression loses logical polarity unless paired with lexical/cross-attention checks.",
    formula: "cos(θ) = (e_query · e_doc) / (||e_query|| · ||e_doc||)\nHybrid Score = α · NormDense(q, d) + (1 - α) · NormBM25(q, d) → Rerank(q, d)",
    simTitle: "2D Vector Angle Explorer & Food-Allergy RAG Pipeline Debugger",
    simSubtitle: "Plot real query vs menu vectors on the interactive compass, witness the dangerous Peanut Allergy failure, then flip on Hybrid BM25 + Cross-Encoder Reranking.",
    howItWorks: [
      "Mean/CLS Pooling Washout: Bi-encoder embedding models average or pool token representations into one fixed vector (e.g., 1536 floats). High-IDF content nouns ('peanuts', 'gluten', 'California') dominate the vector's direction.",
      "Negation Blindness: 'Contains peanuts' and 'Does NOT contain peanuts' share 85%+ topical geometry, yielding ~0.90–0.94 cosine similarity.",
      "Fix Layer 1 — Hybrid Search (BM25 + Dense via RRF): Sparse lexical matching explicitly rewards exact qualifier phrases ('nut-free', 'without', 'allergen-free').",
      "Fix Layer 2 — Cross-Encoder Reranking & Metadata Filters: Structured boolean metadata (`allergens NOT IN ['peanuts']`) + cross-attention verifies logical entailment, not just topic overlap."
    ],
    warStory: "A restaurant chain built a food-allergy assistant tested only on positive queries ('dishes with chicken'). On launch day, a customer asked: 'Which dishes do NOT contain peanuts?' Cosine search returned 4 peanut-heavy dishes (highest semantic overlap with 'peanuts') and the LLM recommended them! Fix: structured allergen metadata filter + Hybrid BM25 + Cross-Encoder reranking + adversarial negation evals.",
    whenToUse: [
      "Any RAG pipeline handling exclusions ('without X'), legal ('shall vs shall not'), or medical contraindications",
      "Pre-launch adversarial RAG test suites (always include NOT / EXCEPT / NEVER queries!)",
      "Combining structured metadata filters + BM25 + dense vectors (Hybrid Search)"
    ],
    whenNotOrTrap: [
      "Trusting a 0.91 cosine similarity score as '91% likely to answer the question truthfully'",
      "Using pure dense embeddings without metadata filtering for safety-critical catalogs (allergens, permissions, pricing)",
      "Testing RAG only with happy-path affirmative keyword queries"
    ],
    codePlaybook: `# Never rely on pure cosine for exclusions: Filter + Hybrid + Rerank
candidates = vector_db.hybrid_search(
    query="Which dishes do NOT contain peanuts?",
    alpha=0.5,                        # Blend Dense + BM25 lexical
    filter={"contains_peanuts": False}, # Hard metadata safety rail
    limit=25
)
top_safe = cross_encoder.rerank(query, candidates, top_k=4)`
  },
  {
    id: 5,
    level: "L2",
    levelTitle: "Intermediate",
    title: "Prefix Caching",
    tagline: "Reuse KV computation across users & requests to slash input bills up to 90%",
    levers: ["API Cost (-50% to -90%)", "TTFT Latency", "Prompt Architecture"],
    mlBridge: "Remember from Concept #1 that causal attention is strictly left-to-right: token i ONLY depends on tokens 1..i, never on future tokens i+1..N! Therefore, if Request A and Request B share the exact same first 4,000 tokens, their KV Cache tensors for tokens 1..4,000 are bit-for-bit identical!",
    analogy: "Imagine a professor grading 50,000 open-book exams that all start with the same 20-page Case Study PDF, followed by each student's 3-line question. Instead of re-reading the 20-page Case Study 50,000 times, the professor reads it ONCE, keeps the mental state frozen in RAM, and jumps straight to each student's question!",
    mathSummary: "Serving engines hash token blocks (e.g., 16- or 128-token chunks) into a Radix Tree. Any byte change at position k invalidates hashes for all blocks ≥ k!",
    formula: "Prompt = [Static System + Tools + Few-Shots]  ⊕  [Dynamic User Context + Query]\nCache Hit Prefix = LongestExactTokenMatch(Req_t, RadixTree)",
    simTitle: "Prompt Radix-Cache Architect & 'Timestamp Bug' Cost Simulator",
    simSubtitle: "Toggle the infamous debugging timestamp at the top vs bottom of a 4,000-token system prompt at 50,000 req/day and watch $16,200/month appear or vanish!",
    howItWorks: [
      "Causal Prefix Invariance: Because causal masks block rightward attention, tokens 1..P produce identical K,V states regardless of what the user asks at token P+1.",
      "Hash-Block Radix Tree (SGLang / vLLM / OpenAI / Anthropic): Providers hash fixed-size token blocks sequentially. Block 2's hash depends on Block 1's hash + Block 2's tokens.",
      "The 1-Character Cliff: Inserting `Current time: 12:01:04` on Line 1 shifts every downstream token and changes Block 1's hash—causing a 0% cache hit rate across all 4,000 tokens!",
      "Massive Discounts & Faster TTFT: OpenAI auto-discounts cached prefixes ≥1,024 tokens by 50%+; Anthropic `cache_control` discounts cached reads by up to 90% and cuts TTFT dramatically."
    ],
    warStory: "A support bot ran 50,000 requests/day with a 4,000-token system prompt + 10 few-shots = 200M prompt tokens/day ($600/day = $18,000/mo on Claude Sonnet). Enabling prefix caching dropped that cost 90% to $1,800/mo ($16,200/mo saved!). Two months later, an engineer prepended `Timestamp: {{now}}` at line 1 of the system prompt for logging—silently breaking every cache hash and spiking the bill back to $18,000/mo for two weeks!",
    whenToUse: [
      "Every production app with a system prompt, tool definitions, or few-shot bank >500–1,024 tokens",
      "Multi-turn chats or multi-query analysis over the same uploaded document/codebase",
      "Ordering prompt sections strictly from MOST static (left/top) to MOST dynamic (right/bottom)"
    ],
    whenNotOrTrap: [
      "Putting `request_id`, `current_timestamp`, or `user_name` at the TOP of the system prompt",
      "Randomly shuffling few-shot examples or JSON dictionary keys (`sort_keys=True` fixes tool schemas!)",
      "Letting low-traffic caches expire (Anthropic TTL is 5 mins by default) without monitoring `cached_tokens`"
    ],
    codePlaybook: `# CORRECT Prompt Ordering for Maximum Prefix Cache Hits:
messages = [
  {"role": "system", "content": STATIC_POLICY_AND_FEWSHOTS}, # 4,000 static tokens (CACHED!)
  {"role": "user", "content": f"[Time: {now_iso}]\\nUser question: {user_query}"} # Dynamic LAST!
]`
  },
  {
    id: 6,
    level: "L2",
    levelTitle: "Intermediate",
    title: "Cross-Encoder Reranking",
    tagline: "Why your vector search 'retrieves related docs' yet your RAG answers are still wrong",
    levers: ["RAG Top-1 Accuracy (+25%)", "Context Cleanliness", "Two-Stage Retrieval"],
    mlBridge: "In ML 101, compressing a complex input into a single fixed summary vector before comparing is called 'early compression / late dot-product' (Bi-Encoder: fast, lossy). Feeding [Query + Document] together into one Transformer so every query word attends to every document word is full 'cross-attention' (Cross-Encoder: slow, ultra-accurate)!",
    analogy: "Bi-Encoder vector search is speed-dating via 3-word profile tags ('Likes hiking, California')—fast enough to scan 1,000,000 profiles in 5 ms, but shallow. Cross-Encoder reranking sits the top 25 finalists down for a real 5-minute interview with your exact question, immediately spotting who actually has the statute you asked for!",
    mathSummary: "Bi-encoder precomputes d_i offline so query search is O(N·d) MIPS. Cross-encoder runs a full Transformer over [q; SEP; d_i]—100× slower per pair, but completely feasible on top k=20..50 candidates!",
    formula: "Stage 1 (Bi-Encoder):    Top-k = argmax_{d ∈ 1..N}  cos(E(q), E(d))    [Fast: ~8ms]\nStage 2 (Cross-Encoder): Top-3 = argmax_{d ∈ Top-k} σ(W · BERT([q; d])) [Precise: ~45ms]",
    simTitle: "Two-Stage RAG Funnel & Token-to-Token Cross-Attention Inspector",
    simSubtitle: "Compare Bi-Encoder compression vs Cross-Encoder joint attention on the California Landlord Notice statute, and tune the Stage-1 k candidate pool.",
    howItWorks: [
      "Stage 1 — High-Recall Candidate Generation: Bi-encoder + BM25 cast a wide net (k = 20 to 50 chunks) out of millions of documents in milliseconds.",
      "Stage 2 — Deep Pairwise Scoring: A specialized Cross-Encoder (`bge-reranker-v2-m3`, `ms-marco-MiniLM`, Cohere Rerank) concatenates `[CLS] Query [SEP] Chunk [SEP]` and runs full self-attention across all layers.",
      "Fine-Grained Interaction: Query tokens `'without'`, `'notice'` directly attend to `'24-hour written notice'` and `'Civil Code §1954'`, separating genuine answers from keyword-stuffed overview blogs.",
      "Stage 3 — Context Compression: Only the top 3–5 reranked winners go into the LLM prompt—improving accuracy from ~50% to ~80%+ while cutting LLM input token costs!"
    ],
    warStory: "In a legal research assistant, a user asked: 'Can a landlord enter without notice in California?' Bi-encoder ranked a generic 'California Landlord Rights Overview' blog #1 (lots of 'landlord' + 'California' mentions) and buried the exact statute—California Civil Code §1954 (24-hour written notice + emergency exception)—at #8! Adding a Cross-Encoder promoted #8 → #1 instantly, turning a vague answer into an exact statutory citation.",
    whenToUse: [
      "Almost every production RAG system—often higher ROI than swapping LLMs or re-embedding corpora",
      "Legal, financial, technical docs, and enterprise search where exact clauses hide behind broad summaries",
      "Shrinking LLM prompt context from 20 noisy chunks down to the 4 truly relevant chunks"
    ],
    whenNotOrTrap: [
      "Running a Cross-Encoder directly over 100,000 chunks without Stage-1 candidate filtering (would take minutes!)",
      "Setting Stage-1 k too small (e.g., k=3)—if the right chunk isn't in Top-k, the reranker never sees it",
      "Skipping reranking latency caching on high-frequency FAQ queries"
    ],
    codePlaybook: `# Two-Stage Retrieval + Cross-Encoder Reranking
from sentence_transformers import CrossEncoder
reranker = CrossEncoder("BAAI/bge-reranker-base")

candidates = vector_store.similarity_search(query, k=30) # Fast wide net
pairs = [[query, doc.page_content] for doc in candidates]
scores = reranker.predict(pairs)                         # Joint cross-attention
top_docs = [doc for _, doc in sorted(zip(scores, candidates), reverse=True)[:4]]`
  },
  {
    id: 7,
    level: "L2",
    levelTitle: "Intermediate",
    title: "LoRA (Low-Rank Adaptation)",
    tagline: "Fine-tune a 70B model on a single GPU for <$100 without touching base weights",
    levers: ["Fine-Tuning Cost (-99%)", "VRAM Footprint", "Multi-Tenant Serving"],
    mlBridge: "In Linear Algebra / ML 101, a huge matrix ΔW of shape 4096 × 4096 (16.7M numbers) has low 'intrinsic rank' during task adaptation—meaning its useful directions can be factored into two skinny matrices: B (4096 × 16) multiplied by A (16 × 4096) = only 131K numbers (99.2% fewer parameters & optimizer states)!",
    analogy: "Full fine-tuning a 70B model is like renovating an entire 80-story skyscraper just to customize one law firm's reception style ($10,000+). LoRA freezes the whole skyscraper and snaps on a lightweight transparent glass overlay (85 MB) onto the windows—cheap to train in hours, impossible to wreck the building's foundations, and swappable per tenant in milliseconds!",
    mathSummary: "Freeze pretrained W_0 ∈ R^{d×k}. Initialize A ~ N(0, σ²), B = 0 (so ΔW = BA starts at exact zero!). Train only A and B with rank r ≪ min(d,k), scaling by α/r.",
    formula: "h = W_0 x + (α / r) · B (A x)    where W_0 frozen, A ∈ R^{r×d}, B ∈ R^{d×r}\nParam Ratio = (2 · d · r) / d² = 2r / d   (For d=4096, r=16 ⇒ 0.78% of params!)",
    simTitle: "Low-Rank Matrix Decomposer, QLoRA VRAM Calculator & Multi-Adapter Switchboard",
    simSubtitle: "Slide rank r from 4 to 128, toggle 4-bit QLoRA quantization, compare $10,000 8×A100 full fine-tune vs <$100 1×A100 LoRA, and hot-swap 3 live tenant adapters.",
    howItWorks: [
      "Freeze Base + Zero-Init Bypass: Base weights W_0 are locked (zero gradients, zero Adam momentum/variance states!). Matrix B starts as all zeros so step-0 output matches the base model identically.",
      "Skinny Bottleneck Projection: Input x (dim 4096) projects down via A to tiny rank r (e.g., 16), then projects back up via B to 4096 and adds onto W_0 x.",
      "QLoRA Superpower: Quantize frozen W_0 to 4-bit NormalFloat (NF4) so a 70B model's base weights fit in ~38 GB VRAM, while training FP16/BF16 LoRA adapters on a single 80GB GPU!",
      "Multi-LoRA Serving (vLLM / SGMV): Hold ONE copy of Llama-70B in GPU RAM and dynamically apply Customer A's 85MB adapter on Request 1 and Customer B's 85MB adapter on Request 2 in the same batch!"
    ],
    warStory: "An enterprise coding assistant hallucinated APIs for a proprietary internal framework, and stuffing 4,000 tokens of docs into every prompt only hit 73% accuracy. Fine-tuning QLoRA (r=16) on 3,000 clean codebase examples took 4 hours on 1× A100 (<$20 compute), produced an 85 MB adapter, boosted framework accuracy from 73% → 94%, saved 4,000 prompt tokens per call, and preserved 100% of general coding skill!",
    whenToUse: [
      "Teaching proprietary syntax, domain tone, strict output formatting, or specialized tool DSLs (with 1,000+ clean examples)",
      "Compressing a massive 4,000-token instruction prompt into zero-token internalized weights for lower latency",
      "Serving dozens of customer-specific fine-tunes on one shared GPU pool via vLLM Multi-LoRA"
    ],
    whenNotOrTrap: [
      "Injecting constantly changing factual knowledge (product prices, news, policy docs)—use RAG for facts, LoRA for behavior/skills!",
      "Fine-tuning with <500 noisy examples before exhausting prompt engineering + Cross-Encoder RAG",
      "Using tiny rank (r=4) on complex reasoning shifts without targeting MLP + all attention projections (`q,k,v,o,gate,up,down`)"
    ],
    codePlaybook: `from peft import LoraConfig, get_peft_model
lora_cfg = LoraConfig(
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "up_proj", "down_proj"],
    task_type="CAUSAL_LM"
)
model = get_peft_model(quantized_70b_base, lora_cfg) # Trainable params: ~0.8%!`
  },
  {
    id: 8,
    level: "L2",
    levelTitle: "Intermediate",
    title: "Logit Bias",
    tagline: "Mathematically force or ban specific tokens before sampling—prompts can't override it",
    levers: ["Hard Guardrails (0% Leak)", "Classification Speed", "Zero Preamble Waste"],
    mlBridge: "In ML 101, a classifier outputs raw pre-softmax scores (logits) z ∈ R^|V| across all V vocabulary tokens. Adding b_k = -100 to token k turns its probability into exp(z_k - 100) ≈ 10^-44 = 0 BEFORE temperature or sampling ever runs!",
    analogy: "Prompting 'Please never say Samsung' is like asking an improv actor nicely not to mention a word—under pressure, they slip 3% of the time. Logit Bias (-100) physically pries the 'Samsung' key off the typewriter keyboard before the show starts: it is mechanically impossible to type, so the actor smoothly says 'the competing phone' instead!",
    mathSummary: "Modifies raw vocabulary logits z'_v = z_v + bias[v] for v ∈ {1..|V|}, with bias ∈ [-100, +100]. Redistributes probability mass cleanly across remaining fluent synonyms.",
    formula: "z'_v = z_v + b_v ,   p'_v = exp(z'_v / T) / Σ_u exp(z'_u / T)\nb_v = -100  ⇒  p'_v ≈ 0 (Hard Ban)     |     b_v = +100  ⇒  p'_v ≈ 1 (Hard Force)",
    simTitle: "Pre-Softmax Logit Surgeon: Competitor Brand Ban & Preamble Eliminator",
    simSubtitle: "Dial surgical biases from -100 to +100 on real subword token IDs, eliminate the 3% competitor-name slip rate, or trigger the 'Common-Token Gibberish Trap'.",
    howItWorks: [
      "Vocabulary ID Lookup: Every word (including leading-space variants like `' Samsung'`, `'Samsung'`, `' samsung'`) maps to specific integer token IDs in the model's tokenizer.",
      "Pre-Sampling Injection: Right after the Transformer LM head produces logits `z[0..128255]`, your `logit_bias` dictionary adds `b_id` directly to those indices.",
      "Graceful Paraphrasing: When `' Samsung'` drops from 62% → 0.000%, the model's 2nd and 3rd highest logits (`' the'` → `' competing'` → `' flagship'`) automatically absorb the probability mass—producing fluent natural language without the banned brand!",
      "Single-Token Classifiers: Setting +50 on `'Yes'`/`'No'` (or `'A'`/`'B'`/`'C'`) + `max_tokens=1` turns an LLM into an ultra-fast, guaranteed-valid classifier with calibrated logprobs."
    ],
    warStory: "An e-commerce review summarizer had a strict legal rule: never mention competitor brands ('Samsung', 'Apple') in generated summaries. System prompt rules worked 97% of the time—meaning 30,000 legal violations/day at 1M summaries! Tokenizing all case/space variants of competitor names and passing `logit_bias={id: -100}` reduced violations to literal ZERO overnight, with summaries naturally reading 'compared to competing devices'.",
    whenToUse: [
      "Zero-tolerance lexical bans (competitor trademarks, profanity, deprecated product names)",
      "Single-token routing/classification (`max_tokens=1` + bias onto valid class label tokens)",
      "Nudging away from chatty preambles (`'Sure'`, `'Certainly'`) or nudging toward `'{'`"
    ],
    whenNotOrTrap: [
      "Forgetting leading-space & capitalization token variants (`'Apple'` ≠ `' Apple'` ≠ `'APPLE'` in BPE!)",
      "Banning multi-purpose subwords or common stop-words (forces awkward misspellings or gibberish)",
      "Enforcing complex multi-field grammar—use Constrained Decoding (Structured Outputs / Outlines) for full schemas!"
    ],
    codePlaybook: `import tiktoken
enc = tiktoken.encoding_for_model("gpt-4o")
banned_words = ["Samsung", " Samsung", "samsung", " samsung", "Apple", " Apple"]
bias_map = {tok_id: -100 for w in banned_words for tok_id in enc.encode(w)}

resp = client.chat.completions.create(
    model="gpt-4o-mini", messages=msgs, logit_bias=bias_map
)`
  },
  {
    id: 9,
    level: "L3",
    levelTitle: "Advanced",
    title: "Speculative Decoding",
    tagline: "Small model drafts K tokens fast, big model verifies all K in ONE parallel pass—2–3× speedup, 0% quality loss",
    levers: ["Decode Latency (2–3× Faster)", "Exact Target Quality", "Memory-Bandwidth Utilization"],
    mlBridge: "Here is the #1 hardware surprise beyond ML 101: generating 1 token on a 70B model is NOT bottlenecked by math (FLOPs)—it is bottlenecked by streaming 140 GB of weights from VRAM into GPU cores! Streaming those 140 GB once to check 6 tokens in parallel takes almost the EXACT SAME ~28ms as checking 1 token!",
    analogy: "Imagine a Senior Architect ($1,000/hr, slow to type) working with a fast Junior Intern. Instead of typing every boilerplate word one keystroke at a time, the Junior types 5 words ahead in a flash; the Senior glances at all 5 words in ONE instant, stamps 'Approved!' on the first 4, fixes word #5, and leaps forward 5 tokens per glance—producing 100% Senior-authored text 3× faster!",
    mathSummary: "Draft model q proposes γ tokens sequentially. Target model p evaluates all γ prefixes in 1 parallel forward pass. Speculative rejection sampling min(1, p(x)/q(x)) mathematically preserves x ~ p(x) identically!",
    formula: "Accept token x_i with prob  min(1, p_target(x_i) / q_draft(x_i))\nExpected Tokens / Target Pass = (1 - α^(γ+1)) / (1 - α)   [ Plus +1 bonus token! ]",
    simTitle: "Step-by-Step Draft-and-Verify Pipeline & Speedup Simulator",
    simSubtitle: "Watch Llama-8B draft γ tokens and Llama-70B verify them in one parallel sweep—compare Code Completion (α=82%) vs Creative Writing (α=38%).",
    howItWorks: [
      "Why Decode Wastes GPU Compute: During 1-token decode, arithmetic intensity is tiny—GPU tensor cores sit ~90% idle waiting on HBM memory bandwidth to load 70B weights.",
      "Fast Draft Step: A tiny sibling model (e.g., Llama-3 8B or 1B, sharing the exact same tokenizer) rapidly drafts γ = 5 candidate tokens `[t1, t2, t3, t4, t5]`.",
      "Parallel Target Verification: The 70B Target model ingests `[prompt, t1, t2, t3, t4, t5]` in ONE parallel forward pass (just like prefill!), outputting true probabilities p_target at every position simultaneously.",
      "Lossless Guarantee + Free Bonus Token: Every matching prefix is accepted immediately. At the FIRST rejected token `t_k`, everything after `t_k` is discarded—AND because 70B already computed logits at `k`, we sample the exact corrected token right there (guaranteeing ≥1 token progress even on 0% draft match!)."
    ],
    warStory: "A self-hosted Llama 3 70B code-completion service took 3.2 seconds per 100-token suggestion—too sluggish for IDE autocomplete. Adding Llama 3 8B as a speculative draft model (γ=5) hit an 82% token acceptance rate on structured code, slashing latency 65% from 3.2s → 1.1s with ZERO accuracy regression across 5,000 eval tests and only +15% GPU memory overhead!",
    whenToUse: [
      "Self-hosting large models (32B–405B) at low-to-medium batch sizes where single-stream latency matters",
      "High-predictability workloads: code generation, JSON extraction, SQL, RAG citations, edits/diffs",
      "Domain-tuning a tiny 1B draft model to mirror your 70B production model for >85% acceptance"
    ],
    whenNotOrTrap: [
      "Pairing models with different tokenizers or mismatched output distributions (acceptance α < 40% wastes compute)",
      "Ultra-large batch throughput saturation where GPU Tensor Cores are already 100% compute-bound",
      "Setting draft lookahead γ=15 on high-entropy creative poetry (most late draft tokens get thrown away)"
    ],
    codePlaybook: `# vLLM Native Speculative Decoding (Target 70B + Draft 8B, gamma=5)
vllm serve meta-llama/Meta-Llama-3-70B-Instruct \\
  --speculative-model meta-llama/Meta-Llama-3-8B-Instruct \\
  --num-speculative-tokens 5 \\
  --tensor-parallel-size 4`
  },
  {
    id: 10,
    level: "L3",
    levelTitle: "Advanced",
    title: "RoPE Scaling",
    tagline: "How models stretch context past training length—and why '128K supported' still degrades in the middle",
    levers: ["Long-Context Quality", "Lost-in-the-Middle Mitigation", "Chunking Strategy"],
    mlBridge: "Transformers process all tokens in parallel, so without position info, 'Dog bites man' looks identical to 'Man bites dog'! Rotary Position Embeddings (RoPE) encode position m by rotating 2D feature pairs by angle m·θ_i—so dot product q_m · k_n naturally depends only on relative distance (m - n)!",
    analogy: "Think of RoPE as encoding word positions using clock hands (fast second-hand for nearby words, slow hour-hand for long chapters). If a model only ever trained up to 4:00 (4K tokens), asking it about 11:00 (32K) sends the hour hand into angles it has NEVER seen—total confusion! RoPE Scaling squeezes all 12 hours into the 0:00–4:00 arc ('compressed ruler'): it doesn't crash anymore, but adjacent minute-marks get squished so close together that middle details blur!",
    mathSummary: "RoPE rotates pair i by angle m·θ_i where θ_i = 10000^(-2i/d). Naive extrapolation m > L_train hits unseen phases; Linear scaling sets m' = m/s (blurring local precision); NTK / YaRN scale low frequencies (long range) more than high frequencies (local syntax)!",
    formula: "R(m, θ_i) = [[cos(mθ_i), -sin(mθ_i)], [sin(mθ_i), cos(mθ_i)]]\nLinear: θ'_i = θ_i / s   |   NTK-Aware: base' = base · s^(d/(d-2))   |   YaRN: Ramp + Temp",
    simTitle: "Interactive RoPE Phase-Clock & 'Lost in the Middle' Haystack Lab",
    simSubtitle: "Watch 2D RoPE rotation hands break past training length or compress under Linear/NTK/YaRN—and simulate why chunking a 95K contract beats stuffing 128K (91% vs 67%).",
    howItWorks: [
      "2D Rotation Geometry: Every embedding vector is grouped into d/2 2D pairs. Pair 0 rotates fast (captures adjacent word order); Pair d/2-1 rotates very slowly (captures chapter-level distance).",
      "Out-of-Distribution Wall: Past training length L_train, slow frequency pairs reach rotation angles never seen during pretraining, causing attention logits to explode into garbage.",
      "Linear vs NTK/YaRN Scaling: Linear Position Interpolation divides m by scale s—preserving range but crushing high-frequency local sharpness. NTK-Aware & YaRN leave fast local clocks untouched while gently compressing slow long-range clocks + adjusting attention temperature.",
      "Why 'Lost in the Middle' Still Happens: Attention sinks at the start + recency bias from compressed RoPE decay create a U-shaped accuracy curve—strong at 0–10% and 90–100%, weakest at 40–60%!"
    ],
    warStory: "A legal team fed an entire 95K-token contract into a '128K context' LLM and asked for the termination clause—getting a 67% accurate answer that mixed up clauses from pages 38 and 61! Splitting that exact same contract into 4 section chunks (~24K tokens each, well inside the model's sharp effective zone) and aggregating jumped accuracy from 67% → 91%!",
    whenToUse: [
      "Evaluating '128K / 1M context' marketing claims via domain-specific Needle-in-a-Haystack curves",
      "Placing critical instructions and top-ranked RAG chunks at the VERY START and VERY END of prompts",
      "Using YaRN / Dynamic NTK when extending open-weight models (Llama / Qwen / Mistral) on long sequences"
    ],
    whenNotOrTrap: [
      "Blindly stuffing 100K tokens into one prompt when map-reduce section chunking or reranking needs only 8K",
      "Burying the single most important retrieved clause at position 50% of a massive context window",
      "Using naive linear RoPE scaling factor s > 4 without YaRN attention-temperature compensation"
    ],
    codePlaybook: `# HuggingFace / vLLM Config: Extend context cleanly with YaRN instead of Linear
"rope_scaling": {
  "type": "yarn",
  "factor": 4.0,
  "original_max_position_embeddings": 8192
}
# Prompt Ordering Rule: [System Rules] + [Supporting Context] + [MOST Critical Evidence + Query]`
  },
  {
    id: 11,
    level: "L3",
    levelTitle: "Advanced",
    title: "Attention Sink",
    tagline: "Why Token #0 hogs massive attention even when it's a meaningless <BOS> marker—and why evicting it crashes chat",
    levers: ["Infinite Streaming Stability", "KV Cache Eviction", "Prompt Anchoring"],
    mlBridge: "In ML 101, Softmax outputs MUST sum to 1.0: Σ_j exp(s_j)/Σ_k exp(s_k) = 1. Think about what happens when an attention head at token #500 finds ZERO relevant words earlier in the sentence—it STILL has to dump 100% of its probability budget somewhere! Because Token #0 is visible to every single token under causal masking, the model learns to use Token #0 as a 'No-Op Garbage Bin'!",
    analogy: "Imagine a mandatory voting form where every employee MUST allocate 100% of their budget points across colleagues ahead of them in line, even when working solo. Since Person #1 in line is visible to everyone, everyone silently agrees to dump unused points into Person #1's 'Abstain Jar'. If security escorts Person #1 out of the room (sliding-window eviction), everyone is forced to dump random points onto strangers—instant chaos!",
    mathSummary: "Softmax lacks an explicit zero/no-op output (unless modified like Softmax-1). Pretraining turns initial tokens [0..3] into massive attention sinks. StreamingLLM retains [4 Sink Tokens] ⊕ [Recent Window W] (re-indexing RoPE positions inside cache) for flat perplexity over millions of tokens!",
    formula: "Σ_{j=0}^t Attention(t → j) = 1.0   (Mandatory Probability Conservation!)\nStreamingLLM Cache = KV[0 : 4] (Pinned Sinks)  ⊕  KV[t - W : t] (Rolling Recent)",
    simTitle: "Softmax Budget Conservation & 1-Hour StreamingLLM Eviction Simulator",
    simSubtitle: "Advance a 60-minute live support chat past the context limit: compare Naive Drop-Oldest (Perplexity explosion!) vs StreamingLLM Pinned Sinks.",
    howItWorks: [
      "Mandatory Softmax Normalization: Every head in every layer must assign weights summing to 1.0 across available past tokens—even if a head specializes in 'match previous quote mark' and there is no quote mark yet.",
      "Why Initial Tokens Become Sinks: Only tokens 0..3 are guaranteed to exist inside the causal triangle of almost every token in pretraining, so transformers assign huge bias norms to initial tokens as benign 'dumping grounds'.",
      "The Naive Sliding-Window Crash: When a long chat drops the oldest tokens (0..511) from KV Cache to save memory, those sink keys disappear—forcing softmax denominators to collapse and spraying spurious attention across random words!",
      "StreamingLLM Fix: Permanently pin the first 4–8 sink tokens (or full system prompt) in KV Cache and evict from the MIDDLE (`[Sink 0..k] + [Recent t-W..t]`), keeping generation coherent indefinitely."
    ],
    warStory: "A live voice/chat support agent ran hour-long troubleshooting sessions. To cap VRAM at 30 minutes, engineers dropped the oldest messages first (FIFO truncation). At minute 31, the model suddenly spewed incoherent repetition! Why? Evicting turn #0 deleted the attention sinks + system prompt anchor. Pinning the first 512 tokens permanently and evicting middle turns kept quality rock-solid past 60+ minutes.",
    whenToUse: [
      "Building long-running agents, coding sessions, or voice companions that exceed context limits",
      "Designing sliding-window or middle-out conversation truncation (`[System + First 4] + [Summary] + [Recent N]`)",
      "Implementing custom KV Cache compression (H2O, StreamingLLM, SnapKV)"
    ],
    whenNotOrTrap: [
      "Using naive `messages = messages[-20:]` slicing that chops off `messages[0]` (the system anchor + sink tokens)",
      "Confusing StreamingLLM stability with infinite *memory*—evicted middle tokens are forgotten unless summarized into memory!",
      "Modifying KV caches without contiguous RoPE relative position re-assignment"
    ],
    codePlaybook: `# Safe "Middle-Out" Truncation: NEVER drop index 0 (System Anchor + Sink)!
def truncate_chat_safely(messages, max_recent=16):
    if len(messages) <= max_recent + 1:
        return messages
    pinned_anchor = messages[:2]          # Keep System Prompt + Initial Sink Turn!
    recent_window = messages[-max_recent:] # Evict from the MIDDLE, never index 0
    return pinned_anchor + recent_window`
  },
  {
    id: 12,
    level: "L3",
    levelTitle: "Advanced",
    title: "Mixture of Experts (MoE)",
    tagline: "8 specialist sub-networks per layer, only 2 wake up per token—70B brains at 13B speed (with a VRAM catch!)",
    levers: ["Quality-per-FLOP", "Inference Speed", "VRAM vs Compute Tradeoff"],
    mlBridge: "In a standard ML 101 neural net (dense model), EVERY input multiplies EVERY weight matrix. An MoE replaces each giant Feed-Forward Network (FFN) with E=8 smaller 'Expert' FFNs plus a tiny linear Router W_g that picks the Top-2 experts per token—giving sparse conditional compute!",
    analogy: "A Dense 70B model is a hospital that forces ALL 8 specialist doctors (Cardiologist, Neurologist, Tax Lawyer, Poet...) to examine every single patient together—smart, but slow and exhausting. An MoE (like Mixtral 8×7B) puts a fast Triage Nurse (Router) at the desk who sends each word to ONLY the 2 best specialists—3× faster exams, EXCEPT all 8 doctors still have to sit in the building on payroll (VRAM) because the next word might need any of them!",
    mathSummary: "Attention stays shared; FFN splits into E experts. Router computes g = TopK(Softmax(x W_g), k=2). Active FLOPs scale with k/E (e.g., 13B active), while required GPU VRAM scales with total parameters (47B total)!",
    formula: "MoE_FFN(x) = Σ_{i ∈ Top2(x W_g)} Gate_i(x) · Expert_i(x)\nMixtral 8×7B: Total Params = 46.7B (~94 GB FP16 VRAM) | Active/Token = 12.9B!",
    simTitle: "Live Token-to-Expert Router & Dense-vs-MoE Hardware Planner",
    simSubtitle: "Click tokens across Python, Math, Legal, and French to watch Top-2 expert routing in action, simulate 'Expert Collapse', and test why 2× A100-40GB OOMs on Mixtral.",
    howItWorks: [
      "Shared Attention + Sparse FFN: Self-attention layers are usually shared across all tokens, while the heavy FFN block is replicated into 8 (or 64/128 in DeepSeek-V3) parallel Expert MLPs.",
      "Per-Token Gating Router: A tiny matrix `[d × 8]` scores all 8 experts for the current token and activates ONLY the Top-2, multiplying their outputs by normalized gate weights.",
      "The Hardware Catch (VRAM vs FLOPs): Speed per token feels like a nimble 13B model, BUT during a batch of 32 tokens, almost all 8 experts get hit by *some* token—so ALL 47B parameters (~94 GB FP16) MUST reside in GPU HBM simultaneously!",
      "Load Balancing & Expert Collapse: During training, if Expert #1 gets slightly better early on, the router sends it 95% of tokens (starving Experts #2–#8). An auxiliary load-balancing loss forces even capacity utilization."
    ],
    warStory: "A team benchmarked Mixtral 8×7B: quality rivaled dense 70B while single-token speed matched 13B! Assuming '13B active = ~26 GB VRAM', they provisioned 2× A100 40GB GPUs (80 GB total)—and immediately crashed with Out-Of-Memory! Why? All 47B total parameters (~94 GB in FP16) must stay loaded in VRAM. Moving to 2× A100 80GB (or AWQ 4-bit quantization) delivered near-13B latency with near-70B intelligence.",
    whenToUse: [
      "Getting frontier-class intelligence at low per-token latency and FLOP cost (Mixtral, Qwen-MoE, DeepSeek)",
      "High-throughput cluster deployments where multi-GPU HBM easily fits total weights",
      "Comparing models fairly: benchmark MoE quality against total-size peers, latency against active-size peers, and VRAM against total-size!"
    ],
    whenNotOrTrap: [
      "Sizing GPU VRAM based on *active* parameters (13B) instead of *total* parameters (47B)!",
      "Running unquantized giant MoEs at batch_size=1 on memory-starved consumer GPUs (CPU offloading kills speed)",
      "Fine-tuning MoE models without monitoring router auxiliary loss / expert utilization balance"
    ],
    codePlaybook: `# Hardware Sizing Rule of Thumb for MoE Self-Hosting:
# VRAM Required ≈ (Total_Params × Bytes_Per_Param) × 1.15 + KV_Cache
# Mixtral 8x7B (46.7B total, 12.9B active):
#   FP16 (2B): ~94 GB weights  → Needs 2× A100-80GB
#   INT4 (0.5B): ~24 GB weights → Fits 1× A100-40GB / RTX 4090 (24-48GB)!`
  },
  {
    id: 13,
    level: "L4",
    levelTitle: "Genius",
    title: "Conformal Prediction",
    tagline: "Wrap any miscalibrated LLM in a finite-sample mathematical guarantee that the true answer is inside your set",
    levers: ["Provable Coverage (1-α)", "Medical / Financial Safety", "Human-in-the-Loop Escalation"],
    mlBridge: "In ML 101, softmax outputs look like probabilities (0.92), yet deep nets are notoriously overconfident—saying '95% sure' while failing 35% of the time! Split Conformal Prediction uses simple order statistics (quantiles!) on a 500-sample held-out calibration set to turn ANY black-box model into a prediction SET guaranteed to contain the true label ≥ (1 - α)% of the time!",
    analogy: "Instead of trusting an overconfident weather forecaster who guesses a single exact temperature ('72°F, trust me!'), you measure how far off their past 500 guesses were, find the 99th-percentile error margin, and turn every forecast into an honest dynamic net: narrow `{High}` when clear, wide `{Medium, High, Emergency}` when murky—mathematically guaranteed to catch the truth 99 times out of 100!",
    mathSummary: "On calibration set {(X_i, Y_i)}_{i=1}^n, compute nonconformity score s_i = 1 - p_hat(Y_i | X_i) (how surprised the model was by the truth). Let q_hat be the ⌈(n+1)(1-α)⌉/n quantile of {s_i}. Include every class y with 1 - p_hat(y|X_new) ≤ q_hat!",
    formula: "q̂ = Quantile( {1 - p̂(Y_i | X_i)}_{i=1}^n ,  ⌈(n+1)(1 - α)⌉ / n )\nC(X_new) = { y ∈ Y : p̂(y | X_new) ≥ 1 - q̂ }   ⇒   P(Y_new ∈ C(X_new)) ≥ 1 - α",
    simTitle: "Split-Conformal Calibration Lab & 99% Medical Triage Set Wrapper",
    simSubtitle: "Slide desired coverage (1 - α) from 80% to 99%, watch the quantile threshold q̂ move across 500 calibration patients, and inspect live prediction sets across 4 clinical cases.",
    howItWorks: [
      "Step 1 — Hold Out 500+ Calibration Examples: Keep a clean labeled set `(X_cal, Y_cal)` from the same distribution as production (never trained on).",
      "Step 2 — Score 'Model Surprise' (Nonconformity): For each calibration item, record `s_i = 1 - p_model(true_label | X_i)`. If the model gave the true answer 0.88 prob, `s_i = 0.12`; if it missed badly (0.08 prob), `s_i = 0.92`.",
      "Step 3 — Compute Finite-Sample Quantile `q̂`: For 99% coverage (`α = 0.01`), pick the 99th+ percentile of those surprise scores (`⌈501 × 0.99⌉ / 500`).",
      "Step 4 — Adaptive Prediction Sets at Inference: Include ALL candidate answers where `p_model(y | X_new) ≥ 1 - q̂`. Size 1 (`{High}`) = auto-act safely; Size ≥ 2 (`{Medium, High, Emergency}`) = escalate to a human specialist with 99% provable coverage!"
    ],
    warStory: "A medical symptom triage LLM had 85% top-1 accuracy—meaning 15% errors, including life-threatening cases where 'Emergency' chest pain was labeled 'Medium'! Wrapping the frozen LLM in Split Conformal Prediction at `1 - α = 99%` emitted `{High}` on clear fractures (auto-routed) and `{Medium, High, Emergency}` on ambiguous symptoms (flagged for immediate MD review)—mathematically guaranteeing the true urgency sat inside the set ≥99% of the time!",
    whenToUse: [
      "Regulated, high-stakes AI: clinical triage, fraud holds, legal compliance routing, autonomous abstention",
      "Knowing *when the model doesn't know* (using `|C(x)| > 1` as a principled human-escalation trigger)",
      "Wrapping black-box APIs (via token logprobs or verbalized/embedding similarity scores) with zero model retraining"
    ],
    whenNotOrTrap: [
      "Distribution shift! The finite-sample guarantee requires Exchangeability (if winter flu shifts patient mix vs summer calibration data, use Adaptive/Weighted Conformal recalibration)",
      "Open-ended creative storytelling where there is no ground-truth correctness criterion",
      "Calibrating on the same examples used for fine-tuning or few-shot prompting (causes under-sized sets!)"
    ],
    codePlaybook: `import numpy as np
# Split Conformal Calibration in 6 lines of pure NumPy!
alpha = 0.01  # 99% mathematical coverage guarantee
cal_scores = 1.0 - probs_cal[np.arange(len(y_cal)), y_cal] # s_i = 1 - p(y_true)
n = len(cal_scores)
q_hat = np.quantile(cal_scores, np.ceil((n + 1) * (1 - alpha)) / n, method="higher")

# Inference: adaptive prediction set C(x_new)
prediction_set = [label for label, p in zip(LABELS, probs_new) if (1.0 - p) <= q_hat]`
  },
  {
    id: 14,
    level: "L4",
    levelTitle: "Genius",
    title: "Ring Attention",
    tagline: "Pass KV blocks around a multi-GPU ring so context length scales past 1,000,000+ tokens with zero approximation",
    levers: ["1M+ Token Context", "Linear Multi-GPU Memory", "Compute/Comm Overlap"],
    mlBridge: "In ML 101, an N × N attention matrix for N = 1,000,000 tokens has 10^12 entries = 4 Terabytes in FP32 (impossible on any 80GB GPU!). Using FlashAttention's 'online running-max softmax' algebra, you can compute exact softmax in small tiles—letting P GPUs each hold N/P stationary Queries while passing (K, V) chunks around a circle like a relay baton!",
    analogy: "Imagine 256 detectives around a circular table solving a 1,000,000-page case. No desk can hold 1M pages! Instead, each detective keeps their assigned 4,000 Questions glued to their desk, reads the 4,000 Evidence pages currently in front of them, updates their running Top-Clue tally, and simultaneously slides those 4,000 Evidence pages to their right neighbor. After 256 passes around the ring, every Question has checked every single page in the 1M-page file!",
    mathSummary: "Split sequence N across P devices (chunk C = N/P). Device g keeps Q_g fixed; at step r ∈ [0, P-1], it computes exact blockwise online-softmax attention against circulating (K_{(g-r) mod P}, V_{(g-r) mod P}) while asynchronously sending/receiving the next KV block over NVLink/ICI!",
    formula: "Single GPU Attention Matrix: O(N²) → 1M × 1M = 4 TB (OOM!)\nRing Attention + FlashTile per GPU: O(N / P) activations (256 TPUs ⇒ 4K tokens/chip!)",
    simTitle: "Interactive Multi-GPU Ring Orbit Animator & 1M-Context Interconnect Calculator",
    simSubtitle: "Step KV blocks around a 4- or 8-GPU ring while watching the global N×N attention grid fill tile-by-tile, then test NVLink vs PCIe communication bottlenecks at 1M tokens.",
    howItWorks: [
      "Online Softmax Tile Trick: You don't need all 1M logits at once to compute softmax! Keeping just two tiny running numbers per token—running max `m` and rescaled denominator `ℓ`—lets you merge attention chunk-by-chunk with zero approximation error.",
      "Stationary Q, Orbiting KV: Sequence of 1M tokens is sliced into P=256 chunks of 4K tokens. GPU `g` permanently holds `Q_g` and starts with `(K_g, V_g)`.",
      "Double-Buffered Compute + Send/Recv Overlap: While GPU `g`'s Tensor Cores compute FlashAttention on current `(Q_g, K_curr, V_curr)`, its NVLink/InfiniBand DMA engine simultaneously sends `KV_curr` to GPU `g+1` and receives `KV_next` from GPU `g-1`!",
      "Striped / Zig-Zag Causal Balancing: Because causal attention is a lower triangle (early chunks have less past to attend to), Striped/Zig-Zag Ring Attention interleaves token indices across GPUs so every GPU does equal FLOPs per step."
    ],
    warStory: "To let Gemini process 1,000,000 tokens (entire codebases or hour-long video), naive single-chip attention would demand ~4 TB for one 1M×1M FP32 matrix! Distributing 1M tokens across 256 TPUs via Ring Attention gives each chip just 4,096 tokens (a tiny 64 MB local 4K×4K workspace). Over high-speed optical TPU ICI links, rotating 256 steps completes exact 1M-token global attention in milliseconds per layer!",
    whenToUse: [
      "Training or self-hosting 128K–2M+ long-context models (codebase-scale reasoning, genomics, long video)",
      "Understanding why long-context serving requires high-bisection NVLink / InfiniBand topologies, not slow PCIe",
      "Combining Sequence Parallelism (Ring / DeepSpeed Ulysses) with Tensor Parallelism on multi-node clusters"
    ],
    whenNotOrTrap: [
      "Running Ring Attention across slow PCIe or commodity Ethernet where `T_comm > T_compute` stalls every step!",
      "Thinking Ring Attention makes 1M-token inference *cheap*—memory per chip becomes O(N/P), but total cluster FLOPs across all chips is still O(N²)!",
      "Using naive contiguous partitioning on causal masks without Striped/Zig-Zag load balancing (leaves half the GPUs idle per step)"
    ],
    codePlaybook: `# Compute-to-Communication Overlap Rule for Ring Attention:
# Hidden communication requires:  FLOP_Time(Chunk C) >= Transfer_Time(KV_Chunk C)
# Per-chip chunk C = N / P:
#   Compute  ~ 4 * C^2 * d / GPU_TFLOPS
#   Transfer ~ 4 * C * d   / Link_Bandwidth_BytesPerSec
# ⇒ Need Chunk C >= GPU_TFLOPS / Link_Bandwidth  (Why NVLink 900GB/s crushes PCIe 32GB/s!)`
  },
  {
    id: 15,
    level: "L4",
    levelTitle: "Genius",
    title: "Medusa Heads",
    tagline: "Bolt tiny parallel 'future-token' heads onto ONE model—2.8× faster decoding with no separate draft model!",
    levers: ["2–3× Single-Model Speedup", "<0.5% Weight Overhead", "Tree-Attention Verification"],
    mlBridge: "In ML 101, a multi-task neural network shares one deep trunk and branches into multiple lightweight output heads at the top. Standard LLMs only have 1 output head predicting token t+1. Medusa freezes the entire LLM trunk and bolts on K=4 tiny MLP heads predicting t+2, t+3, t+4, t+5 in the SAME forward pass—then checks a whole tree of candidate phrases at once using a custom Attention Mask!",
    analogy: "Speculative Decoding (#9) hires a separate Junior Intern (a whole second model to deploy and sync). Medusa instead trains the Senior Architect to look 4 chess moves ahead in their own peripheral vision! In one glance, Head 1 guesses word +1, Head 2 guesses top options for word +2, Head 3 guesses word +3—and a clever 'Tree Mask' checks 16 candidate continuations simultaneously in a single heartbeat!",
    mathSummary: "Given final hidden state h_t, Medusa head k computes Softmax(W_2^(k) SiLU(W_1^(k) h_t + h_t)) for position t+k+1. Top-k candidates form a sparse prefix tree verified in ONE base-model pass via a non-causal Tree Attention Mask.",
    formula: "p^(k)(x_{t+k+1}) = Softmax( LM_Head_k( SiLU(W_k h_t) + h_t ) ) ,  k = 1..K\nThroughput = Base_TokPerSec × E[Accepted_Tree_Path_Length]   (~2.5× to 3.0×!)",
    simTitle: "Medusa Multi-Horizon Heads & Tree-Attention Mask Verifier",
    simSubtitle: "Adjust K Medusa heads (1–5), inspect the live Candidate Token Tree + Tree Attention Mask matrix, and watch 40 tok/s jump to 112 tok/s (+0.3% weights!).",
    howItWorks: [
      "Self-Distilled Tiny Heads: Keep the base LLM 100% frozen (zero risk of hurting quality!). Train 4 single-layer residual heads (~0.3% extra params) for ~2 hours on the model's own outputs.",
      "Parallel Horizon Predictions: In one pass at token `t`, Base LM Head predicts `t+1` (`'['`), Head 1 predicts top candidates for `t+2` (`'x'`, `'i'`), Head 2 for `t+3` (`'*'`, `'+'`), Head 3 for `t+4` (`'2'`).",
      "Tree Attention Mask Magic: Instead of checking just ONE linear draft chain like Speculative Decoding, Medusa packs top combinations into a 32-node sequence and uses a sparse **Tree Mask** so branch A (`[x * 2`) and branch B (`[x + 1`) are verified in the SAME matrix multiply without contaminating each other!",
      "Longest Exact Prefix Wins: Whichever branch matches the base model's own greedy/typical predictions longest is accepted in bulk (avg 2.8 tokens/pass!)."
    ],
    warStory: "A self-hosted code model ran at 40 tokens/sec. Training 4 Medusa heads took just 2 hours on self-generated code (+0.3% model weights, zero extra serving containers). Head accuracies hit 95% (+1), 78% (+2), 61% (+3), and 44% (+4)—averaging 2.8 accepted tokens per forward pass and jumping throughput 2.8× from 40 → 112 tokens/sec with mathematically identical base-model outputs!",
    whenToUse: [
      "Self-hosting where managing/deploying a separate Draft Model (Speculative Decoding) adds unwanted infra complexity",
      "Custom fine-tuned models that have NO matching off-the-shelf small sibling draft model!",
      "Code, SQL, JSON, and agent tool-calling workloads where multi-token syntax patterns are highly predictable"
    ],
    whenNotOrTrap: [
      "Very large batch sizes where expanding 1 sequence into 32–64 tree nodes makes attention compute-bound!",
      "Adding 8+ heads blindly—accuracy past +5 drops sharply while candidate tree size explodes combinatorially",
      "Closed commercial APIs where you don't control the model's final hidden state `h_t` (note: frontier labs use Medusa/EAGLE internally!)"
    ],
    codePlaybook: `# Medusa-1 Recipe (Frozen Trunk + Lightweight Self-Distilled Heads):
# 1. Freeze Base LLM (0% base quality drift, single checkpoint deployment)
# 2. Attach K=4 Residual MLP Heads on top of final hidden state h_t
# 3. Train heads 2-4 hrs via KL-divergence against base model logits
# 4. Serve in vLLM / SGLang with sparse Tree-Attention verification`
  },
  {
    id: 16,
    level: "L4",
    levelTitle: "Genius",
    title: "Differential Privacy in Fine-Tuning",
    tagline: "Mathematical (ε, δ) proof that your fine-tuned model learned medical patterns—NOT John Doe's private record",
    levers: ["Provable Privacy (HIPAA/GDPR)", "Zero Memorization", "Membership-Inference Defense"],
    mlBridge: "In ML 101 SGD, you sum gradients across a mini-batch: g = (1/B) Σ ∇L(x_i). If one patient record x_secret is bizarre or unique, its gradient vector can be 50× longer than everyone else's—stamping that exact SSN or diagnosis straight into the weights! DP-SGD fixes this in two surgical steps: (1) Clip EVERY individual sample's gradient to max length C, then (2) add Gaussian noise N(0, σ²C²I)!",
    analogy: "Imagine calculating a neighborhood's average income. Without DP, if Elon Musk moves onto your 10-house street, the average jumps by $20B—instantly leaking that he lives there! DP-SGD (1) caps every single household's reported influence at $200K max (Per-Sample Clipping), and (2) adds calibrated static fuzz (Gaussian Noise)—so you still learn true neighborhood trends, while it is mathematically provable nobody can tell whether any one person participated!",
    mathSummary: "An algorithm M is (ε, δ)-differentially private if on ANY two datasets D, D' differing by 1 user's record, output weight distributions differ by at most exp(ε). Moments/RDP accountants track cumulative privacy loss across epochs.",
    formula: "DP-SGD Step:  g̃ = (1 / B) · [ Σ_{i=1}^B  g_i / max(1, ||g_i||_2 / C)  +  N(0, σ² C² I) ]\nGuarantee:    P[ M(D) ∈ S ]  ≤  exp(ε) · P[ M(D') ∈ S ] + δ",
    simTitle: "DP-SGD Per-Sample Gradient Clipper, Noise Cloud & Membership-Inference Lab",
    simSubtitle: "Watch an outlier patient gradient get clipped to circle C and masked by Gaussian noise—tune ε from ∞ down to 1.0 and crush Membership Inference from 62% → 50.2% (coin flip!).",
    howItWorks: [
      "Why Standard Fine-Tuning Leaks Secrets: Rare strings (names, SSNs, unique clinical notes) create high-loss, high-norm gradients pointing in unique parameter directions—easy for prompt extraction or Membership Inference Attacks (MIA) to recover.",
      "Step 1 — Per-Example Gradient Clipping (`max_grad_norm = C`): Unlike standard gradient clipping (which clips the *averaged* batch gradient), DP-SGD computes `g_i` for EACH individual training record and scales it down if `||g_i||_2 > C`. Now NO single person's maximum influence can exceed `C`!",
      "Step 2 — Calibrated Gaussian Noise: Before `optimizer.step()`, inject random Gaussian noise scaled to `σ · C` (typically combined with large logical batch sizes so noise averages down relative to true signal!).",
      "Step 3 — Privacy Accountant + DP-LoRA: Every pass over data spends privacy budget `ε`. Pairing **DP-SGD + LoRA** is a superpower because adding noise in a tiny 131K-dim LoRA subspace hurts accuracy way less than adding noise to 70B parameters!"
    ],
    warStory: "A health-tech startup fine-tuned Llama 3 8B on 50,000 private doctor-patient transcripts. Standard fine-tuning leaked verbatim snippets and let a Membership Inference Attack identify 12% of specific patients (62%+ attack AUC—a massive HIPAA liability). Re-training with DP-SGD (`ε = 3.0, δ = 10^-5`) cost ~4% benchmark score, pushed attack accuracy down to **50.2%** (indistinguishable from a 50/50 coin toss!), and gave auditors mathematical proof of non-memorization.",
    whenToUse: [
      "Fine-tuning on PII, clinical notes (HIPAA), financial transactions, customer chats, or GDPR 'Right to be Forgotten' data",
      "Defending fine-tuned models against adversarial training-data extraction and Membership Inference Attacks",
      "Combining **DP-SGD + LoRA** (Opacus / `dp-transformers`) for optimal privacy-utility tradeoff"
    ],
    whenNotOrTrap: [
      "Confusing standard `torch.nn.utils.clip_grad_norm_` (clips *batch* average—ZERO privacy guarantee!) with DP per-sample clipping!",
      "Fine-tuning on 100% public documentation (DP noise adds a ~2–6% utility tax—only pay it for private data)",
      "Defining '1 record' at the single-message level instead of **User-Level DP** if one patient has 40 messages in the dataset!"
    ],
    codePlaybook: `from opacus import PrivacyEngine
# True DP-SGD requires PER-SAMPLE clipping + calibrated Gaussian noise!
privacy_engine = PrivacyEngine()
model, optimizer, loader = privacy_engine.make_private_with_epsilon(
    module=lora_model, optimizer=optimizer, data_loader=train_loader,
    target_epsilon=3.0, target_delta=1e-5, epochs=3, max_grad_norm=1.0
)`
  }
];

window.ARCH_LANES = [
  {
    title: "1. Prompting, Tokenization & Prefix Layer (Before Forward Pass)",
    color: "#38bdf8",
    items: [2, 5, 11]
  },
  {
    title: "2. Knowledge Retrieval & Ranking Layer (RAG Pipeline)",
    color: "#34d399",
    items: [4, 6]
  },
  {
    title: "3. Transformer Core: Position, Distributed Attention, Cache & Sparse FFN",
    color: "#fbbf24",
    items: [10, 14, 1, 12]
  },
  {
    title: "4. Decoding Speed & Output Distribution Control Layer",
    color: "#818cf8",
    items: [8, 3, 9, 15]
  },
  {
    title: "5. Offline Adaptation & Mathematical Trust / Privacy Wrapper",
    color: "#c084fc",
    items: [7, 16, 13]
  }
];

window.QUIZ_DATA = [
  {
    q: "Incident #1: An engineer adds `RequestTimestamp: 2026-12-06T09:12:04Z` to Line 1 of your 4,000-token system prompt for easier debugging. Two weeks later, finance alerts you that your Anthropic API bill jumped from $1,800/mo to $18,000/mo and Time-To-First-Token doubled. What broke?",
    options: ["Tokenizer Bias (#2)", "Prefix Caching Invalidation (#5)", "Mixture of Experts Collapse (#12)", "Medusa Tree Overflow (#15)"],
    answer: 1,
    conceptId: 5,
    explain: "Prefix Caching (#5) hashes prompt token blocks from left to right. Putting a dynamic timestamp at token #1 changes the very first block's hash on every single request, causing a 0% cache hit rate across all 4,000 static tokens! Move dynamic fields to the very end."
  },
  {
    q: "Incident #2: Your restaurant allergen RAG bot aces all positive test queries ('dishes with chicken'), but when a user asks 'Which dishes do NOT contain peanuts?', vector search returns 4 peanut-butter dishes with 0.93 similarity and the LLM recommends them! Why?",
    options: ["Cosine Similarity Trap + Missing Reranker (#4 & #6)", "RoPE Scaling Linear Blur (#10)", "KV Cache FP8 Quantization (#1)", "Temperature=0 GPU Drift (#3)"],
    answer: 0,
    conceptId: 4,
    explain: "Dense embeddings capture topical co-occurrence ('peanuts'), not logical negation ('NOT')—the Cosine Similarity Trap (#4). Fix it with metadata filters + Hybrid BM25 + Cross-Encoder Reranking (#6) where query and chunk attend to each other token-by-token."
  },
  {
    q: "Incident #3: Your live customer-support agent runs hour-long sessions. To keep VRAM bounded after 30 minutes, your code drops the oldest messages (`messages = messages[-25:]`). At minute 31, the model abruptly outputs garbled, repetitive nonsense. Why?",
    options: ["Logit Bias Over-Constraint (#8)", "Speculative Rejection Cascade (#9)", "Evicting the Attention Sink Tokens (#11)", "Differential Privacy Noise (#16)"],
    answer: 2,
    conceptId: 11,
    explain: "Softmax attention scores must sum to 1.0, so transformers dump unused attention mass onto the very first tokens (Attention Sinks, #11). Slicing off index 0 deletes the attention sinks and destabilizes every layer! Always pin the first 4–512 tokens and evict from the middle (StreamingLLM)."
  },
  {
    q: "Incident #4: Mixtral 8×7B says 'only 13B active parameters per token'. You provision 2× A100 40GB GPUs (80 GB total VRAM, plenty for a 13B FP16 model!)—yet model startup immediately crashes with CUDA Out-Of-Memory. Why?",
    options: ["Ring Attention PCIe Bottleneck (#14)", "MoE Requires ALL 47B Total Experts Loaded in VRAM (#12)", "Conformal Quantile Overflow (#13)", "LoRA Rank Too High (#7)"],
    answer: 1,
    conceptId: 12,
    explain: "Mixture of Experts (#12) saves *FLOPs/compute* per token (13B active), NOT *VRAM*! Because the router dynamically chooses 2 of 8 experts per token across the batch, all 46.7B parameters (~94 GB in FP16) must stay resident in GPU memory."
  },
  {
    q: "Incident #5: You feed a 95,000-token commercial contract into a '128K context' model and ask for the termination notice window. It hallucinates a mashup of two clauses from pages 42 and 58 (67% accuracy). What explains this and fixes it?",
    options: ["RoPE Scaling Degradation & Lost-in-the-Middle (#10)", "Tokenizer Byte Fallback (#2)", "Logit Bias -100 (#8)", "DP-SGD Gradient Clipping (#16)"],
    answer: 0,
    conceptId: 10,
    explain: "RoPE Scaling (#10) compresses rotation angles so long inputs don't crash, but compressed position markings lose middle-of-document sharpness ('Lost in the Middle'). Splitting into 24K section chunks + placing critical evidence at start/end raised accuracy from 67% → 91%."
  },
  {
    q: "Incident #6: Legal mandates ZERO mentions of competitor brand 'Samsung' in 1,000,000 daily review summaries, AND Healthcare Compliance mandates a provable 99% guarantee that 'Emergency' triage cases aren't missed. Which pair gives mathematical guarantees instead of 'prompting harder'?",
    options: ["Temperature=0 (#3) + Prefix Caching (#5)", "Logit Bias -100 (#8) + Conformal Prediction (#13)", "LoRA (#7) + RoPE Scaling (#10)", "Medusa Heads (#15) + KV Cache (#1)"],
    answer: 1,
    conceptId: 13,
    explain: "Logit Bias (#8) sets pre-softmax scores to -100 (`exp(-100) ≈ 0`), making banned brand tokens mathematically impossible to sample. Split Conformal Prediction (#13) wraps miscalibrated probabilities in prediction sets with finite-sample 99% coverage guarantees."
  },
  {
    q: "Incident #7: You self-host a custom fine-tuned 70B code model (40 tok/s) that has NO matching smaller sibling model, and you need 2.8× faster single-user decoding with 0% quality change. What is your cleanest systems upgrade?",
    options: ["Medusa Parallel Prediction Heads + Tree Verification (#15)", "Cross-Encoder Reranking (#6)", "Increasing Temperature to 1.4 (#3)", "Standard Batch-Gradient Clipping (#16)"],
    answer: 0,
    conceptId: 15,
    explain: "When you don't want (or don't have) a separate draft model for Speculative Decoding (#9), Medusa Heads (#15) trains 4 tiny heads (<0.3% weights) directly atop the frozen base model in ~2 hours and verifies candidate trees in 1 pass for ~2.8× exact speedup!"
  },
  {
    q: "Incident #8: After fine-tuning an 8B model on 50,000 patient-doctor transcripts, a security researcher runs a Membership Inference Attack and proves 12% of patients were memorized. You try `torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)`—why does the attack STILL succeed?",
    options: ["Because standard clip_grad_norm_ clips the BATCH average, not PER-SAMPLE gradients + calibrated Gaussian noise (#16)", "Because rank r=16 is too small (#7)", "Because KV Cache leaked across users (#1)", "Because cosine similarity matched patient names (#4)"],
    answer: 0,
    conceptId: 16,
    explain: "Standard gradient clipping scales the averaged mini-batch vector—one extreme outlier patient can still dominate that average! True Differential Privacy (DP-SGD, #16) clips EACH individual example's gradient to norm C *before* summing, then adds calibrated Gaussian noise N(0, σ²C²I), dropping attack accuracy to 50.2% (pure coin flip)."
  }
];
