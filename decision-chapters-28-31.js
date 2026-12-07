// Full Textbook Metadata + Rich Narrative Chapters for IDs 28–31 + Master 6-Module 31-Chapter Pedagogical Flow!
// (28: Learning-to-Rank LambdaMART, 29: Model Routers & Distillation, 30: Graph Conflation, 31: MLOps Leakage/Skew/Drift)

window.CONCEPTS_DATA.push(
  {
    id: 28,
    level: "L3",
    levelTitle: "Decision ML",
    isFrontier: false,
    isDecision: true,
    title: "Learning-to-Rank (LambdaMART) & Multi-Stage Funnels",
    tagline: "Why predicting click probabilities fails list ranking—and how industrial 4-stage funnels rank 100M items in 15ms",
    levers: ["NDCG@k Optimization", "Position-Bias Debiasing", "4-Stage Search/Ads Funnel"],
    mlBridge: "In ML 101 classification/regression, every row's loss is computed in isolation ('Pointwise'). In Search, Recommendations, and Offer Selection, we only care about the RELATIVE ORDER of items for the same query—especially getting the top 3 slots right—while correcting for the fact that Slot #1 gets 5× more clicks purely from eye-tracking Position Bias!",
    analogy: "Pointwise scoring is like a gymnastics judge trying to guess each athlete's exact lifetime point score to 4 decimal places—wasting 90% of effort distinguishing 18th place from 19th place while accidentally swapping Gold (#1) and Bronze (#3)! LambdaMART only cares about pairwise swaps weighted by how much swapping those two athletes changes the Gold/Silver/Bronze podium (|ΔNDCG|)!",
    mathSummary: "LambdaMART scales pairwise logistic gradients between item i and item j for the same query by |ΔNDCG_{ij}|—focusing tree splits intensely on top-of-page rank swaps, paired with Inverse-Propensity / PAL Position-Bias correction!",
    formula: "λ_{ij} = -σ / (1 + exp(σ(s_i - s_j))) · |ΔNDCG(swap i ↔ j)|\nPosition-Biased Click Law:  P(Click = 1 | q, d, pos k) = P(Examine pos k) · P(Relevant | q, d)",
    simTitle: "4-Stage Industrial Ranking Funnel, LambdaMART |ΔNDCG| & Position-Bias Lab",
    simSubtitle: "Trace 10,000,000 items → 1,000 ANN → 100 L1 GBDT → 10 L2 Ranker in 15 ms, and see how uncorrected Position Bias traps a mediocre yesterday-#1 offer at the top forever!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `import lightgbm as lgb
# LambdaMART Listwise Ranking grouped by query_id + position_feature for debiasing!
ranker = lgb.LGBMRanker(objective="lambdarank", metric="ndcg", ndcg_eval_at=[1, 3, 5], n_estimators=500)
# At inference, set position_feature = 1 for ALL candidates to score pure unbiased relevance!
ranker.fit(X_train, y_relevance, group=items_per_query_counts)`
  },
  {
    id: 29,
    level: "L4",
    levelTitle: "Hybrid AI",
    isFrontier: true,
    isDecision: true,
    title: "Model Cascading, Semantic Routers & Distillation",
    tagline: "Route 75% of traffic to fast 10ms models—and distill giant Teacher LLMs into tiny Student decision engines",
    levers: ["-80% Serving Cost", "12ms P50 Latency", "Teacher → Student Dark Knowledge"],
    mlBridge: "Sending 'Where is my package?' to a $15/1M-token frontier reasoning model is like hiring a neurosurgeon to put on a band-aid! Model Routing (online) and Knowledge Distillation (offline) connect giant LLMs to nimble classifiers/small models so you get 98% of frontier accuracy at 5% of the cost!",
    analogy: "Think of a hospital Emergency Department: a fast Triage Desk (**Semantic Router**, 8 ms) immediately handles 75% of sprains and prescription refills at the Fast-Track Clinic (**Distilled Student Model**, $0.05), escalating only the complex 25% of diagnostic mysteries upstairs to the Chief Specialist (**Frontier Reasoning LLM**)!",
    mathSummary: "Online: a calibrated router R(x) estimates P(Small_Model_Succeeds | x), escalating to Frontier LLM iff score < τ. Offline: Knowledge Distillation trains Student S_θ on Teacher soft probabilities p_T(y|x) via KL-divergence (passing rich 'dark knowledge' across all classes, not just hard 0/1 labels)!",
    formula: "Distillation Loss = α · CE(y_hard, S_θ(x)) + (1 - α) · T² · KL( Softmax(z_teacher/T) || Softmax(z_student/T) )\nCascade Cost = (1 - p_esc) · Cost_Small + p_esc · Cost_Frontier   [75% routed ⇒ ~78% cheaper!]",
    simTitle: "Live Query Difficulty Router (Cascade) & Soft-Logit Knowledge Distillation Lab",
    simSubtitle: "Slide the Router Escalation Threshold to find the Pareto-optimal Cost vs. Quality sweet spot, and inspect how Teacher 'Dark Knowledge' trains a 100× smaller Student!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `import torch.nn.functional as F
# Hinton Knowledge Distillation: Soft temperature T=3.0 reveals Teacher's relative class similarities!
def distillation_loss(student_logits, teacher_logits, hard_labels, T: float = 3.0, alpha: float = 0.2):
    soft_kl = F.kl_div(F.log_softmax(student_logits / T, dim=-1),
                       F.softmax(teacher_logits / T, dim=-1), reduction="batchmean") * (T * T)
    return alpha * F.cross_entropy(student_logits, hard_labels) + (1.0 - alpha) * soft_kl`
  },
  {
    id: 30,
    level: "L4",
    levelTitle: "Decision ML",
    isFrontier: false,
    isDecision: true,
    title: "Entity Resolution, Graph Conflation & Transitive Traps",
    tagline: "Why pairwise 95%-accurate matchers still merge distinct products via 1 bad bridge edge ('Over-Conflation')",
    levers: ["Catalog / Identity Graph Quality", "Blocking O(N²) → O(N)", "Min-Cut vs Single-Link"],
    mlBridge: "In ML 101 classification, predicting Pair (A, B) is independent of Pair (B, C). In Entity Resolution / Product Conflation / Fraud Rings, pairwise predictions form a GRAPH! Under Connected-Components transitive closure, if A=B and B=C, the system forces A=C—so ONE noisy bridge edge glues two completely different clusters into a catastrophic monster cluster!",
    analogy: "Imagine grouping party guests into families using 'looks 85% similar'. Guest A (iPhone 16 128GB) matches ambiguous Bridge Guest B ('iPhone 16 Case/Bundle Listing'—sloppy merchant title!), and Guest B matches Guest C (Silicone Phone Case)! Naive connected-components links A—B—C and puts a $12 silicone case as the cheapest Buy-Box offer on the $899 iPhone 16 page!",
    mathSummary: "Industrial conflation uses a 3-stage graph pipeline: (1) Blocking / ANN Canopy (cuts O(N²) pairs by 99.99%), (2) Calibrated Pairwise Matcher e_ij = P(SameEntity | i, j), and (3) Graph Clustering (Correlation Clustering / Min-Cut / Leiden / Listwise LLM Validator) that severs weak single-link bridges!",
    formula: "Naive Connected Components:  Path A—B—C  ⇒  Merge(A, C)  [1 false positive corrupts whole cluster!]\nCorrelation Clustering Obj:  max_{clusters} Σ_{(i,j) same} (w_ij - τ)  [Requires dense internal agreement!]",
    simTitle: "Interactive Product-Graph Conflation & 'Bridge-Edge Over-Merge' Debugger",
    simSubtitle: "Watch one ambiguous merchant offer ('iPhone 16 + Clear Case') bridge two clean clusters into a disastrous Over-Conflation—then sever it with Correlation Clustering / Min-Cut!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Never ship raw Connected Components on noisy pairwise scores without Bridge / Density checks!
# Correlation / Avg-Link rule: merge clusters C1, C2 ONLY if AVERAGE cross-edge score >= threshold!
def safe_cluster_merge_check(c1_nodes, c2_nodes, pair_scores: dict, tau: float = 0.82) -> bool:
    cross = [pair_scores.get((u, v), 0.0) for u in c1_nodes for v in c2_nodes]
    return (sum(cross) / max(1, len(cross))) >= tau  # Blocks single-edge bridge poisoning!`
  },
  {
    id: 31,
    level: "L4",
    levelTitle: "Prod MLOps",
    isFrontier: true,
    isDecision: true,
    title: "Production MLOps Killers: Leakage, Skew & Concept Drift",
    tagline: "Why a 0.97-AUC notebook model scores 0.54 in live production—and how silent drift rots decisions with zero errors",
    levers: ["Point-in-Time Correctness", "Zero Train-Serving Skew", "PSI & Concept-Drift Alerts"],
    mlBridge: "In ML 101, someone hands you a clean static `train.csv` and `test.csv`. In real companies, you build `train.csv` yourself by joining SQL log tables across time—where one missing timestamp `WHERE` clause leaks the future into the past, and live C++/microservice features drift away from Python training code silently!",
    analogy: "Point-in-Time Data Leakage is accidentally handing a stock-trading student *next Friday's Wall Street Journal* during practice exams: they score 99% in practice, you give them $10M to trade Monday morning where next Friday's paper doesn't exist yet, and they lose their shirt on Day 1!",
    mathSummary: "Enforce Point-in-Time (`ASOF`) joins where every feature timestamp t_feat ≤ t_decision; unify online/offline feature logic via Feature Stores + Shadow Logging; and monitor BOTH Input Covariate Shift (PSI on P(X)) and Concept Drift (live P(Y|X) calibration/residual decay)!",
    formula: "Point-in-Time Law:  Feature(entity, t_dec) = Agg({ event : t_event ≤ t_dec })   [ZERO future peeking!]\nPSI (Drift Index) = Σ_b (Actual%_b - Expected%_b) · ln(Actual%_b / Expected%_b)   [PSI > 0.25 ⇒ Alert!]",
    simTitle: "Time-Travel Leakage Detector, Train-Serving Skew & Live Drift (PSI) Monitor",
    simSubtitle: "Toggle a realistic SQL Time-Travel Join bug (`0.97` fake offline AUC → `0.55` live crash!), inspect Train-Serving unit skew, and watch Holiday Concept Drift trip PSI alerts!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `import pandas as pd
# ALWAYS build historical training features with merge_asof (strictly backward-looking in time!):
train_df = pd.merge_asof(
    decisions_df.sort_values("decision_ts"),
    feature_snapshots_df.sort_values("feature_ts"),
    by="user_id", left_on="decision_ts", right_on="feature_ts", direction="backward"
)`
  }
);

// ============================================================================
// MASTER 6-MODULE, 31-CHAPTER PEDAGOGICAL FLOW (LLMs + Multimodal + Decision AI!)
// ============================================================================
window.PEDAGOGICAL_MODULES = [
  {
    code: "M1",
    shortLabel: "M1 · Input, Vision & RAG",
    title: "Module 1 — Input Tokenization, Multimodal Vision & Retrieval (Ch 1–4)",
    color: "#0284c7",
    conceptIds: [2, 23, 4, 6]
  },
  {
    code: "M2",
    shortLabel: "M2 · Attention & Memory",
    title: "Module 2 — Transformer Attention, KV Memory, Flash & Ring Scaling (Ch 5–11)",
    color: "#059669",
    conceptIds: [10, 1, 11, 5, 17, 18, 14]
  },
  {
    code: "M3",
    shortLabel: "M3 · Scale & Speed",
    title: "Module 3 — Model Scale, Quantization & Speculative Speedups (Ch 12–15)",
    color: "#d97706",
    conceptIds: [12, 19, 9, 15]
  },
  {
    code: "M4",
    shortLabel: "M4 · Output Control",
    title: "Module 4 — Token Sampling, Logit Surgery & Guaranteed JSON Grammars (Ch 16–18)",
    color: "#4f46e5",
    conceptIds: [3, 8, 20]
  },
  {
    code: "M5",
    shortLabel: "M5 · RL, Privacy & Trust",
    title: "Module 5 — LoRA, Reasoning RL (GRPO), Privacy & Provable Safety (Ch 19–23)",
    color: "#7c3aed",
    conceptIds: [7, 21, 16, 13, 22]
  },
  {
    code: "M6",
    shortLabel: "M6 · Decision Models & ML",
    title: "Module 6 — Decision Models: GBDTs, Calibration, Uplift, Bandits, Ranking & MLOps (Ch 24–31)",
    color: "#e11d48",
    conceptIds: [24, 25, 26, 27, 28, 29, 30, 31]
  }
];

(function rebuildMasterFlow31() {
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
        if (item.isDecision) item.originTag = "◆ Decision AI Pillar";
        else if (item.isFrontier) item.originTag = "★ 2026 Frontier";
        else item.originTag = `Original PDF #${item.id}`;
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

// Add 4 Decision-Model Outage Scenarios to Quiz (16 Total Diagnostic Drills!)
window.QUIZ_DATA.push(
  {
    q: "Incident #13: Your fintech fraud GBDT improved ROC-AUC from 0.88 to 0.91 after adding `scale_pos_weight = 50` for class imbalance. You deploy it with `if prob >= p_star:`—and legitimate customer declines spike 600% overnight! Why?",
    options: [
      "Class weighting warped raw probabilities upward without Isotonic/Platt Recalibration on true base-rate data",
      "GBDTs cannot split continuous dollar amounts",
      "ROC-AUC measures calibration error directly",
      "KV Cache overflowed on CPU"
    ],
    answer: 0,
    conceptId: 25,
    explain: "ROC-AUC is purely rank-based and completely blind to probability scale! Training with `scale_pos_weight = 50` inflates raw probability outputs ~15–30× above true empirical fraud rates—breaking any cost-sensitive Bayes threshold `p* = C_FP/(C_FP+C_FN)` unless recalibrated on an unweighted validation fold."
  },
  {
    q: "Incident #14: Marketing uses a 0.92-AUC Churn Classifier to email $20 retention coupons to top churn-risk subscribers. Controlled holdout testing reveals the campaign LOST $180,000 and actually increased cancellations in dormant accounts! What model should replace it?",
    options: [
      "Causal Uplift / CATE Model τ(x) = E[Y(1) - Y(0) | X] targeting strictly 'Persuadables' while skipping 'Sure Things' & 'Sleeping Dogs'",
      "Deeper 70B LLM with higher Temperature",
      "Standard K-Means clustering on zip codes",
      "Randomly shuffling user IDs"
    ],
    answer: 0,
    conceptId: 26,
    explain: "High churn risk ≠ positive treatment effect! Dormant month-to-month subscribers are often 'Sleeping Dogs' (negative uplift τ(x) < 0: emailing reminds them to cancel!). Causal Uplift Modeling isolates Persuadables where incremental LTV exceeds coupon cost."
  },
  {
    q: "Incident #15: In your product catalog conflation pipeline, Pairwise Matcher scores Offer A ('iPhone 16 128GB') ↔ Offer B ('iPhone 16 + Clear Case Bundle') at 0.86, and Offer B ↔ Offer C ('$9 Clear Silicone Case') at 0.85. Connected-components merges all three—showing a $9 case as the main price for an $899 iPhone! Why?",
    options: [
      "Single-link Connected Components suffers Transitive Closure Bridge Poisoning; use Correlation Clustering / Min-Cut / Average-Link density",
      "Cosine similarity returned negative infinity",
      "LightGBM trees cannot output probabilities",
      "Thompson Sampling explored too much"
    ],
    answer: 0,
    conceptId: 30,
    explain: "Under naive Connected Components, ONE ambiguous bridge listing glues two huge, incompatible product groups together (Over-Conflation). Graph Min-Cut / Correlation Clustering checks direct/average agreement across the whole cluster (`A ↔ C = 0.04!`) and severs the bridge edge."
  },
  {
    q: "Incident #16: A data scientist joins `users_current_account_status` onto 12 months of historical loan applications, celebrates a 0.98 offline test AUC, deploys to production, and live AUC crashes to 0.55 on Day 1! What happened?",
    options: [
      "Point-in-Time Data Leakage (Time-Travel Join): `current_account_status` contained future post-default updates that didn't exist when the loan was applied for!",
      "CPU floating-point non-associativity",
      "RoPE position blur",
      "Browser cache expiration"
    ],
    answer: 0,
    conceptId: 31,
    explain: "Joining a mutable 'latest status' table onto historical events leaks future outcomes (`status = collections`) into past features! Historical training sets MUST use strict backward-looking Point-in-Time (`ASOF`) joins where `feature_timestamp <= decision_timestamp`."
  }
);

// ============================================================================
// DEEP 6-PART NARRATIVE CHAPTERS FOR CONCEPTS 28–31
// ============================================================================
Object.assign(window.DEEP_CHAPTERS, {
  28: {
    intuitionStory: [
      "Think about what happens in the 120 milliseconds after you type `'wireless noise cancelling headphones'` into Amazon, Bing Shopping, or Spotify. Out of **100,000,000 catalog items**, the engine must pick and **order the exact Top 10 items** on Page 1!",
      "If you approach this with ML 101 regression—training a model to minimize Mean Squared Error on each item's click rate independently (**Pointwise**) and sorting—two things go badly wrong: (1) the model spends 95% of its capacity getting the exact difference between Item #400 (`0.002%`) and Item #800 (`0.001%`) right, while swapping **Slot #1 and Slot #3** on Page 1! And (2) because human eyes click Slot #1 **5× more often** than Slot #5 even when the exact same product is shown (**Position Bias**), a naive model learns `'Whatever sat at #1 yesterday must be awesome!'`—locking stale items at #1 forever!",
      "**Learning-to-Rank (`LambdaMART`)** + **4-Stage Retrieval-to-Ranking Cascades** + **Position Debiasing** are the crown jewels of industrial search, ads, and recommendation engines."
    ],
    analogyExpanded: [
      "Imagine coaching an Olympic relay trials race with 10,000 runners where **only the Top 3 make the Olympic team**. A **Pointwise** coach spends all afternoon timing runners #6,000 through #9,500 to the thousandth of a second so their predicted finish times have low average error—while barely watching the photo-finish between 1st, 2nd, and 4th place!",
      "**LambdaMART** (Burges, Microsoft Research) acts like a razor-sharp podium judge: for every pair of runners in the heat, it computes how much the **team's Olympic medal score (`NDCG@10`)** would jump if Runner A and Runner B swapped places! Swapping #45 and #46 changes `NDCG@10` by **`0.000`** (zero gradient—don't waste tree splits on them!). Swapping a great runner at #8 with a mediocre runner at #1 changes `NDCG@10` by **+0.38** (massive gradient—focus tree capacity right here!)."
    ],
    ml101DeepDive: [
      "Let's trace the three pillars of industrial ranking! First, **NDCG (Normalized Discounted Cumulative Gain)**: if item at rank position \\(k \\in \\{1..K\\}\\) has relevance grade \\(y_k \\in \\{0, 1, 2, 3\\}\\) (e.g., 0=skip, 1=click, 2=cart, 3=purchase), \\(\\text{DCG@K} = \\sum_{k=1}^K \\frac{2^{y_k} - 1}{\\log_2(k + 1)}\\). Notice the denominator \\(\\log_2(k+1)\\) discounts lower slots sharply—but because sorting indices isn't differentiable, you can't backprop through `NDCG` directly! **LambdaRank / LambdaMART** solves this by multiplying smooth pairwise Bradley-Terry logistic gradients by the exact discrete jump \\(|\\Delta \\text{NDCG}_{ij}|\\) caused by swapping items \\(i\\) and \\(j\\)!",
      "Second, **The Universal 4-Stage Industrial Cascade** (balancing compute vs latency across 100M items in `<20 ms`): **Stage 0 (Retrieval, 100M → 1,000, ~4 ms):** Sparse BM25 + Two-Tower Dense ANN + Graph/Behavioral recall. **Stage 1 (L1 Pre-Ranker, 1,000 → 100, ~3 ms):** Small 50-tree GBDT or lightweight dot-product with cheap cached features. **Stage 2 (L2 Heavy Ranker, 100 → 20, ~7 ms):** Rich 600-tree `LambdaMART` / Deep Cross-Network (`DCNv2` / `DLRM`) with real-time user×item cross-features. **Stage 3 (Policy & Diversity Re-Ranker, 20 → 10, ~1 ms):** Deterministically enforces brand diversity (don't show 10 black Sony headphones!), inventory rules, ad auctions, and margin!",
      "Third, **Defeating Position Bias (`P(Click) = P(Examine | pos) × P(Relevant | q, d)`)**: Train with `displayed_position` included as a dedicated additive branch (**PAL — Position-bias Aware Learning**) or weight clicks by **Inverse Examination Propensity `1 / P(Examine | pos)`**—and at **live serving time, set `displayed_position = 1` identically for ALL candidates** so every item is scored as if given a fair shot at Slot #1!"
    ],
    toyExample: {
      title: "Why |ΔNDCG| Gradients Beat Pointwise MSE + The Position-1 Feature Trick",
      prose: [
        "See how LambdaMART focuses 100% on top-of-page swaps, and how Position Bias fools naive CTR training:"
      ],
      trace: `1) LAMBDAMART |ΔNDCG@3| WEIGHTING (True grades: Item A = 3 [Buy], Item B = 0 [Skip], Item C = 0, Item D = 1):
• Swap #1 (B=0) ↔ #2 (A=3):  DCG jumps from (0 + 7/1.58) = 4.42  to  (7/1 + 0) = 7.00!  → |ΔDCG| = 2.58 (HUGE λ gradient!)
• Swap #18 (C=0) ↔ #19 (D=1): Both outside @3 cutoff!                                   → |ΔNDCG@3| = 0.00 (Zero wasted split!)

2) POSITION-BIAS TRAP IN HISTORICAL CLICK LOGS:
• Mediocre Offer X shown at Slot #1 (Examined 80% × True Rel 20%) → Observed CTR = 16.0%!
• Great Offer Y buried at Slot #6   (Examined 15% × True Rel 50%) → Observed CTR =  7.5%!
  Naive CTR ranker puts X (16%) above Y (7.5%) forever!
  Position-Debiased Ranker divides out P(Examine) → Recovers True Rel: Y (50%) crushes X (20%)!`
    },
    guidedExperiments: [
      "Inspect the **4-Stage Industrial Funnel** (`100M → 1,000 → 100 → 20 → Top 5`): toggle between `Pointwise MSE Ranker` and `✓ LambdaMART (|ΔNDCG| Weighted)` to see why optimizing list swaps lifts `NDCG@3` from `0.74 → 0.88`!",
      "Toggle '2. Position-Bias Correction' OFF vs ON: watch Great Offer D (buried at Historical Slot #7 with raw 7.5% CTR) leapfrog Stale Offer A (camping at Slot #1 with 15% raw CTR) as soon as position bias is factored out!",
      "Adjust '3. Stage-3 Diversity Rule' ON to see why pure relevance without diversity fills all top 3 slots with near-duplicate colors of the same SKU."
    ],
    detailedSteps: [
      "Group Training Queries Properly (`group` / `qid`): In `LGBMRanker` or `XGBRanker`, rows MUST be sorted contiguously by `query_id`, passing `group = [count_q1, count_q2, ...]` so pairwise swaps only compare candidates competing for the *same* search query!",
      "Construct Graded Multi-Objective Labels: Don't treat a quick bounce-click the same as a purchase! Assign graded labels (`0 = impression skip`, `1 = click >10s`, `2 = add-to-cart`, `4 = purchase`) or combine separate `P(click)`, `P(conv|click)` heads into expected value.",
      "Debias Historical Clicks With `position` as a Training-Only Tower (PAL): Feed `logged_slot_index` into a separate small sub-network/feature during training (`logit_click = f_relevance(q, d) + g_position(pos)`), then drop `g_position` at serving time!",
      "Add Query × Item Cross-Features in Stage L2: Absolute `price = $80` means cheap for a laptop and wildly overpriced for a USB cable! Cross-features like `price / query_median_price` and `BM25_title_match` drive massive LambdaMART gains."
    ],
    mathNarrative: "LambdaMART combines smooth neural/logistic pairwise probabilities with exact non-differentiable IR metric deltas |ΔNDCG| inside fast second-order GBDT trees:",
    symbols: [
      ["NDCG@K", "Normalized Discounted Cumulative Gain at cutoff K (1.00 = perfect ideal ordering at top K)."],
      ["λ_ij (Lambda Grad)", "Pairwise pseudo-gradient pushing relevant item i above less-relevant item j, scaled by |ΔNDCG|."],
      ["P(Examine | pos k)", "Eye-tracking probability a user even looks at slot k (~0.85 at #1 vs ~0.12 at #8)."]
    ],
    warStoryExpanded: [
      "A vertical marketplace ranked 30–80 merchant offers per product query using a single Pointwise logistic-regression CTR model trained on raw click logs. Over two years, merchants complained that whoever won Rank #1 on launch week stayed frozen at Rank #1 even after competitors lowered prices by 15%!",
      "Auditing click logs revealed a 5.8× position-examination drop between Offer Slot #1 and Offer Slot #6: even a mediocre overpriced #1 offer got 14% raw CTR, whereas a 15%-cheaper offer down in the 'More Sellers' drawer at Slot #6 got 3.8% raw CTR—so every nightly retrain reinforced the status quo!",
      "Upgrading to a 2-stage **LambdaMART** ranker (`ndcg@3`) with **PAL Position Debiasing** (plus a 3% top-slot randomized propensity bucket to measure exact examination curves) unlocked +9.4% higher buyer conversion and +11% merchant price competitiveness."
    ],
    whenToUseExpanded: [
      "Web/enterprise search, e-commerce product & offer ranking, ad auctions, personalized home feeds, and RAG multi-chunk fusion.",
      "Any multi-candidate selection task where user attention drops steeply down the page.",
      "Designing multi-stage retrieval → L1 → L2 → policy re-ranking cascades under strict `<25 ms` latency SLAs."
    ],
    trapsExpanded: [
      "Forgetting to sort training DataFrame rows by `query_id` before passing `group` counts to `LGBMRanker`—silently comparing random items from totally different queries!",
      "Passing `logged_position` as a regular tree feature during training AND leaving `position = null` or `0` uncalibrated at inference without an additive PAL decomposition (trees can interact `position` nonlinearly with other features if not isolated!).",
      "Optimizing pure CTR (`clicks`) without conversion/bounce penalties—rewarding clickbait titles and out-of-stock bait prices!"
    ]
  },

  29: {
    intuitionStory: [
      "Look at the traffic hitting almost any enterprise AI application—customer support, query intent understanding, catalog categorization, or code assistant: **70% to 85% of incoming requests are routine, straightforward patterns**, while only **15% to 30% truly require deep multi-step frontier reasoning**!",
      "Yet most teams wire 100% of requests straight to their biggest, slowest, most expensive frontier model ($10–$15 per million tokens, 2.5 seconds latency)! How do top engineering orgs slash serving bills by **80%** and cut median latency from **2,400 ms down to 18 ms** while keeping overall quality at **98.5%** of the giant model?",
      "Through two synergistic techniques that bridge LLMs and fast Decision Models: **Online Model Cascading / Semantic Routing** (`RouteLLM` / `FrugalGPT`) and **Offline Knowledge Distillation** (`Teacher 405B → Student 150M / 8B / GBDT`)!"
    ],
    analogyExpanded: [
      "Imagine every single person with a paper cut, a cold, or a rare neurological condition walking straight into the operating room of the world's highest-paid Neurosurgeon ($2,000/hr, 3-hour wait line)! **Model Cascading / Routing** puts a sharp 10-millisecond **Triage Nurse** at the front entrance: routine colds and sprains (75% of patients) go straight to the fast Nurse Practitioner ($40, 2-minute wait, 99% accuracy on routine cases!), while complex neurological symptoms (25%) escalate immediately to the Neurosurgeon!",
      "And how did that fast Nurse Practitioner get so remarkably accurate on your specific hospital's cases? Through **Knowledge Distillation**! Offline at night, the Neurosurgeon (**Teacher**) reviews 200,000 past charts—writing down not just `'Diagnosis = Flu'`, but their full nuanced probability instincts (`'85% Flu, 12% RSV, 3% Strep, 0.00% Broken Bone'`—Hinton's **Dark Knowledge**!)—and trains a compact, specialized **Student Model** that runs 100× faster online!"
    ],
    ml101DeepDive: [
      "Let's unpack the math of both halves! First, **Knowledge Distillation** (Hinton, Vinyals & Dean, 2015): Why does training a small Student model (`ModernBERT-150M`, `Llama-3-1B`, or `LightGBM`) on a giant Teacher's **soft probabilities** \\(p_T = \\text{Softmax}(z_{\\text{teacher}} / T)\\) work so much better than training on hard `[0, 1, 0, 0]` ground-truth labels?",
      "Think about information bits per training row! A hard label `'Shoe'` tells the Student almost nothing about geometry. The Teacher's softened distribution at temperature \\(T = 3.0\\)—`'Shoe: 0.78, Boot: 0.17, Sandal: 0.049, Microwave: 0.00001'`—teaches the Student the **entire similarity structure of the world** on every single example! Multiplying the KL-divergence by \\(T^2\\) keeps gradient magnitudes balanced as \\(T\\) increases, allowing a 150M encoder or 8B student to match a 70B–405B teacher on narrow tasks with **50× lower latency**!",
      "Second, **Online Semantic Routing & Model Cascades**: Train a lightweight router \\(R(x) \\in [0, 1]\\) (e.g., a matrix-factorization / ModernBERT difficulty scorer trained on pairs where Small Model vs Big Model agreed/disagreed, as in UC Berkeley's `RouteLLM`) OR use a **Confidence Cascade** (run the fast 12ms Student first; check its **Conformal Set Size** from Chapter 22! If singleton `|C(x)| == 1`, return immediately in 12 ms; if `|C(x)| >= 2`, escalate seamlessly to the Frontier LLM!)."
    ],
    toyExample: {
      title: "Unit Economics & Latency Math of a 75% / 25% Cascade at 10M Calls/Day",
      prose: [
        "Compare sending 10,000,000 daily classification/extraction calls to a Frontier LLM alone vs a Distilled Student + Router Cascade:"
      ],
      trace: `• Option A — 100% Frontier LLM ($5.00 / 1M tok, avg 800 tok/call, 1,400 ms latency):
  Daily Cost = 10M × 800 × ($5 / 1M) = $40,000 / day ($1.20M / month!)  |  P50 Latency = 1,400 ms  |  Acc = 94.2%

• Option B — Distilled DeBERTa/1B Student ($0.06 / 1M, 14 ms) Handles Easy 78% + Escalates Hard 22% to Frontier:
  Student handles 7.8M calls:  ~$375 / day   (95.1% acc on easy slice!)
  Frontier handles 2.2M calls: $8,800 / day  (91.0% acc on hard slice!)
  Total Cost = $9,175 / day ($275K / month → SAVES $925,000/MO = -77%!) |  P50 Latency = 14 ms!  |  Net Acc = 94.2%!`
    },
    guidedExperiments: [
      "Drag '1. Router Escalation Threshold (Send Hardest X% to Frontier)' from `0% (Student Only)` to `25% (Optimal Cascade)` to `100% (Frontier Only)`: watch the Cost vs. Accuracy curve hit **99%+ of Frontier quality** at just **25% escalation** while saving ~75% of your monthly cloud bill!",
      "Toggle '2. Student Training Method' between `Hard Labels Only (0/1)` and `✓ Soft-Logit Teacher Distillation (T=3.0 + Rationales)`: watch the Student's standalone accuracy jump by `+6.5%`, allowing the router to keep even *more* traffic on the fast path!",
      "Notice how **Chapter 22 (Conformal Prediction)** plugs directly into cascading: `escalate = (len(conformal_set) > 1)` gives a *mathematically calibrated* cascade trigger!"
    ],
    detailedSteps: [
      "Mine Unlabeled Production Logs With Your Best Teacher Offline: Sample 100,000 real anonymized production inputs, label them offline (using Batch APIs at 50% discount!) with your strongest frontier Teacher model (saving top-20 logprobs or step-by-step rationales for *Distilling Step-by-Step*).",
      "Pick the Smallest Student Architecture That Fits the Output Type: If output is a class/score/rank → distill into **DeBERTa-v3 / ModernBERT / LightGBM** (`2–12 ms` CPU/GPU!). If output is short structured text/JSON → distill via LoRA (#19) into **1B–8B INT4** (`80–180 ms`).",
      "Choose Router vs. Cascade Based on Small-Model Cost: If your fast model takes `8 ms` (`DeBERTa`), run a **Cascade** (always run Student first; escalate only when uncertain—zero extra router needed!). If your small model is an `8B LLM` taking `300 ms`, put a `5 ms` **Pre-Router** in front so hard queries don't pay `300 ms + 2,000 ms`!",
      "Continuously Refresh Distillation Weekly on Escalated Edge Cases: Every hard query escalated to the Frontier Teacher today becomes a brand-new gold training example for next week's Student distillation!"
    ],
    mathNarrative: "Softening logits by T > 1 exposes relative inter-class log-odds ('dark knowledge'), while cascading decouples P50 latency/cost from P99 reasoning capability:",
    symbols: [
      ["T (Distill Temp)", "Temperature (typically 2.0–4.0) softening Teacher & Student distributions during KL training."],
      ["T² Scaling", "Compensates for the 1/T² gradient shrinkage produced by dividing logits by T inside KL-divergence."],
      ["p_esc (Escalation %)", "Fraction of ambiguous/hard traffic routed from the fast Student up to the Frontier Teacher."]
    ],
    warStoryExpanded: [
      "A global customer-operations platform used a frontier LLM to classify and extract routing fields from 8,000,000 incoming support tickets and emails per day. Quality was stellar (93.8%), but monthly API spend crossed **$980,000/month** and peak queueing latency hit 3.4 seconds.",
      "They sampled 250,000 historical tickets labeled by the frontier Teacher (including full class probability distributions), distilled a `ModernBERT-large` multi-head Student (`11 ms` on inexpensive L4 GPUs), and wrapped it in a **Conformal Cascade** that escalated any ticket with conformal set size `>= 2` (~19% of traffic) back to the frontier LLM.",
      "Live A/B results: end-to-end accuracy actually ticked *up* slightly to **94.1%**, P50 latency dropped **99% (3,400 ms → 14 ms)**, and monthly spend fell from **$980K/mo to $205K/mo** ($9.3M/year saved!)."
    ],
    whenToUseExpanded: [
      "High-volume (>100K/day) classification, query intent routing, moderation, PII tagging, attribute extraction, and RAG relevance grading.",
      "Meeting sub-50ms search/e-commerce latency SLAs where frontier LLMs can only run offline.",
      "Bootstrapping specialized domain models when you have millions of unlabeled logs and zero human annotators."
    ],
    trapsExpanded: [
      "Contaminating your offline test benchmark when Teacher-labeling—never distill on your held-out human-labeled test set!",
      "Forgetting to check **commercial API Terms of Service** if distilling proprietary third-party APIs into competing general models (open-weight teachers like `DeepSeek-V3`, `Llama-3.3-70B`, and `Qwen-72B` have permissive licenses ideal for internal distillation!).",
      "Using uncalibrated raw Student max-softmax as your cascade trigger without temperature/conformal calibration."
    ]
  },

  30: {
    intuitionStory: [
      "Suppose you manage a massive e-commerce catalog of 500,000,000 merchant offers (or a bank merging duplicate customer profiles across 12 databases, or a security team linking fraud rings). Ten different sellers list the exact same **Apple AirPods Pro 2 (USB-C)** with slightly different titles, photos, and UPC typos—you want to group them onto **one clean Product Page (Entity Resolution / Product Conflation)**.",
      "So you train an awesome Pairwise Cross-Encoder / GBDT Matcher that predicts `P(Same_Product | Offer_i, Offer_j)` with **98.5% precision**, draw an edge whenever `score >= 0.85`, and group connected offers using standard **Connected Components** (`if A=B and B=C, then A=C`).",
      "You ship to production—and disaster strikes! On the **$249 AirPods Pro 2** page, the featured $14 'Best Price' Buy-Box button is selling a **$14 Rubber AirPods Case**! How did a 98.5%-accurate matcher glue a $249 headphone to a $14 rubber case?! Through the **Transitive Closure Bridge Trap ('Over-Conflation')**!"
    ],
    analogyExpanded: [
      "Imagine playing 'Six Degrees of Kevin Bacon' with product listings! Offer A is `'Apple AirPods Pro 2nd Gen ($249)'`. Offer C is `'Silicone Protective Cover FOR AirPods Pro 2nd Gen ($14)'`—your pairwise matcher easily knows A and C are **different** (`score(A, C) = 0.06`, super low!).",
      "**Enter Offer B**, uploaded by a sloppy third-party seller with a confusing title & photo: `'AirPods Pro 2nd Gen Wireless Charging Case Set ($69)'`. Your matcher scores `A ↔ B = 0.86` (looks like replacement AirPods case/unit) AND scores `B ↔ C = 0.85` (both are cases!). Naive **Connected Components (Single-Linkage)** doesn't check `A ↔ C`—the single thin thread `A — B — C` fuses **all 40 AirPods headphone offers** and **all 80 silicone case offers** into ONE giant hairball cluster! In catalog engineering, **Over-Conflation** (wrongly merging distinct products) is a 10× worse user disaster than **Under-Conflation** (leaving two duplicate pages separate)!"
    ],
    ml101DeepDive: [
      "Let's walk through all three stages of a production **Graph Entity-Resolution / Conflation** architecture! **Stage 1 — Blocking / Canopy Generation (Escaping the \\(O(N^2)\\) Wall):** With \\(N = 10^8\\) offers, there are \\(5 \\times 10^{15}\\) pairs—you couldn't run a pairwise matcher on all pairs in a century! **Blocking** uses inverted keys (normalized GTIN/MPN, brand+model tokens) + dense ANN vector neighborhoods (`Top-50 nearest neighbors`) to shrink candidate pairs by **99.999%** down to \\(O(N \\cdot k)\\).",
      "**Stage 2 — Pairwise Scoring (Hybrid Structured + Text/Image):** Score candidate pairs `(i, j)` using exact attribute compatibility rules (`8GB RAM != 16GB RAM` hard veto!) + Cross-Encoder / GBDT over title, image CLIP cosine, price-ratio (`|$249 - $14| / $249` huge red flag!), and GTIN.",
      "**Stage 3 — Graph Clustering That Defeats Single-Link Bridges:** Never run raw `scipy.sparse.csgraph.connected_components` on noisy ML edges! Instead, apply **(a) Correlation Clustering / Average-Linkage / Leiden Community Detection**, which maximizes \\(\\sum_{\\text{inside}} (w_{ij} - \\tau)\\)—Look at the math on `{A, B, C}` with \\(\\tau = 0.80\\): edge `A-B` gives `+0.06`, edge `B-C` gives `+0.05`, **but missing/contradictory edge `A-C (0.06)` gives `0.06 - 0.80 = -0.74` penalty**, immediately snapping the bad bridge in half! For high-value clusters with low edge density or high price variance, trigger a **Stage 4 Listwise Validator** (seeing all offers in the candidate cluster simultaneously to eject intruders!)."
    ],
    toyExample: {
      title: "Connected Components vs. Correlation Clustering Objective on a 3-Node Bridge",
      prose: [
        "Verify with exact arithmetic why Correlation Clustering refuses to merge `{AirPods ($249), Ambiguous Bundle ($69), Silicone Case ($14)}`:"
      ],
      trace: `Pairwise Match Scores w_ij (Merge threshold τ = 0.80):
  w(A: AirPods, B: Bundle) = 0.86    →  Edge Surplus (w - τ) = +0.06
  w(B: Bundle,  C: Case)   = 0.85    →  Edge Surplus (w - τ) = +0.05
  w(A: AirPods, C: Case)   = 0.06!!  →  Edge Penalty (w - τ) = -0.74! (Strong contradiction!)

• NAIVE CONNECTED COMPONENTS (Ignores A↔C completely!):
  Sees A—B (≥0.80) and B—C (≥0.80) → Merges {A, B, C} into 1 Product Group! ($14 case hijacks $249 page!)

• CORRELATION CLUSTERING OBJECTIVE  Σ (w_ij - τ)  for merging all 3:
  Total Score({A, B, C}) = (+0.06) + (+0.05) + (-0.74) = -0.63 < 0  →  REJECTS MERGE! Keeps A & C separate!`
    },
    guidedExperiments: [
      "Start with '1. Graph Clustering Algorithm' on `✗ Naive Connected Components (Single-Link)`: look at the SVG Product Graph—see how 1 yellow **Bridge Node B** (`w=0.86` and `w=0.85`) fuses all 3 Blue Headphone offers with all 3 Red Case offers into one corrupted mega-group!",
      "Switch Control #1 to `✓ Correlation Clustering / Min-Cut + Price/Spec Veto`: watch the negative cross-edge `A ↔ C (0.06)` sever the yellow bridge automatically, restoring two 100%-pure Product Groups!",
      "Adjust '2. Pairwise Threshold (τ)' to observe the fundamental **Over-Conflation (Precision) vs. Under-Conflation (Recall / Duplicate Pages)** tradeoff curve!"
    ],
    detailedSteps: [
      "Measure Cluster-Level Metrics (`B-Cubed` / `Pairwise Precision & Recall`), Not Just Isolated Pair AUC: A 1% pairwise false-positive rate on popular electronics can corrupt **40%+ of top-traffic product groups** after transitive closure!",
      "Encode Hard Contradiction Vetoes ('Must-Not-Link' Negative Edges $-\infty$): Two offers with conflicting parsed storage (`128GB` vs `256GB`), conflicting pack counts (`1-Pack` vs `6-Pack`), or extreme price divergence (`15× price gap`) receive `w_ij = -∞` so no chain of intermediate bridges can ever merge them!",
      "Use Graph Structural Signals (Triangles, Articulation Points & Min-Cut): Flag any cluster whose removal of **1 single node or 1 single edge** splits the cluster into two large halves (**Articulation / Bridge Detection** via Tarjan's algorithm in \\(O(V+E)\\)!) and route just those suspicious bridges to a Cross-Encoder or Listwise LLM judge.",
      "Stabilize Cluster IDs Over Time (Incremental / Sticky Conflation): In production indexes, randomly re-assigning `ProductGroupID`s every night breaks URLs, reviews, and caches—anchor merges to stable canonical master entities!"
    ],
    mathNarrative: "Graph entity resolution turns noisy local pairwise probabilities into globally consistent Equivalence Relations (transitivity-safe partitions):",
    symbols: [
      ["Blocking Recall", "Fraction of true duplicate pairs surviving Stage-1 canopy filtering before pairwise ML runs."],
      ["Over-Conflation", "False-positive merge combining distinct real-world entities (severe customer-facing defect!)."],
      ["Under-Conflation", "False-negative split leaving duplicate clusters for the same entity (fragmented listings)."],
      ["w_ij - τ", "Signed edge weight in Correlation Clustering: positive rewards merging, negative penalizes merging."]
    ],
    warStoryExpanded: [
      "A shopping search index conflated 180,000,000 merchant offers into Product Groups. Pairwise offline evaluation looked stellar (`97.8% precision`), yet customer DSAT audits flagged thousands of top-query pages where accessories, refurbished units, or different storage sizes (`iPhone 128GB` + `512GB`) were collapsed into one group.",
      "Graph diagnostics uncovered 'hairball giant components' of 400+ offers linked together by chains of 1-link bridges (multi-variant dropdown scrape listings that mentioned `'Available in 128GB / 256GB / 512GB'`, matching all three distinct SKUs!).",
      "Adding (1) explicit variant/accessory attribute Must-Not-Link vetoes, (2) **Min-Cut / Average-Link density pruning** to break weak bridges, and (3) a targeted **Listwise LLM Validator** run *only* on clusters exhibiting high price dispersion cut Over-Conflation defects by **79%** while preserving 95% of true conflation recall."
    ],
    whenToUseExpanded: [
      "E-commerce product conflation & SKU variant grouping, Customer 360 / Master Data Management, academic citation deduplication, and anti-money-laundering account-ring detection.",
      "Cleaning noisy scraped RAG/training corpora (near-duplicate document clustering).",
      "Any problem where ML outputs pairwise similarity edges that must form valid disjoint groups."
    ],
    trapsExpanded: [
      "Running raw `Union-Find / Connected Components` on thresholded ML similarity scores without bridge-cutting or negative-edge penalties!",
      "Evaluating your pairwise model only on easy random negatives instead of **hard within-block negatives** (accessories, compatible parts, sibling sizes).",
      "Ignoring **Blocking Recall**—if Stage-1 blocking drops 15% of true matches because one seller wrote `'HP'` and another wrote `'Hewlett-Packard'`, even a 100%-accurate Stage-2 model caps out at 85% recall! (Fix: Hybrid lexical + dense embedding blocking!)"
    ]
  },

  31: {
    intuitionStory: [
      "Every experienced ML engineer has a scar from this exact day: A teammate spends three weeks building a new decision model, runs `train_test_split`, and announces triumphantly at standup: **`Offline Test ROC-AUC = 0.974! Ship it!`**",
      "You deploy the model to live production traffic—and **zero exceptions fire, CPU is green, HTTP 200s everywhere**—yet conversion plunges 30% and live AUC is **`0.54` (barely better than flipping a quarter)**! Or worse: Day 1 starts at `0.89`, and over the next 90 days silently rots down to `0.68` while every Kubernetes health dashboard stays bright green!",
      "Traditional software fails **loudly** (`500 Internal Server Error`). Machine learning fails **silently** (`200 OK`—returning garbage floats with total confidence!). Chapter 31 equips you to catch the three silent assassins of production ML: **Point-in-Time Data Leakage**, **Train-Serving Skew**, and **Covariate / Concept Drift**."
    ],
    analogyExpanded: [
      "**Killer #1 — Point-in-Time Leakage (Time-Travel Joins):** Imagine testing a weather model on historical 2025 mornings, and accidentally joining a column `daily_umbrella_sales` computed at *11:59 PM that night*! In backtesting, your model predicts 8:00 AM rain with 99% accuracy! At 8:00 AM live tomorrow morning, tonight's umbrella sales haven't happened yet (`0`), so the model falls flat on its face!",
      "**Killer #2 — Train-Serving Skew:** Your data scientist writes training feature `avg_spend` in Python Pandas (ignoring `NULL`s and counting in **dollars**), while the backend team rewrites `avg_spend` for online serving in Java/C++ (treating `NULL` as `0` and passing **cents**—`100×` bigger!). The model thinks every $19 shopper is spending $1,900! **Killer #3 — Drift:** Even with zero bugs, the world moves! Black Friday shoppers behave nothing like Tuesday-in-March shoppers (**Concept Drift**), and fraudsters adapt the day after your model ships!"
    ],
    ml101DeepDive: [
      "Let's make all three mathematically concrete! First, **Point-in-Time Correctness (`ASOF` Joins) & Temporal Splits**: Never use random `train_test_split(shuffle=True)` on time-indexed user/market logs—random splits put a user's *Tuesday* click in Test and their *Wednesday* purchase in Train! Always split chronologically (`Train: Jan–Oct`, `Val: Nov`, `Test: Dec`), and join mutable dimension/aggregation tables using `merge_asof(..., direction='backward')` so feature row \\(X_i\\) at decision timestamp \\(t_i\\) uses **strictly events with `event_ts <= t_i`**!",
      "Second, **Eliminating Train-Serving Skew via Log-and-Wait (Shadow Logging)**: Even better than Feature Stores alone is **Logging Features AT Serving Time**: when your live service scores request `req_id` at `t_i`, write the **exact feature vector `x_live` that entered `model.predict()`** straight to an immutable Parquet/Kafka stream! Weeks later when ground-truth labels arrive, train your next model directly on those logged `x_live` snapshots—guaranteeing **0.000% Train-Serving Skew AND 0.000% Time-Travel Leakage** by construction!",
      "Third, **Monitoring Covariate Shift (`PSI`) vs. Concept Drift + Delayed Labels**: When true labels take 30 days to mature (chargebacks, loan defaults, B2B churn), you can't wait 30 days to notice your model broke! Monitor **Population Stability Index (PSI)** daily on both input features \\(P(X)\\) and predicted score distribution \\(P(\\hat{y})\\): \\(\\text{PSI} = \\sum_b (q_b - p_b)\\ln(q_b / p_b)\\) (`<0.10` stable, `0.10–0.25` investigate, `>0.25` critical shift—often a broken upstream data pipeline sending `NaN`s!). And track rolling **Calibration / ECE** on fast proxy labels (`24h click / bounce`) to catch **Concept Drift** (\\(P(Y \\mid X)\\) changing even when \\(P(X)\\) looks unchanged!)."
    ],
    toyExample: {
      title: "Spotting a Subtle SQL Time-Travel Leak + Calculating PSI Drift Alert",
      prose: [
        "See how 1 missing timestamp filter creates a fake 0.98 AUC, and how PSI catches a broken upstream feature feed in 5 minutes:"
      ],
      trace: `1) THE CLASSIC SQL TIME-TRAVEL BUG:
  -- ❌ BUGGY TRAINING QUERY (Joins current mutable user table!):
  SELECT l.loan_id, l.apply_date, u.late_payment_count, l.defaulted_90d
  FROM historical_loans l JOIN dim_users_latest u ON l.user_id = u.user_id;
  -- Why offline AUC = 0.98: u.late_payment_count ALREADY includes the late payments from THIS defaulted loan!
  -- Live Day-1 AUC = 0.55: New applicants have late_payment_count = 0 at apply_date!

2) CATCHING SILENT PIPELINE BREAKS VIA PSI (Predicted Score Buckets):
  Baseline Train Shares p = [ 70% Low-Risk,  20% Med-Risk,  10% High-Risk ]
  Today's Live Shares   q = [ 30% Low-Risk,  25% Med-Risk,  45% High-Risk! ] (Upstream mobile SDK sent price=0!)
  PSI = (0.30-0.70)·ln(0.30/0.70) + (0.25-0.20)·ln(0.25/0.20) + (0.45-0.10)·ln(0.45/0.10)
      = 0.339 + 0.011 + 0.526 = 0.876 >> 0.25 CRITICAL ALERT! (Caught in 10 mins before 30-day labels arrive!)`
    },
    guidedExperiments: [
      "Toggle '1. Historical Training Pipeline' from `✗ Latest-Snapshot SQL Join (Time-Travel Leak!)` to `✓ Point-in-Time ASOF Join / Logged Features`: watch fake `0.978` Offline AUC drop to an honest `0.842` while **Live Production AUC jumps from `0.55` → `0.839`** (offline finally matches reality!)!",
      "Toggle '2. Upstream Feature Skew Bug (`Cents vs Dollars`)' ON: watch PSI rocket past `0.85 (CRITICAL RED)` within minutes even though HTTP status is still `200 OK`!",
      "Slide '3. Market / Seasonal Concept Drift' up to simulate Black Friday behavior shifting `P(Y | X)` and see why scheduled retraining + online bandits (#27) keep models fresh."
    ],
    detailedSteps: [
      "Run the 'Too-Good-To-Be-True' Feature Importance Audit Before Celebrating >0.95 AUC: Whenever a tabular/decision model jumps from `0.81` to `0.97` AUC, inspect the #1 feature! Nine times out of ten, it's an ID proxy (`refund_ticket_id IS NOT NULL`), a mutable status column updated *after* the event, or random `train_test_split` leaking same-session rows!",
      "Adopt 'Log-Features-at-Prediction-Time' as Your Source of Truth: Log `(request_id, timestamp, exact_feature_dict, model_score, propensity)` directly from your online scoring service; join outcomes later by `request_id`.",
      "Shadow-Deploy & Parity-Test Every New Model Before Canarying Traffic: Run Model v2 in **Shadow Mode** alongside v1 on 100% live traffic (logging v2's scores without acting on them) for 24–48 hours—verifying feature null rates, latency P99, and score PSI `< 0.05` against offline validation!",
      "Account for Right-Censoring on Delayed Feedback Labels: If a subscription takes 30 days to churn, a user who signed up *5 days ago* and hasn't churned yet is **NOT a negative (`0`)**—they are **right-censored (not mature yet)**! Labeling immature rows from last week as `0` teaches your model `'Everyone this week has 0% churn!'`—always enforce a label-maturity lag window!"
    ],
    mathNarrative: "Production ML reliability = Temporal Causal Integrity (t_feat ≤ t_dec) + Exact Feature Parity (f_train ≡ f_serve) + Continuous Distribution Monitoring (PSI & Calibration):",
    symbols: [
      ["ASOF Join", "Temporal join matching each decision at t_dec to the latest feature snapshot strictly ≤ t_dec."],
      ["PSI", "Population Stability Index (symmetric KL divergence) measuring distribution shift (>0.25 = critical)."],
      ["Right-Censoring", "Recent live events whose outcome window (e.g., 30-day default) hasn't finished maturing yet."]
    ],
    warStoryExpanded: [
      "An e-commerce marketplace retrained its Return-Risk Decision Model every Sunday night using a rolling 90-day window (`Label = 1 if item returned within 30 days, else 0`). Every Monday morning after retraining, the model suddenly underestimated return risk by **45%** on recent styles!",
      "Why? Orders placed in the *most recent 14 days* of that 90-day window were still in shipping transit or sitting in customers' closets—they hadn't had 30 days to be returned yet, so SQL `COALESCE(returned, 0)` labeled 95% of recent orders as `0 (Kept!)` (**Right-Censored Delayed-Feedback Poisoning**)!",
      "Restricting training rows to mature cohorts (`order_date <= today - 30 days`) while weighting recent mature cohorts by covariate importance weights + adding automated daily **PSI > 0.20** monitors on all 45 input features eliminated Monday calibration drops permanently."
    ],
    whenToUseExpanded: [
      "Every single deployed ML, Ranking, Uplift, or Hybrid LLM+Tabular pipeline in production—non-negotiable engineering hygiene!",
      "Code-reviewing offline dataset generation scripts and SQL feature pipelines before trusting offline metrics.",
      "Designing observability dashboards for models with delayed ground-truth outcomes (credit, churn, returns, B2B sales)."
    ],
    trapsExpanded: [
      "Random `train_test_split` on user-event logs, time-series, or grouped entities (leaks future market conditions AND same-user memorization into Test!).",
      "Fitting `StandardScaler` / Target Encoders / TF-IDF on the **entire dataset BEFORE splitting** Train and Test!",
      "Treating recent immature events (`< 30 days old` on a 30-day outcome window) as negative labels `y = 0` during automated retraining!"
    ]
  }
});
