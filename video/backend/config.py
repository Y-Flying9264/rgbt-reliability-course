"""Path resolution and verified constants for the RGB-T Reliability Course Demo."""
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import json
import sys


VIDEO_DIR = Path(__file__).resolve().parents[1]
COURSE_ROOT = VIDEO_DIR.parent

CLASS_NAMES = [
    "background",
    "car",
    "person",
    "bike",
    "curve",
    "car_stop",
    "guardrail",
    "color_cone",
    "bump",
]

CLASS_NAMES_ZH = [
    "0 背景参考",
    "1 车辆 (car)",
    "2 行人 (person)",
    "3 自行车 (bike)",
    "4 弯道 (curve)",
    "5 车挡 (car_stop)",
    "6 护栏 (guardrail)",
    "7 路锥 (color_cone)",
    "8 减速带 (bump)",
]

# Official MFNet 9-class RGB palette (consistent with report figures)
MFNET_PALETTE = [
    [0, 0, 0],        # 0 background
    [64, 0, 128],     # 1 car (overridden by dataset colors if available)
    [64, 64, 0],      # 2 person
    [0, 128, 192],    # 3 bike
    [0, 0, 192],      # 4 curve
    [128, 128, 0],    # 5 car_stop
    [64, 64, 128],    # 6 guardrail
    [192, 128, 128],  # 7 color_cone
    [192, 64, 0],     # 8 bump
]

# Report exact palette (matches fig_3_1 / fig_7_3 / fig_9_3 / fig_9_4)
REPORT_PALETTE = [
    [0, 0, 0],        # 0 background
    [128, 0, 0],      # 1 car
    [0, 128, 0],      # 2 person
    [128, 128, 0],    # 3 bike
    [0, 0, 128],      # 4 curve
    [128, 0, 128],    # 5 car_stop
    [0, 128, 128],    # 6 guardrail
    [128, 128, 128],  # 7 color_cone
    [64, 0, 0],       # 8 bump
]

# Verified CLEAN-fitted temperatures (fallback if JSON file is absent)
DEFAULT_TEMPERATURES = {
    "RAW": {"T1": 1.0, "TS_V": 2.0721684431095775, "TS_F": 3.271514521457385},
    "ADAPT_WIENER_5": {"T1": 1.0, "TS_V": 2.069957949069847, "TS_F": 3.267343509272304},
    "A": {"T1": 1.0, "TS_V": 2.0204962456847317, "TS_F": 3.2055530354491166},
    "B": {"T1": 1.0, "TS_V": 1.7684596453123753, "TS_F": 2.977062468228418},
    "C": {"T1": 1.0, "TS_V": 1.896898807295823, "TS_F": 3.0847417769617045},
}

PRESET_CASES = [
    {
        "id": "01189N",
        "split": "test",
        "scene": "N",
        "title": "01189N · 夜间行人修复代表案例",
        "desc": "强热噪声下 RAW 漏掉大部分行人，高斯恢复与残差 B 显著修复人体轮廓",
        "roi": [430, 150, 640, 345],
        "default_degradation": {"kind": "t_noise", "value": 0.10},
    },
    {
        "id": "01142N",
        "split": "val",
        "scene": "N",
        "title": "01142N · 夜间高置信完全漏分失效案例",
        "desc": "强热噪声下目标准确率跌至 0%，全图准确率仍 99.17%、错误平均 MSP 97.75%",
        "roi": None,
        "default_degradation": {"kind": "t_noise", "value": 0.10},
    },
    {
        "id": "01402D",
        "split": "test",
        "scene": "D",
        "title": "01402D · 昼间剩余高置信失效案例",
        "desc": "改进后仍存在严重漏分与高置信度，说明昼间集合平均欠自信不排除单图过度自信",
        "roi": [335, 160, 450, 255],
        "default_degradation": {"kind": "t_noise", "value": 0.10},
    },
    {
        "id": "00549D",
        "split": "val",
        "scene": "D",
        "title": "00549D · 单模态受控退化对照案例",
        "desc": "同一昼间场景分别施加 RGB 暗化、RGB 模糊与热红外高斯噪声的基准对照",
        "roi": None,
        "default_degradation": {"kind": "t_noise", "value": 0.05},
    },
    {
        "id": "00498D",
        "split": "val",
        "scene": "D",
        "title": "00498D · 昼间常规参照案例",
        "desc": "可见光纹理与热红外互补清晰的典型昼间交通场景",
        "roi": None,
        "default_degradation": {"kind": "clean", "value": 0.0},
    },
]


@dataclass
class CoursePaths:
    video_dir: Path
    course_root: Path
    settings_path: Path
    project_root: Path | None
    dataset_root: Path | None
    checkpoint_path: Path | None
    residual_bundle_path: Path | None
    frozen_temp_path: Path | None
    restoration_temp_path: Path | None
    splits_dir: Path
    seed: int = 20261111
    device: str = "cuda:0"


