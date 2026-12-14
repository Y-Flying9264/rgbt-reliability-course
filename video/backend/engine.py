"""Real-time GPU inference engine reusing verified RGBTAICourse batch modules."""
from __future__ import annotations

from collections import OrderedDict
from pathlib import Path
import threading
import time
import tempfile
import numpy as np

from .config import (
    CLASS_NAMES,
    CLASS_NAMES_ZH,
    PRESET_CASES,
    REPORT_PALETTE,
    CoursePaths,
    ensure_batch_imports,
    load_temperatures,
    resolve_course_paths,
)
from .viz import (
    colorize_mask,
    crop_roi,
    render_error_map,
    render_msp_heatmap,
    render_thermal_rgb,
    render_transition_map,
    to_data_url,
)


def _softmax_msp_f64(logits: np.ndarray, temperature: float) -> tuple[np.ndarray, np.ndarray]:
    """Compute prediction labels and float64 temperature-scaled MSP (matches report Table 3.2)."""
    pred = np.argmax(logits, axis=-1).astype(np.uint8)
    z = logits.astype(np.float64) / float(temperature)
    z -= np.max(z, axis=-1, keepdims=True)
    e = np.exp(z)
    probs = e / np.sum(e, axis=-1, keepdims=True)
    msp = np.max(probs, axis=-1).astype(np.float32)
    return pred, msp


def _compute_image_metrics(label: np.ndarray, pred: np.ndarray, msp: np.ndarray) -> dict:
    valid = (label >= 0) & (label < 9)
    fg = valid & (label > 0)
    bg = valid & (label == 0)

    v_cnt = int(valid.sum())
    f_cnt = int(fg.sum())
    b_cnt = int(bg.sum())

    full_acc = float((pred[valid] == label[valid]).mean() * 100.0) if v_cnt else 0.0
    if f_cnt > 0:
        f_ok = pred[fg] == label[fg]
        f_acc = float(f_ok.mean() * 100.0)
        f_msp = float(msp[fg].mean() * 100.0)
        f_miss = float((pred[fg] == 0).mean() * 100.0)
        f_err = ~f_ok
        f_err_cnt = int(f_err.sum())
        high_conf_err = float((msp[fg][f_err] >= 0.9).mean() * 100.0) if f_err_cnt > 0 else 0.0
        err_mean_msp = float(msp[fg][f_err].mean() * 100.0) if f_err_cnt > 0 else 0.0
    else:
        f_acc = f_msp = f_miss = high_conf_err = err_mean_msp = 0.0
        f_err_cnt = 0

    bg_fp_cnt = int((pred[bg] > 0).sum()) if b_cnt > 0 else 0
    bg_fp_pct = float(bg_fp_cnt / b_cnt * 100.0) if b_cnt > 0 else 0.0

    # 15-bin target ECE on this single image
    ece_f = 0.0
    if f_cnt > 0:
        f_conf = msp[fg].astype(np.float64)
        f_cor = (pred[fg] == label[fg]).astype(np.float64)
        edges = np.linspace(0.0, 1.0, 16)
        bins = np.clip(np.digitize(f_conf, edges[1:-1], right=False), 0, 14)
        for b in range(15):
            m = bins == b
            if np.any(m):
                ece_f += abs(f_cor[m].sum() - f_conf[m].sum())
        ece_f = float(ece_f / f_cnt)

    return {
        "target_pixels": f_cnt,
        "full_acc_pct": round(full_acc, 2),
        "target_acc_pct": round(f_acc, 2),
        "mean_msp_f_pct": round(f_msp, 2),
        "target_miss_pct": round(f_miss, 2),
        "bg_fp_pct": round(bg_fp_pct, 3),
        "bg_fp_pixels": bg_fp_cnt,
        "high_conf_err_pct": round(high_conf_err, 2),
        "err_mean_msp_pct": round(err_mean_msp, 2),
        "ece_f": round(ece_f, 4),
    }


