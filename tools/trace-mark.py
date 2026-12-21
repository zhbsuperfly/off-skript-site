# Regenerates src/mark-path.js input from the mark PNG. Needs: pip install pillow numpy potracer
# Usage: python3 tools/trace-mark.py brand-source/mark-milk.png /tmp/mark.json  (then rebuild mark-path.js; drop the full-frame subpath)
"""Trace the os mark's silhouette (alpha > 128) into SVG subpaths in image pixel space (976 x 680)."""
import sys, json
import numpy as np
from PIL import Image
import potrace

src, out = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert("RGBA"))[:, :, 3]
bm = potrace.Bitmap(a > 128)
plist = bm.trace(turdsize=40, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.3)

f = lambda v: f"{v:.1f}"
subs = []
for curve in plist:
    s = curve.start_point
    d = f"M{f(s.x)} {f(s.y)}"
    for seg in curve.segments:
        if seg.is_corner:
            d += f"L{f(seg.c.x)} {f(seg.c.y)}L{f(seg.end_point.x)} {f(seg.end_point.y)}"
        else:
            d += f"C{f(seg.c1.x)} {f(seg.c1.y)} {f(seg.c2.x)} {f(seg.c2.y)} {f(seg.end_point.x)} {f(seg.end_point.y)}"
    subs.append(d + "Z")
json.dump({"w": a.shape[1], "h": a.shape[0], "subpaths": subs}, open(out, "w"))
print(len(subs), "subpaths;", [len(s) for s in subs])
