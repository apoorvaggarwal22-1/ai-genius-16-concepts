// Full Textbook Metadata + Rich Narrative Chapters for IDs 23–27
// (23: Multimodal Vision/CLIP, 24: Tabular GBDTs, 25: Cost-Sensitive Calibration, 26: Causal Uplift, 27: Contextual Bandits)

window.CONCEPTS_DATA.push(
  {
    id: 23,
    level: "L1",
    levelTitle: "Multimodal",
    isFrontier: true,
    isDecision: false,
    title: "Vision Patchification & CLIP Contrastive Spaces",
    tagline: "How images turn into 14×14 patch tokens—and why one screenshot eats 1,200+ LLM tokens",
    levers: ["Multimodal Token Cost", "Image-Text Search (CLIP)", "OCR & Spatial Resolution"],
    mlBridge: "In ML 101 computer vision, CNNs slide tiny 3×3 filters across pixels. Vision Transformers (ViT) and Multimodal LLMs simply chop an image into a grid of 14×14 pixel squares ('patches'), flatten each square into a vector, and feed them into the EXACT same Transformer as word tokens!",
    analogy: "Instead of describing a photo in words first, a Vision-Language Model cuts your photo into a checkerboard of 256 tiny postage stamps, runs each stamp through a mini-translator into 'LLM embedding language', and lines all 256 stamps up right next to your text words in the prompt!",
    mathSummary: "An H × W image sliced into P × P patches yields N_img = (H/P) · (W/P) visual tokens (often compressed 2×2 via Pixel-Shuffle / MLP projector). CLIP aligns image & text encoders via symmetric InfoNCE contrastive loss!",
    formula: "N_patches = (H / P) × (W / P)   [e.g., 1008×1008 @ P=14 ⇒ 5,184 raw patches → ~1,296 LLM tokens!]\nCLIP Loss = -½ ( log Softmax(I · Tᵀ / τ) + log Softmax(T · Iᵀ / τ) )",
    simTitle: "Interactive Image Patch-Grid Chopper & Multimodal Token/Cost Calculator",
    simSubtitle: "Adjust image resolution, patch size (14px vs 28px), and 2×2 pooling—watch how high-res receipts/screenshots explode token counts and see how CLIP aligns photos with text!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Resize / tile wisely before sending 4K screenshots to Multimodal APIs!
# A 336x336 thumbnail = ~256 tokens; an uncropped 2048x2048 desktop screenshot = 1,100–2,600+ tokens!
img.thumbnail((1024, 1024))  # Cuts vision TTFT & cost by ~60% when fine OCR isn't needed`
  },
  {
    id: 24,
    level: "L2",
    levelTitle: "Decision ML",
    isFrontier: false,
    isDecision: true,
    title: "Tabular Decision Models: GBDTs vs. Neural Nets",
    tagline: "Why LightGBM, CatBoost & XGBoost still crush billion-parameter neural nets on structured business tables",
    levers: ["<2ms CPU Latency", "Sharp Threshold Accuracy", "LLM-to-GBDT Hybrid Stack"],
    mlBridge: "In ML 101, you learn Decision Trees and Multi-Layer Perceptrons (MLPs). Surprisingly, even in 2026, Gradient Boosted Decision Trees (GBDTs) consistently beat deep neural nets and LLMs on tabular columns (`price`, `days_since_login`, `stock_qty`, `merchant_id`) while running 1,000× cheaper on CPUs!",
    analogy: "Neural networks draw smooth, curved hills—like sculpting with soft clay. Business tables aren't smooth hills; they are sharp staircases and cliffs (`if inventory == 0: conversion = 0%`; `if order >= $35: free_shipping_spike!`). Decision trees carve exact vertical and horizontal steps right along those business cliffs!",
    mathSummary: "At boosting round m, GBDT fits a shallow tree h_m(x) to the negative gradients (and second-order Hessians in XGBoost/LightGBM!) of the loss over previous trees F_{m-1}(x), automatically ignoring noisy uninformative columns!",
    formula: "F_M(x) = Σ_{m=1}^M η · Tree_m(x) ,   Split Gain ∝ G_L²/(H_L+λ) + G_R²/(H_R+λ) - (G_L+G_R)²/(H_L+H_R+λ)\nHybrid Stack: Unstructured Text/Img ──(Offline LLM)──► Clean Features + Tabular Cols ──► Online LightGBM (1.5 ms!)",
    simTitle: "Sharp Tabular Cliff Explorer: GBDT Step-Splits vs. Neural Net Smoothing + Noise Test",
    simSubtitle: "Toggle irrelevant noise columns and sharp inventory/price cliffs—watch why smooth MLPs blur across hard business rules while GBDTs nail them in 1.5 ms!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `import lightgbm as lgb
# Hybrid Pattern: Combine structured SQL columns + offline LLM-extracted features in LightGBM!
model = lgb.LGBMClassifier(n_estimators=600, learning_rate=0.03, num_leaves=63, subsample_for_bin=50000)
model.fit(X_train, y_train, categorical_feature=["category_id", "llm_extracted_brand_tier"])`
  },
  {
    id: 25,
    level: "L2",
    levelTitle: "Decision ML",
    isFrontier: false,
    isDecision: true,
    title: "Cost-Sensitive Decisions & Probability Calibration",
    tagline: "Why `if prob > 0.5:` loses millions—and why high ROC-AUC models still make terrible financial decisions",
    levers: ["Expected Profit Maximization", "Bayes Optimal Threshold p*", "Platt & Isotonic Calibration"],
    mlBridge: "ML 101 teaches two habits that break in production: checking `ROC-AUC` (which only measures ranking order, completely ignoring probability calibration!) and thresholding at `p > 0.50` (which secretly assumes a False Positive and a False Negative cost the exact same dollar amount!).",
    analogy: "Would you wait until there is a >50% chance your house burns down tonight before buying $20/month fire insurance? Of course not! When missing a bad event costs $500 (chargeback/fraud) and a false alarm costs $10 (SMS verification), acting at 2% true risk saves a fortune—PROVIDED '2%' on your model gauge actually means 2 out of 100!",
    mathSummary: "First calibrate raw model scores s(x) into honest empirical probabilities p̂_cal(x) via Isotonic Regression or Platt Scaling. Then trigger action when expected loss of waiting exceeds cost of acting: p* = C_FP / (C_FP + C_FN)!",
    formula: "Bayes Optimal Cutoff:  p* = Cost(False Positive) / [ Cost(False Positive) + Cost(False Negative) ]\nExpected Decision Profit(t) = Σ_i [ TP(t)·V_TP - FP(t)·C_FP - FN(t)·C_FN ]",
    simTitle: "Interactive Asymmetric Cost Matrix, Profit Curve & Calibration Lab",
    simSubtitle: "Dial False-Positive vs False-Negative dollar costs ($10 vs $500), watch the optimal threshold p* move far away from 0.50, and see what happens when probabilities are uncalibrated!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `from sklearn.calibration import CalibratedClassifierCV
# Step 1: Calibrate raw GBDT / Neural scores on a held-out validation fold
cal_model = CalibratedClassifierCV(raw_gbdt, method="isotonic", cv="prefit").fit(X_cal, y_cal)
# Step 2: Apply exact Bayes cost-optimal cutoff p* = C_fp / (C_fp + C_fn)
p_star = cost_false_pos / (cost_false_pos + cost_false_neg)
decisions = (cal_model.predict_proba(X_live)[:, 1] >= p_star)`
  },
  {
    id: 26,
    level: "L3",
    levelTitle: "Decision ML",
    isFrontier: false,
    isDecision: true,
    title: "Causal Inference & Uplift Modeling",
    tagline: "Stop predicting 'who will buy'—predict 'who will ONLY buy BECAUSE we sent the $15 coupon'",
    levers: ["Incremental ROI / Lift", "Targeting 'Persuadables'", "Avoiding 'Sleeping Dogs'"],
    mlBridge: "Standard supervised ML estimates passive correlation E[Y | X] ('how likely is Alice to renew?'). Decision AI must estimate the counterfactual difference E[Y(1) - Y(0) | X] ('how much MORE likely is Alice to renew if we email a $15 discount vs if we leave her alone?')!",
    analogy: "Giving $15 coupons to everyone with high predicted purchase probability is like standing outside an umbrella store in a downpour handing $15 bills to people already reaching for their wallets ('Sure Things')—while accidentally texting resting subscribers who click 'Unsubscribe' as soon as your email reminds them they're paying ('Sleeping Dogs')!",
    mathSummary: "Estimate Conditional Average Treatment Effect τ(x) = P(Y=1 | X=x, T=1) - P(Y=1 | X=x, T=0) using randomized holdouts or Double Machine Learning (DML). Trigger treatment ONLY when τ(x) · Margin > Treatment_Cost!",
    formula: "Uplift / CATE:   τ(x) = E[ Y(T=1) - Y(T=0) | X = x ]\nAction Rule:     Send Coupon iff  τ̂(x) · Order_Margin  >  Coupon_Cost · P̂(Buy | T=1, x)",
    simTitle: "4-Quadrant Causal Uplift Simulator (Persuadables vs. Sure Things vs. Sleeping Dogs)",
    simSubtitle: "Compare a Naive Churn/Propensity Model (0.92 AUC, negative ROI!) against a Causal Uplift Model across 10,000 customers—watch campaign net profit flip from -$18K to +$44K!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `# Two-Model (T-Learner) / Double-ML Uplift Pattern on Randomized Experiment Logs:
model_treated = lgb.LGBMClassifier().fit(X[T == 1], y[T == 1])
model_control = lgb.LGBMClassifier().fit(X[T == 0], y[T == 0])
uplift_tau = model_treated.predict_proba(X_new)[:, 1] - model_control.predict_proba(X_new)[:, 1]
send_offer = (uplift_tau * gross_margin_dollars) > coupon_cost_dollars`
  },
  {
    id: 27,
    level: "L3",
    levelTitle: "Decision ML",
    isFrontier: false,
    isDecision: true,
    title: "Contextual Bandits & Off-Policy Evaluation",
    tagline: "Balance Explore vs. Exploit in real time (Thompson Sampling)—and test new policies offline via IPS",
    levers: ["Zero Cold-Start Starvation", "Regret Minimization", "Counterfactual Offline Eval"],
    mlBridge: "Supervised learning assumes a static offline dataset; classic A/B testing freezes traffic 50/50 for weeks even when Variant B is clearly terrible! Contextual Bandits update beliefs online on every interaction—exploiting known winners while exploring uncertain high-upside candidates!",
    analogy: "Imagine walking into a food hall with 10 stalls: Stall #1 was pretty good yesterday (7/10), while Stall #8 just opened today (0 reviews—could be 3/10 or a 10/10 Michelin gem!). Pure greedy ML eats at Stall #1 forever and never discovers Stall #8; pure A/B testing forces you to eat soggy noodles at Stall #3 fifty times! Thompson Sampling rolls dice from each stall's uncertainty bell-curve—naturally trying Stall #8 enough to learn, then pouring 95% of visits into the true #1!",
    mathSummary: "Thompson Sampling maintains posterior P(θ_a) per arm a, samples θ̃_a ~ P(θ_a) on each request, and plays argmax_a E[r | x, θ̃_a]. Logging action propensity p_log(a|x) enables unbiased offline counterfactual evaluation via Inverse Propensity Scoring (IPS) & Doubly Robust (DR) estimators!",
    formula: "Thompson Step:  Sample θ̃_a ~ Beta(α_a, β_a)  →  Pick a* = argmax_a θ̃_a\nIPS Offline Eval:  V̂_IPS(π_new) = (1/N) Σ_{i=1}^N  [ π_new(a_i | x_i) / p_log(a_i | x_i) ] · r_i",
    simTitle: "Live Thompson Sampling Bandit Explorer & Inverse-Propensity (IPS) Simulator",
    simSubtitle: "Step 200 user visits across 4 competing offers/prompts—compare Greedy (gets stuck on mediocre Arm 1!), 50/50 A/B Test (wastes traffic!), and Thompson Sampling!",
    howItWorks: [], warStory: "", whenToUse: [], whenNotOrTrap: [],
    codePlaybook: `import numpy as np
# Thompson Sampling + Logging Propensities for Safe Offline IPS Evaluation!
samples = [np.random.beta(alpha[a], beta_param[a]) for a in range(n_arms)]
chosen_arm = int(np.argmax(samples))
# IMPORTANT: Always log (context_x, chosen_arm, propensity_prob, observed_reward) for IPS!`
  }
);

