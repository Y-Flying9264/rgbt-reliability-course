"""Fast NumPy + Pillow image rendering helpers (no matplotlib overhead)."""
from __future__ import annotations

import base64
import io
import numpy as np
from PIL import Image, ImageDraw

from .config import REPORT_PALETTE


# 256-step Viridis colormap LUT (exact RGB anchors interpolated to 256 levels)
_VIRIDIS_ANCHORS = np.array([
    [68, 1, 84],
    [72, 40, 120],
    [62, 74, 137],
    [49, 104, 142],
    [38, 130, 142],
    [31, 158, 137],
    [53, 183, 121],
    [109, 205, 89],
    [180, 222, 44],
    [253, 231, 37],
], dtype=np.float32)


def _build_viridis_lut() -> np.ndarray:
    x_src = np.linspace(0.0, 1.0, len(_VIRIDIS_ANCHORS))
    x_dst = np.linspace(0.0, 1.0, 256)
    lut = np.stack([np.interp(x_dst, x_src, _VIRIDIS_ANCHORS[:, c]) for c in range(3)], axis=1)
    return np.clip(np.round(lut), 0, 255).astype(np.uint8)


VIRIDIS_LUT = _build_viridis_lut()


def to_data_url(rgb_u8: np.ndarray, roi: list[int] | None = None, draw_roi_box: bool = False) -> str:
    """Encode an HxWx3 uint8 RGB array as a PNG data URL."""
    img = Image.fromarray(np.ascontiguousarray(rgb_u8, dtype=np.uint8), mode="RGB")
    if draw_roi_box and roi is not None:
        x0, y0, x1, y1 = [int(v) for v in roi]
        draw = ImageDraw.Draw(img)
        for off in range(3):
            draw.rectangle([x0 - off, y0 - off, x1 + off, y1 + off], outline=(34, 211, 238))
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=False)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return "data:image/png;base64," + b64


def crop_roi(arr: np.ndarray, roi: list[int] | None) -> np.ndarray:
    if roi is None:
        return arr
    x0, y0, x1, y1 = [int(v) for v in roi]
    h, w = arr.shape[:2]
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(w, x1), min(h, y1)
    return arr[y0:y1, x0:x1]


def colorize_mask(mask: np.ndarray, palette: np.ndarray | None = None) -> np.ndarray:
    pal = np.asarray(REPORT_PALETTE if palette is None else palette, dtype=np.uint8)
    out = np.full(mask.shape + (3,), 64, dtype=np.uint8)
    valid = (mask >= 0) & (mask < len(pal))
    out[valid] = pal[mask[valid]]
    return out


def render_thermal_rgb(thermal: np.ndarray) -> np.ndarray:
    if thermal.ndim == 3:
        gray = thermal[..., 0]
    else:
        gray = thermal
    u8 = np.clip(np.round(gray), 0, 255).astype(np.uint8)
    return np.repeat(u8[..., None], 3, axis=2)


def render_msp_heatmap(msp: np.ndarray) -> np.ndarray:
    idx = np.clip(np.round(np.asarray(msp, dtype=np.float32) * 255.0), 0, 255).astype(np.int32)
    return VIRIDIS_LUT[idx]


def render_error_map(pred: np.ndarray, label: np.ndarray) -> np.ndarray:
    valid = (label >= 0) & (label < 9)
    err = valid & (pred != label)
    out = np.zeros(label.shape + (3,), dtype=np.uint8)
    out[err] = [239, 68, 68]
    out[~valid] = [96, 96, 96]
    return out


def render_transition_map(label: np.ndarray, ref_pred: np.ndarray, cand_pred: np.ndarray) -> np.ndarray:
    """Matches Fig 8.6 color scheme: green=target fix, red=target break, orange=new BG FP, blue=fixed BG FP, gray=both wrong."""
    valid = (label >= 0) & (label < 9)
    fg = valid & (label > 0)
    bg = valid & (label == 0)
    ref_ok = ref_pred == label
    cand_ok = cand_pred == label

    out = np.zeros(label.shape + (3,), dtype=np.uint8)
    out[fg & (~ref_ok) & (~cand_ok)] = [190, 196, 204]  # persistent target error
    out[bg & ref_ok & (~cand_ok)] = [245, 158, 11]      # new background FP (orange)
    out[bg & (~ref_ok) & cand_ok] = [59, 130, 246]      # fixed background FP (blue)
    out[fg & ref_ok & (~cand_ok)] = [239, 68, 68]       # target broken (red)
    out[fg & (~ref_ok) & cand_ok] = [34, 197, 94]       # target fixed (green)
    return out
