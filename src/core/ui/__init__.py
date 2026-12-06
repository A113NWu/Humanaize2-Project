#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
使用者介面模組初始化

這裡刻意「不要」急切導入 GUI（tkinter）。網頁模式與 CLI 模式只會用到
ui.idle / ui.cli 等子模組；若在此 import .ui，任何 `from ui.idle import ...`
都會連帶要求 tkinter，在沒安裝 Tk 的環境直接 ImportError，
導致閒置引擎等背景模組整個啟動失敗（表現為「啟動後一直不思考」）。
"""

__all__ = ["HumanaizeUI"]


def __getattr__(name):
    # PEP 562：只有真正存取 HumanaizeUI 時才加載 GUI
    if name == "HumanaizeUI":
        from .ui import HumanaizeUI
        return HumanaizeUI
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
