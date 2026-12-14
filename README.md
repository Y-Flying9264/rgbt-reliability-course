# VoroLex

A lightweight, training-free lexical anchoring (**LNPA**) and conditional void calibration (**SA-VAVC**) framework for robust Open-Vocabulary Panoptic Segmentation (OVPS) under everyday synonym shifts and appended distractor vocabularies.

> **Paper:** *VoroLex: Training-Free Lexical Anchoring and Void Calibration for Open-Vocabulary Panoptic Segmentation*

## Overview

This repository provides the official inference-time code, frozen vocabularies, deterministic evaluation splits, and reproducible benchmark logs for **VoroLex** on **ADE20K** (2,000 val), **Cityscapes** (500 val), and **COCO** (5,000 val) across two unmodified upstream OVPS hosts (**EOVSAM** and **OVRCOAT**), with modular switches for **LNPA** and **SA-VAVC** (`--enable-savavc`).

![VoroLex Architecture Overview](assets/fig2_architecture.png)

**Usage recommendation:** Use **LNPA** as the default cross-architecture module. Enable full **VoroLex (LNPA + SA-VAVC)** explicitly via `--enable-savavc` under high void-suppression regimes (e.g., EOVSAM on ADE20K / Cityscapes, where sharp foreground queries `c_q > 0.70` exhibit high image-level void pressure). On in-distribution clean COCO (`official_133`), SA-VAVC introduces a small precision trade-off (`-0.86` PQ on EOVSAM and `-0.20` PQ on OVRCOAT vs. LNPA alone), so LNPA-only is preferable when vocabulary shift is absent.

## Main Results (Table II, 7,500 Val Images)

| Dataset (Val Images) | Host | Baseline (Off / Syn+D) | LNPA (Off / Syn+D / Avg Shift ΔPQ) | VoroLex (Off / Syn+D / Avg Shift ΔPQ) | Syn+D Hijack% (Base → VoroLex) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| ADE20K (2,000) | EOVSAM | 31.22 / 25.16 | 31.22 / 25.91 (+0.88) | **31.82 / 26.78 (+1.79)** | 20.89% → 13.58% |
| ADE20K (2,000) | OVRCOAT | 28.58 / 21.84 | **28.58 / 23.44 (+0.73)** | 28.57 / 23.50 (+0.71) | 26.65% → 19.55% |
| Cityscapes (500) | EOVSAM | 33.44 / 26.72 | 34.33 / 30.05 (+1.98) | **37.43 / 30.76 (+3.78)** | 32.92% → 14.59% |
| Cityscapes (500) | OVRCOAT | 40.59 / 24.39 | **40.36 / 26.47 (+0.31)** | 40.33 / 26.46 (+0.22) | 52.43% → 41.10% |
| COCO (5,000) | EOVSAM | 51.45 / 41.39 | **51.11 / 43.80 (+1.62)** | 50.25 / 43.54 (+1.24) | 12.29% → 8.38% |
| COCO (5,000) | OVRCOAT | 53.71 / 39.77 | **53.71 / 43.33 (+2.50)** | 53.51 / 42.97 (+2.19) | 26.21% → 18.50% |

## Datasets

Please download the official panoptic benchmarks directly from their respective dataset pages and follow the original terms of use and licenses:

- **ADE20K** (`ADEChallengeData2016`, 2,000 val images): https://ade20k.csail.mit.edu/
- **Cityscapes** (`leftImg8bit` + `gtFine` panoptic, 500 val images): https://www.cityscapes-dataset.com/
- **COCO 2017 Panoptic** (`val2017` + `panoptic_val2017`, 5,000 val images): https://cocodataset.org/

Expected local layout (configured via `configs/paths.yaml`, copied from `configs/paths.example.yaml`):

```text
datasets/
├── ADEChallengeData2016/
│   ├── images/validation/
│   └── ade20k_panoptic_val/
├── cityscapes/
│   ├── leftImg8bit/val/
│   └── gtFine/cityscapes_panoptic_val/
└── coco/
    ├── val2017/
    ├── panoptic_val2017/
    └── annotations/panoptic_val2017.json
```

## Repository Structure

```text
VoroLex/
├── assets/                   # architecture figure (place fig2_architecture.png here)
├── configs/
│   ├── paths.example.yaml    # template for local dataset/checkpoint paths
│   └── vorolex_locked.yaml   # locked LNPA & SA-VAVC hyperparameters
├── demo/
│   └── quick_lnpa_demo.py    # self-contained CPU LNPA + SA-VAVC demo
├── docs/
│   └── reproduction.md       # paper-to-script & frozen-artifact index
├── envs/
│   └── host_environments.md  # verified dual-host software stack & SHA-256
├── results/
│   └── frozen_metrics/       # 35 frozen JSON logs + SHA256SUMS.json
├── scripts/
│   ├── 06_reproduce_figures.py
│   ├── export_host_vocab_lists.py
│   ├── export_local_splits.py
│   ├── eval_v1_v2b_bootstrap.py  # Table III / SM Tables X, XIII-XIV evaluator
│   ├── parity_check.py       # real-host GPU inference & evaluation entry
│   └── verify_frozen_results.py
├── splits/                   # deterministic image-ID splits
├── vocabularies/             # frozen synonym, distractor & proximity vocabularies
├── vorolex/
│   ├── adapters/             # zero-edit host adapters (EOVSAM & OVRCOAT)
│   ├── lnpa.py
│   ├── metrics.py
│   └── savavc.py
├── LICENSE                   # Apache License 2.0
├── THIRD_PARTY_NOTICES.md
└── requirements.txt
```

