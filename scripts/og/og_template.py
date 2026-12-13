#!/usr/bin/env python3
"""TarsOnlineCafe OG / cover template (paper system).

Usage:
  python og_template.py --title "Post title" --kicker "Case study" --date "Dec 2026" \
      [--plate plate.png] [--side left|right] [--out out/my-post]
Writes <out>-og.png (1200x630, canonical og:image), <out>-og.jpg, <out>-cover.png (1600x900),
plus .webp and .avif for each. Without --plate it renders a flat oat field with a packaging
panel holding the brand mark.
"""
import argparse, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = {w: os.path.join(HERE, "fonts", f"Inter-{w}.ttf") for w in ("Regular", "Medium", "SemiBold")}
MARK = os.path.join(HERE, "tars-mark-cream.png")
CREAM, OAT, PACK, MIST = (255, 254, 242), (246, 245, 232), (231, 225, 212), (243, 241, 232)
INK, ASH, HAIR, AMBER = (33, 32, 28), (99, 99, 94), (214, 213, 204), (148, 92, 38)
CAP = np.array([255, 254, 242])  # highlight ceiling: never pure #ffffff


def font(w, s): return ImageFont.truetype(FONT[w], s)


def finish(img):
    """Clamp highlights to Apothecary Cream and guarantee no blue-dominant pixels."""
    a = np.asarray(img.convert("RGB")).astype(np.int16)
    a = np.minimum(a, CAP)
    r = a[..., 0]; b = a[..., 2]
    a[..., 2] = np.where(b > r, r, b)  # no pixel where blue beats red
    return Image.fromarray(a.astype(np.uint8), "RGB")


def cover_fit(im, W, H, anchor=(0.5, 0.5)):
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - W) * anchor[0]); y = int((im.height - H) * anchor[1])
    return im.crop((x, y, x + W, y + H))


def wrap(draw, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= maxw or not cur: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines


def fit_title(draw, text, maxw, maxh, smax, smin, max_lines=4):
    for s in range(smax, smin - 1, -2):
        f = font("Medium", s); lines = wrap(draw, text, f, maxw); lh = round(s * 1.2)
        if len(lines) <= max_lines and lh * len(lines) <= maxh and all(draw.textlength(l, font=f) <= maxw for l in lines):
            return f, lines, lh
    f = font("Medium", smin); lines = wrap(draw, text, f, maxw)[:max_lines]; lines[-1] = lines[-1].rstrip(".,;: ") + "…"
    return f, lines, round(smin * 1.2)


def mark(h):
    m = Image.open(MARK).convert("RGBA"); return m.resize((round(m.width * h / m.height), h), Image.LANCZOS)


PANEL_MARK_H = 88  # brand mark height in the panel top row, at 1200 wide (asked: at least 40-56; sized up for thumbnail legibility)


def render(title, kicker, date, plate=None, side="left", W=1200, H=630):
    k = W / 1200
    if plate:
        img = cover_fit(Image.open(plate).convert("RGB"), W, H)
    else:
        img = Image.new("RGB", (W, H), OAT)
    d = ImageDraw.Draw(img)
    m = round(28 * k)  # outer hairline frame inset
    pw = round(W * 0.50)
    px = round(56 * k) if side == "left" else W - pw - round(56 * k)
    py = round(64 * k); ph = H - 2 * py
    if not plate:  # packaging field opposite the panel, holding the mark
        fx0 = px + pw + round(40 * k) if side == "left" else round(56 * k)
        fx1 = W - round(56 * k) if side == "left" else px - round(40 * k)
        d.rectangle([fx0, py, fx1, py + ph], fill=PACK, outline=INK, width=1)
        mk = mark(round(ph * 0.62)); img.paste(mk, ((fx0 + fx1 - mk.width) // 2, py + (ph - mk.height) // 2), mk)
    d.rectangle([px, py, px + pw, py + ph], fill=CREAM, outline=INK, width=1)
    pad = round(36 * k); x0 = px + pad; maxw = pw - 2 * pad
    # header row: brand mark (lockup, top-left) and kicker (amber square + label, top-right)
    mkh = round(PANEL_MARK_H * k)
    fk = font("Medium", round(17 * k)); sq = round(9 * k)
    if plate:  # lockup mark top-left; kicker top-right
        mk = mark(mkh); img.paste(mk, (x0, py + pad - round(6 * k)), mk)
        kw = d.textlength(kicker, font=fk)
        kx = px + pw - pad - kw
        ky = py + pad + mk.height // 2 - round(11 * k)
        d.text((kx, ky), kicker, font=fk, fill=AMBER)
        d.rectangle([kx - sq - round(10 * k), ky + round(5 * k), kx - round(10 * k), ky + round(5 * k) + sq], fill=AMBER)
    else:  # the large mark already sits in the packaging field: no second mark in the text panel
        ky = py + pad + mkh // 2 - round(11 * k)
        d.rectangle([x0, ky + round(5 * k), x0 + sq, ky + round(5 * k) + sq], fill=AMBER)
        d.text((x0 + sq + round(10 * k), ky), kicker, font=fk, fill=AMBER)
    # footer
    ff = font("Regular", round(17 * k)); fy = py + ph - pad - round(17 * k)
    hy = fy - round(18 * k)
    d.line([x0, hy, px + pw - pad, hy], fill=HAIR, width=1)
    d.text((x0, fy - round(2 * k)), date, font=ff, fill=ASH)
    d.text((px + pw - pad, fy - round(2 * k)), "tarsonlinecafe.work", font=ff, fill=ASH, anchor="ra")
    # title block, vertically centred between header and footer
    ty_top = py + pad + mkh + round(20 * k); ty_bot = hy - round(24 * k)
    f, lines, lh = fit_title(d, title, maxw, ty_bot - ty_top, round(54 * k), round(30 * k))
    ty0 = ty_top + max(0, (ty_bot - ty_top - lh * len(lines)) // 2)
    for i, l in enumerate(lines):
        d.text((x0, ty0 + i * lh), l, font=f, fill=INK)
    # outer frame last so it sits on top of the plate
    d.rectangle([m, m, W - 1 - m, H - 1 - m], outline=INK, width=1)
    return finish(img)


def export(img, base, jpg=False):
    os.makedirs(os.path.dirname(base) or ".", exist_ok=True)
    img = Image.frombytes("RGB", img.size, img.tobytes())  # drop any metadata
    img.save(base + ".png", optimize=True)
    img.save(base + ".webp", quality=82, method=6)
    img.save(base + ".avif", quality=58)
    if jpg:
        q = 88
        while True:
            img.save(base + ".jpg", quality=q, optimize=True, progressive=True)
            if os.path.getsize(base + ".jpg") < 300_000 or q <= 60: break
            q -= 4


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--title", required=True); ap.add_argument("--kicker", default="Blog")
    ap.add_argument("--date", default=""); ap.add_argument("--plate"); ap.add_argument("--side", default="left")
    ap.add_argument("--out", default="out/post")
    a = ap.parse_args()
    export(render(a.title, a.kicker, a.date, a.plate, a.side), a.out + "-og", jpg=True)
    export(render(a.title, a.kicker, a.date, a.plate, a.side, 1600, 900), a.out + "-cover")
    print("wrote", a.out + "-og.{png,jpg,webp,avif}", a.out + "-cover.{png,webp,avif}")