Object.assign(window.DEEP_CHAPTERS, {
  23: {
    intuitionStory: [
      "You already saw in Chapter 1 how text words get split into BPE tokens. Now suppose a user uploads a **1920×1080 screenshot** of an invoice or product page into GPT-4o, Claude, or Qwen-VL and asks a 5-word question. When the API bill arrives, that single call consumed **1,450 input tokens**—and when they ask the model to read tiny 6pt footnote serial numbers on a zoomed-out full-page photo, the model hallucinates digits!",
      "How does a Transformer—an architecture invented strictly for 1D sequences of word vectors—actually 'see' a 2D photograph? And how do multimodal search engines (powered by **CLIP** / **SigLIP**) let you type `'red running shoe with white sole'` in English and instantly retrieve matching product photos that have zero text captions?",
      "Once you understand **14×14 Image Patchification** and **Contrastive Shared Embedding Spaces**, multimodal AI stops feeling like magic and becomes crystal-clear token math!"
    ],
    analogyExpanded: [
      "Feeding raw individual pixels (`1920 × 1080 = 2,073,600` pixels!) into \\(O(N^2)\\) self-attention would require a 4-trillion-entry matrix—completely impossible! Instead, a **Vision Transformer (ViT)** acts like someone laying a **checkerboard grid** over your photo, slicing it into neat `14×14` pixel postage stamps (**Patches**). Each postage stamp (`14 × 14 × 3 RGB = 588 numbers`) is multiplied by ONE linear matrix to turn it into a single 'visual word vector'—then 2×2 neighboring stamps are often merged together and fed straight into the LLM right alongside normal English word tokens!",
      "And how does **CLIP** connect images and text for search? Imagine training two translators—an Image Translator and a Text Translator—playing a giant matching game on 400,000,000 `(photo, caption)` pairs: on every batch of 32,768 photos and 32,768 captions, push matching `(photo_i, caption_i)` arrows to point to the **exact same spot on a unit sphere**, while pushing all 32,767 mismatched pairs apart!"
    ],
    ml101DeepDive: [
      "Let's trace both architectures directly from ML 101! First, **Inside a Vision-Language Model (LLaVA / Qwen-VL / GPT-4o)**: an input image of height \\(H\\) and width \\(W\\) is divided into non-overlapping \\(P \\times P\\) patches (typically \\(P = 14\\) or \\(16\\)), producing \\(N_{\\text{raw}} = (H/P) \\times (W/P)\\) patch vectors. After passing through a Vision Transformer (ViT) encoder, a tiny **2-layer MLP Projector (often with 2×2 Pixel-Shuffle / Spatial Pooling)** compresses groups of 4 adjacent ViT patches into 1 LLM-dimension token vector (`4096-d`) and splices `[<IMG_START>, v_1, v_2, ..., v_M, <IMG_END>]` directly into the LLM's input embedding array!",
      "Look at what that geometry immediately explains: (1) **Why High-Res Images Eat Context & KV Cache:** A `1008 × 1008` image at `P = 14` creates `72 × 72 = 5,184` ViT patches; even after 2×2 pooling, that single image injects **1,296 tokens** into your LLM prompt (costing the same KV Cache and prefill FLOPs as a 1,000-word essay!). (2) **Why Dynamic Tiling (`AnyRes`) Exists:** Resizing a wide receipt down to a tiny `336 × 336` square blurs 8pt text into unreadable 2-pixel smudges! Modern VLMs split high-res images into multiple `336×336` detail tiles + 1 global thumbnail.",
      "Second, **CLIP / SigLIP Contrastive Alignment**: For fast image/product retrieval (where you have 50,000,000 catalog images), you don't run an LLM on 50M images! You precompute normalized image vectors \\(I_i\\) and text vectors \\(T_i\\) trained with symmetric **InfoNCE (Temperature-Scaled Cross-Entropy)** over the \\(B \\times B\\) cosine similarity matrix—creating a shared vector space for millisecond cross-modal search!"
    ],
    toyExample: {
      title: "Calculating Exact Visual Token Count & API Cost for Two Image Sizes",
      prose: [
        "Trace how patch size P = 14 + 2×2 spatial pooling turns pixel dimensions directly into LLM tokens:"
      ],
      trace: `1) Clean Cropped Product Photo (336 × 336 pixels):
   • Raw 14×14 patches = (336 / 14) × (336 / 14) = 24 × 24 = 576 ViT patches
   • After 2×2 Projector Pooling (÷ 4) = 144 LLM tokens!  (Fast TTFT, cheap!)

2) Uncropped Full-Screen Retina Screenshot (1680 × 1120 pixels):
   • Raw 14×14 patches = (1680 / 14) × (1120 / 14) = 120 × 80 = 9,600 ViT patches!
   • After 2×2 Projector Pooling (÷ 4) = 2,400 LLM tokens PER SCREENSHOT!
   Send 10 screenshots in an agent browser loop = 24,000 tokens burned! Crop/downsample first!`
    },
    guidedExperiments: [
      "Drag '1. Image Resolution' from `336×336` up to `1680×1680` in the simulator below: watch the visual checkerboard patch grid multiply and watch **Injected LLM Tokens** soar from `144` to `3,600` tokens!",
      "Toggle '2. Spatial 2×2 Token Pooling' OFF vs ON: see why modern VLMs (Qwen2-VL, InternVL, Llama-3.2-Vision) pool 2×2 patches before entering the heavy 70B LLM—cutting visual KV Cache by 4×!",
      "Look at the warning when downsampling Dense OCR Text below `560px`: see the fundamental **Token Cost vs. Fine-Text Legibility Tradeoff**!"
    ],
    detailedSteps: [
      "Match Image Resolution (`detail: 'low'` vs `'high'`) to the Task: For scene classification or color/style matching (`'Is this shirt red v-neck?'`), `336×336`–`512×512` (~85–256 tokens) is 99% accurate at 1/8th the cost. Reserve high-res tiling (`1024px+`) strictly for dense OCR, charts, and UI element grounding!",
      "Crop to Regions-of-Interest in UI/Document Agents: Cropping a header or table cell before sending to a VLM both *cuts token cost 5×* and *raises accuracy* by giving that region more `14×14` patches.",
      "Use SigLIP / CLIP Dual-Encoders for Million-Scale Multimodal Retrieval: Just like Chapter 4's Two-Stage RAG funnel, retrieve top-30 product images with fast SigLIP vector search (~5 ms), then pass only the top-5 images into a heavy VLM for fine-grained reasoning!",
      "Watch Out for the CLIP Modality Gap & Negation Trap: Just like text embeddings in Chapter 3, CLIP vectors also suffer negation blindness (`'a desk WITHOUT a laptop'` retrieves laptops!) and exhibit a geometric offset between image and text cones."
    ],
    mathNarrative: "Visual token count scales quadratically with linear image width/height—doubling both width and height quadruples your LLM vision token bill:",
    symbols: [
      ["H × W, P = 14", "Image height & width in pixels, divided by ViT square patch width P (14 or 16 px)."],
      ["2×2 Pooling", "Merges 4 neighboring ViT patch vectors into 1 wider vector before projecting into LLM hidden dim."],
      ["τ (CLIP Temp)", "Learned Softmax temperature sharpening matching (image, caption) pairs against in-batch negatives."]
    ],
    warStoryExpanded: [
      "An automated QA testing startup built a browser-use agent that captured a full `2560 × 1440` desktop screenshot after every click and appended every screenshot to conversation history. Within 12 steps of a checkout flow, prompt token count hit 34,000+ visual tokens per step—driving latency to 9 seconds per click and burning $0.45 per test run!",
      "Auditing their VLM tokenizer revealed each unresized 1440p frame generated ~2,800 visual tokens, and keeping 12 historical screenshots re-billed KV memory on every turn.",
      "Downscaling historical frames to `512px` thumbnails (keeping only the *current* frame at `1280px` high-res) reduced visual token spend by **78%**, cut step latency from 9.0s to 2.1s, and kept click accuracy identical."
    ],
    whenToUseExpanded: [
      "Sizing latency, KV Cache VRAM, and API budgets for document OCR, screenshot agents, and visual shopping.",
      "Building cross-modal text-to-image or image-to-product search indexes using SigLIP / CLIP embeddings.",
      "Choosing between OCR-pipeline → Text LLM vs. native end-to-end Vision-Language Models."
    ],
    trapsExpanded: [
      "Sending raw 12-megapixel smartphone photos (`4000 × 3000`) over the network when the API resizes/tiles internally anyway—wasting upload latency and hitting max-tile caps!",
      "Asking a low-res single-tile ViT to count 45 tiny objects or read 5pt dense tables that are smaller than one `14×14` pixel patch!",
      "Keeping 20 full-resolution historical screenshots inside multi-turn chat history instead of summarizing past observations into text."
    ]
  },

  24: {
    intuitionStory: [
      "With all the excitement around Transformers and 70B LLMs, many newcomers assume: *'Surely if I have a spreadsheet of 2,000,000 e-commerce offers, credit applications, or churn records with 60 columns (`price`, `discount_pct`, `seller_tenure_days`, `click_rate_7d`, `stock_qty`), a deep neural network or LLM will crush a 10-year-old decision-tree library like LightGBM or XGBoost!'*",
      "Then they run the benchmark—and get humbled every single time! Across virtually every rigorous academic benchmark (Grinsztajn et al., NeurIPS: *Why do tree-based models still outperform deep learning on tabular data?*) and Kaggle/production leaderboard, **Gradient Boosted Decision Trees (GBDTs: `LightGBM`, `CatBoost`, `XGBoost`) beat standard MLPs and Transformers on structured tables, train in 2 minutes on CPU instead of 6 hours on GPU, and score a row in 0.05 milliseconds!**",
      "Even better: the smartest production teams in 2026 don't treat LLMs and GBDTs as rivals—they combine them into the **Hybrid LLM-Feature → GBDT Decision Stack**!"
    ],
    analogyExpanded: [
      "Why do neural nets struggle on tables where trees shine? Imagine sculpting terrain out of **smooth stretched spandex** (a standard Neural Net / MLP) versus stacking **crisp LEGO bricks** (Decision Trees). Natural images and audio waves are smooth: changing pixel `(14, 22)` from brightness `120` to `122` never flips a cat into a truck! So smooth spandex fits images beautifully.",
      "Business & operational tables are **full of sharp, irregular LEGO cliffs**! Think about `inventory_count`: going from `1` unit in stock down to `0` units in stock drops purchase conversion from `8.4%` to **`0.0%` instantly**! Going from `$34.90` to `$35.00` unlocks free shipping and jumps conversion by `+40%`! Worse, tables have 40 messy columns in totally unrelated units (dollars, timestamps, IDs, `NaN`s), plus 20 useless columns someone logged 3 years ago. A single tree split `if inventory_count < 1:` carves that exact vertical cliff in 1 step and completely ignores the 20 useless columns—whereas a neural net blends all 60 columns together in `W · x`, blurring the cliff and overfitting to noisy columns!"
    ],
    ml101DeepDive: [
      "Let's review how **Gradient Boosted Decision Trees** turn simple ML 101 trees into a precision laser. A single deep decision tree memorizes noise (high variance); a single shallow tree is too coarse (high bias). **Gradient Boosting** builds an additive sequence of \\(M\\) shallow trees \\(F_M(x) = \\sum_{m=1}^M \\eta \\, h_m(x)\\): Tree #1 makes a rough initial prediction, **Tree #2 is trained specifically to predict the residual errors (negative gradients \\(g_i = -\\partial \\mathcal{L}/\\partial \\hat{y}_i\\)) left behind by Tree #1**, Tree #3 fixes the errors left by `Tree #1 + Tree #2`, and so on!",
      "Modern GBDTs (`XGBoost` & `LightGBM`) go one step further using **Newton's Method (2nd-Order Taylor Expansion)**: using both first derivatives \\(g_i\\) (gradient) and second derivatives \\(h_i\\) (Hessian curvature) to compute the exact optimal leaf weight and split gain in closed form, while binning continuous numbers into 256 histogram buckets for blazing speed!",
      "Three structural superpowers explain why GBDTs dominate tabular Decision AI: (1) **Non-Smooth Axis-Aligned Splits** match tabular feature meanings directly (no rotational mixing of `age + 0.3 * zip_code`!). (2) **Natural Immunity to Uninformative Features & Missing Values** (a `NaN` simply learns a default left/right branch at every split—zero fragile mean-imputation needed!). (3) **The 2026 Hybrid Playbook:** Use an **LLM / Embedding Model offline** once per item to extract structured semantic features from raw text/images (`brand_tier`, `material`, `is_multipack`, `32-dim PCA embedding`), join them onto your real-time numerical clicks/prices/inventory table, and let **LightGBM/CatBoost** make the live `1.5 ms` online decision!"
    ],
    toyExample: {
      title: "Watching 1 Noise Column + 1 Inventory Cliff Trip Up a Linear/MLP Layer vs. a Tree Split",
      prose: [
        "Compare predicting Conversion Rate across 3 offers where `stock = 0` is a hard cliff and `random_log_id` is pure noise:"
      ],
      trace: `Row A: price=$25, stock=12, noise=+2.4  → True Conversion = 12.0%
Row B: price=$24, stock=0,  noise=-1.9  → True Conversion =  0.0%  (Out of stock cliff!)
Row C: price=$24, stock=1,  noise=+0.1  → True Conversion = 11.8%  (1 pixel away from stock=0!)

• Smooth Neural / Linear Layer  σ(w₁·price + w₂·stock + w₃·noise):
  Changing stock from 0 → 1 only nudges w₂·stock by 1×w₂! To stay near 12% at stock=1 AND 12, w₂ must be tiny—
  so Row B (stock=0) still gets predicted ~9.5% conversion (Recommends an Out-Of-Stock item!), while w₃ overfits noise!

• Single GBDT Split Node:
  [ Split 1: Is stock <= 0.5 ? ]  ──YES──► Predict 0.00%  (Exact cliff captured in 1 bit! Noise ignored 100%!)
                                  ──NO───► [ Split 2: Is price <= $35 ? ] ──► 11.9%!`
    },
    guidedExperiments: [
      "Keep '2. Uninformative Noise Columns' at `25 Noisy Columns` and compare `✓ LightGBM / CatBoost (GBDT)` vs `✗ Standard MLP Neural Net`: look at the step-function plot—notice how GBDT hugs the sharp `stock = 0` and `$35 Free Shipping` cliffs cleanly while the smooth neural curve overshoots and wiggles on noise!",
      "Toggle '3. Add Offline LLM-Extracted Semantic Features' ON: watch GBDT AUC jump from `0.862 → 0.918` while keeping **1.4 ms online CPU latency**—the best of both worlds!",
      "Check the **50,000 QPS Serving Bill** KPI: `LightGBM` on 4 CPU cores (~$300/mo) vs calling a 70B LLM online at 50,000 QPS (~$4,000,000+/mo!)."
    ],
    detailedSteps: [
      "Default to LightGBM / CatBoost First on Every Tabular Decision Problem: Before spending weeks on deep tabular architectures (`TabNet`, `FT-Transformer`, or TabPFN—note TabPFN v2 is great on small `<10K` row tables!), establish a tuned `LightGBM` / `CatBoost` baseline in 10 minutes.",
      "Handle High-Cardinality Categoricals Properly (`merchant_id`, `sku_id`): Never create 50,000 one-hot columns! Use `CatBoost` ordered target statistics or `LightGBM`'s native `categorical_feature` optimal Fisher-exact subset splits.",
      "Engineer Domain Ratios, Lags & Group Aggregations: Trees split one column at a time (`x_1 > 5`), so they struggle to discover `price / category_median_price` on their own! Explicitly adding ratios (`offer_price / min_competitor_price`) and rolling time-window counts gives huge accuracy jumps.",
      "Fuse Unstructured Text/Images via Offline LLM Extraction + SVD/PCA Embeddings: Run an 8B/frontier LLM asynchronously whenever a new product/user enters your catalog to extract clean structured attributes, plus top-16 PCA components of text embeddings as numeric GBDT columns!"
    ],
    mathNarrative: "Second-order gradient boosting grows trees greedily using exact gradient/Hessian split gain, giving sub-millisecond inference via fast CPU `if/else` branch traversal:",
    symbols: [
      ["g_i, h_i", "First-order gradient and second-order Hessian of the loss function for training row i."],
      ["G_L, H_L / G_R, H_R", "Sum of gradients and Hessians falling into the Left vs Right child of a candidate feature threshold."],
      ["η (Learning Rate)", "Shrinkage factor (e.g., 0.03) scaling each tree's contribution so hundreds of trees ensemble smoothly."]
    ],
    warStoryExpanded: [
      "An e-commerce marketplace team needed to select the single best 'Representative Offer' (Buy-Box winner) out of 15–40 competing merchant listings per product across 50,000 search queries per second (`<10 ms` latency budget). Excited by GenAI, a prototype team tried prompting a fine-tuned 8B LLM with all 20 offers serialized as JSON.",
      "In load tests, the LLM approach required 120× their GPU budget, hit 680 ms P95 latency, and actually *lost* on conversion rate because the LLM occasionally mis-weighed subtle numeric tradeoffs like `$42.99 + $5.99 shipping (5-day)` vs `$46.50 + Free 1-day shipping (99.4% seller rating)`!",
      "Switching to the **Hybrid Architecture**—running an offline LLM once when an offer was ingested to score title cleanliness & warranty terms, then feeding those cached columns alongside live price, shipping days, and historical CTR into **LightGBM**—delivered **+4.8% higher live conversion**, **1.6 ms P99 latency on CPU**, and saved **$1.8M/year** in GPU compute."
    ],
    whenToUseExpanded: [
      "Credit scoring, fraud detection, churn prediction, pricing, ad CTR/CVR prediction, offer ranking, demand forecasting, and clinical risk tables.",
      "Any ultra-high-QPS, sub-10ms online decision loop where calling an LLM live is economically or physically impossible.",
      "Combining tabular behavioral logs with LLM-extracted text/image attributes."
    ],
    trapsExpanded: [
      "Asking GBDTs to **extrapolate linear trends outside training bounds** (e.g., inflation pushes home prices above the max seen in training—trees are step-functions and output a flat constant past the max leaf! Detrend or use ratios instead!).",
      "Feeding 1,536 raw dense embedding columns straight into LightGBM alongside 10 business columns—the 1,536 dense floats drown column subsampling! Compress embeddings via PCA/SVD (16–32 dims) or a 1-scalar cosine/dot-product feature first!",
      "One-hot encoding a 100,000-level `product_id` column instead of using native categorical splits or out-of-fold target encoding."
    ]
  },

  25: {
    intuitionStory: [
      "Look inside almost any beginner ML codebase and you will spot this line: `prediction = (model.predict_proba(X)[:, 1] >= 0.5)`. And when evaluating models, teams celebrate: *'Model B beat Model A—ROC-AUC went up from 0.90 to 0.92!'*",
      "In real business Decision Systems, **both of those habits routinely destroy millions of dollars!** First: using `0.50` as your decision threshold silently assumes that a **False Alarm (False Positive)** and a **Missed Disaster (False Negative)** cost the exact same amount of money—which is almost NEVER true in fraud, medicine, manufacturing, or lending! Second: `ROC-AUC` only checks whether scores are sorted in the right order—a model whose probabilities are multiplied by `0.1` has the **exact same 0.92 ROC-AUC**, yet plugs catastrophic lies into your expected-profit formula!",
      "Mastering **Cost-Sensitive Decision Theory** + **Probability Calibration** bridges the chasm between *predicting scores* and *making optimal dollar/safety decisions*."
    ],
    analogyExpanded: [
      "Suppose you manage airport security screening, or e-commerce credit-card fraud. Declining a real customer's $600 TV purchase (a **False Positive**) costs you ~$12 in lost net margin and customer annoyance. Letting a stolen credit card buy that $600 TV (a **False Negative**) costs you the **entire $600 item + $15 chargeback penalty = $615**!",
      "If a transaction has a **5% true chance of being stolen**, `0.05` is way below `0.50`—so a naive `prob >= 0.50` classifier waves the thief right through! Check the expected value at 5% fraud risk: Expected Fraud Loss = `5% × $615 = $30.75`, whereas Expected Friction Cost of triggering 2FA / block = `95% × $12 = $11.40`! Blocking at 5% saves **$19.35 per transaction**! Now notice the catch: if your uncalibrated neural net or GBDT outputs `0.05` when the *actual* empirical fraud rate in that bucket is only `0.4%`, you will block 10× too many innocent shoppers! **Calibration makes the thermometer tell the true temperature; Decision Theory picks the exact temperature where the sprinkler turns on!**"
    ],
    ml101DeepDive: [
      "Let's derive the famous **Bayes Optimal Decision Threshold \\(p^*\\)** in three lines of simple expected-value algebra! Suppose binary outcome \\(Y \\in \\{0, 1\\}\\) has calibrated probability \\(p = \\mathbb{P}(Y = 1 \\mid X = x)\\). If you choose Action `Act/Block (1)` when truth is `0`, you pay False-Positive cost \\(C_{\\text{FP}}\\); if you choose `Pass (0)` when truth is `1`, you pay False-Negative cost \\(C_{\\text{FN}}\\) (relative to correct decisions).",
      "Expected cost of choosing `Block` is \\((1 - p) C_{\\text{FP}}\\). Expected cost of choosing `Pass` is \\(p \\cdot C_{\\text{FN}}\\). You should `Block` whenever Expected Cost(Block) < Expected Cost(Pass): \\((1 - p) C_{\\text{FP}} < p \\, C_{\\text{FN}} \\implies C_{\\text{FP}} < p (C_{\\text{FP}} + C_{\\text{FN}}) \\implies \\mathbf{p > p^* = \\frac{C_{\\text{FP}}}{C_{\\text{FP}} + C_{\\text{FN}}}}\\)!",
      "Now why are raw ML probabilities uncalibrated? Deep nets with modern cross-entropy + weight decay push logits too extreme (overconfident near `0.99`), while bagged/boosted trees or focal-loss/class-weighted models warp probabilities away from the true base rate! **Platt Scaling** fits a 2-parameter logistic sigmoid \\(1 / (1 + \\exp(A s + B))\\) on a held-out calibration split, while **Isotonic Regression** fits a monotonic piecewise-constant curve—turning raw scores into true empirical frequencies (verified via **Expected Calibration Error / Brier Score**) so \\(p^*\\) hits the exact peak of your dollar profit curve!"
    ],
    toyExample: {
      title: "Computing Exact Dollar Profit: Default 0.50 Cutoff vs. Calibrated Bayes Cutoff p*",
      prose: [
        "Suppose C_FP = $12 (false alarm friction) and C_FN = $588 (missed stolen order), across 1,000 transactions sitting in the '4% true fraud risk' bucket (40 thieves, 960 honest buyers):"
      ],
      trace: `Step 1 — Compute Exact Bayes Optimal Cutoff p*:
  p* = C_FP / (C_FP + C_FN) = $12 / ($12 + $588) = 12 / 600 = 0.020 (2.0% Fraud Risk!)

Step 2 — Compare Decisions on 1,000 Orders at 4.0% True Fraud Risk (40 Fraud, 960 Legit):
• Naive ML 101 Cutoff (Block if p >= 0.50):
  4.0% < 50%, so it APPROVES ALL 1,000!  →  40 thieves steal $588 each = -$23,520 LOSS!

• Uncalibrated Model Cutoff (Model exaggerates 0.6% risk as "4.0%"):
  Blocks 1,000 mostly-innocent orders (only 6 thieves, 994 honest) → 994 × $12 = -$11,928 friction!

• Calibrated Model + Bayes Optimal Cutoff (p >= 0.020):
  Steps up/blocks the 4% bucket: pays 960 × $12 = -$11,520 friction, SAVES $23,520 fraud = +$12,000 NET GAIN!`
    },
    guidedExperiments: [
      "Drag '2. Cost of Missed Fraud / Error (C_FN)' from `$50` up to `$600` while keeping False-Positive Cost `C_FP = $15`: watch the optimal threshold `p*` drop automatically from `0.23` down to `0.024`—and compare **Net Profit at p*** vs **Net Profit at Naive 0.50**!",
      "Toggle '1. Model Calibration State' from `✓ Calibrated (Isotonic)` to `✗ Overconfident / Class-Weighted Uncalibrated`: watch how feeding uncalibrated scores into the *exact same* `p*` formula misses the peak of the profit curve by tens of thousands of dollars!",
      "Note the connection to **Chapter 22 (Split Conformal Prediction)**: Calibration fixes *average* bucket probabilities (`ECE`), while Conformal Prediction wraps calibrated probabilities into *guaranteed finite-sample sets*!"
    ],
    detailedSteps: [
      "Never Use `oversample / scale_pos_weight` Without Recalibrating Afterward! Crucial production gotcha: if fraud is 1% of traffic and you train XGBoost with `scale_pos_weight = 99` (50/50 balanced weights), every predicted probability jumps ~25× too high (`0.50` instead of `0.01`)! Always recalibrate on an **unweighted, real-distribution** validation set!",
      "Write Down the Explicit Business Utility Matrix `U(Action, Outcome)` With Product/Finance: Before touching thresholds, agree on dollar (or clinical QALY) values for TP, FP, TN, and FN—often transaction-dependent (`C_FN(i) = order_amount_i`, giving each row its own dynamic threshold \\(p_i^* = \\frac{C_{\\text{FP}}}{C_{\\text{FP}} + \\text{Amount}_i}\\)!).",
      "Check Reliability Diagrams + Brier Score Alongside PR-AUC / ROC-AUC: Plot predicted probability deciles (x-axis) against actual observed positive rate (y-axis)—a calibrated model hugs the \\(y = x\\) diagonal.",
      "Prefer Multi-Tier Actions (`Approve` / `Step-Up 2FA` / `Decline`) Over Binary Cliffs: Two thresholds \\(p_1^* < p_2^*\\) let low-cost SMS verification catch medium-risk orders without hard-declining good customers!"
    ],
    mathNarrative: "Separating probability estimation (calibrated p̂) from utility optimization (threshold p*_i) lets business costs change instantly at runtime without retraining your ML model!",
    symbols: [
      ["C_FP, C_FN", "Business cost of a False Positive (false alarm) vs False Negative (missed positive)."],
      ["p* = C_FP/(C_FP+C_FN)", "Exact Bayes-optimal probability threshold minimizing total expected loss."],
      ["ECE / Brier Score", "Metrics measuring whether 'p̂ = 0.15' actually comes true 15% of the time in reality."]
    ],
    warStoryExpanded: [
      "A buy-now-pay-later fintech team trained a new LightGBM default-prediction model that improved ROC-AUC from `0.881` to `0.896`. To handle the 2.5% default class imbalance during training, the data scientist added `class_weight = 'balanced'` and shipped the model using the legacy cutoff rules.",
      "Within 48 hours, loan approval volume crashed by **62%**, costing $400K in lost origination fees! Why? Even though ranking order (`ROC-AUC`) was better, `class_weight = 'balanced'` shifted a true 3% default probability up to a reported score of `0.55`, tripping the credit policy gate on thousands of prime borrowers!",
      "Fitting a 5-line **Isotonic Calibration** layer on a held-out true-distribution validation split + switching to **per-loan dynamic Bayes thresholds** (\\(p_i^* = \\text{Expected\\_Interest\\_Margin}_i / (\\text{Margin}_i + \\text{Principal\\_At\\_Risk}_i)\\)) restored approval volume immediately and boosted net portfolio profit by **+14%**."
    ],
    whenToUseExpanded: [
      "Every real-world classification decision with asymmetric error costs: fraud, credit underwriting, medical screening, content moderation, predictive maintenance, and spam filtering.",
      "Any model trained with oversampling, SMOTE, downsampling, focal loss, or `scale_pos_weight` (all of which distort raw probabilities!).",
      "Combining scores from multiple models in an ensemble or multi-objective value formula (`Expected_GMV = P(click) × P(buy|click) × Price`)."
    ],
    trapsExpanded: [
      "Fitting `CalibratedClassifierCV` on the *same* training rows used to fit your GBDT—the tree overfits training rows near 0 and 1, ruining calibration! Always use a separate calibration split or out-of-fold CV.",
      "Choosing thresholds via `F1-Score` maximization when `C_FN = 50 × C_FP`—F1 blindly weights Precision and Recall equally!",
      "Hardcoding a single global threshold instead of plugging transaction size `Amount_i` into dynamic per-request expected value."
    ]
  },

  26: {
    intuitionStory: [
      "Here is one of the most expensive mistakes in corporate Data Science: A subscription company wants to reduce monthly churn using a **$15 retention discount email**. Their ML team trains a killer `0.93 AUC` Churn Prediction model, sorts customers from highest churn risk to lowest, and sends the $15 discount to the top 50,000 at-risk users—expecting a huge win.",
      "When the A/B holdout results come back a month later, **the campaign LOST $210,000 compared to doing nothing at all!** Even wilder: in one customer segment, people who received the 'Wait, don't leave—here's $15 off!' email **churned at a HIGHER rate** than the control group who received zero emails!",
      "What went horribly wrong?! They used a **Predictive Model** (`Who is likely to churn/buy?`) to solve a **Causal Decision Problem** (`Whose behavior will CHANGE for the better BECAUSE we intervened?`). Welcome to **Causal Inference & Uplift Modeling**!"
    ],
    analogyExpanded: [
      "Whenever you take an action \\(T = 1\\) (send coupon, show reminder, assign account rep) versus doing nothing \\(T = 0\\), every human on earth falls into one of **Four Secret Causal Tribes**:",
      "1. **Sure Things** (Will buy/stay *either way*): Giving them a $15 coupon is lighting a $15 bill on fire!  2. **Lost Causes** (Have already moved abroad or switched competitors—won't stay *either way*): Wasted effort!  3. **Sleeping Dogs / Do-Not-Disturbs** (Had forgotten they were paying $29/mo until your retention email popped up on their phone—reminding them to click *Cancel Subscription*!): Negative lift!  4. **Persuadables** (Were on the fence: leave if ignored `Y(0)=0`, stay if given $15 `Y(1)=1`!). **Standard supervised ML mixes Tribes #1, #2, #3, and #4 together—whereas Uplift Modeling isolates ONLY the Persuadables!**"
    ],
    ml101DeepDive: [
      "Let's write down the **Fundamental Problem of Causal Inference** (Rubin's Potential Outcomes Framework): for user \\(i\\) with features \\(X_i\\), there exist two parallel-universe outcomes: \\(Y_i(1)\\) if treated, and \\(Y_i(0)\\) if untreated. We want the **Individual Treatment Effect** \\(Y_i(1) - Y_i(0)\\)—**but in our single universe, we can NEVER observe both \\(Y_i(1)\\) and \\(Y_i(0)\\) on the exact same person at the same time!**",
      "However, if we have logs from a randomized experiment (or properly deconfounded observational data controlling all confounders \\(X\\)), we *can* estimate the **Conditional Average Treatment Effect (CATE / Uplift)** for users sharing profile \\(x\\): \\(\\tau(x) = \\mathbb{E}[Y \\mid X=x, T=1] - \\mathbb{E}[Y \\mid X=x, T=0]\\)!",
      "How do engineers train \\(\\hat{\\tau}(x)\\) in practice (`EconML` / `CausalML`)? (1) **T-Learner (Two-Model):** Train one GBDT \\(\\hat{\\mu}_1(x)\\) on treated rows and a second GBDT \\(\\hat{\\mu}_0(x)\\) on control rows; set \\(\\hat{\\tau}(x) = \\hat{\\mu}_1(x) - \\hat{\\mu}_0(x)\\) (simple starter, though subtracting two independent noisy models can amplify variance when true lift is a subtle +2%!). (2) **X-Learner / R-Learner / Double Machine Learning (Chernozhukov et al.):** Uses out-of-fold nuisance models to partial out both baseline outcome \\(\\hat{m}(x)\\) and treatment propensity \\(\\hat{e}(x)\\), regressing residual outcome directly on residual treatment to learn small causal lifts cleanly—even on observational logs (provided no unmeasured confounders exist!)."
    ],
    toyExample: {
      title: "Why High Churn Risk ≠ High Uplift (4 Customer Segments, $100 LTV, $15 Coupon)",
      prose: [
        "Compare targeting by Predictive Churn/Buy Score vs. Causal Uplift Score τ(x) across 4 segments:"
      ],
      trace: `Segment            | P(Stay | No Email) | P(Stay | $15 Email) | Uplift τ(x) | Net $ Gain per User ($100·τ - $15·P_1)
-------------------|--------------------|---------------------|-------------|---------------------------------------
A: Loyal "Sure"    |       90%          |        91%          |   +1.0%     | $1.00 - $13.65 = -$12.65 (BURNS MARGIN!)
B: Angry "Lost"    |        8%          |         9%          |   +1.0%     | $1.00 - $1.35  = -$0.35  (Waste)
C: "Sleeping Dog"  |       75%          |        60%!         |  -15.0%!!   | -$15.00 - $9.00 = -$24.00 (TRIGGERED CHURN!)
D: "Persuadable" ★ |       45%          |        72%          |  +27.0% ★   | $27.00 - $10.80 = +$16.20 PROFIT!

• Naive Propensity / Churn Targeting (Targets B + C + A): LOSES -$18,400!
• Causal Uplift Targeting (Targets ONLY Segment D where $100·τ(x) > Cost): EARNS +$44,200!`
    },
    guidedExperiments: [
      "Switch '1. Targeting Brain' between `✗ Predictive Propensity Model`, `⚠ Blanket Send-to-All`, and `✓ Causal Uplift Model (CATE τ > Cost)`: look at the 4-Quadrant Bar Chart and watch how Uplift skips Sure Things & Sleeping Dogs entirely, flipping Campaign ROI from negative red to **+$44K green**!",
      "Drag '2. Coupon / Intervention Cost' from `$5` up to `$35`: watch the profitable uplift threshold `τ_min` automatically rise so fewer, higher-lift Persuadables are targeted!",
      "Inspect the **Qini / Uplift Curve** insight: unlike ROC-AUC, uplift models are evaluated on a randomized holdout using **Qini / AUUC (Area Under the Uplift Curve)**!"
    ],
    detailedSteps: [
      "Always Keep a Permanent 5%–10% Randomized Holdout Control Group (`T = 0`): Without some randomized control traffic, historical policies create confounding (`you only ever gave discounts to angry VIP callers, so discounts falsely correlate with anger!`).",
      "Start With a Clean Randomized Experiment → X-Learner / Causal Forest (`EconML`): On imbalanced treatment/control splits (e.g., 90% treated, 10% control), `X-Learner` and `CausalForestDML` dramatically outperform naive `T-Learners`.",
      "Evaluate With Qini Curves & Incremental Profit/Lift—NEVER ROC-AUC! Sort holdout users by predicted \\(\\hat{\\tau}(x)\\) into deciles, and inside each decile compute empirical `(Mean_Y_Treated - Mean_Y_Control)`: Decile 1 should have huge positive lift, and Decile 10 should expose your 'Sleeping Dogs' (`negative lift`)!",
      "Beware Observational Confounding Traps ('Ice Cream Causes Sunburns'): If training on non-randomized historical logs via Double ML, ask domain experts what hidden variable drove *both* who got treated and the outcome—unobserved confounders bias every observational model!"
    ],
    mathNarrative: "Causal Uplift separates baseline propensity μ_0(x) from the incremental delta τ(x) caused exclusively by your intervention:",
    symbols: [
      ["Y(1), Y(0)", "Potential outcomes for user i with treatment (T=1) vs without treatment (T=0)."],
      ["τ(x) (CATE)", "Expected causal lift E[Y(1) - Y(0) | X = x] for users with feature profile x."],
      ["Qini / AUUC", "Gold-standard evaluation metric measuring cumulative incremental conversions sorted by τ̂(x)."]
    ],
    warStoryExpanded: [
      "A telecommunications provider spent $6M/year calling and offering $20/mo loyalty credits to subscribers flagged by an XGBoost churn classifier (`AUC = 0.89`). When a newly hired experimentation lead finally ran a clean 10% no-contact holdout, executives were stunned: the outreach campaign was generating **negative net revenue**!",
      "Segmenting the holdout revealed two classic causal traps: (1) month-to-month inactive users ('Sleeping Dogs') had high churn risk, *and calling them reminded them to cancel on the phone right then* (`-11%` lift!), while (2) high-data-usage families accepted the $20 credit happily even though 92% of them stayed in the untreated holdout anyway!",
      "Replacing the churn classifier with an `EconML` Causal Forest Uplift model targeting strictly users with predicted net incremental LTV `> +$35` cut outreach volume by 64%, eliminated Sleeping-Dog calls completely, and turned a money-losing program into **+$3.4M/year in verified incremental profit**."
    ],
    whenToUseExpanded: [
      "Promotions, coupons, dynamic pricing discounts, retention outreach, ad bidding incrementality, and personalized clinical treatment selection.",
      "Any decision where your action has a real cost OR potential negative side-effect ('Sleeping Dogs' / notification fatigue).",
      "Deconfounding pricing elasticity (`Did raising price lower demand, or did we raise price during Christmas peak demand?`—classic Double ML use case!)."
    ],
    trapsExpanded: [
      "Training a model to predict `P(Click_Coupon)` and calling it an Uplift model—loyal 'Sure Things' love clicking free coupons (`high P(click)`), giving **zero** incremental sales!",
      "Controlling for **Post-Treatment Variables ('Bad Controls / Colliders')**: never include features measured *after* the coupon was sent inside `X`!",
      "Subtracting two high-variance deep nets (`T-Learner`) when true treatment lift is tiny (`+0.8%`)—noise in `μ_1(x)` and `μ_0(x)` swamps the 0.8% signal; use `R-Learner / DML` instead!"
    ]
  },

  27: {
    intuitionStory: [
      "Imagine your home-feed recommender, checkout upsell widget, or LLM prompt-variant router has 6 candidate options to show incoming users. How do you find the winner AND maximize conversions at the same time?",
      "If you run a traditional **2-Week Fixed A/B Test**, you force 83% of your live paying customers to endure 5 inferior options for 14 full days just to reach `p < 0.05`—and by Day 15, trends or inventory have already shifted! On the flip side, if you train a **Greedy Supervised Model** on yesterday's click logs and always show #1, **a brand-new product added at 9:00 AM today has 0 historical clicks, so the greedy model ranks it dead last, so nobody ever sees it to click it** (**Feedback Loop Starvation**!).",
      "**Contextual Bandits (`Thompson Sampling` & `LinUCB`)** + **Inverse Propensity Offline Evaluation (`IPS`)** solve this fundamental **Explore–Exploit Dilemma**: dynamically shifting traffic toward winners *every minute* while reserving calibrated curiosity for uncertain newcomers!"
    ],
    analogyExpanded: [
      "Picture 4 slot machines ('Multi-Armed Bandits') or 4 restaurant stalls on your block. You have 200 lunches to eat this year. **Pure Exploitation (Greedy):** Day 1 you try Stall A and get an okay burger (`6/10`), so you eat that `6/10` burger all 200 days, never discovering Stall C makes a `9.5/10` taco! **Pure Exploration (Fixed A/B Split):** Even after Stall D serves you food poisoning 15 times in a row, rigid A/B rules force you to eat at Stall D 35 more times!",
      "**Thompson Sampling** keeps a simple **Bell Curve of Belief** (`Beta(wins + 1, losses + 1)`) for every stall! Early on, Stall C (`0 tries`) has a *super wide* curve (could be 10%, could be 95%!). Before each lunch, you draw **one random number** from each stall's curve and visit whichever rolled highest today! Bad stalls quickly get narrow low curves and stop getting picked; uncertain new stalls occasionally roll a `0.90` and get tested automatically; and proven winners smoothly earn 90%+ of your traffic!"
    ],
    ml101DeepDive: [
      "Let's trace both **Online Bandit Selection** and **Offline Counterfactual Evaluation**! For a K-armed binary-reward bandit (click / no-click), **Beta-Bernoulli Thompson Sampling** starts each arm \\(a\\) with uniform prior \\(\\text{Beta}(\\alpha_a = 1, \\beta_a = 1)\\). Every click increments \\(\\alpha_a \\leftarrow \\alpha_a + 1\\); every non-click increments \\(\\beta_a \\leftarrow \\beta_a + 1\\). Because the Beta distribution is the exact conjugate posterior of Bernoulli coin flips, sampling \\(\\tilde{\\theta}_a \\sim \\text{Beta}(\\alpha_a, \\beta_a)\\) and playing \\(\\arg\\max_a \\tilde{\\theta}_a\\) matches each arm's selection probability precisely to the **Bayesian probability that arm \\(a\\) is the true optimal arm** (**Probability Matching**, achieving optimal \\(O(\\log T)\\) cumulative regret!).",
      "When best choice depends on **User Context \\(x\\)** (mobile vs desktop, morning vs night, user history), **Contextual Bandits** (`LinUCB` or Linear/Neural Thompson Sampling) replace per-arm scalars with a ridge-regression weight vector \\(\\hat{w}_a\\) plus uncertainty covariance matrix \\(A_a^{-1}\\): `LinUCB` plays \\(\\arg\\max_a \\left( \\hat{w}_a^T x + \\alpha \\sqrt{x^T A_a^{-1} x} \\right)\\)—literally `Predicted Reward + Uncertainty Bonus`!",
      "Now here is the production MLOps gem: suppose you train a brand-new ranking policy \\(\\pi_{\\text{new}}(a \\mid x)\\) offline. How do you know its click rate *without* deploying it live, when historical logs were collected under old biased policy \\(p_{\\text{log}}(a \\mid x)\\)? Using **Inverse Propensity Scoring (IPS)**: weight each logged click \\(r_i\\) by \\(\\frac{\\pi_{\\text{new}}(a_i \\mid x_i)}{p_{\\text{log}}(a_i \\mid x_i)}\\)! If old policy only showed dark-horse Arm 3 with `5%` probability (`p_log = 0.05`) and it got clicked, IPS multiplies that click by `1 / 0.05 = 20×` to remove logging selection bias (**Doubly Robust** combines IPS with a reward model to slash variance too!)."
    ],
    toyExample: {
      title: "Tracing Thompson Sampling Beliefs + IPS Unbiased Offline Scoring",
      prose: [
        "Watch how Beta(α, β) handles a proven 12% arm vs a brand-new 0-data arm, and why logging `propensity` is mandatory:"
      ],
      trace: `1) THOMPSON SAMPLING COLD-START MAGIC:
• Proven Veteran Arm A (120 clicks, 880 skips):  Beta(121, 881) → Mean = 12.1%, Tight range [10% .. 14%]
• Brand-New Offer Arm B (0 clicks, 0 skips):     Beta(1, 1)     → Mean = 50.0%, Wide range  [ 0% .. 100%!]
  On Visit #1: Draw θ̃_A = 0.123, Draw θ̃_B = 0.640 → Arm B wins & gets tested!
  If Arm B fails 15 times in a row → Beta(1, 16) (Mean = 5.9%) → Traffic smoothly shifts back to Arm A!

2) INVERSE PROPENSITY SCORING (IPS) OFFLINE EVAL:
  Suppose old policy showed Arm B only 5% of the time (p_log = 0.05), and when shown, it converted!
  New policy wants to show Arm B 50% of the time (π_new = 0.50).
  IPS Weight = π_new / p_log = 0.50 / 0.05 = 10.0×  (Corrects the 20× under-exposure in historical logs!)`
    },
    guidedExperiments: [
      "Click '▶ Simulate +50 User Visits' two or three times and compare the three policies side-by-side (`1. Greedy Exploit-Only`, `2. Rigid 25% Equal A/B`, `3. Thompson Sampling Bandit ✓`): watch Greedy get stuck on mediocre `Arm 1 (10% CTR)` forever when `Arm 4 (22% True CTR!)` had an unlucky first 2 tries!",
      "Look at the **Cumulative Regret (Lost Clicks)** KPI: notice how Equal A/B keeps bleeding clicks onto terrible `Arm 2 (3% CTR)`, while Thompson Sampling quickly locks onto `Arm 4 (22% CTR)` and earns the highest total conversions!",
      "Click '↺ Reset Bandits (0 Data)' and run again to see live Bayesian exploration in action."
    ],
    detailedSteps: [
      "Log Action Propensity `p_log(chosen_arm | x)` on EVERY Production Decision! Even if you run a mostly-deterministic ranker today, adding **5% \\(\\varepsilon\\)-greedy or Plackett-Luce softmax exploration** and logging the exact probability `p_log` into your event table unlocks **IPS / Doubly Robust Offline Evaluation** forever!",
      "Clip Extreme IPS Weights (`Clipped IPS` / `SNIPS` / `Doubly Robust`): If `p_log = 0.0001`, `1 / p_log = 10,000×`, making offline eval variance explode on 1 lucky click! Always enforce a minimum exploration floor (`p_log >= 0.01`) and clip IPS weights at `M = 10–20` (or use Doubly Robust).",
      "Handle Delayed Rewards With Care: Thompson Sampling shines when feedback arrives in seconds/minutes (clicks, add-to-cart, latency, thumbs-up). If conversions take 14 days (enterprise B2B trials), batch updates properly or optimize an immediate proxy reward calibrated to long-term conversion.",
      "Use Contextual `LinUCB` / Neural-Linear Bandits When Personalization Matters: Maintain shared feature extractor + per-arm ridge covariance on top so teenagers on mobile and CFOs on desktop converge on different optimal arms!"
    ],
    mathNarrative: "Posterior sampling naturally scales exploration strictly with epistemic uncertainty, while importance weighting π_new / p_log turns biased logs into unbiased counterfactual experiments:",
    symbols: [
      ["Beta(α_a, β_a)", "Exact Bayesian posterior over true conversion rate of arm a after α-1 successes and β-1 failures."],
      ["Regret", "Total conversions lost compared to an omniscient oracle that knew the best arm from Minute 0."],
      ["p_log(a | x)", "Logged probability that the production policy chose action a—mandatory denominator for IPS!"]
    ],
    warStoryExpanded: [
      "A news & commerce portal launched 200 fresh merchant deals every morning at 8:00 AM, ranked by a LightGBM CTR model retrained nightly. Deals that happened to sit near the top at 8:00 AM accumulated thousands of clicks by 8:30 AM, boosting their `rolling_1h_clicks` feature and cementing them at #1 all day—while 70% of genuinely better deals launched at 8:15 AM got 0 impressions and died in cold-start starvation!",
      "Replacing raw deterministic top-k sorting on the top 15 candidates with **Contextual Thompson Sampling** (giving low-impression deals wide uncertainty priors that decayed cleanly over their first 300 impressions) + logging exact propensities transformed discovery.",
      "Cold-start deal discovery rose **3.4×**, overall site GMV increased **+6.2%**, and their ML team could now evaluate candidate LightGBM rankers offline in 4 minutes via **Doubly Robust IPS** with 0.91 correlation to live A/B wins."
    ],
    whenToUseExpanded: [
      "Cold-start item/offer discovery, headline/thumbnail testing, dynamic paywall/promo selection, and multi-LLM prompt/model routing.",
      "Short-lifecycle catalogs (daily deals, breaking news, flash sales) where a 2-week A/B test finishes *after* the item expires!",
      "Building safe Counterfactual Offline Evaluation pipelines (`IPS` / `SNIPS` / `Doubly Robust`) from production logs."
    ],
    trapsExpanded: [
      "Trying to run IPS offline evaluation on logs from a **100% deterministic policy** (`p_log = 0` on unchosen arms → division by zero; counterfactuals are mathematically unidentifiable without nonzero exploration!).",
      "Using stationary Beta bandits (which never forget old counts) on **non-stationary** flash trends without exponential decay (`α ← γ·α`) or sliding windows!",
      "Ignoring Simpson's Paradox when traffic ratios shift dynamically during a bandit test (use IPS-weighted estimators, not raw unweighted totals, if reporting overall A vs B averages afterward!)."
    ]
  }
});
