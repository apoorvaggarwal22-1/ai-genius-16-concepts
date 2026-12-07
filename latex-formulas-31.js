// Printed Textbook Display Equations (KaTeX) for All 31 Chapters (IDs 1–31)
window.LATEX_FORMULAS = {
  1: String.raw`\[
\begin{aligned}
q_t &= x_t W_Q, \qquad K_{1:t} = \operatorname{concat}\!\big(K_{\text{cache}},\; x_t W_K\big), \qquad V_{1:t} = \operatorname{concat}\!\big(V_{\text{cache}},\; x_t W_V\big) \\[6pt]
\text{VRAM}_{\text{token}} &= 2 \times n_{\text{layers}} \times n_{\text{kv\_heads}} \times d_{\text{head}} \times \text{bytes}
\end{aligned}
\]`,

  2: String.raw`\[
R_{\text{fertility}} = \frac{N_{\text{tokens}}(\text{Target Language})}{N_{\text{tokens}}(\text{English})}, \qquad
L_{\text{effective}} = \frac{L_{\text{window}}}{R_{\text{fertility}}}, \qquad
\text{Cost}_{\text{lang}} = R_{\text{fertility}} \cdot \text{Cost}_{\text{EN}}
\]`,

  3: String.raw`\[
\begin{aligned}
p_i(T) &= \frac{\exp(z_i / T)}{\sum_{j=1}^{|V|} \exp(z_j / T)} \\[6pt]
\text{GPU Float Trap:} &\quad (a \oplus b) \oplus c \neq a \oplus (b \oplus c) \implies \arg\max_i (z_i + \varepsilon_{\text{batch}}) \text{ can flip at } T = 0
\end{aligned}
\]`,

  4: String.raw`\[
\cos(\theta) = \frac{\mathbf{e}_q \cdot \mathbf{e}_d}{\|\mathbf{e}_q\|_2 \, \|\mathbf{e}_d\|_2}, \qquad
S_{\text{RRF}}(q, d) = \frac{1}{60 + \operatorname{rank}_{\text{dense}}(d)} + \frac{1}{60 + \operatorname{rank}_{\text{BM25}}(d)}
\]`,

  5: String.raw`\[
\begin{aligned}
\text{Hash}(\text{Block}_b) &= \operatorname{SHA256}\!\big(\text{Hash}(\text{Block}_{b-1}) \;\parallel\; \text{Tokens}_b\big) \\[6pt]
\text{Bill} &= N_{\text{req}} \cdot \Big[ (1 - d_{\text{disc}}) \cdot L_{\text{cached}} + L_{\text{dynamic}} \Big] \cdot \text{Price}_{\text{tok}}
\end{aligned}
\]`,

  6: String.raw`\[
\begin{aligned}
\text{Stage 1 (Bi-Encoder, } \sim 8\text{ ms):} &\quad \mathcal{C}_k = \operatorname{TopK}_{d \in \mathcal{D}} \big(\cos(E(q), E(d))\big) \\[6pt]
\text{Stage 2 (Cross-Encoder, } \sim 30\text{ ms):} &\quad s(q, d) = \sigma\!\Big(\mathbf{w}^\top \operatorname{Transformer}\big([q \,;\, \text{SEP} \,;\, d]\big)\Big), \quad d \in \mathcal{C}_k
\end{aligned}
\]`,

  7: String.raw`\[
h = \underbrace{W_0 x}_{\text{Frozen } (d \times d)} + \frac{\alpha}{r} \underbrace{B (A x)}_{\text{Trainable } B \in \mathbb{R}^{d \times r},\; A \in \mathbb{R}^{r \times d}}, \qquad
\frac{\text{Trainable Params}}{\text{Base Params}} = \frac{2 d r}{d^2} = \frac{2r}{d}
\]`,

  8: String.raw`\[
z'_v = z_v + b_v, \qquad
p'_v = \frac{\exp(z'_v / T)}{\sum_{u=1}^{|V|} \exp(z'_u / T)}, \qquad
b_v = -100 \implies p'_v \approx 3.7 \times 10^{-44} \approx 0
\]`,

  9: String.raw`\[
\mathbb{P}(\text{Accept draft } x_i) = \min\!\left(1,\; \frac{p_{\text{target}}(x_i)}{q_{\text{draft}}(x_i)}\right), \qquad
\mathbb{E}[\text{Tokens / Target Pass}] = \frac{1 - \alpha^{\gamma + 1}}{1 - \alpha}
\]`,

  10: String.raw`\[
R(m, \theta_i) = \begin{pmatrix} \cos(m\theta_i) & -\sin(m\theta_i) \\ \sin(m\theta_i) & \cos(m\theta_i) \end{pmatrix}, \qquad
\theta_i = b^{-2i/d}, \qquad
b'_{\text{NTK}} = b \cdot s^{\frac{d}{d-2}}
\]`,

  11: String.raw`\[
\sum_{j=0}^{t} \alpha_{t, j} = \sum_{j=0}^{t} \frac{\exp(s_{t, j})}{\sum_{k=0}^{t} \exp(s_{t, k})} = 1.0, \qquad
\text{Cache}_{\text{StreamingLLM}} = \underbrace{\text{KV}_{0 : 4}}_{\text{Pinned Sinks}} \;\oplus\; \underbrace{\text{KV}_{t - W : t}}_{\text{Rolling Window}}
\]`,

  12: String.raw`\[
\operatorname{MoE}(x) = \sum_{i \in \operatorname{Top2}(x W_g)} G_i(x) \cdot \operatorname{Expert}_i(x), \qquad
G(x) = \operatorname{Softmax}\!\big(\operatorname{Top2}(x W_g)\big)
\]`,

  13: String.raw`\[
\begin{aligned}
s_i &= 1 - \hat{p}(Y_i \mid X_i), \qquad
\hat{q} = \operatorname{Quantile}\!\left(\{s_1, \dots, s_n\},\; \frac{\lceil (n + 1)(1 - \alpha) \rceil}{n}\right) \\[6pt]
\mathcal{C}(X_{\text{new}}) &= \big\{\, y \in \mathcal{Y} \;:\; 1 - \hat{p}(y \mid X_{\text{new}}) \le \hat{q} \,\big\} \implies \mathbb{P}\!\big(Y_{\text{new}} \in \mathcal{C}(X_{\text{new}})\big) \ge 1 - \alpha
\end{aligned}
\]`,

  14: String.raw`\[
\begin{aligned}
m_{\text{new}} &= \max(m_{\text{old}},\, m_{\text{tile}}), \qquad
\ell_{\text{new}} = \ell_{\text{old}} \, e^{m_{\text{old}} - m_{\text{new}}} + \sum_{j} e^{s_j - m_{\text{new}}} \\[4pt]
\text{Per-GPU Memory} &= \mathcal{O}\!\left(\frac{N}{P}\right) \quad \text{via } P \text{ ring steps overlapping NVLink + FlashAttention}
\end{aligned}
\]`,

  15: String.raw`\[
p^{(k)}(x_{t + k + 1} \mid h_t) = \operatorname{Softmax}\!\Big(W_{\text{LM}}^{(k)} \big(\operatorname{SiLU}(W_1^{(k)} h_t) + h_t\big)\Big), \qquad
\text{Throughput} = \text{Base tok/s} \times \mathbb{E}[L_{\text{accepted}}]
\]`,

  16: String.raw`\[
\begin{aligned}
\bar{g}_i &= \frac{g_i}{\max\!\big(1,\; \|g_i\|_2 / C\big)}, \qquad
\tilde{g} = \frac{1}{B}\!\left(\sum_{i=1}^{B} \bar{g}_i + \mathcal{N}\!\big(0,\; \sigma^2 C^2 I\big)\right) \\[6pt]
\mathbb{P}\!\big[\mathcal{M}(D) \in S\big] &\le e^{\varepsilon} \, \mathbb{P}\!\big[\mathcal{M}(D') \in S\big] + \delta
\end{aligned}
\]`,

  17: String.raw`\[
\text{Paged Waste} < \frac{B_{\text{page}}}{L_{\text{seq}}} \; (< 4\%), \qquad
\text{GQA KV Compression} = \frac{n_{\text{kv\_heads}}}{n_{\text{q\_heads}}} = \frac{8}{64} = \frac{1}{8}
\]`,

  18: String.raw`\[
\text{HBM Traffic}_{\text{Standard}} = \Theta(N d + N^2) \quad \longrightarrow \quad
\text{HBM Traffic}_{\text{Flash}} = \Theta\!\left(\frac{N^2 d^2}{M_{\text{SRAM}}}\right), \quad \text{Extra HBM} = \mathcal{O}(N)
\]`,

  19: String.raw`\[
W x = \underbrace{\operatorname{Round}_{\text{INT4}}\!\big(W \cdot \operatorname{diag}(\mathbf{s})\big)}_{\text{Salient columns scaled up by } s_j > 1} \cdot \underbrace{\big(\operatorname{diag}(\mathbf{s})^{-1} x\big)}_{\text{Fused into LayerNorm}}, \qquad
s_j = \big(\mathbb{E}|x_j|\big)^{\alpha}
\]`,

  20: String.raw`\[
p_t(v) = \operatorname{Softmax}\!\big(z_t + M(q_t)\big)_v, \qquad
M(q_t)_v = \begin{cases} 0 & \text{if } \delta(q_t, v) \text{ is valid in Schema FSM} \\ -\infty & \text{otherwise } (\implies p_t(v) = 0) \end{cases}
\]`,

  21: String.raw`\[
\begin{aligned}
\mathcal{L}_{\text{DPO}}(\theta) &= -\mathbb{E}\!\left[\log \sigma\!\left(\beta \log \frac{\pi_\theta(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \beta \log \frac{\pi_\theta(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right] \\[6pt]
\hat{A}_i^{\text{GRPO}} &= \frac{r_i - \operatorname{mean}(r_1, \dots, r_G)}{\operatorname{std}(r_1, \dots, r_G) + \varepsilon}
\end{aligned}
\]`,

  22: String.raw`\[
\hat{P}_{\text{debiased}}(A \succ B) = \frac{1}{2} P_{\text{judge}}(A \mid \text{Order } AB) + \frac{1}{2} P_{\text{judge}}(A \mid \text{Order } BA), \qquad
\hat{\theta}_{\text{true}} = \frac{p_{\text{obs}} + \text{Spec} - 1}{\text{Sens} + \text{Spec} - 1}
\]`,

  23: String.raw`\[
N_{\text{patches}} = \frac{H}{P} \times \frac{W}{P}, \qquad
N_{\text{LLM\_tokens}} = \frac{N_{\text{patches}}}{4}, \qquad
\mathcal{L}_{\text{CLIP}} = -\frac{1}{2}\Big(\log \operatorname{Softmax}(I T^\top / \tau) + \log \operatorname{Softmax}(T I^\top / \tau)\Big)
\]`,

  24: String.raw`\[
\begin{aligned}
\text{System One (`Jev 1.14`):} &\quad \text{State} + \{\text{Choice},\, \text{Score},\, \text{Noul},\, \text{Box}\} \xrightarrow{\text{RLCD}} \text{Calibrated } \hat{p}_i \\[6pt]
\text{Choice Confidence}(K) &= \frac{K \cdot \max_i \hat{p}_i - 1}{K - 1}, \qquad \mathbb{P}(\text{Correct} \mid \hat{p} = p) \approx p
\end{aligned}
\]`,

  25: String.raw`\[
H(x_t) = -\sum_{b=0}^{255} p(b \mid x_{<t}) \log_2 p(b \mid x_{<t}) > \theta_g \implies \text{Start New Byte-Latent Patch}
\]`,

  26: String.raw`\[
\text{Verbal CoT: } e_{t+1} = \operatorname{Embed}\!\big(\operatorname{Sample}(W_{\text{LM}} h_t)\big) \quad \longrightarrow \quad
\text{COCONUT: } e_{t+1} = h_t^{(L)} \in \mathbb{R}^d \; (\text{Latent BFS})
\]`,

  27: String.raw`\[
\begin{aligned}
\text{MLA Cache:} &\quad c_t^{KV} = W^{DKV} h_t \in \mathbb{R}^{512}, \quad q_t^\top k_j = \big((W^{UK})^\top q_t\big)^\top c_j^{KV} \quad (-93.3\% \text{ KV RAM}) \\[6pt]
\text{NSA Output:} &\quad o_t = g_{\text{cmp}} \operatorname{Attn}(q_t, \tilde{K}_{\text{cmp}}) + g_{\text{slc}} \operatorname{Attn}(q_t, K_{\text{slc}}) + g_{\text{win}} \operatorname{Attn}(q_t, K_{\text{win}})
\end{aligned}
\]`,

  28: String.raw`\[
S_t = \eta_t S_{t-1} - \theta_t \nabla_M \big\| M_{t-1}(k_t) - v_t \big\|_2^2, \qquad
M_t = (1 - \alpha_t) M_{t-1} + S_t \quad (\text{Titans Test-Time Memory})
\]`,

  29: String.raw`\[
\mathcal{L}_{\text{dLLM}}(\theta) = -\mathbb{E}_{t \sim \mathcal{U}(0,1),\, x_t}\!\left[\frac{1}{t} \sum_{i \,:\, x_t^i = \text{[MASK]}} \log p_\theta(x_0^i \mid x_t)\right] \quad (\text{Bidirectional Parallel Denoising})
\]`,

  30: String.raw`\[
\mathcal{L}_{\text{V-JEPA 2}} = \Big\| P_\phi\!\big(E_\theta(x_{\text{ctx}}),\, a_t\big) - \operatorname{sg}\!\big(\bar{E}_{\text{EMA}}(x_{\text{target}})\big) \Big\|_1, \qquad
h_t^{\text{Mamba}} = \bar{A}_t h_{t-1} + \bar{B}_t x_t
\]`,

  31: String.raw`\[
\begin{aligned}
\text{Muon:} &\quad X_{k+1} = a X_k + b(X_k X_k^\top)X_k + c(X_k X_k^\top)^2 X_k \;\longrightarrow\; U_t V_t^\top \\[6pt]
\text{mHC:} &\quad X_{\ell+1} = \mathcal{P}_{\text{Sinkhorn}}(H_{\text{res}}) X_\ell + H_{\text{post}}^\top F(H_{\text{pre}} X_\ell), \quad \sum_j H_{ij} = \sum_i H_{ij} = 1
\end{aligned}
\]`
};
