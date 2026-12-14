"""Zero-dependency local HTTP server serving both Part 1 Animation and Part 2 Live GPU Demo."""
from __future__ import annotations

from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
import json
import mimetypes
import traceback

from .engine import DemoInferenceEngine


def make_handler(frontend_dir: Path, animation_dir: Path, engine: DemoInferenceEngine):
    frontend_dir = frontend_dir.resolve()
    animation_dir = animation_dir.resolve()

    class DemoRequestHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, format: str, *args) -> None:
            if self.path.startswith("/api/"):
                super().log_message(format, *args)

        def _send_json(self, payload: dict, status: int = 200) -> None:
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _send_file(self, base_dir: Path, file_path: Path) -> None:
            try:
                resolved = file_path.resolve()
                if not resolved.is_relative_to(base_dir) or not resolved.is_file():
                    self.send_error(HTTPStatus.NOT_FOUND, "File not found")
                    return
                ctype, _ = mimetypes.guess_type(str(resolved))
                if resolved.suffix == ".js":
                    ctype = "application/javascript; charset=utf-8"
                elif resolved.suffix == ".css":
                    ctype = "text/css; charset=utf-8"
                elif resolved.suffix == ".html":
                    ctype = "text/html; charset=utf-8"
                elif ctype is None:
                    ctype = "application/octet-stream"
                data = resolved.read_bytes()
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", ctype)
                self.send_header("Content-Length", str(len(data)))
                self.send_header("Cache-Control", "no-cache")
                self.end_headers()
                self.wfile.write(data)
            except Exception as exc:
                self.send_error(HTTPStatus.INTERNAL_SERVER_ERROR, str(exc))

        def do_GET(self) -> None:
            parsed = urlparse(self.path)
            path = parsed.path

            if path == "/api/health":
                self._send_json(engine.status())
                return

            # Part 1 standalone animation routes
            if path == "/animation" or path == "/animation/":
                self._send_file(animation_dir, animation_dir / "index.html")
                return
            if path.startswith("/animation/"):
                rel = path[len("/animation/"):]
                self._send_file(animation_dir, animation_dir / rel)
                return

            # Part 2 live GPU demo routes
            if path == "/" or path == "":
                self._send_file(frontend_dir, frontend_dir / "index.html")
                return
            rel = path.lstrip("/")
            self._send_file(frontend_dir, frontend_dir / rel)

        def do_POST(self) -> None:
            parsed = urlparse(self.path)
            path = parsed.path
            length = int(self.headers.get("Content-Length", "0") or 0)
            raw = self.rfile.read(length) if length > 0 else b"{}"
            try:
                body = json.loads(raw.decode("utf-8"))
            except Exception as exc:
                self._send_json({"error": f"Invalid JSON: {exc}"}, status=400)
                return

            try:
                if path == "/api/infer":
                    res = engine.infer(
                        image_id=str(body.get("image_id", "01189N")),
                        degradation_kind=str(body.get("degradation_kind", "t_noise")),
                        degradation_value=float(body.get("degradation_value", 0.10)),
                        method=str(body.get("method", "B")),
                        scheme=str(body.get("scheme", "TS_F")),
                        roi_zoom=bool(body.get("roi_zoom", False)),
                    )
                    self._send_json(res)
                    return

                if path == "/api/compare":
                    res = engine.compare_curtain(
                        image_id=str(body.get("image_id", "01189N")),
                        degradation_kind=str(body.get("degradation_kind", "t_noise")),
                        degradation_value=float(body.get("degradation_value", 0.10)),
                        scheme=str(body.get("scheme", "TS_F")),
                        roi_zoom=bool(body.get("roi_zoom", True)),
                    )
                    self._send_json(res)
                    return

                if path == "/api/preload":
                    engine.ensure_loaded()
                    self._send_json(engine.status())
                    return

                self._send_json({"error": f"Unknown API endpoint: {path}"}, status=404)
            except Exception as exc:
                traceback.print_exc()
                self._send_json({"error": f"{type(exc).__name__}: {exc}"}, status=500)

    return DemoRequestHandler


def run_server(
    host: str = "127.0.0.1",
    port: int = 8765,
    preload: bool = False,
    autoplay: bool = False,
    open_animation: bool = False,
    open_browser: bool = True,
) -> None:
    video_dir = Path(__file__).resolve().parents[1]
    frontend_dir = video_dir / "frontend"
    animation_dir = video_dir / "animation"
    engine = DemoInferenceEngine()

    status = engine.status()
    print("=" * 70)
    print("  模态退化下的 RGB-T 语义分割与预测可靠性 · 课程视频系统 (v2.0)")
    print("=" * 70)
    print(f"  Course Root : {status['paths']['course_root']}")
    print(f"  Project Root: {status['paths']['project_root'] or '[未检测到]'}")
    print(f"  Dataset Root: {status['paths']['dataset_root'] or '[未检测到]'}")
    print(f"  Checkpoint  : {status['paths']['checkpoint'] or '[未检测到]'}")
    print(f"  Residual NPZ: {status['paths']['residual_bundle'] or '[未检测到]'}")

    if preload and status["ready_to_load"]:
        print("\n[GPU 预热] 正在加载 SwiftFormer-CMX+ 与冻结残差权重...")
        engine.ensure_loaded()
        print(f"[GPU 预热] 加载完成，当前设备：{engine.status()['gpu_name']}")

    handler = make_handler(frontend_dir, animation_dir, engine)
    httpd = ThreadingHTTPServer((host, port), handler)

    base_url = f"http://{host}:{port}"
    anim_url = f"{base_url}/animation/"
    demo_url = f"{base_url}/" + ("?autoplay=1" if autoplay else "")

    print(f"\n  [Part 1 纯动画录制页]  {anim_url}")
    print(f"  [Part 2 实时推理系统]  {demo_url}")
    print("  按 Ctrl+C 退出服务。")
    print("=" * 70)

    if open_browser:
        import webbrowser
        webbrowser.open(anim_url if open_animation else demo_url)

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[退出] 本地演示服务已关闭。")
    finally:
        httpd.server_close()
