/* Part 1: 48-Second High-Density Dark-Tech Motion Graphics Director */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const TOTAL_SEC = 48.0;

  // Tightened, snappy timeline (48s total)
  const SHOTS = [
    { id: 1, start: 0.0,  end: 6.5  },
    { id: 2, start: 6.5,  end: 15.5 },
    { id: 3, start: 15.5, end: 24.5 },
    { id: 4, start: 24.5, end: 33.5 },
    { id: 5, start: 33.5, end: 43.0 },
    { id: 6, start: 43.0, end: 48.0 },
  ];

  let running = false;
  let paused = false;
  let elapsed = 0;
  let lastTs = 0;
  let currentShot = 0;
  let shot5SplitTriggered = false;
  let real01142Data = null;
  let activeCounters = [];

  function el(tag, attrs = {}, text = null) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    if (text !== null) n.textContent = text;
    return n;
  }

  function clearCounters() {
    activeCounters.forEach((id) => cancelAnimationFrame(id));
    activeCounters = [];
  }

  function animateCounter(node, from, to, durationMs, fmt, delayMs = 0) {
    const startAt = performance.now() + delayMs;
    function step(now) {
      if (now < startAt) {
        activeCounters.push(requestAnimationFrame(step));
        return;
      }
      const t = Math.min(1, (now - startAt) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = from + (to - from) * eased;
      node.textContent = fmt(val);
      if (t < 1) activeCounters.push(requestAnimationFrame(step));
    }
    node.textContent = fmt(from);
    activeCounters.push(requestAnimationFrame(step));
  }

  function addPacket(svg, pathD, color, dur = "1.6s", begin = "0s", r = 4.5) {
    const c = el("circle", { r, fill: color, filter: "url(#glowCyan)" });
    const anim = el("animateMotion", { path: pathD, dur, begin, repeatCount: "indefinite" });
    c.appendChild(anim);
    svg.appendChild(c);
  }

  function makeSvg(container, w, h) {
    container.innerHTML = "";
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "xMidYMid meet" });
    const defs = el("defs");
    defs.innerHTML = `
      <filter id="glowCyan" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="4.5" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="gradCyan" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#3b82f6"/>
      </linearGradient>
      <linearGradient id="scanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgba(34,211,238,0)"/>
        <stop offset="50%" stop-color="rgba(34,211,238,0.45)"/>
        <stop offset="100%" stop-color="rgba(34,211,238,0)"/>
      </linearGradient>
    `;
    svg.appendChild(defs);
    container.appendChild(svg);
    return svg;
  }

  // Silently prefetch real 01142N from local GPU backend
  async function prefetchRealCase() {
    try {
      const resp = await fetch("/api/infer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_id: "01142N",
          degradation_kind: "t_noise",
          degradation_value: 0.10,
          method: "RAW",
          scheme: "T1",
          roi_zoom: false,
        }),
      });
      if (resp.ok) real01142Data = await resp.json();
    } catch (_) {
      // Graceful offline fallback
    }
  }

  // ==================== SHOT 1: Dual-Modality Kinetic Signal Flow (0–6.5s) ====================
  function renderShot1() {
    clearCounters();
    const svg = makeSvg(document.getElementById("visShot1"), 1200, 410);

    const pRgb = "M270,112 C360,112 365,168 445,168";
    const pTh  = "M270,272 C360,272 365,218 445,218";
    const pOut1 = "M745,168 C800,168 815,122 860,122";
    const pOut2 = "M745,218 C800,218 815,262 860,262";

    // Signal paths
    [
      [pRgb, "#38bdf8"],
      [pTh, "#f43f5e"],
      [pOut1, "#10b981"],
      [pOut2, "#f59e0b"],
    ].forEach(([d, c]) => {
      svg.appendChild(el("path", { d, fill: "none", stroke: c, "stroke-width": 2.6, opacity: 0.35 }));
      svg.appendChild(el("path", { d, fill: "none", stroke: c, "stroke-width": 3, class: "flow-dash" }));
    });

    // Traveling light packets
    addPacket(svg, pRgb, "#38bdf8", "1.4s", "0s", 5);
    addPacket(svg, pRgb, "#bae6fd", "1.4s", "0.7s", 3.5);
    addPacket(svg, pTh, "#fb7185", "1.35s", "0.15s", 5);
    addPacket(svg, pTh, "#fda4af", "1.35s", "0.8s", 3.5);
    addPacket(svg, pOut1, "#34d399", "1.25s", "0.3s", 5);
    addPacket(svg, pOut2, "#fbbf24", "1.25s", "0.5s", 5);

    // Input nodes
    const gRgb = el("g", { class: "pop-in" });
    gRgb.appendChild(el("rect", { x: 40, y: 65, width: 230, height: 95, rx: 14, fill: "rgba(15,23,42,0.9)", stroke: "#38bdf8", "stroke-width": 2 }));
    gRgb.appendChild(el("text", { x: 155, y: 105, fill: "#38bdf8", "font-size": 19, "font-weight": 800, "text-anchor": "middle" }, "RGB 可见光模态"));
    gRgb.appendChild(el("text", { x: 155, y: 134, fill: "#94a3b8", "font-size": 13.5, "text-anchor": "middle" }, "颜色 · 纹理 · 昼间细节"));
    svg.appendChild(gRgb);

    const gTh = el("g", { class: "pop-in" });
    gTh.style.animationDelay = "0.15s";
    gTh.appendChild(el("rect", { x: 40, y: 225, width: 230, height: 95, rx: 14, fill: "rgba(15,23,42,0.9)", stroke: "#f43f5e", "stroke-width": 2 }));
    gTh.appendChild(el("text", { x: 155, y: 265, fill: "#fb7185", "font-size": 19, "font-weight": 800, "text-anchor": "middle" }, "Thermal 热红外模态"));
    gTh.appendChild(el("text", { x: 155, y: 294, fill: "#94a3b8", "font-size": 13.5, "text-anchor": "middle" }, "热辐射 · 夜间关键线索"));
    svg.appendChild(gTh);

    // Pulsing disturbance wave badge
    const gNoise = el("g", { class: "pop-in" });
    gNoise.style.animationDelay = "0.4s";
    gNoise.appendChild(el("circle", { cx: 355, cy: 278, r: 22, fill: "none", stroke: "#f43f5e", "stroke-width": 1.6, class: "ripple-ring" }));
    gNoise.appendChild(el("rect", { x: 288, y: 262, width: 134, height: 32, rx: 16, fill: "rgba(244,63,94,0.28)", stroke: "#f43f5e", "stroke-width": 1.6 }));
    gNoise.appendChild(el("text", { x: 355, y: 283, fill: "#fecdd3", "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, "受控退化注入"));
    svg.appendChild(gNoise);

    // Center model node with internal scanning beam
    const gMid = el("g", { class: "pop-in" });
    gMid.style.animationDelay = "0.25s";
    gMid.appendChild(el("rect", { x: 445, y: 125, width: 300, height: 136, rx: 16, fill: "rgba(15,23,42,0.96)", stroke: "url(#gradCyan)", "stroke-width": 2.6, filter: "url(#glowCyan)" }));
    const scanBar = el("rect", { x: 455, y: 130, width: 46, height: 126, rx: 8, fill: "url(#scanGrad)" });
    scanBar.appendChild(el("animate", { attributeName: "x", values: "455;690;455", dur: "2.4s", repeatCount: "indefinite" }));
    gMid.appendChild(scanBar);
    gMid.appendChild(el("text", { x: 595, y: 174, fill: "#f8fafc", "font-size": 23, "font-weight": 800, "text-anchor": "middle" }, "SwiftFormer-CMX+"));
    gMid.appendChild(el("text", { x: 595, y: 204, fill: "#22d3ee", "font-size": 14, "font-weight": 600, "text-anchor": "middle" }, "双编码器 · 跨模态融合 · MLP 解码"));
    gMid.appendChild(el("text", { x: 595, y: 230, fill: "#94a3b8", "font-size": 13, "text-anchor": "middle" }, "MFNet 1,569 对昼夜交通场景"));
    svg.appendChild(gMid);

    // Output nodes
    const gOut1 = el("g", { class: "pop-in" });
    gOut1.style.animationDelay = "0.45s";
    gOut1.appendChild(el("rect", { x: 860, y: 74, width: 295, height: 92, rx: 14, fill: "rgba(15,23,42,0.9)", stroke: "#10b981", "stroke-width": 2 }));
    gOut1.appendChild(el("text", { x: 1007, y: 112, fill: "#34d399", "font-size": 18.5, "font-weight": 800, "text-anchor": "middle" }, "9 类语义分割精度"));
    gOut1.appendChild(el("text", { x: 1007, y: 140, fill: "#94a3b8", "font-size": 13.5, "text-anchor": "middle" }, "mIoU9 · 0 类漏分 · 背景误检"));
    svg.appendChild(gOut1);

    const gOut2 = el("g", { class: "pop-in" });
    gOut2.style.animationDelay = "0.58s";
    gOut2.appendChild(el("rect", { x: 860, y: 214, width: 295, height: 92, rx: 14, fill: "rgba(15,23,42,0.9)", stroke: "#f59e0b", "stroke-width": 2 }));
    gOut2.appendChild(el("text", { x: 1007, y: 252, fill: "#fbbf24", "font-size": 18.5, "font-weight": 800, "text-anchor": "middle" }, "像素级预测可靠性"));
    gOut2.appendChild(el("text", { x: 1007, y: 280, fill: "#94a3b8", "font-size": 13.5, "text-anchor": "middle" }, "ECE · NLL · MSP 置信度失配"));
    svg.appendChild(gOut2);
  }

  // ==================== SHOT 2: Degradation & Day/Night 3.33x (6.5–15.5s) ====================
  function renderShot2() {
    clearCounters();
    const svg = makeSvg(document.getElementById("visShot2"), 1240, 460);
    const dc = window.STORY_DATA.degradation_curves;

    // Left: 3 degradation curves
    const lx = 70, lw = 510, ly = 56, lh = 320;
    const yMin = 46, yMax = 62;
    const sx1 = (i) => lx + (i / 3) * lw;
    const sy1 = (v) => ly + (1 - (v - yMin) / (yMax - yMin)) * lh;

    svg.appendChild(el("text", { x: lx, y: 24, fill: "#e2e8f0", "font-size": 17, "font-weight": 700 }, "完整验证集 (392 张) · 三类退化 mIoU9"));
    for (let g = 0; g <= 4; g++) {
      const v = yMin + (g / 4) * (yMax - yMin);
      const y = sy1(v);
      svg.appendChild(el("line", { x1: lx, x2: lx + lw, y1: y, y2: y, stroke: "rgba(148,163,184,0.14)", "stroke-dasharray": "4 4" }));
      svg.appendChild(el("text", { x: lx - 10, y: y + 5, fill: "#94a3b8", "font-size": 13, "text-anchor": "end" }, v.toFixed(0) + "%"));
    }
    dc.labels.forEach((lb, i) => {
      svg.appendChild(el("text", { x: sx1(i), y: ly + lh + 28, fill: "#cbd5e1", "font-size": 14, "font-weight": 600, "text-anchor": "middle" }, lb));
    });

    [
      { k: "rgb_dark", c: "#38bdf8", name: "RGB 暗化 (−4.00 pt)" },
      { k: "rgb_blur", c: "#f59e0b", name: "RGB 模糊 (−9.36 pt)" },
      { k: "t_noise",  c: "#f43f5e", name: "热红外噪声 (−9.98 pt)" },
    ].forEach((s, idx) => {
      const vals = dc.val[s.k];
      const d = vals.map((v, i) => `${i === 0 ? "M" : "L"}${sx1(i)},${sy1(v)}`).join(" ");
      const path = el("path", { d, fill: "none", stroke: s.c, "stroke-width": s.k === "t_noise" ? 4.4 : 2.8, class: "draw-stroke" });
      path.style.animationDelay = `${idx * 0.2}s`;
      svg.appendChild(path);
      if (s.k === "t_noise") addPacket(svg, d, "#fda4af", "2.1s", "0.6s", 5);
      vals.forEach((v, i) => {
        const pt = el("circle", { cx: sx1(i), cy: sy1(v), r: s.k === "t_noise" ? 5.5 : 4, fill: s.c, stroke: "#040812", "stroke-width": 2, class: "pop-in" });
        pt.style.animationDelay = `${idx * 0.2 + i * 0.12}s`;
        svg.appendChild(pt);
      });
      const endLbl = el("text", { x: sx1(3) + 10, y: sy1(vals[3]) + (idx === 2 ? 12 : -4), fill: s.c, "font-size": 14, "font-weight": 800, class: "mono" }, "");
      svg.appendChild(endLbl);
      animateCounter(endLbl, vals[0], vals[3], 950, (v) => v.toFixed(2) + "%", idx * 200 + 200);

      svg.appendChild(el("line", { x1: lx + idx * 182, x2: lx + idx * 182 + 16, y1: ly + lh + 56, y2: ly + lh + 56, stroke: s.c, "stroke-width": 3.5 }));
      svg.appendChild(el("text", { x: lx + idx * 182 + 22, y: ly + lh + 61, fill: "#cbd5e1", "font-size": 12.5 }, s.name));
    });

    // Right: Day vs Night mIoU8 drop (3.33x)
    const rx = 710, rw = 470, ry = 56, rh = 320;
    const yMin2 = 30, yMax2 = 58;
    const sx2 = (i) => rx + (i / 3) * rw;
    const sy2 = (v) => ry + (1 - (v - yMin2) / (yMax2 - yMin2)) * rh;
    const dn = dc.val_dn_tnoise_miou8;

    svg.appendChild(el("text", { x: rx, y: 24, fill: "#e2e8f0", "font-size": 17, "font-weight": 700 }, "热红外噪声昼夜分化（mIoU8）"));
    for (let g = 0; g <= 4; g++) {
      const v = yMin2 + (g / 4) * (yMax2 - yMin2);
      const y = sy2(v);
      svg.appendChild(el("line", { x1: rx, x2: rx + rw, y1: y, y2: y, stroke: "rgba(148,163,184,0.14)", "stroke-dasharray": "4 4" }));
      svg.appendChild(el("text", { x: rx - 10, y: y + 5, fill: "#94a3b8", "font-size": 13, "text-anchor": "end" }, v.toFixed(0) + "%"));
    }
    dn.labels.forEach((lb, i) => {
      svg.appendChild(el("text", { x: sx2(i), y: ry + rh + 28, fill: "#cbd5e1", "font-size": 14, "font-weight": 600, "text-anchor": "middle" }, lb));
    });

    const poly = dn.day.map((v, i) => `${sx2(i)},${sy2(v)}`).concat(dn.night.slice().reverse().map((v, i) => `${sx2(3 - i)},${sy2(v)}`)).join(" ");
    const wedge = el("polygon", { points: poly, fill: "rgba(244,63,94,0.18)", class: "fade-in" });
    wedge.style.animationDelay = "0.55s";
    svg.appendChild(wedge);

    [
      { vals: dn.day, c: "#38bdf8", lbl: "昼间 mIoU8 (−5.16 pt)" },
      { vals: dn.night, c: "#f43f5e", lbl: "夜间 mIoU8 (−17.16 pt)" },
    ].forEach((s, idx) => {
      const d = s.vals.map((v, i) => `${i === 0 ? "M" : "L"}${sx2(i)},${sy2(v)}`).join(" ");
      const p = el("path", { d, fill: "none", stroke: s.c, "stroke-width": 4.2, class: "draw-stroke" });
      p.style.animationDelay = `${0.4 + idx * 0.2}s`;
      svg.appendChild(p);
      addPacket(svg, d, s.c, "2.0s", `${0.9 + idx * 0.3}s`, 4.5);
      s.vals.forEach((v, i) => svg.appendChild(el("circle", { cx: sx2(i), cy: sy2(v), r: 5, fill: s.c, stroke: "#040812", "stroke-width": 2 })));
      svg.appendChild(el("text", { x: sx2(3), y: sy2(s.vals[3]) + (idx === 0 ? -12 : 22), fill: s.c, "font-size": 14.5, "font-weight": 800, "text-anchor": "middle", class: "mono" }, s.vals[3].toFixed(2) + "%"));
      svg.appendChild(el("line", { x1: rx + idx * 210, x2: rx + idx * 210 + 18, y1: ry + rh + 56, y2: ry + rh + 56, stroke: s.c, "stroke-width": 3.5 }));
      svg.appendChild(el("text", { x: rx + idx * 210 + 24, y: ry + rh + 61, fill: "#cbd5e1", "font-size": 13 }, s.lbl));
    });

    // Animated 3.33x callout badge with ripple
    const cx = sx2(2.12) + 75, cy = sy2(44.5) + 26;
    const call = el("g", { class: "pop-in" });
    call.style.animationDelay = "0.95s";
    call.appendChild(el("circle", { cx, cy, r: 44, fill: "none", stroke: "#f43f5e", "stroke-width": 1.6, class: "ripple-ring" }));
    call.appendChild(el("rect", { x: cx - 78, y: cy - 28, width: 156, height: 56, rx: 12, fill: "rgba(244,63,94,0.28)", stroke: "#f43f5e", "stroke-width": 2 }));
    call.appendChild(el("text", { x: cx, y: cy - 5, fill: "#fda4af", "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, "夜间降幅 / 昼间降幅"));
    const ratioTxt = el("text", { x: cx, y: cy + 19, fill: "#ffffff", "font-size": 22, "font-weight": 800, "text-anchor": "middle", class: "mono" }, "1.00 倍");
    call.appendChild(ratioTxt);
    svg.appendChild(call);
    animateCounter(ratioTxt, 1.0, 3.33, 950, (v) => `${v.toFixed(2)} 倍`, 1050);
  }

  // ==================== SHOT 3: Confidence Gap + Real 01142N (15.5–24.5s) ====================
  function renderShot3() {
    clearCounters();
    const svg = makeSvg(document.getElementById("visShot3Chart"), 640, 440);
    const cg = window.STORY_DATA.confidence_gap;
    const pad = { l: 58, r: 24, t: 46, b: 64 };
    const pw = 640 - pad.l - pad.r, ph = 440 - pad.t - pad.b;
    const sx = (i) => pad.l + (i / 3) * pw;
    const sy = (v) => pad.t + (1 - (v - 55) / 45) * ph;

    for (let g = 0; g <= 4; g++) {
      const v = 55 + (g / 4) * 45;
      svg.appendChild(el("line", { x1: pad.l, x2: 640 - pad.r, y1: sy(v), y2: sy(v), stroke: "rgba(148,163,184,0.14)", "stroke-dasharray": "4 4" }));
      svg.appendChild(el("text", { x: pad.l - 10, y: sy(v) + 5, fill: "#94a3b8", "font-size": 13, "text-anchor": "end" }, v.toFixed(0) + "%"));
    }
    cg.labels.forEach((lb, i) => {
      svg.appendChild(el("text", { x: sx(i), y: 440 - 34, fill: "#cbd5e1", "font-size": 13, "font-weight": 600, "text-anchor": "middle" }, lb));
    });

    const poly = cg.mean_msp.map((v, i) => `${sx(i)},${sy(v)}`).concat(cg.target_acc.slice().reverse().map((v, i) => `${sx(3 - i)},${sy(v)}`)).join(" ");
    const area = el("polygon", { points: poly, fill: "rgba(244,63,94,0.22)", class: "fade-in" });
    area.style.animationDelay = "0.4s";
    svg.appendChild(area);

    // Animated gap label
    const gapVal = el("text", { x: sx(2.2), y: sy(81.5), fill: "#fda4af", "font-size": 16, "font-weight": 800, "text-anchor": "middle", class: "mono" }, "+17.0 pt");
    svg.appendChild(gapVal);
    animateCounter(gapVal, 17.0, 28.6, 1000, (v) => `高置信失配缺口 +${v.toFixed(1)} pt`, 450);
    svg.appendChild(el("text", { x: sx(2.2), y: sy(76.5), fill: "#cbd5e1", "font-size": 13, "text-anchor": "middle" }, "ECE-F：0.1697 → 0.2857"));

    [
      { vals: cg.mean_msp, c: "#f59e0b", lbl: "目标平均置信度 MSP (93.66%)" },
      { vals: cg.target_acc, c: "#22d3ee", lbl: "实际目标准确率 (65.09%)" },
    ].forEach((s, idx) => {
      const d = s.vals.map((v, i) => `${i === 0 ? "M" : "L"}${sx(i)},${sy(v)}`).join(" ");
      const p = el("path", { d, fill: "none", stroke: s.c, "stroke-width": 4.2, class: "draw-stroke" });
      p.style.animationDelay = `${idx * 0.2}s`;
      svg.appendChild(p);
      addPacket(svg, d, s.c, "1.9s", `${0.6 + idx * 0.25}s`, 4.5);
      s.vals.forEach((v, i) => {
        svg.appendChild(el("circle", { cx: sx(i), cy: sy(v), r: 5.5, fill: s.c, stroke: "#040812", "stroke-width": 2 }));
        svg.appendChild(el("text", { x: sx(i), y: sy(v) + (idx === 0 ? -12 : 21), fill: s.c, "font-size": 13, "font-weight": 700, "text-anchor": "middle", class: "mono" }, v.toFixed(1) + "%"));
      });
      svg.appendChild(el("line", { x1: pad.l + idx * 290, x2: pad.l + idx * 290 + 18, y1: 18, y2: 18, stroke: s.c, "stroke-width": 3.5 }));
      svg.appendChild(el("text", { x: pad.l + idx * 290 + 24, y: 23, fill: "#e2e8f0", "font-size": 13, "font-weight": 600 }, s.lbl));
    });

    svg.appendChild(el("text", { x: pad.l, y: 428, fill: "#38bdf8", "font-size": 13.5, "font-weight": 700 }, "温度缩放仅重塑概率分布，不改变分割标签"));

    const caseBox = document.getElementById("visShot3Case");
    if (real01142Data) {
      caseBox.innerHTML = `
        <div class="real-tile pop-in"><span class="real-tag">热红外输入 (T-NOISE L3)</span><img src="${real01142Data.images.thermal}" /></div>
        <div class="real-tile pop-in" style="animation-delay:0.12s"><span class="real-tag">真实标注 GT</span><img src="${real01142Data.images.gt}" /></div>
        <div class="real-tile pop-in" style="animation-delay:0.24s"><span class="real-tag" style="color:#fca5a5;">RAW 预测 · 目标 Acc ${real01142Data.metrics.target_acc_pct}%</span><img src="${real01142Data.images.pred}" /></div>
        <div class="real-tile pop-in" style="animation-delay:0.36s"><span class="real-tag" style="color:#fcd34d;">T1 MSP · 错误均值 ${real01142Data.metrics.err_mean_msp_pct}%</span><img src="${real01142Data.images.msp}" /></div>
        <div class="case-caption-bar fade-in" style="animation-delay:0.5s">
          <span>夜间案例 <strong>01142N</strong></span>
          <span class="mono">目标 Acc 0.00% · 全图 Acc 99.17% · 错误 MSP 97.75%</span>
        </div>
      `;
    }
  }

  // ==================== SHOT 4: Three-Layer Architecture + Waterfall (24.5–33.5s) ====================
  function renderShot4() {
    clearCounters();
    const svg = makeSvg(document.getElementById("visShot4"), 1240, 470);

    const nodes = [
      { x: 25,  y: 44, w: 205, h: 120, c: "#38bdf8", tag: "第 1 层 · 观测恢复", title: "热红外输入滤波", sub1: "固定高斯 σ=0.8 / 维纳", sub2: "0 参数 · +5.34 / +5.11 pt" },
      { x: 295, y: 44, w: 265, h: 120, c: "#64748b", tag: "冻结基础主干", title: "SwiftFormer-CMX+", sub1: "双编码器 + 跨模态融合", sub2: "权重全程冻结（0 参数更新）" },
      { x: 625, y: 44, w: 280, h: 120, c: "#10b981", tag: "第 2 层 · 判别适配", title: "冻结特征 1×1 轻量残差", sub1: "统一 B (+4,617 参) · +2.93 pt", sub2: "条件 C (+9,234 参) · 低误检" },
      { x: 970, y: 44, w: 245, h: 120, c: "#f59e0b", tag: "第 3 层 · 概率校准", title: "CLEAN 温度缩放", sub1: "全局 TS_V / 目标 TS_F", sub2: "校准置信度 · 标签不变" },
    ];

    // Continuous full-chain glowing signal stream
    const fullFlow = "M230,104 L295,104 M560,104 L625,104 M905,104 L970,104";
    [
      ["M230,104 L295,104", "#38bdf8", "0s"],
      ["M560,104 L625,104", "#10b981", "0.35s"],
      ["M905,104 L970,104", "#f59e0b", "0.7s"],
    ].forEach(([d, c, begin]) => {
      svg.appendChild(el("path", { d, fill: "none", stroke: c, "stroke-width": 3.5, class: "flow-dash" }));
      addPacket(svg, d, c, "0.95s", begin, 4.8);
    });

    nodes.forEach((n, idx) => {
      const g = el("g", { class: "pop-in" });
      g.style.animationDelay = `${idx * 0.16}s`;
      g.appendChild(el("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: 14, fill: "rgba(15,23,42,0.94)", stroke: n.c, "stroke-width": 2.2 }));
      g.appendChild(el("text", { x: n.x + 16, y: n.y + 26, fill: n.c, "font-size": 12.5, "font-weight": 800 }, n.tag));
      g.appendChild(el("text", { x: n.x + 16, y: n.y + 58, fill: "#f8fafc", "font-size": 19, "font-weight": 800 }, n.title));
      g.appendChild(el("text", { x: n.x + 16, y: n.y + 84, fill: "#cbd5e1", "font-size": 13 }, n.sub1));
      g.appendChild(el("text", { x: n.x + 16, y: n.y + 106, fill: "#94a3b8", "font-size": 12.5 }, n.sub2));
      svg.appendChild(g);
    });

    // Bottom: Animated Test L3 Waterfall Bars
    svg.appendChild(el("text", { x: 25, y: 215, fill: "#e2e8f0", "font-size": 17, "font-weight": 700 }, "独立测试集 (393 张) · 强热噪声 L3 mIoU9 与背景误检率"));
    const items = window.STORY_DATA.restoration_and_residual.test_l3_chain;
    const barColors = ["#64748b", "#14b8a6", "#38bdf8", "#f59e0b", "#10b981"];
    const xStart = 230, maxW = 670;
    items.forEach((it, idx) => {
      const y = 238 + idx * 43;
      const bw = ((it.miou9 - 35) / 18) * maxW;
      svg.appendChild(el("text", { x: xStart - 16, y: y + 21, fill: "#e2e8f0", "font-size": 14.5, "font-weight": 600, "text-anchor": "end" }, it.name));
      svg.appendChild(el("rect", { x: xStart, y: y + 3, width: maxW, height: 25, rx: 6, fill: "rgba(148,163,184,0.08)" }));
      const bar = el("rect", { x: xStart, y: y + 3, width: bw, height: 25, rx: 6, fill: barColors[idx], class: "grow-x" });
      bar.style.animationDelay = `${0.45 + idx * 0.14}s`;
      svg.appendChild(bar);

      const valNode = el("text", { x: xStart + bw + 14, y: y + 21, fill: barColors[idx], "font-size": 14.5, "font-weight": 800, class: "mono" }, "");
      svg.appendChild(valNode);
      const suffix = it.delta > 0 ? `  (+${it.delta.toFixed(2)} pt)` : "  (基线)";
      animateCounter(valNode, 35.0, it.miou9, 700, (v) => `${v.toFixed(2)}%${suffix}`, 450 + idx * 140);

      svg.appendChild(el("text", { x: 1210, y: y + 21, fill: "#94a3b8", "font-size": 13, "text-anchor": "end", class: "mono" }, `BG FP ${it.bg_fp.toFixed(3)}%`));
    });
  }

  // ==================== SHOT 5: ECE Morphing Split (33.5–43.0s, split at 36.5s) ====================
  function renderShot5(split) {
    clearCounters();
    const title = document.getElementById("shot5Title");
    if (!split) {
      title.textContent = "目标温度校准后，模型 B 总体目标 ECE 降至 0.0116";
    } else {
      title.textContent = "按昼夜拆解：昼间欠自信与夜间过度自信相互抵消 0.0896";
    }

    const svg = makeSvg(document.getElementById("visShot5"), 1240, 460);
    const mB = window.STORY_DATA.conditional_mismatch.models[1];

    if (split) {
      svg.appendChild(el("rect", { x: 0, y: 0, width: 1240, height: 460, fill: "rgba(34,211,238,0.12)", class: "split-flash" }));
    }

    // Left: Morphing ECE Bars
    const lx = 70, lw = 490, ly = 56, lh = 320;
    const yMax = 0.18;
    const sy1 = (v) => ly + (1 - v / yMax) * lh;

    svg.appendChild(el("text", { x: lx, y: 24, fill: "#e2e8f0", "font-size": 17, "font-weight": 700 }, "模型 B（TS_F）目标 ECE-F 分解"));
    for (let g = 0; g <= 3; g++) {
      const v = (g / 3) * yMax;
      svg.appendChild(el("line", { x1: lx, x2: lx + lw, y1: sy1(v), y2: sy1(v), stroke: "rgba(148,163,184,0.14)", "stroke-dasharray": "4 4" }));
      svg.appendChild(el("text", { x: lx - 10, y: sy1(v) + 5, fill: "#94a3b8", "font-size": 13, "text-anchor": "end" }, v.toFixed(2)));
    }

    const bars = split
      ? [
          { lbl: "总体汇总", sub: "表面偏差", v: mB.pooled_ece, c: "#22d3ee", x: lx + 40 },
          { lbl: "昼间条件", sub: "欠自信 −8.3pt", v: mB.day_ece, c: "#3b82f6", x: lx + 165 },
          { lbl: "夜间条件", sub: "过度自信 +13.8pt", v: mB.night_ece, c: "#f43f5e", x: lx + 290 },
          { lbl: "昼夜加权", sub: "抵消差 0.0896", v: mB.weighted_ece, c: "#f59e0b", x: lx + 415 },
        ]
      : [
          { lbl: "总体目标 ECE-F", sub: "混合测试集 870.6 万目标像素", v: mB.pooled_ece, c: "#22d3ee", x: lx + 215 },
        ];

    bars.forEach((b, idx) => {
      const y = sy1(b.v);
      const h = Math.max(4, ly + lh - y);
      const r = el("rect", { x: b.x - 32, y, width: 64, height: h, rx: 6, fill: b.c, class: "grow-y" });
      r.style.animationDelay = `${idx * 0.1}s`;
      svg.appendChild(r);
      const txt = el("text", { x: b.x, y: y - 10, fill: b.c, "font-size": 18, "font-weight": 800, "text-anchor": "middle", class: "mono" }, "0.0000");
      svg.appendChild(txt);
      animateCounter(txt, 0, b.v, 700, (v) => v.toFixed(4), idx * 100);
      svg.appendChild(el("text", { x: b.x, y: ly + lh + 24, fill: "#f1f5f9", "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, b.lbl));
      svg.appendChild(el("text", { x: b.x, y: ly + lh + 44, fill: "#94a3b8", "font-size": 12, "text-anchor": "middle" }, b.sub));
    });

    // Right: 15-bin Reliability Diagram
    const rx = 690, rw = 470, ry = 56, rh = 320;
    const sx2 = (v) => rx + v * rw;
    const sy2 = (v) => ry + (1 - v) * rh;
    svg.appendChild(el("text", { x: rx, y: 24, fill: "#e2e8f0", "font-size": 17, "font-weight": 700 }, "15 分箱可靠性曲线（模型 B）"));

    for (let g = 0; g <= 5; g++) {
      const v = g * 0.2;
      svg.appendChild(el("line", { x1: rx, x2: rx + rw, y1: sy2(v), y2: sy2(v), stroke: "rgba(148,163,184,0.12)" }));
      svg.appendChild(el("line", { x1: sx2(v), x2: sx2(v), y1: ry, y2: ry + rh, stroke: "rgba(148,163,184,0.12)" }));
      svg.appendChild(el("text", { x: rx - 10, y: sy2(v) + 5, fill: "#94a3b8", "font-size": 12.5, "text-anchor": "end" }, v.toFixed(1)));
      svg.appendChild(el("text", { x: sx2(v), y: ry + rh + 24, fill: "#94a3b8", "font-size": 12.5, "text-anchor": "middle" }, v.toFixed(1)));
    }
    svg.appendChild(el("line", { x1: sx2(0), y1: sy2(0), x2: sx2(1), y2: sy2(1), stroke: "rgba(226,232,240,0.45)", "stroke-dasharray": "6 5", "stroke-width": 1.6 }));

    const bins = window.STORY_DATA.conditional_mismatch.bins.B;
    const curves = split
      ? [
          { k: "ALL", c: "#22d3ee", name: "总体（贴近理想线）" },
          { k: "D",   c: "#3b82f6", name: "昼间（上方 · 欠自信）" },
          { k: "N",   c: "#f43f5e", name: "夜间（下方 · 过度自信）" },
        ]
      : [{ k: "ALL", c: "#22d3ee", name: "总体可靠性曲线 (ECE = 0.0116)" }];

    curves.forEach((c, ci) => {
      const pts = bins[c.k].filter((p) => p.acc !== null && p.conf !== null && p.count >= 50);
      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${sx2(p.conf)},${sy2(p.acc)}`).join(" ");
      const path = el("path", { d, fill: "none", stroke: c.c, "stroke-width": c.k === "ALL" ? 2.6 : 4, class: "draw-stroke" });
      path.style.animationDelay = `${ci * 0.14}s`;
      svg.appendChild(path);
      if (split && c.k !== "ALL") addPacket(svg, d, c.c, "1.8s", `${0.4 + ci * 0.2}s`, 4.5);
      pts.forEach((p) => svg.appendChild(el("circle", { cx: sx2(p.conf), cy: sy2(p.acc), r: 4, fill: c.c })));
      svg.appendChild(el("line", { x1: rx + ci * 160, x2: rx + ci * 160 + 16, y1: ry + rh + 52, y2: ry + rh + 52, stroke: c.c, "stroke-width": 3.5 }));
      svg.appendChild(el("text", { x: rx + ci * 160 + 22, y: ry + rh + 57, fill: "#cbd5e1", "font-size": 12.5 }, c.name));
    });
  }

  // ==================== SHOT 6: Complete Chain & Live Terminal Cue (43.0–48.0s) ====================
  function renderShot6() {
    clearCounters();
    const svg = makeSvg(document.getElementById("visShot6"), 1240, 390);
    const steps = [
      { t: "01 受控退化", d: "三类退化对照\n昼夜 3.33× 敏感度", c: "#38bdf8" },
      { t: "02 可靠性诊断", d: "准确率与 MSP 脱节\n温度缩放不改标签", c: "#f43f5e" },
      { t: "03 输入恢复", d: "高斯 / 维纳滤波\n+5.34 / +5.11 pt", c: "#14b8a6" },
      { t: "04 轻量残差", d: "+4,617 / +9,234 参\n收益与误检权衡", c: "#10b981" },
      { t: "05 条件校准", d: "总体 0.0116 vs\n昼夜加权 0.1012", c: "#f59e0b" },
    ];

    // Energy line behind cards
    const chainPath = "M135,128 L1095,128";
    svg.appendChild(el("path", { d: chainPath, fill: "none", stroke: "#38bdf8", "stroke-width": 2.6, class: "flow-dash" }));
    addPacket(svg, chainPath, "#22d3ee", "2.2s", "0.2s", 6);

    steps.forEach((s, i) => {
      const x = 35 + i * 240;
      const g = el("g", { class: "pop-in" });
      g.style.animationDelay = `${i * 0.14}s`;
      g.appendChild(el("rect", { x, y: 68, width: 205, height: 120, rx: 14, fill: "rgba(15,23,42,0.95)", stroke: s.c, "stroke-width": 2.2 }));
      g.appendChild(el("text", { x: x + 102, y: 105, fill: s.c, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, s.t));
      s.d.split("\n").forEach((line, li) => {
        g.appendChild(el("text", { x: x + 102, y: 135 + li * 22, fill: "#cbd5e1", "font-size": 13.5, "text-anchor": "middle" }, line));
      });
      svg.appendChild(g);
    });

    const cue = el("g", { class: "pop-in" });
    cue.style.animationDelay = "0.85s";
    cue.appendChild(el("rect", { x: 270, y: 248, width: 700, height: 70, rx: 35, fill: "rgba(34,211,238,0.14)", stroke: "#22d3ee", "stroke-width": 2.2, filter: "url(#glowCyan)" }));
    cue.appendChild(el("text", { x: 620, y: 290, fill: "#f8fafc", "font-size": 20, "font-weight": 700, "text-anchor": "middle" }, "切换至本地终端 · 启动实时 GPU 推理演示"));
    svg.appendChild(cue);
  }

  // ==================== DIRECTOR LOOP ====================
  function activateShot(id) {
    if (currentShot === id) return;
    currentShot = id;
    document.querySelectorAll(".shot").forEach((s) => {
      const sid = Number(s.id.replace("shot-", ""));
      s.classList.remove("active", "exit");
      if (sid === id) s.classList.add("active");
      else if (sid < id) s.classList.add("exit");
    });

    if (id === 1) renderShot1();
    else if (id === 2) renderShot2();
    else if (id === 3) renderShot3();
    else if (id === 4) renderShot4();
    else if (id === 5) {
      shot5SplitTriggered = false;
      renderShot5(false);
    } else if (id === 6) renderShot6();
  }

  function tick(ts) {
    if (!running) return;
    if (!paused) {
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      elapsed = Math.min(TOTAL_SEC, elapsed + dt);
      document.getElementById("timelineFill").style.width = `${(elapsed / TOTAL_SEC) * 100}%`;

      const s = SHOTS.find((x) => elapsed >= x.start && elapsed < x.end) || SHOTS[SHOTS.length - 1];
      activateShot(s.id);

      // Trigger Shot 5 morphing split cleanly at 36.5s (3.0s into Shot 5)
      if (s.id === 5 && !shot5SplitTriggered && elapsed >= 36.5) {
        shot5SplitTriggered = true;
        renderShot5(true);
      }

      if (elapsed >= TOTAL_SEC) {
        running = false;
        document.body.classList.remove("playing");
        return;
      }
    }
    lastTs = ts;
    requestAnimationFrame(tick);
  }

  function startAnimation() {
    document.getElementById("startOverlay").classList.add("hidden");
    document.body.classList.add("playing");
    running = true;
    paused = false;
    elapsed = 0;
    currentShot = 0;
    shot5SplitTriggered = false;
    lastTs = performance.now();
    requestAnimationFrame(tick);
  }

  document.getElementById("btnStartAnim").addEventListener("click", startAnimation);

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!running) startAnimation();
      else paused = !paused;
    } else if (e.key === "r" || e.key === "R") {
      startAnimation();
    } else if (e.key === "ArrowRight" && running) {
      const next = SHOTS.find((x) => x.id === currentShot + 1);
      if (next) elapsed = next.start + 0.05;
    } else if (e.key === "ArrowLeft" && running) {
      const prev = SHOTS.find((x) => x.id === currentShot - 1);
      if (prev) elapsed = prev.start + 0.05;
    }
  });

  prefetchRealCase();
})();
