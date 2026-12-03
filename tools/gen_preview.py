"""Render the watch face thumbnail (icon.png) from the digit images.

Run after gen_digits.py: python3 tools/gen_preview.py  (needs Pillow)
Mirrors the layout in watchface/index.js, so keep the two in sync.
"""

import json
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets/480x480-amazfit-active-max"
FONT = ROOT / "tools/fonts/Inter-Regular.ttf"

SCREEN = 480
SAMPLE = {"time": "1009", "date": "0212", "hr": "72", "bat": 72, "steps": "8432"}


def metrics():
    src = (ROOT / "watchface/metrics.js").read_text()
    return {k: json.loads(v) for k, v in re.findall(r"export const (\w+) = (.+)", src)}


def digit_row(face, m, key, digits, variants, y, prefix=""):
    widths, spacing, gap = m[f"{key}_WIDTHS"], m[f"{key}_SPACING"], m[f"{key}_PAIR_GAP"]
    digits = [int(c) for c in digits]
    x = (SCREEN - sum(widths[d] for d in digits) - spacing * 3 - gap) // 2
    for i, (d, v) in enumerate(zip(digits, variants)):
        face.alpha_composite(Image.open(ASSETS / f"{key.lower()}/{prefix}{v}{d}.png"), (x, y))
        x += widths[d] + spacing + (gap if i == 1 else 0)


def main():
    m = metrics()
    time_y = SCREEN // 2 - m["TIME_H"] // 2 - 12

    face = Image.new("RGBA", (SCREEN, SCREEN), "black")
    digit_row(face, m, "TIME", SAMPLE["time"], "hhmm", time_y)
    digit_row(face, m, "TIME", SAMPLE["time"], "hhmm", time_y + m["TIME_H"] + 10, "r")
    digit_row(face, m, "DATE", SAMPLE["date"], "ddmm", 76)

    draw = ImageDraw.Draw(face)

    def text(cx, cy, s, size, color):
        draw.text((cx, cy), s, font=ImageFont.truetype(str(FONT), size), fill=color, anchor="mm")

    inset, top, bottom = 10, -30, 30
    box = (inset, inset, SCREEN - inset, SCREEN - inset)
    draw.arc(box, top, bottom, fill="#262626", width=5)
    draw.arc(box, bottom - (bottom - top) * SAMPLE["bat"] / 100, bottom, fill="#d0d0d0", width=5)

    stat_w, stat_gap, stat_y = 110, 20, 340
    stat_x = (SCREEN - stat_w * 2 - stat_gap) / 2
    for i, (value, label) in enumerate(((SAMPLE["hr"], "BPM"), (SAMPLE["steps"], "STEPS"))):
        cx = stat_x + i * (stat_w + stat_gap) + stat_w / 2
        text(cx, stat_y + 18, value, 28, "#d0d0d0")
        text(cx, stat_y + 45, label, 16, "#5a5a5a")

    mask = Image.new("L", face.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, SCREEN - 1, SCREEN - 1), fill=255)
    face.putalpha(mask)
    face.save(ASSETS / "icon.png")
    print(f"wrote {ASSETS / 'icon.png'}")


if __name__ == "__main__":
    main()
