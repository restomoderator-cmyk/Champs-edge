#!/usr/bin/env python3
"""Анимация PixelLab: POST /animate-with-text-v3 (первый и последний кадр, текст движения).
    anim_request.py <имя> <первый.png> <последний.png> "<движение>" <кадров>"""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pixellab_requests as P
name, a, b, action, n = sys.argv[1:6]
body = {"first_frame": {"type": "base64", "base64": P.b64(a), "format": "png"},
        "last_frame": {"type": "base64", "base64": P.b64(b), "format": "png"},
        "action": action, "frame_count": int(n), "no_background": True}
json.dump({"endpoint": "/animate-with-text-v3", "first_frame_file": a, "last_frame_file": b, "action": action,
           "frame_count": int(n), "no_background": True}, open(name + ".request.json", "w"), ensure_ascii=False, indent=1)
P.run(name, "/animate-with-text-v3", body)