## Environment

Recommended software setup (verified on a single NVIDIA RTX 5070 Ti Laptop GPU):

- `python==3.10`
- `torch==2.8.0+cu128`
- `detectron2==0.6`
- `nltk>=3.8` (with `wordnet` and `omw-1.4`)
- `numpy`, `scipy`, `matplotlib`, `pyyaml`, `pillow`

Example installation for CPU verification, frozen-metric auditing, and figure reproduction:

```bash
pip install -r requirements.txt
python -c "import nltk; nltk.download('wordnet'); nltk.download('omw-1.4')"
```

Notes:
- Install PyTorch + CUDA 12.8 following the official PyTorch instructions for your platform.
- For full GPU inference on the two unmodified hosts (`eovsam` and `fcclip-rbr`), follow the exact dual-environment specification and upstream commits in [`envs/host_environments.md`](envs/host_environments.md).

## Pretrained Host Weights

VoroLex is **completely training-free** and requires no VoroLex-trained checkpoints. Download the official frozen host checkpoints directly from the upstream repositories:

- **EOVSAM**: https://github.com/hustvl/EOVSAM (verified commit `621a541effdb295c292d5f86957082ff3ebd0219`)
- **OVRCOAT**: https://github.com/nickormushev/OVRCOAT (verified commit `9fd9450d22852d269d426b521663a127f3983a4b`)

Suggested placement (referenced in `configs/paths.yaml`; SHA-256 checksums are listed in [`envs/host_environments.md`](envs/host_environments.md)):

```text
weights/
├── eovsam.pth
├── ovrcoat.pth
└── open_clip_pytorch_model.bin
```

## Quick Start

### 1. CPU Verification & Figure Reproduction (No GPU Required)

```bash
# Run the self-contained CPU LNPA + SA-VAVC boundary demo
PYTHONPATH="$PWD" python demo/quick_lnpa_demo.py

# Strictly verify all 35 frozen JSON logs (SHA-256 + Table II + Table III/V2a/V2b/Bootstrap + Stage 0/1/3D/3E/Fig. 2c)
python scripts/verify_frozen_results.py

# Reproduce camera-ready vector figures (Fig. 1, Fig. 3, Fig. 4, Fig. S1)
python scripts/06_reproduce_figures.py
```

### 2. Real-Host GPU Evaluation

1. Copy `configs/paths.example.yaml` to `configs/paths.yaml` and fill in your local upstream repo, weight, and dataset paths.
2. Export deterministic paper image-ID splits (`ade20k_stage0_200`, `ade20k_dev100`, `ade20k_non_overlap_200`, `coco_clean_200`):
   ```bash
   python scripts/export_local_splits.py --paths-config configs/paths.yaml
   ```
3. Run evaluation (LNPA default, or add `--enable-savavc` for full VoroLex; set `--num-images 0` for the full validation split):
   ```bash
   python scripts/parity_check.py \
     --arch eovsam --dataset ade20k --condition everyday_syn_plus_dist150 \
     --paths-config configs/paths.yaml --num-images 5 --enable-savavc
   ```
   When `--split-file splits/...` is provided, the entire split is evaluated by default unless `--num-images N` (`N > 0`) is also explicitly specified. See [`docs/reproduction.md`](docs/reproduction.md) for the full paper-to-artifact index.

## Acknowledgements

This repository builds upon and evaluates on the excellent open-source open-vocabulary panoptic segmentation frameworks and toolkits provided by:

- **EOVSAM**: https://github.com/hustvl/EOVSAM
- **OVRCOAT**: https://github.com/nickormushev/OVRCOAT
- **Detectron2**: https://github.com/facebookresearch/detectron2
- **NLTK / WordNet**: https://www.nltk.org/

We sincerely thank the authors and contributors of these projects, as well as the creators of the **ADE20K**, **Cityscapes**, and **COCO** benchmarks, for making their code, weights, and datasets publicly available.

This repository is released under the **Apache License 2.0** (see [`LICENSE`](LICENSE) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)). Please follow the original licenses when using or redistributing any third-party components or datasets.

## Citation

If you find VoroLex useful in your research, please consider citing:

```bibtex
@article{yu2026vorolex,
  title   = {VoroLex: Training-Free Lexical Anchoring and Void Calibration for Open-Vocabulary Panoptic Segmentation},
  author  = {Yu, Hongyang and Gao, Lina},
  journal = {IEEE Transactions on Image Processing (Submitted)},
  year    = {2026},
  url     = {https://github.com/Y-Flying9264/VoroLex}
}
```
