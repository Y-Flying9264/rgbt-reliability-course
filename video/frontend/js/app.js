(() => {
  "use strict";

  const DEG_CONFIG = {
    clean:    { label: "无退化",       min: 0.00, max: 0.00, step: 0.01, def: 0.00, fmt: () => "CLEAN" },
    t_noise:  { label: "噪声标准差 σ", min: 0.00, max: 0.15, step: 0.01, def: 0.10, fmt: (v) => `T-NOISE σ=${v.toFixed(2)}` },
    rgb_dark: { label: "亮度衰减因子", min: 0.10, max: 0.80, step: 0.05, def: 0.25, fmt: (v) => `RGB-DARK γ=${v.toFixed(2)}` },
    rgb_blur: { label: "高斯模糊核 σ", min: 1.0,  max: 6.0,  step: 0.5,  def: 3.0,  fmt: (v) => `RGB-BLUR σ=${v.toFixed(1)}` },
  };

  const METHOD_LABELS = {
    RAW: "RAW（未恢复）",
    ADAPT_WIENER_5: "Wiener（5×5 维纳滤波）",
    A: "A（固定高斯 σ=0.8）",
    B: "B（统一线性残差 +4,617）",
    C: "C（昼夜条件残差 +9,234）",
  };

  // 65-second 4-chapter cinematic Auto-Director with full-screen dark chapter cards,
  // sidebar spotlight zoom, live slider sweep, and synchronized right-panel delta callouts.
  const TOTAL_AUTO_SEC = 65.0;
  const AUTO_EVENTS = [
    // ===== CHAPTER 1: Continuous Thermal Noise Slider Sweep (01142N) =====
    {
      at: 0.0,
      chapter: { eyebrow: "CHAPTER 01 / 04", title: "热红外噪声连续退化扫频", sub: "夜间样本 01142N · 实时拖动 σ：0.00 → 0.10，观察目标漏分与高置信失配" },
      stepTag: "CH1 · 噪声退化扫频",
      caption: "章节 1：在夜间样本 01142N 上实时向右拖动热红外噪声滑块，观察分割结果与置信度的变化。",
    },
    {
      at: 2.1,
      hideChapter: true,
      spotlight: { group: "grp-deg", callout: "初始基准：CLEAN (σ = 0.00)" },
      state: { image_id: "01142N", degradation_kind: "clean", degradation_value: 0.00, method: "RAW", scheme: "T1", roi_zoom: false, show_gt: false, diag_mode: "msp" },
      panels: { pred: { text: "CLEAN 基准：目标正常检出", tone: "emerald" } },
      caption: "首先加载无退化 CLEAN 基准（σ=0.00），夜间目标能够正常检出。",
    },
    {
      at: 5.0,
      spotlight: { group: "grp-deg", callout: "向右拖动滑块：σ → 0.04", clickSelector: '#deg-btns [data-kind="t_noise"]' },
      state: { image_id: "01142N", degradation_kind: "t_noise", degradation_value: 0.04, method: "RAW", scheme: "T1", roi_zoom: false, show_gt: false, diag_mode: "msp" },
      panels: { thermal: { text: "热红外注入噪声 σ=0.04", tone: "cyan" } },
      caption: "向右拖动滑块至 σ=0.04：热红外出现明显颗粒噪声，分割目标开始残缺。",
    },
    {
      at: 8.2,
      spotlight: { group: "grp-deg", callout: "继续拖动滑块：σ → 0.07" },
      state: { image_id: "01142N", degradation_kind: "t_noise", degradation_value: 0.07, method: "RAW", scheme: "T1", roi_zoom: false, show_gt: false, diag_mode: "msp" },
      panels: { pred: { text: "σ=0.07 · 目标大面积漏分", tone: "rose" } },
      caption: "继续拖动至 σ=0.07：目标前景迅速瓦解，但右下角 MSP 热力图仍维持高亮。",
    },
    {
      at: 11.4,
      spotlight: { group: "grp-deg", callout: "拉至强退化 L3：σ = 0.10" },
      state: { image_id: "01142N", degradation_kind: "t_noise", degradation_value: 0.10, method: "RAW", scheme: "T1", roi_zoom: false, show_gt: false, diag_mode: "msp" },
      kpis: ["kpi-target-acc", "kpi-err-msp"],
      panels: {
        pred: { text: "目标 Acc 跌至 0.00%（全漏）", tone: "rose" },
        diag: { text: "错误平均 MSP 仍达 97.75%", tone: "rose" },
      },
      caption: "拉至强噪声 σ=0.10：目标准确率跌至 0%，而全图准确率仍 99.17%、错误置信度 97.75%。",
    },
    {
      at: 14.2,
      clearSpotlight: true,
      kpis: ["kpi-target-acc", "kpi-full-acc", "kpi-err-msp"],
      panels: {
        pred: { text: "目标 Acc 0.00% · 全漏为背景", tone: "rose" },
        diag: { text: "全图高置信 · 典型静默失效", tone: "rose" },
      },
    },

    // ===== CHAPTER 2: Three-Stage Lightweight Recovery (01189N ROI) =====
    {
      at: 18.5,
      clearSpotlight: true,
      chapter: { eyebrow: "CHAPTER 02 / 04", title: "冻结主干下的三级轻量修复", sub: "测试集夜间行人 01189N (ROI) · RAW → 高斯恢复 A → 统一残差 B" },
      stepTag: "CH2 · 三级轻量修复",
      caption: "章节 2：在测试集夜间行人样本 01189N（ROI 局部放大）上，逐步启用前置滤波与轻量残差。",
    },
    {
      at: 20.6,
      hideChapter: true,
      state: { image_id: "01189N", degradation_kind: "t_noise", degradation_value: 0.10, method: "RAW", scheme: "T1", roi_zoom: true, show_gt: false, diag_mode: "msp" },
      panels: { pred: { text: "RAW 基线：行人主体大部分漏分", tone: "rose" } },
      caption: "RAW 未恢复基线（σ=0.10，ROI 放大）：强热噪声导致夜间行人主体大面积漏分。",
    },
    {
      at: 24.4,
      spotlight: { group: "grp-method", callout: "点击切换：方法 A（固定高斯 σ=0.8）", clickSelector: '#method-list [data-method="A"]' },
      state: { image_id: "01189N", degradation_kind: "t_noise", degradation_value: 0.10, method: "A", scheme: "T1", roi_zoom: true, show_gt: false, diag_mode: "msp" },
      kpis: ["kpi-target-acc"],
      panels: {
        thermal: { text: "高频热噪声已显著抑制", tone: "cyan" },
        pred: { text: "方法 A：行人轮廓初步恢复", tone: "emerald" },
      },
      caption: "点击切换至零参数固定高斯恢复 A：热红外噪声迅速收敛，行人主体轮廓恢复。",
    },
    {
      at: 29.8,
      spotlight: { group: "grp-method", callout: "点击切换：方法 B（+4,617 参数残差）", clickSelector: '#method-list [data-method="B"]' },
      state: { image_id: "01189N", degradation_kind: "t_noise", degradation_value: 0.10, method: "B", scheme: "T1", roi_zoom: true, show_gt: false, diag_mode: "msp" },
      kpis: ["kpi-target-acc"],
      panels: { pred: { text: "方法 B：边缘细节进一步补全", tone: "emerald" } },
      caption: "点击叠加统一线性残差 B（+4,617 参数，主干冻结）：行人边缘与完整度进一步提升。",
    },
    {
      at: 33.4,
      clearSpotlight: true,
      kpis: ["kpi-target-acc", "kpi-latency"],
      panels: { pred: { text: "测试集 L3 mIoU9：42.20% → 50.47%", tone: "emerald" } },
    },

    // ===== CHAPTER 3: Pixel Trade-off + Temperature Calibration =====
    {
      at: 37.5,
      clearSpotlight: true,
      chapter: { eyebrow: "CHAPTER 03 / 04", title: "像素级收益—代价与温度校准", sub: "修复变化图（绿修复 vs 橙误报）+ 目标温度缩放 TS_F" },
      stepTag: "CH3 · 代价分解与校准",
      caption: "章节 3：检查残差 B 相对方法 A 的像素级修复收益与背景误报代价，再验证温度缩放校准效果。",
    },
    {
      at: 39.6,
      hideChapter: true,
      spotlight: { group: "grp-diag", callout: "切换视图：像素修复变化图", clickSelector: '#diag-btns [data-diag="transition"]' },
      state: { image_id: "01189N", degradation_kind: "t_noise", degradation_value: 0.10, method: "B", scheme: "T1", roi_zoom: true, show_gt: false, diag_mode: "transition" },
      kpis: ["kpi-bg-fp"],
      panels: { diag: { text: "绿：新修复目标 · 橙：新增背景误报", tone: "cyan" } },
      caption: "切换右下角为像素修复变化图：绿色为新修复目标像素，橙色为同步新增的背景误报。",
    },
    {
      at: 45.2,
      spotlight: { group: "grp-scheme", callout: "开启校准：T1 → TS_F (T=2.9771)", clickSelector: '#scheme-btns [data-scheme="TS_F"]' },
      state: { image_id: "01189N", degradation_kind: "t_noise", degradation_value: 0.10, method: "B", scheme: "TS_F", roi_zoom: true, show_gt: false, diag_mode: "msp" },
      kpis: ["kpi-msp"],
      panels: {
        pred: { text: "分割标签保持 100% 不变", tone: "cyan" },
        diag: { text: "TS_F 压制盲目高置信峰值", tone: "emerald" },
      },
      caption: "切回 MSP 并点击 TS_F 温度校准：分割预测标签完全不变，但盲目高置信峰值明显受抑。",
    },
    {
      at: 48.6,
      clearSpotlight: true,
      kpis: ["kpi-msp", "kpi-latency"],
      panels: { diag: { text: "温度缩放仅重塑置信度分布", tone: "emerald" } },
    },

    // ===== CHAPTER 4: Daytime Residual Failure Boundary (01402D) =====
    {
      at: 53.0,
      clearSpotlight: true,
      chapter: { eyebrow: "CHAPTER 04 / 04", title: "昼间剩余高置信失效边界", sub: "测试集昼间样本 01402D (ROI) · B + TS_F 静态全局校准的边界" },
      stepTag: "CH4 · 静态校准边界",
      caption: "章节 4：切换至昼间测试样本 01402D，展示改进与全局校准后仍存在的单图高置信漏分边界。",
    },
    {
      at: 55.1,
      hideChapter: true,
      spotlight: { group: "grp-case", callout: "切换测试样本：01402D (昼间)", clickSelector: '#preset-list [data-id="01402D"]' },
      state: { image_id: "01402D", degradation_kind: "t_noise", degradation_value: 0.10, method: "B", scheme: "TS_F", roi_zoom: true, show_gt: false, diag_mode: "msp" },
      panels: {
        pred: { text: "01402D：局部仍存在剩余漏分", tone: "rose" },
        diag: { text: "全局平均欠自信 ≠ 单图无高置信错分", tone: "rose" },
      },
      caption: "昼间样本 01402D（B + TS_F）：虽已大幅改善，但单图局部仍存在高置信漏分，印证静态校准边界。",
    },
    {
      at: 58.2,
      clearSpotlight: true,
      kpis: ["kpi-target-acc", "kpi-err-msp"],
      panels: {
        pred: { text: "单图剩余漏分边界", tone: "rose" },
        diag: { text: "演示结束 · 即将释放手动交互模式", tone: "cyan" },
      },
    },
  ];

  const state = {
    image_id: "01189N",
    degradation_kind: "t_noise",
    degradation_value: 0.10,
    method: "B",
    scheme: "TS_F",
    roi_zoom: true,
    show_gt: false,
    diag_mode: "msp",
    lastResponse: null,
    health: null,
    inflight: 0,
  };

  const director = {
    running: false,
    startTime: 0,
    elapsed: 0,
    firedUpTo: -1,
    rafId: null,
  };

  const $ = (id) => document.getElementById(id);

  function fmtTime(sec) {
    const s = Math.max(0, Math.min(TOTAL_AUTO_SEC, sec));
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function showError(msg) {
    const el = $("error-banner");
    if (!msg) {
      el.classList.remove("show");
      el.textContent = "";
      return;
    }
    el.textContent = msg;
    el.classList.add("show");
  }

  /* ==================== Auto-Director Visual Effects (Zero impact on manual mode) ==================== */
  function showChapterCard(ch) {
    $("chapter-eyebrow").textContent = ch.eyebrow;
    $("chapter-title").textContent = ch.title;
    $("chapter-sub").textContent = ch.sub;
    $("chapter-overlay").classList.add("show");
  }

  function hideChapterCard() {
    $("chapter-overlay").classList.remove("show");
  }

  function clearSpotlight() {
    const sb = $("sidebar");
    if (sb) sb.classList.remove("spotlight-active");
    document.querySelectorAll(".ctrl-group.spotlight-zoom").forEach((el) => el.classList.remove("spotlight-zoom"));
    document.querySelectorAll(".ctrl-callout.show").forEach((el) => el.classList.remove("show"));
  }

  function applySpotlight(sp) {
    clearSpotlight();
    if (!sp || !sp.group) return;
    const grp = $(sp.group);
    if (!grp) return;
    $("sidebar").classList.add("spotlight-active");
    grp.classList.add("spotlight-zoom");
    const callout = $(`callout-${sp.group}`);
    if (callout && sp.callout) {
      callout.textContent = sp.callout;
      callout.classList.add("show");
    }
    if (sp.clickSelector) {
      const target = document.querySelector(sp.clickSelector);
      if (target) {
        target.classList.remove("auto-clicked");
        void target.offsetWidth;
        target.classList.add("auto-clicked");
      }
    }
  }

  function clearStageHighlights() {
    document.querySelectorAll(".kpi-card.kpi-pulse").forEach((el) => el.classList.remove("kpi-pulse"));
    document.querySelectorAll(".img-card").forEach((el) => {
      el.classList.remove("panel-highlight", "panel-highlight-rose", "panel-highlight-emerald");
    });
    document.querySelectorAll(".panel-delta-pill").forEach((el) => {
      el.classList.remove("show", "rose", "emerald");
    });
  }

  function applyStageHighlights(kpis, panels) {
    clearStageHighlights();
    (kpis || []).forEach((id) => {
      const el = $(id);
      if (el) el.classList.add("kpi-pulse");
    });
    if (panels) {
      for (const [key, info] of Object.entries(panels)) {
        const card = $(`card-${key}`);
        const pill = $(`delta-${key}`);
        if (card) {
          if (info.tone === "rose") card.classList.add("panel-highlight-rose");
          else if (info.tone === "emerald") card.classList.add("panel-highlight-emerald");
          else card.classList.add("panel-highlight");
        }
        if (pill && info.text) {
          pill.textContent = info.text;
          pill.classList.remove("rose", "emerald");
          if (info.tone === "rose") pill.classList.add("rose");
          else if (info.tone === "emerald") pill.classList.add("emerald");
          pill.classList.add("show");
        }
      }
    }
  }

  /* ==================== UI Rendering ==================== */
  function renderLegend(names, palette) {
    const row = $("legend-row");
    row.innerHTML = "";
    (names || []).forEach((label, idx) => {
      const rgb = (palette && palette[idx]) || [100, 116, 139];
      const item = document.createElement("span");
      item.className = "legend-item";
      item.innerHTML = `<span class="legend-swatch" style="background:rgb(${rgb[0]},${rgb[1]},${rgb[2]})"></span><span>${label}</span>`;
      row.appendChild(item);
    });
  }

  function renderPresets(presets, sampleIds) {
    const list = $("preset-list");
    list.innerHTML = "";
    (presets || []).forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn";
      btn.dataset.id = p.id;
      btn.innerHTML = `
        <div class="p-head">
          <span>${p.id} · ${p.scene === "N" ? "夜间" : "昼间"}</span>
          <span class="p-badge">${p.split.toUpperCase()}</span>
        </div>
        <div class="p-sub">${p.title.replace(/^[^·]+·\s*/, "")}</div>
      `;
      btn.addEventListener("click", () => {
        stopAutoDirector("已切换为手动交互模式");
        state.image_id = p.id;
        if (p.default_degradation) {
          state.degradation_kind = p.default_degradation.kind;
          state.degradation_value = p.default_degradation.value;
        }
        state.roi_zoom = Boolean(p.roi);
        syncControlsFromState();
        runInfer();
      });
      list.appendChild(btn);
    });

    const sel = $("sel-image-id");
    sel.innerHTML = "";
    (sampleIds || []).forEach((id) => {
      const opt = document.createElement("option");
      opt.value = id;
      opt.textContent = `${id} (${id.endsWith("N") ? "夜间 Night" : "昼间 Day"})`;
      sel.appendChild(opt);
    });
  }

  function syncControlsFromState() {
    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.id === state.image_id);
    });
    const sel = $("sel-image-id");
    if (sel && sel.value !== state.image_id) {
      if (![...sel.options].some((o) => o.value === state.image_id)) {
        const opt = document.createElement("option");
        opt.value = state.image_id;
        opt.textContent = state.image_id;
        sel.appendChild(opt);
      }
      sel.value = state.image_id;
    }

    const cfg = DEG_CONFIG[state.degradation_kind] || DEG_CONFIG.t_noise;
    document.querySelectorAll("#deg-btns .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.kind === state.degradation_kind);
    });
    const rng = $("rng-deg-val");
    rng.min = String(cfg.min);
    rng.max = String(cfg.max);
    rng.step = String(cfg.step);
    rng.value = String(state.degradation_value);
    rng.disabled = state.degradation_kind === "clean";
    $("lbl-deg-param").textContent = cfg.label;
    $("lbl-deg-val").textContent = state.degradation_kind === "clean" ? "0.00" : Number(state.degradation_value).toFixed(2);
    $("lbl-deg-tag").textContent = cfg.fmt(Number(state.degradation_value));

    document.querySelectorAll("#method-list .method-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.method === state.method);
    });
    $("lbl-method-tag").textContent = state.method;

    document.querySelectorAll("#scheme-btns .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.scheme === state.scheme);
    });

    document.querySelectorAll("#diag-btns .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.diag === state.diag_mode);
    });
    $("lbl-diag-tag").textContent = state.diag_mode.toUpperCase();

    $("btn-roi").classList.toggle("active", state.roi_zoom);
    $("btn-gt").classList.toggle("active", state.show_gt);
  }

  function renderInferenceResult(res) {
    state.lastResponse = res;
    const m = res.metrics || {};

    const kTarget = $("kpi-target-acc");
    kTarget.querySelector(".kpi-val").textContent = `${m.target_acc_pct.toFixed(2)}%`;
    kTarget.querySelector(".kpi-sub").textContent = `目标像素数 ${m.target_pixels.toLocaleString()}`;
    kTarget.classList.toggle("alert", m.target_acc_pct < 35);
    kTarget.classList.toggle("good", m.target_acc_pct >= 75);

    const kFull = $("kpi-full-acc");
    kFull.querySelector(".kpi-val").textContent = `${m.full_acc_pct.toFixed(2)}%`;
    kFull.querySelector(".kpi-sub").textContent = `漏分为背景 ${m.target_miss_pct.toFixed(1)}%`;

    const kMsp = $("kpi-msp");
    kMsp.querySelector(".kpi-val").textContent = `${m.mean_msp_f_pct.toFixed(2)}%`;
    kMsp.querySelector(".kpi-sub").textContent = `温度 T = ${m.temperature.toFixed(4)}`;
    $("lbl-temp-tag").textContent = `T=${m.temperature.toFixed(4)}`;

    const kErr = $("kpi-err-msp");
    kErr.querySelector(".kpi-val").textContent = `${m.err_mean_msp_pct.toFixed(2)}%`;
    kErr.querySelector(".kpi-sub").textContent = `高置信错分(≥0.9) ${m.high_conf_err_pct.toFixed(1)}%`;
    kErr.classList.toggle("alert", m.err_mean_msp_pct >= 88 && m.target_acc_pct < 70);

    const kBg = $("kpi-bg-fp");
    kBg.querySelector(".kpi-val").textContent = `${m.bg_fp_pct.toFixed(3)}%`;
    kBg.querySelector(".kpi-sub").textContent = `背景误报像素 ${m.bg_fp_pixels.toLocaleString()}`;

    const kLat = $("kpi-latency");
    kLat.querySelector(".kpi-val").textContent = `${m.forward_ms.toFixed(1)} ms`;
    kLat.querySelector(".kpi-sub").textContent = `单图 ECE-F = ${m.ece_f.toFixed(4)}`;

    const imgs = res.images || {};
    $("img-rgb").src = imgs.rgb || "";
    $("img-thermal").src = imgs.thermal || "";
    $("meta-rgb").textContent = `${res.image_id} · ${res.scene === "N" ? "夜间" : "昼间"}${res.roi_zoom ? " · ROI" : ""}`;
    $("badge-rgb").textContent = res.roi_zoom ? "ROI 局部放大视图" : (res.has_roi ? "青框为关注 ROI 区域" : "全图视角");

    $("title-thermal").textContent = res.method === "RAW" ? "热红外退化输入 (Thermal)" : `热红外输入 (${res.method === "ADAPT_WIENER_5" ? "Wiener 去噪" : "高斯恢复 σ=0.8"})`;
    $("meta-thermal").textContent = `估计 σ=${m.estimated_sigma.toFixed(4)}`;
    $("badge-thermal").textContent = res.method === "RAW" ? "未经前置滤波恢复" : "已执行输入级热红外恢复";

    if (state.show_gt) {
      $("img-pred").src = imgs.gt || "";
      $("title-pred").textContent = "人工真值标注 (Ground Truth)";
      $("meta-pred").textContent = "9 类语义真值";
      $("badge-pred").textContent = "对比参考：Ground Truth";
    } else {
      $("img-pred").src = imgs.pred || "";
      $("title-pred").textContent = `语义分割预测 · ${METHOD_LABELS[res.method] || res.method}`;
      $("meta-pred").textContent = `Acc-F ${m.target_acc_pct.toFixed(1)}%`;
      $("badge-pred").textContent = `温度方案 ${res.scheme}（不改变 argmax 标签）`;
    }

    updateDiagPanel();

    const ps = $("paired-strip");
    if (res.paired) {
      const p = res.paired;
      const netSign = p.net_correct >= 0 ? "+" : "";
      ps.innerHTML = `
        <span>相对 ${p.ref}：</span>
        <span class="p-fix">目标修复 +${p.target_fix.toLocaleString()}</span>
        <span>打坏 -${p.target_break.toLocaleString()}</span>
        <span class="p-fp">新增背景误报 +${p.new_bg_fp.toLocaleString()}</span>
        <span class="p-net">全图净正确 ${netSign}${p.net_correct.toLocaleString()} px</span>
      `;
    } else {
      ps.textContent = "切换至 A / B / C 查看相对基线像素迁移";
    }
  }

  function updateDiagPanel() {
    const res = state.lastResponse;
    if (!res || !res.images) return;
    const imgs = res.images;
    let mode = state.diag_mode;
    if (mode === "transition" && !imgs.transition) mode = "error";
    if (mode === "msp") {
      $("img-diag").src = imgs.msp || "";
      $("title-diag").textContent = `最大预测概率热力图 (MSP · ${res.scheme})`;
      $("meta-diag").textContent = `MSP-F ${res.metrics.mean_msp_f_pct.toFixed(2)}%`;
      $("badge-diag").textContent = "暗紫低置信 → 亮黄高置信 (0.0–1.0)";
    } else if (mode === "error") {
      $("img-diag").src = imgs.error || "";
      $("title-diag").textContent = "像素级错误诊断图 (Error Map)";
      $("meta-diag").textContent = `高置信错分 ${res.metrics.high_conf_err_pct.toFixed(1)}%`;
      $("badge-diag").textContent = "红：漏分为背景 · 黄：类间错分 · 橙：背景误报";
    } else {
      $("img-diag").src = imgs.transition || "";
      $("title-diag").textContent = `像素修复变化图 (相对 ${res.paired ? res.paired.ref : "基线"})`;
      $("meta-diag").textContent = res.paired ? `修复 +${res.paired.target_fix} / 误报 +${res.paired.new_bg_fp}` : "";
      $("badge-diag").textContent = "绿：新修复目标 · 橙：新增背景误报 · 红：退化打坏";
    }
  }

  async function runInfer() {
    state.inflight += 1;
    $("busy-pill").classList.add("show");
    showError(null);
    try {
      const resp = await fetch("/api/infer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_id: state.image_id,
          degradation_kind: state.degradation_kind,
          degradation_value: Number(state.degradation_value),
          method: state.method,
          scheme: state.scheme,
          roi_zoom: Boolean(state.roi_zoom),
        }),
      });
      const data = await resp.json();
      if (!resp.ok || data.error) throw new Error(data.error || `HTTP ${resp.status}`);
      renderInferenceResult(data);
    } catch (err) {
      showError(`实时推理调用失败：${err.message}`);
    } finally {
      state.inflight = Math.max(0, state.inflight - 1);
      if (state.inflight === 0) $("busy-pill").classList.remove("show");
    }
  }

  /* ==================== 65s 4-Chapter Auto-Director ==================== */
  function startAutoDirector() {
    if (director.running) return;
    director.running = true;
    director.startTime = performance.now();
    director.elapsed = 0;
    director.firedUpTo = -1;
    const btn = $("btn-autoplay");
    btn.classList.add("running");
    btn.textContent = "❚❚ 暂停自动演示";
    tickDirector();
  }

  function stopAutoDirector(reason) {
    if (!director.running) return;
    director.running = false;
    if (director.rafId) {
      cancelAnimationFrame(director.rafId);
      director.rafId = null;
    }
    hideChapterCard();
    clearSpotlight();
    clearStageHighlights();
    const btn = $("btn-autoplay");
    btn.classList.remove("running");
    btn.textContent = "▶ 重新自动演示";
    $("director-step").textContent = "手动交互模式";
    if (reason) $("director-caption").textContent = reason;
  }

  function executeEvent(ev) {
    if (ev.chapter) showChapterCard(ev.chapter);
    if (ev.hideChapter) hideChapterCard();
    if (ev.clearSpotlight) clearSpotlight();
    if (ev.spotlight) applySpotlight(ev.spotlight);
    if (ev.stepTag) $("director-step").textContent = ev.stepTag;
    if (ev.caption) $("director-caption").textContent = ev.caption;

    if (ev.state) {
      Object.assign(state, ev.state);
      syncControlsFromState();
      runInfer().then(() => {
        if (director.running && (ev.kpis || ev.panels)) {
          applyStageHighlights(ev.kpis, ev.panels);
        }
      });
    } else if (ev.kpis || ev.panels) {
      applyStageHighlights(ev.kpis, ev.panels);
    }
  }

  function tickDirector() {
    if (!director.running) return;
    const elapsed = (performance.now() - director.startTime) / 1000.0;
    director.elapsed = elapsed;
    const pct = Math.min(100, (elapsed / TOTAL_AUTO_SEC) * 100);
    $("director-progress").style.width = `${pct.toFixed(2)}%`;
    $("director-timer").textContent = `${fmtTime(elapsed)} / ${fmtTime(TOTAL_AUTO_SEC)}`;

    while (director.firedUpTo + 1 < AUTO_EVENTS.length && elapsed >= AUTO_EVENTS[director.firedUpTo + 1].at) {
      director.firedUpTo += 1;
      executeEvent(AUTO_EVENTS[director.firedUpTo]);
    }

    if (elapsed >= TOTAL_AUTO_SEC) {
      stopAutoDirector("全自动演示已完成 · 当前为自由手动交互模式");
      $("director-progress").style.width = "100%";
      $("director-timer").textContent = `${fmtTime(TOTAL_AUTO_SEC)} / ${fmtTime(TOTAL_AUTO_SEC)}`;
      return;
    }

    director.rafId = requestAnimationFrame(tickDirector);
  }

  /* ==================== Manual Interactive Event Bindings ==================== */
  function bindEvents() {
    $("sel-image-id").addEventListener("change", (e) => {
      stopAutoDirector("已切换为手动交互模式");
      state.image_id = e.target.value;
      const preset = (state.health?.presets || []).find((p) => p.id === state.image_id);
      state.roi_zoom = Boolean(preset && preset.roi);
      syncControlsFromState();
      runInfer();
    });

    document.querySelectorAll("#deg-btns .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAutoDirector("已切换为手动交互模式");
        const k = btn.dataset.kind;
        state.degradation_kind = k;
        state.degradation_value = DEG_CONFIG[k].def;
        syncControlsFromState();
        runInfer();
      });
    });

    let sliderTimer = null;
    $("rng-deg-val").addEventListener("input", (e) => {
      stopAutoDirector("已切换为手动交互模式");
      state.degradation_value = parseFloat(e.target.value);
      syncControlsFromState();
      clearTimeout(sliderTimer);
      sliderTimer = setTimeout(runInfer, 140);
    });

    document.querySelectorAll("#method-list .method-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAutoDirector("已切换为手动交互模式");
        state.method = btn.dataset.method;
        syncControlsFromState();
        runInfer();
      });
    });

    document.querySelectorAll("#scheme-btns .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAutoDirector("已切换为手动交互模式");
        state.scheme = btn.dataset.scheme;
        syncControlsFromState();
        runInfer();
      });
    });

    document.querySelectorAll("#diag-btns .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAutoDirector("已切换为手动交互模式");
        state.diag_mode = btn.dataset.diag;
        syncControlsFromState();
        updateDiagPanel();
      });
    });

    $("btn-roi").addEventListener("click", () => {
      stopAutoDirector("已切换为手动交互模式");
      state.roi_zoom = !state.roi_zoom;
      syncControlsFromState();
      runInfer();
    });

    $("btn-gt").addEventListener("click", () => {
      stopAutoDirector("已切换为手动交互模式");
      state.show_gt = !state.show_gt;
      syncControlsFromState();
      if (state.lastResponse) renderInferenceResult(state.lastResponse);
    });

    $("btn-autoplay").addEventListener("click", () => {
      if (director.running) stopAutoDirector("已暂停自动演示 · 可自由手动交互");
      else startAutoDirector();
    });

    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && document.activeElement.tagName !== "SELECT") {
        e.preventDefault();
        if (director.running) stopAutoDirector("已暂停自动演示 · 可自由手动交互");
        else startAutoDirector();
      }
    });
  }

  /* ==================== Init ==================== */
  async function init() {
    bindEvents();
    try {
      const resp = await fetch("/api/health");
      const h = await resp.json();
      state.health = h;

      renderLegend(h.class_names_zh, h.palette);
      renderPresets(h.presets, h.sample_ids);
      $("lbl-split-count").textContent = `${h.image_count || 0} 张样本`;

      const pill = $("gpu-pill");
      const txt = $("gpu-text");
      if (h.model_loaded) {
        pill.classList.add("ready");
        txt.textContent = `本地实时就绪 · ${h.gpu_name || "GPU"}`;
      } else if (h.ready_to_load) {
        txt.textContent = "正在加载本地 GPU 模型...";
        const pre = await fetch("/api/preload", { method: "POST" });
        const ph = await pre.json();
        if (ph.model_loaded) {
          pill.classList.add("ready");
          txt.textContent = `本地实时就绪 · ${ph.gpu_name || "GPU"}`;
        } else {
          pill.classList.add("error");
          txt.textContent = "模型加载失败";
          showError(ph.load_error || "无法加载模型");
        }
      } else {
        pill.classList.add("error");
        txt.textContent = "缺少本地权重或数据集";
        showError("未检测到本地 SwiftFormer-CMX+ 权重或 MFNet 数据集。");
      }

      const params = new URLSearchParams(window.location.search);
      const wantAuto = params.get("autoplay") === "1";

      syncControlsFromState();
      if (h.ready_to_load) {
        if (wantAuto) {
          $("director-step").textContent = "自动演示启动中";
          $("director-caption").textContent = "本地 GPU 模型已就绪，即将进入全自动实时推理演示...";
          setTimeout(() => startAutoDirector(), 900);
        } else {
          await runInfer();
        }
      }
    } catch (err) {
      $("gpu-pill").classList.add("error");
      $("gpu-text").textContent = "后端连接失败";
      showError(`无法连接本地服务：${err.message}`);
    }
  }

  init();
})();
