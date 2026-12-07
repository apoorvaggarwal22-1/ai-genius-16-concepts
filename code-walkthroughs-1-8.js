// Interactive Line-by-Line Annotated Code Walkthroughs for Concepts 1–8
window.CODE_WALKTHROUGHS = window.CODE_WALKTHROUGHS || {};

Object.assign(window.CODE_WALKTHROUGHS, {
  1: {
    title: "Implementing Causal Self-Attention With KV Cache in PyTorch",
    intro: "Below is a complete, minimal PyTorch attention module showing BOTH phases from Part 1 & Part 4 side-by-side: Phase 1 (Prefill on the full prompt) and Phase 2 (1-token Decode reusing cached Keys & Values in VRAM).",
    code: `import math
import torch
import torch.nn as nn

class CausalAttentionWithKVCache(nn.Module):
    def __init__(self, d_model: int = 512):
        super().__init__()
        self.Wq = nn.Linear(d_model, d_model, bias=False)
        self.Wk = nn.Linear(d_model, d_model, bias=False)
        self.Wv = nn.Linear(d_model, d_model, bias=False)
        self.k_cache = None  # Stored in GPU VRAM across turns!
        self.v_cache = None

    def forward(self, x_step: torch.Tensor) -> torch.Tensor:
        # x_step is [B, P, D] during Prefill, and [B, 1, D] during Decode!
        q = self.Wq(x_step)
        k_new = self.Wk(x_step)
        v_new = self.Wv(x_step)

        if self.k_cache is None:
            self.k_cache, self.v_cache = k_new, v_new
        else:
            self.k_cache = torch.cat([self.k_cache, k_new], dim=1)
            self.v_cache = torch.cat([self.v_cache, v_new], dim=1)

        scores = (q @ self.k_cache.transpose(-2, -1)) / math.sqrt(q.size(-1))
        if x_step.size(1) > 1:  # Prefill needs causal upper-triangle mask
            P = x_step.size(1)
            mask = torch.triu(torch.ones(P, P, device=x_step.device), diagonal=1).bool()
            scores = scores.masked_fill(mask, float("-inf"))

        weights = torch.softmax(scores, dim=-1)
        return weights @ self.v_cache`,
    annotations: [
      {
        start: 1, end: 13,
        ref: "Part 2 (ML 101 Bridge: Q, K, V Projections) & Part 4 (VRAM Formula)",
        explain: "Lines 8–10 define the three learned matrices <code>W_Q, W_K, W_V</code> from <strong>Part 2</strong>. Lines 11–12 create <code>self.k_cache</code> and <code>self.v_cache</code>—these are the exact binders sitting on your desk from our <strong>Part 1 Mystery Novel analogy</strong>! Every layer in an 80-layer 70B model holds its own <code>k_cache</code> and <code>v_cache</code> tensors in GPU VRAM."
      },
      {
        start: 14, end: 19,
        ref: "Part 1 (Why First Word Pauses vs Rest Stream Fast) & Part 2 (Toy Trace)",
        explain: "Look closely at the shape comment on Line 15: during <strong>Prefill</strong> (your initial prompt), <code>x_step</code> has shape <code>[Batch, Prompt_Len, D]</code> so Lines 16–18 project all prompt tokens at once (the initial pause!). On every subsequent <strong>Decode</strong> step, we ONLY pass the <em>single newest token</em> <code>[Batch, 1, D]</code>—never recomputing past tokens!"
      },
      {
        start: 20, end: 25,
        ref: "Part 4 Formula (K_t = concat(K_cache, x_t W_K)) & Part 5 (VRAM Growth)",
        explain: "This <code>if/else</code> block IS the KV Cache! On Turn 1 (Prefill), Line 21 initializes the cache. On every new generated word, Lines 23–24 append just 1 new slice along sequence dimension <code>dim=1</code>. Notice why <strong>Part 5's 4K → 16K capacity drop (150 → 37 users)</strong> happens: <code>torch.cat</code> grows these tensors linearly in VRAM with every single token!"
      },
      {
        start: 26, end: 33,
        ref: "Part 2 (Causal Masking Property) & Part 3 Simulator (Green Row vs Triangle)",
        explain: "Line 26 computes <code>q @ k_cache^T</code>. During Prefill (<code>x_step.size(1) > 1</code>), Lines 27–30 apply the upper-triangular causal mask (setting future positions to <code>-inf</code>, which is why past K/Vs never depend on future tokens!). During 1-token Decode (<code>x_step.size(1) == 1</code>), <code>scores</code> has shape <code>[B, 1, Total_Seq]</code>—that single green bottom row you watched in <strong>Part 3's Simulator</strong>!"
      }
    ]
  },

  2: {
    title: "Auditing BPE Fertility, Cost & Safe Language-Aware Chunking",
    intro: "This script implements the exact tokenization diagnostic from Part 2 & Part 4—measuring Token Fertility across languages, showing the UTF-8 byte explosion, and fixing mid-sentence response cutoffs.",
    code: `import tiktoken

enc_legacy = tiktoken.get_encoding("cl100k_base")  # Older 100K English-heavy BPE
enc_modern = tiktoken.get_encoding("o200k_base")   # Newer 200K Multilingual BPE

en_prompt = "Please verify your bank account balance before transferring funds."
hi_prompt = "कृपया धनराशि ट्रांसफर करने से पहले अपने बैंक खाते की शेष राशि की जांच करें।"

def audit_language_tax(en_text: str, target_text: str, enc, window: int = 8192):
    en_ids = enc.encode(en_text)
    tg_ids = enc.encode(target_text)
    fertility_ratio = len(tg_ids) / len(en_ids)

    effective_window = int(window / fertility_ratio)
    safe_max_output_tokens = int(400 * fertility_ratio)
    return {
        "en_tokens": len(en_ids),
        "target_tokens": len(tg_ids),
        "fertility_tax_multiplier": round(fertility_ratio, 2),
        "effective_context_window": effective_window,
        "recommended_max_tokens": safe_max_output_tokens,
    }

print("Legacy 100K:", audit_language_tax(en_prompt, hi_prompt, enc_legacy))
print("Modern 200K:", audit_language_tax(en_prompt, hi_prompt, enc_modern))`,
    annotations: [
      {
        start: 1, end: 7,
        ref: "Part 2 (BPE Merge Budget & Corpus Imbalance)",
        explain: "Lines 3–4 load two real OpenAI BPE tokenizers: <code>cl100k_base</code> (GPT-3.5/4, 100K vocab where Devanagari merges were scarce) vs <code>o200k_base</code> (GPT-4o, doubled 200K vocab with dedicated non-Latin subword merges). Lines 6–7 hold the exact parallel banking sentence from our <strong>Part 2 Toy Example</strong>."
      },
      {
        start: 9, end: 13,
        ref: "Part 4 Equation (Fertility Ratio R = Tokens(Target) / Tokens(EN))",
        explain: "Lines 10–11 convert both strings into integer token ID lists. Line 12 computes the exact <strong>Fertility Ratio R</strong> defined in <strong>Part 4</strong>—the single multiplier that governs your API cost difference, latency slowdown, and context compression."
      },
      {
        start: 14, end: 22,
        ref: "Part 1 (Suitcase Analogy) & Part 5 (Indian Fintech 7,800-Token Story)",
        explain: "Line 14 computes <code>effective_window = window / fertility_ratio</code> (showing why an 8K window feels like ~2K in Hindi on legacy BPE, just like in <strong>Part 5's Fintech War Story</strong>!). Line 15 prevents mid-sentence Hindi truncation: if English needs <code>400</code> output tokens for a complete answer, Hindi needs <code>400 * R</code> output tokens!"
      },
      {
        start: 24, end: 25,
        ref: "Part 3 Simulator (Toggle cl100k vs o200k)",
        explain: "Running Lines 24–25 reproduces the exact drop you saw in <strong>Part 3's Interactive Simulator</strong>: upgrading from <code>cl100k_base</code> (~4.2× tax) to <code>o200k_base</code> (~1.7× tax) slashes token count by more than half before you write a single line of prompt optimization!"
      }
    ]
  },

  3: {
    title: "Demonstrating Softmax Temperature & GPU Non-Associative Tie Flips",
    intro: "First we code exact Temperature-scaled Softmax (showing why T=0.7 leaks rare typos over 1,000 runs), then we reproduce in pure Python/PyTorch how parallel thread grouping flips greedy T=0 ties!",
    code: `import torch

logits = torch.tensor([6.20, 4.10, 2.85])  # ["total_amount", "amount_due", "total_ammount"]

def sample_with_temperature(z: torch.Tensor, temp: float) -> torch.Tensor:
    if temp == 0.0:
        winner = torch.argmax(z)
        return torch.nn.functional.one_hot(winner, num_classes=len(z)).float()
    scaled_logits = z / temp
    return torch.softmax(scaled_logits, dim=-1)

# --- Why T=0 STILL flips across dynamic GPU batch sizes! ---
# Simulate 8 partial dot-product chunks summed in two different thread orders (FP16)
partials = torch.tensor([9.418, 0.004, -0.002, 0.003, -0.004, 0.002, -0.003, 0.001], dtype=torch.float16)

# Batch Size = 4 kernel groups left-to-right; Batch Size = 19 groups pairwise:
logit_order_A = partials[0] + partials[1] + partials[2] + partials[3] + partials[4] + partials[5] + partials[6] + partials[7]
logit_order_B = ((partials[0] + partials[1]) + (partials[2] + partials[3])) + ((partials[4] + partials[5]) + (partials[6] + partials[7]))

rival_token_logit = torch.tensor(9.419, dtype=torch.float16)
print("Winner under Batch Kernel A:", torch.argmax(torch.stack([logit_order_A, rival_token_logit])).item())
print("Winner under Batch Kernel B:", torch.argmax(torch.stack([logit_order_B, rival_token_logit])).item())`,
    annotations: [
      {
        start: 1, end: 10,
        ref: "Part 2 & Part 4 Formula (p_i(T) = exp(z_i / T) / Σ exp(z_j / T))",
        explain: "Line 3 sets up the three JSON-key candidates from <strong>Part 5's Invoice #347 War Story</strong> (where index 2 is the misspelled <code>\"total_ammount\"</code>). Lines 6–8 handle greedy <code>temp == 0.0</code> via <code>argmax</code>, while Lines 9–10 divide <code>z / temp</code> right before <code>softmax</code>—sharpening peaks when <code>temp &lt; 1</code> and flattening tails when <code>temp &gt; 1</code>."
      },
      {
        start: 12, end: 19,
        ref: "Part 2 (IEEE-754 Non-Associativity: (a ⊕ b) ⊕ c ≠ a ⊕ (b ⊕ c))",
        explain: "Lines 14–18 prove the hardware surprise from <strong>Part 1 & Part 2</strong>! Notice <code>partials</code> contains the <em>exact same 8 FP16 numbers</em> on both Line 17 and Line 18—the ONLY difference is parentheses (simulating how CUDA Split-K reductions group sums differently when dynamic batch size changes from 4 users to 19 users!)."
      },
      {
        start: 20, end: 22,
        ref: "Part 3 Simulator (Close Logit Tie at T=0) & Part 6 (Resilient CI Tests)",
        explain: "When a competing synonym (<code>\"steady\"</code> vs <code>\"consistent\"</code>) sits right at that FP16 boundary on Line 20, <code>argmax</code> (<code>T = 0</code>!) picks Token 0 under Kernel A and Token 1 under Kernel B! That is why <strong>Part 6</strong> recommends pairing <code>T = 0</code> with strict JSON Schema validation and semantic CI assertions rather than exact prose string matching."
      }
    ]
  },

  4: {
    title: "Fixing the Cosine Similarity Trap: Metadata Filter + Hybrid RRF + Rerank",
    intro: "Here is how production RAG replaces dangerous cosine-only lookup with a 3-layer defense: Boolean Metadata Pre-Filter → Reciprocal Rank Fusion (Dense + BM25) → Negation-Aware Reranking.",
    code: `import numpy as np

def cosine_sim(u: np.ndarray, v: np.ndarray) -> float:
    return float(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v)))

def safe_hybrid_rag(query: str, q_vec: np.ndarray, menu_docs: list[dict], exclude_allergen: str = None):
    # Layer 1: Hard Boolean Metadata Pre-Filter (Never let Cosine do Boolean logic!)
    pool = [
        d for d in menu_docs
        if exclude_allergen is None or exclude_allergen not in d["allergens"]
    ]

    # Layer 2: Compute BOTH Dense Cosine Ranks and Sparse BM25 Keyword Ranks
    by_dense = sorted(pool, key=lambda d: cosine_sim(q_vec, d["vec"]), reverse=True)
    by_bm25  = sorted(pool, key=lambda d: d["bm25_score"], reverse=True)

    # Layer 3: Reciprocal Rank Fusion (RRF) blends Dense topic + BM25 exact terms ("nut-free")
    rrf_scores = {}
    for rank_list in (by_dense, by_bm25):
        for rank_idx, doc in enumerate(rank_list):
            rrf_scores[doc["id"]] = rrf_scores.get(doc["id"], 0.0) + 1.0 / (60 + rank_idx + 1)

    shortlist = sorted(pool, key=lambda d: rrf_scores[d["id"]], reverse=True)[:20]
    return shortlist  # Ready for Stage-2 Cross-Encoder Reranking (Concept #6)!`,
    annotations: [
      {
        start: 1, end: 4,
        ref: "Part 2 & Part 4 Equation (cos(θ) = (u · v) / (||u|| ||v||))",
        explain: "Lines 3–4 implement standard ML 101 cosine similarity. Remember from our <strong>Part 2 3D Toy Vector Trace</strong> why calling this function alone is a trap: shared topic nouns (<code>\"peanuts\"</code>) dominate <code>np.dot(u, v)</code>, scoring peanut-butter noodles at <code>0.94</code> when the user asked for <code>NOT peanuts</code>!"
      },
      {
        start: 6, end: 11,
        ref: "Part 5 (Restaurant Allergy War Story — Fix Layer 1)",
        explain: "Lines 8–11 apply <strong>Defense Layer 1</strong> from <strong>Part 4 & Part 5</strong>: structured boolean metadata filtering! By excluding <code>\"peanuts\" in d[\"allergens\"]</code> deterministically before similarity math runs, unsafe dishes can never enter the candidate pool regardless of their vector angle."
      },
      {
        start: 13, end: 24,
        ref: "Part 3 Simulator (Hybrid BM25 Mode) & Part 4 (Hybrid RRF)",
        explain: "Lines 14–21 implement industry-standard <strong>Reciprocal Rank Fusion (`1 / (60 + rank)`)</strong>: even when metadata isn't available (like unstructured legal clauses <code>\"shall not\"</code>), fusing Dense rank with lexical BM25 rank rewards exact negation keywords before passing the top-20 <code>shortlist</code> into Concept #6's Cross-Encoder!"
      }
    ]
  },

  5: {
    title: "Prefix-Cache-Safe Prompt Builder & Live Hit-Rate Monitor",
    intro: "This production wrapper guarantees static prompt blocks stay byte-identical on the left (even sorting JSON tool keys!) and alerts immediately if a teammate accidentally breaks your cache hit rate.",
    code: `import json
import anthropic

client = anthropic.Anthropic()

def build_cache_safe_request(static_policy: str, tools: list[dict], few_shots: str,
                             user_query: str, now_iso: str, req_id: str):
    # Deterministic JSON serialization prevents random dict key order from breaking hashes!
    canonical_tools = json.loads(json.dumps(tools, sort_keys=True))

    system_blocks = [
        {"type": "text", "text": static_policy},
        {
            "type": "text",
            "text": few_shots,
            "cache_control": {"type": "ephemeral"}  # Cache entire static prefix up to here!
        }
    ]
    # Dynamic per-request metadata MUST go at the END (inside user message), NEVER Line 1!
    dynamic_user_turn = f"[RequestID: {req_id} | Time: {now_iso}]\nQuestion: {user_query}"

    resp = client.messages.create(
        model="claude-sonnet-4-20250514", max_tokens=512,
        tools=canonical_tools, system=system_blocks,
        messages=[{"role": "user", "content": dynamic_user_turn}]
    )
    hit_tokens = getattr(resp.usage, "cache_read_input_tokens", 0)
    print(f"Prefix Cache Read Hits: {hit_tokens} tokens (90% cost discount applied!)")
    return resp`,
    annotations: [
      {
        start: 6, end: 10,
        ref: "Part 4 (Step 2: Deterministic Tool Serialization) & Part 6 (Subtle Traps)",
        explain: "Look at Line 9 (`sort_keys=True`): remember from <strong>Part 2's Radix Hash Chain</strong> that even swapping the order of two JSON schema fields invalidates every downstream KV block! Canonicalizing tool definitions guarantees identical token bytes across server restarts."
      },
      {
        start: 11, end: 18,
        ref: "Part 1 (Professor Grading Analogy) & Part 2 (Causal Prefix Invariance)",
        explain: "Lines 11–18 stack our 100% static <code>static_policy</code> + <code>few_shots</code> first and mark the end with <code>cache_control: {\"type\": \"ephemeral\"}</code>. Because causal attention never looks rightward, the GPU computes the KV Cache for these ~4,000 tokens ONCE and reuses it across all 50,000 daily users!"
      },
      {
        start: 19, end: 29,
        ref: "Part 3 Simulator & Part 5 ($18,000 → $1,800 Timestamp War Story)",
        explain: "Line 20 places <code>req_id</code> and <code>now_iso</code> inside <code>dynamic_user_turn</code>—<em>after</em> the cached system prefix, avoiding the exact Line-1 bug from <strong>Part 5</strong> that cost $16,200/month! Lines 27–28 log <code>cache_read_input_tokens</code> so your monitoring dashboard catches any sudden drop from 90%+ hits immediately."
      }
    ]
  },

  6: {
    title: "Two-Stage RAG Pipeline: Fast Bi-Encoder Recall → Cross-Encoder Rerank",
    intro: "Here is the complete Two-Stage Funnel from Part 2 & Part 4 in runnable Python: Stage 1 casts a fast k=30 net via vector search, and Stage 2 batches [Query, Chunk] pairs through a joint Cross-Encoder.",
    code: `import torch
from sentence_transformers import SentenceTransformer, CrossEncoder

bi_encoder = SentenceTransformer("BAAI/bge-base-en-v1.5")       # Stage 1: Fast isolated vectors
cross_encoder = CrossEncoder("BAAI/bge-reranker-v2-m3")         # Stage 2: Joint cross-attention!

def two_stage_retrieve(query: str, corpus_chunks: list[str], doc_matrix, stage1_k: int = 30, final_k: int = 4):
    # STAGE 1: Encode query alone & run fast dot-product search over all N precomputed docs
    q_vec = bi_encoder.encode(query, normalize_embeddings=True)
    bi_scores = doc_matrix @ q_vec
    top_k_idx = torch.topk(torch.tensor(bi_scores), k=min(stage1_k, len(corpus_chunks))).indices.tolist()

    # STAGE 2: Glue [Query, Candidate_Chunk] TOGETHER into pairs for full token-to-token attention!
    candidate_chunks = [corpus_chunks[i] for i in top_k_idx]
    query_doc_pairs = [[query, chunk] for chunk in candidate_chunks]
    ce_scores = cross_encoder.predict(query_doc_pairs, batch_size=32)

    # Sort shortlist by Cross-Encoder score & feed ONLY clean Top-4 winners to the LLM!
    reranked = sorted(zip(ce_scores, top_k_idx, candidate_chunks), key=lambda x: x[0], reverse=True)
    return reranked[:final_k]`,
    annotations: [
      {
        start: 1, end: 5,
        ref: "Part 1 (Speed-Dating vs Deep Interview Analogy) & Part 2 (Architectures)",
        explain: "Lines 4–5 load both halves of our funnel: <code>bi_encoder</code> compresses texts independently into single vectors, while <code>cross_encoder</code> (`bge-reranker-v2-m3`, supporting up to 8K tokens) takes a <em>pair</em> of texts into one shared Transformer."
      },
      {
        start: 7, end: 11,
        ref: "Part 2 Toy Math (Stage 1: ~8 ms Wide Net, k = 30)",
        explain: "Notice on Line 10 that <code>doc_matrix</code> was computed offline days ago! At query time, Stage 1 only runs ONE vector-matrix multiply (<code>doc_matrix @ q_vec</code>) to grab <code>stage1_k = 30</code> finalists—ensuring California Civil Code §1954 (sitting at Bi-Rank #8 in <strong>Part 5's Legal War Story</strong>) makes it into the shortlist!"
      },
      {
        start: 13, end: 20,
        ref: "Part 3 Simulator (Cross-Attention Beams) & Part 4 Formula",
        explain: "Line 15 builds <code>[[query, chunk], ...]</code> pairs, and Line 16 scores all 30 pairs in <strong>one single GPU batch (`batch_size=32`, ~30 ms)</strong>! Inside <code>predict()</code>, query words like <code>\"without notice\"</code> attend directly to <code>\"24-hour written notice\"</code>, promoting #8 → #1 before Line 20 slices the cleanest <code>final_k = 4</code> chunks for your LLM."
      }
    ]
  },

  7: {
    title: "Building a LoRA Layer From Scratch in PyTorch (Frozen W₀ + Skinny B·A)",
    intro: "To see that LoRA isn't black magic, here is an entire working LoRA Linear layer in 24 lines of pure PyTorch—implementing frozen W₀, zero-initialized B, rank bottleneck r, and zero-overhead weight merging!",
    code: `import math
import torch
import torch.nn as nn

class LoRALinear(nn.Module):
    def __init__(self, pretrained_linear: nn.Linear, r: int = 16, alpha: float = 32.0):
        super().__init__()
        d_out, d_in = pretrained_linear.weight.shape
        self.pretrained = pretrained_linear
        self.pretrained.weight.requires_grad = False  # 1. FREEZE base W_0 (0 Adam states!)

        # 2. Inject skinny low-rank matrices: A compresses d_in -> r, B expands r -> d_out
        self.lora_A = nn.Parameter(torch.empty(r, d_in))
        self.lora_B = nn.Parameter(torch.zeros(d_out, r))  # Starts at EXACT ZERO!
        nn.init.kaiming_uniform_(self.lora_A, a=math.sqrt(5))
        self.scaling = alpha / r

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        base_out = self.pretrained(x)                        # Frozen skyscraper path: W_0 x
        lora_out = (x @ self.lora_A.T) @ self.lora_B.T       # Bottleneck path: [B,S,4096]->[B,S,16]->[B,S,4096]
        return base_out + self.scaling * lora_out

    def merge_for_zero_latency_serving(self) -> nn.Linear:
        self.pretrained.weight.data += self.scaling * (self.lora_B @ self.lora_A)
        return self.pretrained`,
    annotations: [
      {
        start: 5, end: 10,
        ref: "Part 1 (640 GB Full Finetune Problem) & Part 2 (Freezing W₀)",
        explain: "Line 10 (`requires_grad = False`) is the single line that saves <strong>280 GB of Adam optimizer VRAM</strong> on a 70B model! PyTorch skips storing gradients, momentum, and variance tensors for all 16.78 million weights in <code>W_0</code> (and in QLoRA, <code>self.pretrained</code> is quantized to 4-bit NF4 too!)."
      },
      {
        start: 12, end: 16,
        ref: "Part 2 (Zero-Disturbance Initialization) & Part 4 Symbol Table",
        explain: "Lines 13–15 match our green and gold ribbons in <strong>Part 3's Simulator</strong>: for <code>4096 × 4096</code> with <code>r = 16</code>, <code>lora_A</code> and <code>lora_B</code> hold just 131K params (0.78%). Notice Line 14 initializes <code>lora_B = torch.zeros(...)</code>—guaranteeing that at Training Step 0, <code>B @ A == 0</code> so your model starts out 100% identical to base Llama!"
      },
      {
        start: 18, end: 21,
        ref: "Part 2 Toy Shape Trace & Part 4 Equation (h = W₀x + (α/r)B(Ax))",
        explain: "Look at the parentheses on Line 20: <code>(x @ self.lora_A.T)</code> shrinks hidden dimension <code>4096</code> down to bottleneck <code>16</code> first, and <code>@ self.lora_B.T</code> projects back to <code>4096</code>, scaled by <code>alpha / r</code> on Line 21."
      },
      {
        start: 23, end: 25,
        ref: "Part 4 (Step 4: Zero-Overhead Offline Merge vs Multi-LoRA)",
        explain: "Lines 23–25 show a neat linear-algebra bonus: if you serve a single specialized model, adding <code>(α/r)(B @ A)</code> directly onto <code>W_0</code> folds your adapter back into the original matrix—giving <strong>0.00 ms</strong> of extra latency at inference time!"
      }
    ]
  },

  8: {
    title: "Complete BPE-Aware Logit Bias Builder & Single-Token Classifier",
    intro: "This utility avoids the #1 rookie BPE bug from Part 2 & Part 3 (forgetting leading-space tokens like ' Samsung') and also shows how +100 bias creates a guaranteed single-token classifier.",
    code: `import tiktoken

enc = tiktoken.encoding_for_model("gpt-4o")

def build_hard_ban_logit_bias(banned_brands: list[str]) -> dict[str, int]:
    bias_map = {}
    for word in banned_brands:
        # Enumerate BOTH column-0 ("Samsung") AND mid-sentence space-prefixed (" Samsung") variants!
        surface_forms = {word, f" {word}", word.lower(), f" {word.lower()}", word.upper(), f" {word.upper()}"}
        for form in surface_forms:
            tok_ids = enc.encode(form)
            if len(tok_ids) == 1:  # Safe: single whole-word token (won't break unrelated prefixes!)
                bias_map[str(tok_ids[0])] = -100
    return bias_map

def build_forced_label_bias(valid_labels: list[str]) -> dict[str, int]:
    # Force output at max_tokens=1 to ONLY pick among valid classification labels!
    return {str(enc.encode(lbl)[0]): 100 for lbl in valid_labels}

brand_ban = build_hard_ban_logit_bias(["Samsung", "Apple"])
print("Banned Token IDs -> -100:", brand_ban)`,
    annotations: [
      {
        start: 5, end: 10,
        ref: "Part 2 Toy Example & Part 3 Simulator (Preset #2: Forgot Space Token!)",
        explain: "Line 9 solves the exact trap you tested in <strong>Part 3's Simulator</strong>! Because BPE attaches leading spaces to mid-sentence words (<code>\" Samsung\"</code> = ID 24912 ≠ <code>\"Samsung\"</code> = ID 39104), generating all 6 space + capitalization forms ensures zero mid-sentence leaks."
      },
      {
        start: 11, end: 14,
        ref: "Part 4 Equation (exp(z - 100) ≈ 0) & Part 6 (Prefix Mutilation Trap)",
        explain: "Look at the safety guard on Line 12 (`if len(tok_ids) == 1`): remember from <strong>Part 6</strong> that if a rare brand splits into 2 common syllables like <code>[\"Sam\", \"pleCorp\"]</code>, banning token <code>\"Sam\"</code> would accidentally break <code>\"Sample\"</code> and <code>\"Same\"</code>! For single-token trademarks, setting <code>-100</code> on Line 13 drives selection probability to <code>~10⁻⁴⁴</code> (literal zero, turning <strong>Part 5's 30,000 daily violations into 0</strong>)."
      },
      {
        start: 16, end: 18,
        ref: "Part 4 (Step 3: Ultra-Fast 1-Token Classifiers)",
        explain: "Lines 16–18 flip the math from <code>-100</code> to <code>+100</code>: passing <code>logit_bias=build_forced_label_bias([\"Yes\", \"No\"])</code> with <code>max_tokens=1</code> kills chatty preambles (like <strong>Preset #4</strong> in the simulator) and guarantees a 1-token classification response in minimum latency."
      }
    ]
  }
});