def ensure_batch_imports(course_root: Path = COURSE_ROOT) -> None:
    """Register existing batch directories on sys.path so we reuse verified course code."""
    for sub in ("batch01", "batch06", "batch10", "batch12", "batch13"):
        p = str((course_root / "batches" / sub).resolve())
        if p not in sys.path and Path(p).is_dir():
            sys.path.insert(0, p)


def _read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8-sig"))


def resolve_course_paths(course_root: Path = COURSE_ROOT) -> CoursePaths:
    """Auto-discover local paths from configs/course_settings.json and existing batches."""
    settings_path = course_root / "configs" / "course_settings.json"
    setting = _read_json(settings_path) if settings_path.is_file() else {}

    # Resolve SwiftFormer-CMX+ project root
    project_root = None
    candidates = []
    if setting.get("project_root"):
        candidates.append(Path(setting["project_root"]).expanduser())
    candidates.extend([course_root.parent, course_root])
    markers = ("models/builder.py", "engine/evaluator.py", "dataloader/RGBXDataset.py")
    for cand in candidates:
        c = cand.resolve()
        if all((c / m).is_file() for m in markers):
            project_root = c
            break

    # Resolve MFNet dataset root
    dataset_root = None
    ds_candidates = []
    if setting.get("dataset_root"):
        ds_candidates.append(Path(setting["dataset_root"]).expanduser())
    if project_root is not None:
        ds_candidates.append(project_root / "datasets" / "MFNet")
    ds_candidates.append(course_root / "datasets" / "MFNet")
    for cand in ds_candidates:
        c = cand.resolve()
        if c.is_dir() and (c / "images").is_dir():
            dataset_root = c
            break

    # Resolve checkpoint
    checkpoint_path = None
    ckpt_candidates = []
    if setting.get("checkpoint"):
        p = Path(setting["checkpoint"]).expanduser()
        ckpt_candidates.append(p if p.is_absolute() else (course_root / p))
    ckpt_candidates.extend([
        course_root / "weights" / "7SwiftFormer-CMX+.pth",
        course_root.parent / "weights" / "7SwiftFormer-CMX+.pth",
    ])
    for cand in ckpt_candidates:
        c = cand.resolve()
        if c.is_file():
            checkpoint_path = c
            break

    # Frozen residual bundle
    bundle_candidates = [
        course_root / "batches" / "batch13" / "references" / "frozen_residual_bundle.npz",
        course_root / "assets" / "frozen_residual_bundle.npz",
    ]
    residual_bundle_path = next((p.resolve() for p in bundle_candidates if p.is_file()), None)

    # Frozen temperatures
    temp_candidates = [
        course_root / "batches" / "batch13" / "references" / "frozen_temperatures.json",
        course_root / "assets" / "frozen_temperatures.json",
    ]
    frozen_temp_path = next((p.resolve() for p in temp_candidates if p.is_file()), None)

    rest_temp_candidates = [
        course_root / "batches" / "batch09" / "docs" / "CLEAN_cache_evidence" / "temperatures.json",
        course_root / "assets" / "restoration_temperatures.json",
    ]
    restoration_temp_path = next((p.resolve() for p in rest_temp_candidates if p.is_file()), None)

    splits_dir = course_root / "splits"
    if not splits_dir.is_dir():
        splits_dir = course_root / "configs" / "splits"

    return CoursePaths(
        video_dir=VIDEO_DIR,
        course_root=course_root,
        settings_path=settings_path,
        project_root=project_root,
        dataset_root=dataset_root,
        checkpoint_path=checkpoint_path,
        residual_bundle_path=residual_bundle_path,
        frozen_temp_path=frozen_temp_path,
        restoration_temp_path=restoration_temp_path,
        splits_dir=splits_dir,
        seed=int(setting.get("seed", 20261111)),
        device=str(setting.get("device", "cuda:0")),
    )


def load_temperatures(paths: CoursePaths) -> dict[str, dict[str, float]]:
    """Load exact CLEAN-fitted temperatures for RAW, ADAPT_WIENER_5, A, B, C."""
    temps = {k: dict(v) for k, v in DEFAULT_TEMPERATURES.items()}
    if paths.restoration_temp_path and paths.restoration_temp_path.is_file():
        data = _read_json(paths.restoration_temp_path)
        tmap = data.get("temperatures", data)
        for key in ("RAW", "ADAPT_WIENER_5"):
            if key in tmap and isinstance(tmap[key], dict):
                for s in ("T1", "TS_V", "TS_F"):
                    if s in tmap[key]:
                        temps[key][s] = float(tmap[key][s])
    if paths.frozen_temp_path and paths.frozen_temp_path.is_file():
        data = _read_json(paths.frozen_temp_path)
        tmap = data.get("temperatures", data)
        for key in ("A", "B", "C"):
            if key in tmap and isinstance(tmap[key], dict):
                for s in ("T1", "TS_V", "TS_F"):
                    if s in tmap[key]:
                        temps[key][s] = float(tmap[key][s])
    return temps
