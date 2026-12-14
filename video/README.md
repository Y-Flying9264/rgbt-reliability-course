# RGB-T 模态退化与预测可靠性 · 本地实时推理与可视化演示系统

本目录独立提供零新增依赖的本地推理与可视化演示服务，直接复用项目已有的 `batches/batch01`、`batch06`、`batch10`、`batch12`、`batch13` 源码、预训练 `SwiftFormer-CMX+` 主干权重与冻结残差参数。

## 目录结构

```text
video/
├── run_demo.py                 # 统一启动入口
├── README.md                   # 说明文档
├── backend/                    # 标准库 HTTP 服务与本地 GPU 推理引擎
│   ├── config.py               # 自动定位项目路径、冻结权重与温度参数
│   ├── engine.py               # 线程安全 GPU 推理引擎（LRU 缓存）
│   ├── viz.py                  # 热红外伪彩、9 类分割图、MSP 热力图、错误图与修复变化图
│   └── server.py               # 同时托管交互推理页 (/) 与概览动画页 (/animation/)
├── animation/                  # 独立实验概览动画页 (/animation/)
│   ├── index.html
│   ├── css/animation.css
│   └── js/{story_data.js, animation.js}
└── frontend/                   # 本地 GPU 实时推理交互界面 (/)
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

## 快速启动

在 `video/` 目录下执行以下任意命令即可启动本地服务（默认端口 `8765`）：

### 1. 手动交互模式（默认）
```bash
python run_demo.py
```
打开 `http://127.0.0.1:8765/`，支持自由切换 MFNet 验证集/测试集样本、退化类型与强度滑块、5 种方法（`RAW` / `Wiener` / `A` / `B` / `C`）、3 种温度缩放方案（`T1` / `TS_V` / `TS_F`）、ROI 局部放大、Ground Truth 对比以及 3 种诊断视图（MSP 热力图 / 像素错误图 / 修复变化图），全部结果均由本地 GPU 实时前向计算。

### 2. 自动演示模式
```bash
python run_demo.py --preload --autoplay
```
预加载 GPU 模型后自动按预设章节执行端到端实时推理演示；任意时刻按 `Space` 或点击左侧控件即可随时切换回手动交互模式。

### 3. 独立实验概览动画
```bash
python run_demo.py --preload --animation
```
打开 `http://127.0.0.1:8765/animation/`，自动播放 48 秒实验动机、退化分析、三层轻量介入与条件可靠性审计概览动画。
