// Interactive Line-by-Line Annotated Code Walkthroughs for Concepts 9–16
window.CODE_WALKTHROUGHS = window.CODE_WALKTHROUGHS || {};

Object.assign(window.CODE_WALKTHROUGHS, {
  9: {
    title: "Lossless Speculative Decoding Step (Draft Proposes γ → Target Verifies in 1 Pass)",
    intro: "Here is the exact mathematical algorithm behind Speculative Decoding from Part 2 & Part 4—showing how 1 parallel call to Target 70B verifies all γ draft tokens AND guarantees the exact 70B output distribution!",
    code: `import torch

def speculative_decode_step(prompt_ids: list[int], draft_8b, target_70b, gamma: int = 5):
    # 1. Fast Draft 8B proposes gamma=5 candidate tokens + their draft probabilities q(x)
    draft_tokens, q_probs = [], []
    curr = list(prompt_ids)
    for _ in range(gamma):
        probs = torch.softmax(draft_8b(torch.tensor([curr]))[0, -1], dim=-1)
        tok = int(torch.multinomial(probs, num_samples=1))
        draft_tokens.append(tok)
        q_probs.append(probs)
        curr.append(tok)

    # 2. ONE Parallel 70B Forward Pass evaluates prompt_last + all 5 draft tokens at once!
    seq = torch.tensor([prompt_ids + draft_tokens])
    target_logits = target_70b(seq)[0, -(gamma + 1):]  # Shape: [gamma + 1, vocab_size]
    p_probs = torch.softmax(target_logits, dim=-1)

    # 3. Lossless Rejection Sampling: accept prefix while u <= min(1, p(x) / q(x))
    accepted = []
    for i, tok in enumerate(draft_tokens):
        accept_ratio = min(1.0, float(p_probs[i, tok] / (q_probs[i][tok] + 1e-12)))
        if torch.rand(1).item() <= accept_ratio:
            accepted.append(tok)
        else:
            # Mismatch! Sample exact corrected token from residual max(0, p - q) & stop!
            residual = torch.clamp(p_probs[i] - q_probs[i], min=0.0)
            corrected_tok = int(torch.multinomial(residual / residual.sum(), 1))
            return accepted + [corrected_tok]

    # 4. All gamma draft tokens matched! Emit free (gamma + 1)-th bonus token from 70B!
    bonus_tok = int(torch.multinomial(p_probs[gamma], 1))
    return accepted + [bonus_tok]`,
    annotations: [
      {
        start: 3, end: 12,
        ref: "Part 1 (Junior Intern Analogy) & Part 2 Toy Trace (5 × 3.5 ms Draft)",
        explain: "Lines 5–12 run the tiny <code>draft_8b</code> model sequentially <code>gamma = 5</code> times, saving each proposed token ID in <code>draft_tokens</code> and its probability distribution in <code>q_probs</code>."
      },
      {
        start: 14, end: 17,
        ref: "Part 2 (GPU Memory-Bandwidth Wall — Checking 6 Tokens Costs Same ~30ms as 1!)",
        explain: "Line 16 is the entire secret of Speculative Decoding: instead of calling <code>target_70b</code> 5 separate times, we feed <code>prompt_ids + draft_tokens</code> into <strong>ONE single parallel forward pass</strong>! While 140 GB of 70B weights stream across HBM once, idle Tensor Cores return <code>gamma + 1</code> true probability distributions simultaneously."
      },
      {
        start: 19, end: 29,
        ref: "Part 4 Formula (min(1, p(x)/q(x))) & Part 3 Simulator (Policy Bug Catch!)",
        explain: "Lines 21–29 guarantee <strong>0.0% quality loss</strong>: whenever <code>p &gt;= q</code>, <code>accept_ratio == 1.0</code> (instant accept!). At the first mismatch (`else` on Line 25, like when 8B guessed <code>.cost</code> or <code>3 days</code> in <strong>Part 3's Simulator</strong>), Lines 27–28 sample the exact corrected replacement from <code>max(0, p - q)</code>—mathematically proving the final token follows <code>p_target</code> identically!"
      },
      {
        start: 31, end: 33,
        ref: "Part 2 Toy Trace (Free Bonus Token #6!)",
        explain: "If the loop finishes without breaking, all 5 drafted tokens were approved! Because <code>target_logits</code> on Line 16 has length <code>gamma + 1</code>, index <code>p_probs[gamma]</code> already holds 70B's prediction for Token #6—giving us <strong>6 exact 70B tokens in 1 pass</strong>!"
      }
    ]
  },

  10: {
    title: "2D RoPE Rotation Matrices & NTK-Aware Frequency Scaling in PyTorch",
    intro: "Here is the exact 2D rotation clock from Part 2 & Part 3—showing both standard RoPE and how NTK-Aware scaling stretches slow long-range clocks while keeping fast local grammar clocks sharp!",
    code: `import torch

def build_rope_angles(max_pos: int, d_head: int = 64, base: float = 10000.0, scale_s: float = 1.0):
    # NTK-Aware Scaling shifts 'base' so fast local clocks stay crisp while slow clocks stretch!
    if scale_s > 1.0:
        base = base * (scale_s ** (d_head / (d_head - 2)))

    pair_idx = torch.arange(0, d_head, 2).float()
    theta = 1.0 / (base ** (pair_idx / d_head))          # Shape: [d_head / 2] (fast -> slow)
    positions = torch.arange(max_pos).float()            # Shape: [max_pos]
    angles = torch.outer(positions, theta)               # Angle m * theta_i for every (pos, pair)
    return torch.cos(angles), torch.sin(angles)

def apply_rope_2d_rotation(x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor) -> torch.Tensor:
    # Split hidden vector [Seq, d_head] into 2D coordinate pairs (x1, x2)
    x1 = x[..., 0::2]
    x2 = x[..., 1::2]
    # Exact 2D rotation matrix from Part 4: [x1*cos - x2*sin, x1*sin + x2*cos]
    rot_x1 = x1 * cos - x2 * sin
    rot_x2 = x1 * sin + x2 * cos
    return torch.stack([rot_x1, rot_x2], dim=-1).flatten(-2)`,
    annotations: [
      {
        start: 3, end: 6,
        ref: "Part 2 (Linear vs NTK/YaRN Scaling) & Part 4 Formula",
        explain: "Lines 5–6 implement the exact <strong>NTK-Aware RoPE Scaling</strong> formula from <strong>Part 4</strong> (`base' = base * s^(d/(d-2))`)! Unlike naive Linear scaling (which divides every position by <code>s</code> and blurs adjacent words), expanding <code>base</code> stretches long-range wavelengths while preserving local grammar resolution."
      },
      {
        start: 8, end: 12,
        ref: "Part 1 (Multi-Dial Watch Analogy) & Part 4 Symbol Table (m · θ_i)",
        explain: "Line 9 computes <code>theta_i = base^(-2i/d)</code>: small <code>i</code> spins fast (the watch's second-hand), large <code>i</code> spins slowly (the hour-hand). Line 11 takes the outer product <code>m * theta_i</code>—the exact clock angle visualized on the left dial of <strong>Part 3's Simulator</strong>!"
      },
      {
        start: 14, end: 21,
        ref: "Part 2 (Relative Distance Invariance) & Part 4 2D Rotation Matrix",
        explain: "Lines 16–20 split each vector into even/odd 2D pairs <code>(x1, x2)</code> and apply <code>[[cos, -sin], [sin, cos]]</code>. When rotated Query <code>q_m</code> dots with rotated Key <code>k_n</code>, their product depends purely on <code>(m - n) * theta_i</code>!"
      }
    ]
  },

  11: {
    title: "StreamingLLM Cache Eviction: Pinning Attention Sinks vs Naive FIFO",
    intro: "This code implements StreamingLLM's two-part KV Cache manager from Part 2 & Part 4—permanently pinning the first 4 sink tokens while evicting middle tokens so long conversations never collapse!",
    code: `import torch

class StreamingLLMCache:
    def __init__(self, num_sink_tokens: int = 4, recent_window: int = 1020):
        self.sinks = num_sink_tokens      # Pinned initial tokens [0..3] (Never evict!)
        self.window = recent_window       # Rolling recent conversation tail

    def evict_middle_safely(self, k_cache: torch.Tensor, v_cache: torch.Tensor):
        # k_cache, v_cache shape: [Batch, Heads, Seq_Len, Head_Dim]
        seq_len = k_cache.size(2)
        max_capacity = self.sinks + self.window
        if seq_len <= max_capacity:
            return k_cache, v_cache

        # Keep [Pinned Sinks 0..3] + [Most Recent W tokens]; evict ONLY from the MIDDLE!
        k_sinks, v_sinks = k_cache[:, :, :self.sinks, :], v_cache[:, :, :self.sinks, :]
        k_recent = k_cache[:, :, -self.window:, :]
        v_recent = v_cache[:, :, -self.window:, :]

        k_kept = torch.cat([k_sinks, k_recent], dim=2)
        v_kept = torch.cat([v_sinks, v_recent], dim=2)
        # Note: Re-apply contiguous in-cache RoPE positions [0 .. max_capacity-1] next step!
        return k_kept, v_kept`,
    annotations: [
      {
        start: 3, end: 6,
        ref: "Part 1 (Desk #0 Abstain Bucket Analogy) & Part 2 (Softmax Sum = 1.0)",
        explain: "Lines 4–6 set <code>num_sink_tokens = 4</code> and <code>recent_window = 1020</code> (total fixed VRAM = 1,024 tokens!). Remember from <strong>Part 2</strong> why those first 4 tokens are sacred: idle attention heads dump 60–90% of their mandatory <code>1.0</code> Softmax budget onto tokens <code>0..3</code>!"
      },
      {
        start: 8, end: 13,
        ref: "Part 5 (Minute 0–30 Normal Operation)",
        explain: "While conversation length <code>seq_len &lt;= 1024</code> (like Minutes 0–30 in <strong>Part 3's Simulator</strong>), Lines 12–13 return the full KV cache untouched."
      },
      {
        start: 15, end: 23,
        ref: "Part 3 Simulator (StreamingLLM Mode) & Part 4 Formula (KV[0:4] ⊕ KV[t-W:t])",
        explain: "Look at Lines 16–21: instead of naive <code>k_cache[:, :, -max_capacity:, :]</code> (which deletes <code>0..3</code> and caused <strong>Part 5's Minute-31 perplexity collapse</strong>!), we slice <code>:self.sinks</code> from the very front AND <code>-self.window:</code> from the back, dropping middle tokens cleanly while keeping perplexity flat forever!"
      }
    ]
  },

  12: {
    title: "Sparse Top-2 Mixture-of-Experts (MoE) Layer With Load-Balancing Loss",
    intro: "Here is a complete PyTorch MoE Feed-Forward layer matching Mixtral 8×7B—showing how the Router wakes up only 2 of 8 experts per token AND how the auxiliary loss prevents Expert Collapse!",
    code: `import torch
import torch.nn as nn

class SparseMoELayer(nn.Module):
    def __init__(self, d_model: int = 512, num_experts: int = 8, top_k: int = 2):
        super().__init__()
        self.num_experts, self.top_k = num_experts, top_k
        self.router = nn.Linear(d_model, num_experts, bias=False)  # Tiny [D x 8] triage nurse!
        # ALL 8 Experts MUST live in GPU VRAM simultaneously (94 GB in Mixtral FP16)!
        self.experts = nn.ModuleList([
            nn.Sequential(nn.Linear(d_model, 4 * d_model), nn.SiLU(), nn.Linear(4 * d_model, d_model))
            for _ in range(num_experts)
        ])

    def forward(self, x: torch.Tensor):
        # x shape: [Num_Tokens, d_model]
        router_logits = self.router(x)                             # [T, 8]
        router_probs = torch.softmax(router_logits, dim=-1)
        top2_vals, top2_idx = torch.topk(router_probs, k=self.top_k, dim=-1)
        gates = top2_vals / top2_vals.sum(dim=-1, keepdim=True)    # Renormalize Top-2 to sum to 1!

        out = torch.zeros_like(x)
        for slot in range(self.top_k):
            for exp_id in range(self.num_experts):
                tok_mask = (top2_idx[:, slot] == exp_id)
                if tok_mask.any():  # Sleeping experts with 0 routed tokens run ZERO FLOPs!
                    out[tok_mask] += gates[tok_mask, slot:slot+1] * self.experts[exp_id](x[tok_mask])

        # Auxiliary Load-Balancing Loss prevents Expert Collapse (Part 3 Toggle #2)!
        frac_routed = torch.one_hot(top2_idx[:, 0], self.num_experts).float().mean(dim=0)
        aux_loss = self.num_experts * torch.sum(frac_routed * router_probs.mean(dim=0))
        return out, aux_loss`,
    annotations: [
      {
        start: 5, end: 13,
        ref: "Part 1 (8 Specialist Doctors Analogy) & Part 5 (2×40GB OOM Crash!)",
        explain: "Line 8 creates the tiny <code>router</code> matrix, while Lines 10–13 instantiate all 8 <code>experts</code> inside <code>nn.ModuleList</code>. Notice why <strong>Part 5's 2× A100-40GB setup crashed with OOM</strong>: when you call <code>model.to('cuda')</code>, PyTorch loads ALL 8 experts into VRAM because any expert might be needed on the next microsecond!"
      },
      {
        start: 15, end: 20,
        ref: "Part 2 Toy Math & Part 4 Formula (Top2(x W_g))",
        explain: "Lines 17–19 score all 8 experts for every token and pick only the <code>top_k = 2</code> winners. Line 20 renormalizes those 2 gate weights so <code>g_1 + g_2 == 1.0</code>."
      },
      {
        start: 22, end: 27,
        ref: "Part 3 Simulator (Green Active Beams vs Dark Sleeping Boxes)",
        explain: "Look at Line 26 (`if tok_mask.any()`): for a single token like <code>\"SELECT\"</code>, <code>tok_mask</code> is True for ONLY 2 out of 8 experts—the other 6 <code>self.experts[exp_id]</code> modules are completely skipped (0 FLOPs, ~13B speed)!"
      },
      {
        start: 29, end: 32,
        ref: "Part 3 Simulator (Expert Collapse Toggle) & Part 4 (Step 3)",
        explain: "Lines 30–31 compute the Switch-Transformer <strong>Auxiliary Load-Balancing Loss</strong>: it reaches its minimum when every expert receives an equal `1/8 = 12.5%` share of tokens—preventing the router from collapsing onto just 2 overworked experts during training!"
      }
    ]
  },

  13: {
    title: "Split Conformal Prediction Wrapper (Calibration + Guaranteed Triage Sets)",
    intro: "In just 24 lines of dependency-free Python, this implements Pile 2 Calibration (finding q̂) and Live Inference Set Construction—mathematically guaranteeing ≥ (1 - α) true-label coverage!",
    code: `import math

URGENCY_LABELS = ["Low", "Medium", "High", "Emergency"]

def split_conformal_calibrate(cal_probs: list[list[float]], cal_true: list[int], alpha: float = 0.01):
    """Offline calibration on n >= 500 held-out patients (alpha=0.01 -> 99% guarantee!)."""
    n = len(cal_true)
    # 1. Nonconformity ('surprise') score s_i = 1 - p_hat(true_label | X_i)
    surprise_scores = sorted(1.0 - p[y_true] for p, y_true in zip(cal_probs, cal_true))

    # 2. Finite-sample rank ceil((n + 1) * (1 - alpha)) guarantees P(Y_new in C(X_new)) >= 1 - alpha!
    q_rank = min(n - 1, math.ceil((n + 1) * (1.0 - alpha)) - 1)
    return surprise_scores[q_rank]

def predict_with_guarantee(probs_new: list[float], q_hat: float) -> dict:
    # 3. Include every class y whose surprise (1 - p(y|x)) <= q_hat  <=>  p(y|x) >= 1 - q_hat
    pred_set = [lbl for lbl, p in zip(URGENCY_LABELS, probs_new) if (1.0 - p) <= q_hat]
    return {
        "raw_argmax_guess": URGENCY_LABELS[probs_new.index(max(probs_new))],
        "guaranteed_set": pred_set,
        "escalate_to_doctor": len(pred_set) != 1,  # Singleton = auto-act; Size >= 2 = human MD!
    }`,
    annotations: [
      {
        start: 5, end: 9,
        ref: "Part 1 (500 Practice Arrows Analogy) & Part 4 Symbol Table (s_i)",
        explain: "Line 9 computes the exact nonconformity ('model surprise') score <code>1.0 - p[y_true]</code> on your untouched calibration pile. If the overconfident LLM gave a true heart attack only <code>0.19</code> probability, <code>s_i = 0.81</code> records that huge surprise honestly!"
      },
      {
        start: 11, end: 13,
        ref: "Part 2 (Rank Symmetry Proof) & Part 4 Quantile Formula (⌈(n+1)(1-α)⌉ / n)",
        explain: "Line 12 implements the exact <code>(n + 1) * (1 - alpha)</code> rank cutoff that powers the dashed gold line in <strong>Part 3's Histogram Simulator</strong>! That tiny <code>+ 1</code> accounts for the new unseen test patient among the <code>n + 1</code> exchangeable patients, making the finite-sample guarantee completely airtight."
      },
      {
        start: 15, end: 22,
        ref: "Part 3 Simulator (Case 2 Cardiac vs Case 1 Fracture) & Part 5 War Story",
        explain: "Line 17 constructs <code>C(X_new)</code> in microseconds. Look at Line 21: when clear wrist fracture returns <code>[\"High\"]</code> (`len == 1`), it auto-routes; when hidden cardiac chest tightness returns <code>[\"Medium\", \"High\", \"Emergency\"]</code> (`len == 3`), <code>escalate_to_doctor</code> fires—catching the emergency that <code>raw_argmax_guess</code> (`\"Medium\"`) missed!"
      }
    ]
  },

  14: {
    title: "Exact Ring Attention via Blockwise Online Softmax (0.0% Error Proof)",
    intro: "How can 256 GPUs compute exact Softmax across 1,000,000 tokens when each GPU only holds 4,096 tokens at a time? This runnable PyTorch function implements the exact Ring Orbit + Online Softmax rescaling from Part 2!",
    code: `import math
import torch

def ring_attention_exact(q_chunks: list[torch.Tensor], k_chunks: list[torch.Tensor], v_chunks: list[torch.Tensor]):
    P = len(q_chunks)               # Number of GPUs in the ring (each holds N/P tokens)
    d = q_chunks[0].size(-1)
    # Each GPU g tracks ONLY stationary Q_g, running max m_g, running sum l_g, and output O_g!
    m = [torch.full((q.size(0), 1), float("-inf")) for q in q_chunks]
    l = [torch.zeros((q.size(0), 1)) for q in q_chunks]
    O = [torch.zeros_like(q) for q in q_chunks]

    for ring_step in range(P):      # P clockwise passes around the NVLink / TPU-ICI ring!
        for g in range(P):
            kv_idx = (g - ring_step) % P  # Circulating KV block currently visiting GPU g
            scores = (q_chunks[g] @ k_chunks[kv_idx].T) / math.sqrt(d)  # Tiny local C x C tile!

            # Online Softmax Rescaling: merge new tile into running (m, l, O) with ZERO error!
            m_new = torch.maximum(m[g], scores.amax(dim=-1, keepdim=True))
            alpha_rescale = torch.exp(m[g] - m_new)
            p_tile = torch.exp(scores - m_new)

            O[g] = O[g] * alpha_rescale + (p_tile @ v_chunks[kv_idx])
            l[g] = l[g] * alpha_rescale + p_tile.sum(dim=-1, keepdim=True)
            m[g] = m_new            # (In hardware, async ncclSend/Recv of KV overlaps right here!)

    return torch.cat([O[g] / l[g] for g in range(P)], dim=0)`,
    annotations: [
      {
        start: 4, end: 10,
        ref: "Part 1 (256 Detectives Around a Table) & Part 4 (O(N/P) Memory)",
        explain: "Lines 8–10 allocate the tiny local scratchpad on each GPU <code>g</code>: notice NO GPU ever allocates an <code>N × N</code> matrix (which would be 4 TB at 1M tokens in <strong>Part 5's Gemini War Story</strong>!). Each chip only holds its own <code>N/P</code> rows of <code>m</code>, <code>l</code>, and <code>O</code>."
      },
      {
        start: 12, end: 15,
        ref: "Part 3 Simulator (Clockwise Ring Orbit & Tile Grid)",
        explain: "Lines 12–15 mirror clicking <strong>'↻ Pass KV Next GPU'</strong> in <strong>Part 3's Simulator</strong>! <code>q_chunks[g]</code> never moves; on <code>ring_step</code>, GPU <code>g</code> multiplies its fixed Queries against visiting <code>k_chunks[(g - ring_step) % P]</code>."
      },
      {
        start: 17, end: 26,
        ref: "Part 2 Toy Math (Online Softmax Trick: e^(m_old - m_new))",
        explain: "Lines 18–23 are the mathematical magic of FlashAttention + Ring Attention: whenever a visiting KV block has a higher maximum score <code>m_new</code>, multiplying previous <code>O[g]</code> and <code>l[g]</code> by <code>exp(m_old - m_new)</code> rescales all past exponentials to the new denominator on the fly—returning <strong>100% bit-exact global attention</strong> on Line 26!"
      }
    ]
  },

  15: {
    title: "Medusa Multi-Horizon Heads & Sparse Tree-Attention Mask Verification",
    intro: "This PyTorch module shows both halves of Medusa from Part 2 & Part 3: (1) the 4 lightweight residual heads bolted atop frozen h_t, and (2) constructing the non-causal Tree Mask that verifies divergent branches in 1 pass!",
    code: `import torch
import torch.nn as nn

class MedusaModelWrapper(nn.Module):
    def __init__(self, frozen_base_llm: nn.Module, d_model: int, vocab_size: int, num_heads: int = 4):
        super().__init__()
        self.base = frozen_base_llm
        for p in self.base.parameters():
            p.requires_grad = False  # Freeze 100% of base LLM (0% quality drift!)

        # Bolt K=4 tiny 1-layer residual SiLU heads (<0.3% extra weights!) atop final h_t
        self.medusa_heads = nn.ModuleList([
            nn.Sequential(nn.Linear(d_model, d_model), nn.SiLU()) for _ in range(num_heads)
        ])
        self.lm_head = frozen_base_llm.lm_head  # Shared vocabulary unembedding

    def predict_future_horizons(self, h_last: torch.Tensor) -> list[torch.Tensor]:
        # Single forward pass outputs t+1 (base) PLUS t+2 .. t+5 simultaneously!
        logits_t1 = self.lm_head(h_last)
        future_logits = [self.lm_head(h_last + head(h_last)) for head in self.medusa_heads]
        return [logits_t1] + future_logits

def build_tree_attention_mask(parent_indices: list[int]) -> torch.Tensor:
    # parent_indices[i] gives tree parent of candidate node i (-1 for root)
    M = len(parent_indices)
    mask = torch.eye(M, dtype=torch.bool)
    for node in range(M):
        anc = parent_indices[node]
        while anc != -1:
            mask[node, anc] = True  # Attend ONLY to own ancestors—NEVER sibling branches!
            anc = parent_indices[anc]
    return mask`,
    annotations: [
      {
        start: 4, end: 15,
        ref: "Part 1 (Single-Model Advantage Over Speculative Decoding) & Part 5 (+0.3% Weights)",
        explain: "Lines 8–9 freeze 100% of the base LLM so outputs can never degrade. Lines 12–14 create the 4 lightweight residual MLP heads (`+0.3%` params, trained in ~2 hrs on self-generated completions in <strong>Part 5's 40 → 112 tok/s War Story</strong>)."
      },
      {
        start: 17, end: 21,
        ref: "Part 3 Simulator (Candidate Prefix Tree Fan-Out) & Part 4 Formula",
        explain: "Line 20 implements <code>LM_Head(h_last + SiLU(W_k h_last))</code> across all 4 heads in parallel—generating candidate tokens for positions <code>+1, +2, +3, +4, +5</code> from one single hidden state!"
      },
      {
        start: 23, end: 32,
        ref: "Part 2 Toy Example & Part 3 Simulator (Tree Attention Mask Matrix Toggle!)",
        explain: "Lines 23–32 build the exact 2D binary matrix you inspected in <strong>Part 3's 'Tree Attention Mask Matrix' view</strong>! Walking up <code>parent_indices</code> sets <code>1</code>s on each node's true ancestors (`\"x\" -> \"*\" -> \"2\"`) while leaving <code>0</code>s on sibling branches (`\"+\"`), letting the GPU verify dozens of candidate phrases in ONE forward pass!"
      }
    ]
  },

  16: {
    title: "True DP-SGD Step: Per-Sample Gradient Clipping + Calibrated Noise vs Fake Clip",
    intro: "Compare every line below against Part 2's Toy Trace & Part 3's 2D Gradient Space Simulator: see why clipping each patient's gradient BEFORE summing + injecting σ·C Gaussian noise mathematically prevents memorization!",
    code: `import torch

def dp_sgd_step(per_patient_grads: list[torch.Tensor], params: torch.Tensor,
                lr: float = 1e-3, clip_norm_C: float = 1.0, noise_multiplier_sigma: float = 1.1):
    """
    per_patient_grads: list of B individual gradient tensors [g_1, g_2, ..., g_B]
    (Computed per-example via Opacus GradSampleModule / torch.func.vmap!)
    """
    B = len(per_patient_grads)
    clipped_grads = []

    # SHIELD 1: Clip EACH individual patient's gradient to radius C BEFORE summing!
    for g_i in per_patient_grads:
        norm_i = torch.linalg.vector_norm(g_i, ord=2)
        scale = max(1.0, float(norm_i / clip_norm_C))  # Chop outlier 24.0 -> 1.0!
        clipped_grads.append(g_i / scale)

    grad_sum = torch.stack(clipped_grads, dim=0).sum(dim=0)

    # SHIELD 2: Inject Gaussian noise calibrated to (sigma * C) to mask any 1 patient!
    noise_std = noise_multiplier_sigma * clip_norm_C
    gaussian_noise = torch.randn_like(grad_sum) * noise_std

    private_batch_grad = (grad_sum + gaussian_noise) / B
    return params - lr * private_batch_grad`,
    annotations: [
      {
        start: 3, end: 10,
        ref: "Part 2 & Part 6 Trap (Why Standard PyTorch clip_grad_norm_ Is FAKE DP!)",
        explain: "Look at the input on Line 3: <code>per_patient_grads</code> is a list of <code>B</code> <em>separate</em> gradients (one per patient, computed via Opacus or `torch.func.grad`), NOT PyTorch's default already-averaged `param.grad`! Once gradients are averaged first, an outlier secret has already hijacked the batch."
      },
      {
        start: 12, end: 18,
        ref: "Part 2 Toy Trace (Chopping 24.0 → 1.0) & Part 3 Simulator (Green Circle C)",
        explain: "Lines 13–16 draw the exact green clipping circle of radius <code>C</code> from <strong>Part 3's Simulator</strong>! Normal clinical gradients (`norm_i = 0.4 <= 1.0`) have `scale = 1.0` (untouched), whereas Patient #8's memorizable SSN/rare-syndrome spike (`norm_i = 24.0`) gets divided by `24.0` down to exact length `C = 1.0`!"
      },
      {
        start: 20, end: 25,
        ref: "Part 4 DP-SGD Equation & Part 5 (50K Telehealth MIA 62.4% → 50.2% Coin Flip!)",
        explain: "Lines 21–22 generate the purple Gaussian Noise Cloud `N(0, (σ·C)² I)`. Because any single patient's contribution inside `grad_sum` has length at most `C`, adding noise of scale `σ · C` hides whether any 1 patient was in the dataset (giving formal `(ε, δ)`-DP), while medical patterns shared across 1,000 patients add up to `1000 · C` and survive cleanly when divided by `B` on Line 24!"
      }
    ]
  }
});