class DemoInferenceEngine:
    """Thread-safe lazy GPU inference engine with LRU caching for smooth demo recording."""

    def __init__(self, paths: CoursePaths | None = None, cache_limit: int = 96):
        self.paths = paths or resolve_course_paths()
        self.temperatures = load_temperatures(self.paths)
        self._lock = threading.RLock()
        self._loaded = False
        self._load_error: str | None = None
        self._gpu_name: str | None = None
        self._torch = None
        self._device = None
        self._network = None
        self._tap = None
        self._head = None
        self._head_meta = None
        self._evaluator = None
        self._dataset = None
        self._id_to_idx: dict[str, int] = {}
        self._all_ids: list[str] = []
        self._val_ids: list[str] = []
        self._test_ids: list[str] = []
        self._palette = np.asarray(REPORT_PALETTE, dtype=np.uint8)
        self._cache_limit = cache_limit
        self._logits_cache: OrderedDict[tuple, dict] = OrderedDict()
        self._temp_dir = Path(tempfile.mkdtemp(prefix="rgbt_demo_"))
        self._load_split_ids()

    def _load_split_ids(self) -> None:
        for attr, fname in (("_val_ids", "val.txt"), ("_test_ids", "test.txt")):
            p = self.paths.splits_dir / fname
            if p.is_file():
                ids = [s.strip() for s in p.read_text(encoding="utf-8-sig").splitlines() if s.strip()]
                setattr(self, attr, ids)
        seen = set()
        merged = []
        for x in [c["id"] for c in PRESET_CASES] + self._test_ids + self._val_ids:
            if x not in seen:
                seen.add(x)
                merged.append(x)
        self._all_ids = merged

    def status(self) -> dict:
        ready = (
            self.paths.project_root is not None
            and self.paths.dataset_root is not None
            and self.paths.checkpoint_path is not None
            and self.paths.residual_bundle_path is not None
        )
        return {
            "ready_to_load": ready,
            "model_loaded": self._loaded,
            "load_error": self._load_error,
            "gpu_name": self._gpu_name,
            "paths": {
                "course_root": str(self.paths.course_root),
                "project_root": str(self.paths.project_root) if self.paths.project_root else None,
                "dataset_root": str(self.paths.dataset_root) if self.paths.dataset_root else None,
                "checkpoint": str(self.paths.checkpoint_path) if self.paths.checkpoint_path else None,
                "residual_bundle": str(self.paths.residual_bundle_path) if self.paths.residual_bundle_path else None,
            },
            "presets": PRESET_CASES,
            "class_names": CLASS_NAMES,
            "class_names_zh": CLASS_NAMES_ZH,
            "palette": REPORT_PALETTE,
            "temperatures": self.temperatures,
            "image_count": len(self._all_ids),
            "sample_ids": self._all_ids[:120],
        }

    def ensure_loaded(self) -> None:
        with self._lock:
            if self._loaded:
                return
            try:
                self._init_runtime()
                self._loaded = True
                self._load_error = None
            except Exception as exc:
                self._load_error = f"{type(exc).__name__}: {exc}"
                raise

    def _init_runtime(self) -> None:
        p = self.paths
        if not p.project_root:
            raise FileNotFoundError("未找到 SwiftFormer-CMX+ 基础模型源码目录（请确认 E:/Projects/SwiftFormer-CMX+ 存在）")
        if not p.dataset_root:
            raise FileNotFoundError("未找到 MFNet 数据集目录（datasets/MFNet/images）")
        if not p.checkpoint_path:
            raise FileNotFoundError("未找到基础权重 7SwiftFormer-CMX+.pth")
        if not p.residual_bundle_path:
            raise FileNotFoundError("未找到冻结残差参数 frozen_residual_bundle.npz")

        ensure_batch_imports(p.course_root)
        import torch
        from course_runner import configure, load_checkpoint
        from branch_model import FixedFeatureTap
        from strength_model import load_selected_bundle

        self._torch = torch
        if torch.cuda.is_available() and p.device.startswith("cuda"):
            self._device = torch.device(p.device)
            torch.cuda.set_device(self._device)
            self._gpu_name = torch.cuda.get_device_name(self._device)
        else:
            self._device = torch.device("cpu")
            self._gpu_name = "CPU (Fallback)"

        # Build a combined split file so any val or test ID can be queried on demand
        split_file = self._temp_dir / "demo_all_ids.txt"
        split_file.write_text("\n".join(self._all_ids) + "\n", encoding="utf-8")

        cfg = configure(p.course_root, p.project_root, p.dataset_root, split_file, self._temp_dir)
        from models.builder import EncoderDecoder
        from dataloader.RGBXDataset import RGBXDataset
        from dataloader.dataloader import ValPre
        from engine.evaluator import Evaluator

        network = EncoderDecoder(cfg=cfg, criterion=None, norm_layer=torch.nn.BatchNorm2d)
        load_checkpoint(network, p.checkpoint_path, self._temp_dir, torch)
        network = network.to(self._device).eval()

        data_setting = {
            "rgb_root": cfg.rgb_root_folder,
            "rgb_format": cfg.rgb_format,
            "gt_root": cfg.gt_root_folder,
            "gt_format": cfg.gt_format,
            "transform_gt": cfg.gt_transform,
            "x_root": cfg.x_root_folder,
            "x_format": cfg.x_format,
            "x_single_channel": cfg.x_is_single_channel,
            "class_names": cfg.class_names,
            "train_source": cfg.train_source,
            "eval_source": str(split_file),
        }
        dataset = RGBXDataset(data_setting, "val", ValPre())
        evaluator = Evaluator(
            dataset,
            9,
            cfg.norm_mean,
            cfg.norm_std,
            network,
            [1],
            False,
            [self._device.index or 0] if self._device.type == "cuda" else [0],
        )
        evaluator.val_func = network
        evaluator._x_inferred_3ch = True
        evaluator._use_amp = False

        tap = FixedFeatureTap(network)
        head, head_meta = load_selected_bundle(p.residual_bundle_path, self._device)

        self._network = network
        self._tap = tap
        self._head = head
        self._head_meta = head_meta
        self._evaluator = evaluator
        self._dataset = dataset
        self._id_to_idx = {img_id: i for i, img_id in enumerate(self._all_ids)}

    def _get_raw_sample(self, image_id: str) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        if image_id not in self._id_to_idx:
            raise KeyError(f"未找到图像 ID：{image_id}")
        d = self._dataset[self._id_to_idx[image_id]]
        return np.asarray(d["data"]), np.asarray(d["modal_x"]), np.asarray(d["label"])

    def _run_forward_cached(
        self,
        image_id: str,
        kind: str,
        value: float,
        restoration: str,
    ) -> dict:
        """Run or retrieve cached forward pass for (image, degradation, restoration).
        For restoration=='GAUSS_0P8', computes logits for A, B, and C in one shared forward pass!
        """
        key = (image_id, kind, round(float(value), 4), restoration)
        if key in self._logits_cache:
            self._logits_cache.move_to_end(key)
            return self._logits_cache[key]

        ensure_batch_imports(self.paths.course_root)
        from course_common import apply_corruption
        from improvement_protocol import restore_thermal
        from strength_model import scaled_logits

        rgb_raw, thermal_raw, label = self._get_raw_sample(image_id)
        cond = {"kind": kind, "value": None if kind == "clean" else float(value), "repeat": "r0"}
        rgb_deg, thermal_obs = apply_corruption(rgb_raw, thermal_raw, cond, image_id, self.paths.seed)
        thermal_in, rest_info = restore_thermal(thermal_obs, restoration)

        x, tx = self._evaluator.process_image_rgbX(rgb_deg, thermal_in, crop_size=None)
        torch = self._torch
        a = torch.from_numpy(np.ascontiguousarray(x[None], dtype=np.float32)).to(self._device)
        b = torch.from_numpy(np.ascontiguousarray(tx[None], dtype=np.float32)).to(self._device)

        if self._device.type == "cuda":
            torch.cuda.synchronize(self._device)
        t0 = time.perf_counter()
        features, low, native = self._tap.forward(a, b)
        if self._device.type == "cuda":
            torch.cuda.synchronize(self._device)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0

        logits_map: dict[str, np.ndarray] = {}
        if restoration == "GAUSS_0P8":
            scene = image_id[-1] if image_id[-1] in ("D", "N") else "D"
            with torch.no_grad():
                logits_map["A"] = native[0].permute(1, 2, 0).float().cpu().numpy()
                for fam in ("B", "C"):
                    z = scaled_logits(
                        self._head,
                        features,
                        low,
                        native,
                        fam,
                        [scene],
                        label.shape,
                        self._head_meta[fam]["gamma"],
                    )
                    logits_map[fam] = z[0].permute(1, 2, 0).float().cpu().numpy()
        else:
            logits_map[restoration] = native[0].permute(1, 2, 0).float().cpu().numpy()

        entry = {
            "rgb_deg": np.clip(np.round(rgb_deg), 0, 255).astype(np.uint8),
            "thermal_obs": render_thermal_rgb(thermal_obs),
            "thermal_in": render_thermal_rgb(thermal_in),
            "label": label,
            "logits": logits_map,
            "forward_ms": round(elapsed_ms, 1),
            "estimated_sigma": round(float(rest_info["estimated_sigma_0to1"]), 4),
        }
        self._logits_cache[key] = entry
        if len(self._logits_cache) > self._cache_limit:
            self._logits_cache.popitem(last=False)
        return entry

    def infer(
        self,
        image_id: str,
        degradation_kind: str = "t_noise",
        degradation_value: float = 0.10,
        method: str = "B",
        scheme: str = "TS_F",
        roi_zoom: bool = False,
    ) -> dict:
        """Run real-time inference for a single configuration and return images + metrics."""
        self.ensure_loaded()
        with self._lock:
            restoration = "GAUSS_0P8" if method in ("A", "B", "C") else method
            if restoration not in ("RAW", "GAUSS_0P8", "ADAPT_WIENER_5"):
                raise ValueError(f"未知方法：{method}")
            if scheme not in ("T1", "TS_V", "TS_F"):
                raise ValueError(f"未知温度方案：{scheme}")

            entry = self._run_forward_cached(image_id, degradation_kind, degradation_value, restoration)
            logits = entry["logits"][method]
            temp = self.temperatures[method][scheme]
            pred, msp = _softmax_msp_f64(logits, temp)
            label = entry["label"]
            metrics = _compute_image_metrics(label, pred, msp)
            metrics["temperature"] = round(float(temp), 4)
            metrics["forward_ms"] = entry["forward_ms"]
            metrics["estimated_sigma"] = entry["estimated_sigma"]

            # Also compute paired transition vs RAW or A for rich live feedback
            paired = None
            transition_rgb = None
            if method in ("B", "C"):
                ref_pred = np.argmax(entry["logits"]["A"], axis=-1).astype(np.uint8)
                ensure_batch_imports(self.paths.course_root)
                from improvement_protocol import paired_transitions
                pt = paired_transitions(label, ref_pred, pred)
                paired = {
                    "ref": "A (高斯基础)",
                    "target_fix": pt["F_wrong_to_correct"],
                    "target_break": pt["F_correct_to_wrong"],
                    "target_net": pt["F_net_correct_gain"],
                    "new_bg_fp": pt["background_new_false_positive"],
                    "fixed_bg_fp": pt["background_fixed_false_positive"],
                    "net_correct": pt["V_net_correct_gain"],
                }
                transition_rgb = render_transition_map(label, ref_pred, pred)
            elif method in ("A", "ADAPT_WIENER_5"):
                raw_entry = self._run_forward_cached(image_id, degradation_kind, degradation_value, "RAW")
                ref_pred = np.argmax(raw_entry["logits"]["RAW"], axis=-1).astype(np.uint8)
                ensure_batch_imports(self.paths.course_root)
                from improvement_protocol import paired_transitions
                pt = paired_transitions(label, ref_pred, pred)
                paired = {
                    "ref": "RAW (未恢复)",
                    "target_fix": pt["F_wrong_to_correct"],
                    "target_break": pt["F_correct_to_wrong"],
                    "target_net": pt["F_net_correct_gain"],
                    "new_bg_fp": pt["background_new_false_positive"],
                    "fixed_bg_fp": pt["background_fixed_false_positive"],
                    "net_correct": pt["V_net_correct_gain"],
                }
                transition_rgb = render_transition_map(label, ref_pred, pred)

            preset = next((c for c in PRESET_CASES if c["id"] == image_id), None)
            roi = preset["roi"] if preset else None

            rgb_img = entry["rgb_deg"]
            th_img = entry["thermal_in"]
            gt_img = colorize_mask(label, self._palette)
            pred_img = colorize_mask(pred, self._palette)
            msp_img = render_msp_heatmap(msp)
            err_img = render_error_map(pred, label)

            if roi_zoom and roi is not None:
                rgb_img = crop_roi(rgb_img, roi)
                th_img = crop_roi(th_img, roi)
                gt_img = crop_roi(gt_img, roi)
                pred_img = crop_roi(pred_img, roi)
                msp_img = crop_roi(msp_img, roi)
                err_img = crop_roi(err_img, roi)
                if transition_rgb is not None:
                    transition_rgb = crop_roi(transition_rgb, roi)

            draw_box = (not roi_zoom) and (roi is not None)
            images = {
                "rgb": to_data_url(rgb_img, roi=roi, draw_roi_box=draw_box),
                "thermal": to_data_url(th_img, roi=roi, draw_roi_box=draw_box),
                "gt": to_data_url(gt_img),
                "pred": to_data_url(pred_img),
                "msp": to_data_url(msp_img),
                "error": to_data_url(err_img),
                "transition": to_data_url(transition_rgb) if transition_rgb is not None else None,
            }

            return {
                "image_id": image_id,
                "scene": "N" if image_id.endswith("N") else "D",
                "has_roi": roi is not None,
                "roi": roi,
                "roi_zoom": roi_zoom and (roi is not None),
                "degradation": {"kind": degradation_kind, "value": float(degradation_value)},
                "method": method,
                "scheme": scheme,
                "metrics": metrics,
                "paired": paired,
                "images": images,
            }

    def compare_curtain(
        self,
        image_id: str = "01189N",
        degradation_kind: str = "t_noise",
        degradation_value: float = 0.10,
        scheme: str = "TS_F",
        roi_zoom: bool = True,
    ) -> dict:
        """Return aligned RAW / A / B / C panels for Story Mode's interactive curtain slider."""
        out = {}
        for m in ("RAW", "A", "B", "C"):
            out[m] = self.infer(
                image_id=image_id,
                degradation_kind=degradation_kind,
                degradation_value=degradation_value,
                method=m,
                scheme=scheme,
                roi_zoom=roi_zoom,
            )
        return out
