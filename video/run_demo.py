"""Entry point for RGB-T Reliability Local Real-Time Inference & Visualization System.

Usage (from the video/ directory):
  1. Interactive local GPU demo (default):
     python run_demo.py
  2. Automated end-to-end live GPU walkthrough:
     python run_demo.py --preload --autoplay
  3. Standalone research overview animation:
     python run_demo.py --preload --animation
"""
from __future__ import annotations

import argparse
from backend.server import run_server


def main() -> None:
    parser = argparse.ArgumentParser(description="启动 RGB-T 模态退化与预测可靠性本地实时推理与演示系统")
    parser.add_argument("--host", default="127.0.0.1", help="监听地址（默认 127.0.0.1）")
    parser.add_argument("--port", type=int, default=8765, help="监听端口（默认 8765）")
    parser.add_argument("--preload", action="store_true", help="启动时立即加载本地 GPU 模型")
    parser.add_argument("--autoplay", action="store_true", help="打开实时推理系统后自动按章节执行端到端演示")
    parser.add_argument("--animation", action="store_true", help="启动后直接打开独立概览动画页面")
    parser.add_argument("--no-browser", action="store_true", help="启动后不自动打开浏览器")
    args = parser.parse_args()
    run_server(
        host=args.host,
        port=args.port,
        preload=args.preload,
        autoplay=args.autoplay,
        open_animation=args.animation,
        open_browser=not args.no_browser,
    )


if __name__ == "__main__":
    main()
