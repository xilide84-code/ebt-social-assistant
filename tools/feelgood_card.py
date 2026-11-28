#!/usr/bin/env python3
"""Feel-good (viral style) social card.

One warm close-up photo + one big centered white sentence over a soft dark
bottom gradient. No logo, no site name, no decoration. Optional tiny credit.

Outputs <prefix>-feed.jpg (1080x1350), <prefix>-square.jpg (1080x1080),
<prefix>-story.jpg (1080x1920: top 180px safe, text block kept above the
bottom ~300px so the bottom-left link-sticker zone stays clean).

Usage:
  python3 feelgood_card.py PHOTO "Sentence text." OUT_PREFIX \
      [--credit CBC] [--focus 0.55,0.40] [--precrop x0,y0,x1,y1] \
      [--font PATH] [--story-mode auto|cover|fit] [--zip]

--focus   point (0-1 of width,height) the crop is centred on (faces).
--precrop crop the source first, e.g. to cut a watermark off an edge.
--story-mode  'fit' puts the full-width photo at the top of the Story over a
          blurred copy of itself (good for square/landscape sources);
          'auto' picks fit when the source is much wider than 9:16.
"""
import argparse, os, zipfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT_DIR = "/usr/share/fonts/truetype/sand-box/google"
DEFAULT_FONT = f"{FONT_DIR}/Barlow Semi Condensed/BarlowSemiCondensed-SemiBold.ttf"
CREDIT_FONT = f"{FONT_DIR}/Barlow Semi Condensed/BarlowSemiCondensed-Medium.ttf"

# name: (W, H, text_bottom_margin, max_lines, max_font, min_font, side_margin)
FORMATS = {
    "feed":   (1080, 1350, 72, 5, 68, 40, 80),
    "square": (1080, 1080, 56, 5, 60, 34, 80),
    "story":  (1080, 1920, 330, 6, 76, 44, 80),
}


def cover(img, W, H, fx, fy):
    sw, sh = img.size
    s = max(W / sw, H / sh)
    nw, nh = round(sw * s), round(sh * s)
    img = img.resize((nw, nh), Image.LANCZOS)
    x = min(max(round(fx * nw - W / 2), 0), nw - W)
    y = min(max(round(fy * nh - H / 2), 0), nh - H)
    return img.crop((x, y, x + W, y + H))


def story_fit(img, W, H, fx, fy):
    """Full-width photo at top over a blurred, darkened copy."""
    bg = cover(img, W, H, fx, fy).filter(ImageFilter.GaussianBlur(40))
    bg = Image.blend(bg, Image.new("RGB", bg.size, (0, 0, 0)), 0.35)
    ph = round(H * 0.70)              # photo zone height
    photo = cover(img, W, ph, fx, fy)
    # feather bottom edge of the photo into the blurred background
    mask = Image.new("L", (W, ph), 255)
    md = ImageDraw.Draw(mask)
    fade = 260
    for i in range(fade):
        md.line([(0, ph - fade + i), (W, ph - fade + i)], fill=round(255 * (1 - i / fade)))
    bg.paste(photo, (0, 0), mask)
    return bg


def text_w(draw, s, font):
    return draw.textlength(s, font=font)


def wrap_greedy(draw, words, font, maxw):
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if text_w(draw, t, font) <= maxw or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur:
        lines.append(cur)
    return lines


def wrap_balanced(draw, words, font, maxw):
    """Same line count as greedy, but with lines as even as possible."""
    n = len(wrap_greedy(draw, words, font, maxw))
    lo, hi = 1, int(maxw)
    while lo < hi:
        mid = (lo + hi) // 2
        if len(wrap_greedy(draw, words, font, mid)) <= n and \
           max(text_w(draw, l, font) for l in wrap_greedy(draw, words, font, mid)) <= mid:
            hi = mid
        else:
            lo = mid + 1
    return wrap_greedy(draw, words, font, lo)


def fit_text(draw, text, font_path, maxw, max_lines, max_size, min_size):
    words = text.split()
    for size in range(max_size, min_size - 1, -2):
        f = ImageFont.truetype(font_path, size)
        lines = wrap_greedy(draw, words, f, maxw)
        if len(lines) <= max_lines:
            return f, size, wrap_balanced(draw, words, f, maxw)
    f = ImageFont.truetype(font_path, min_size)
    return f, min_size, wrap_balanced(draw, words, f, maxw)


def bottom_gradient(W, H, top, strength=225):
    """Alpha ramp from transparent at `top` to `strength` at the bottom."""
    g = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(g)
    span = max(H - top, 1)
    for y in range(top, H):
        t = (y - top) / span
        d.line([(0, y), (W, y)], fill=round(strength * min(1, t ** 1.4 * 1.25)))
    return g


def render(photo, text, fmt, font_path, credit, fx, fy, story_mode):
    W, H, bottom, max_lines, max_size, min_size, side = FORMATS[fmt]
    if fmt == "story":
        mode = story_mode
        if mode == "auto":
            mode = "fit" if photo.width / photo.height > 0.75 else "cover"
        base = story_fit(photo, W, H, fx, fy) if mode == "fit" else cover(photo, W, H, fx, fy)
    else:
        base = cover(photo, W, H, fx, fy)
    base = base.convert("RGBA")

    scratch = ImageDraw.Draw(base)
    font, size, lines = fit_text(scratch, text, font_path, W - 2 * side,
                                 max_lines, max_size, min_size)
    lh = round(size * 1.12)
    block_h = lh * len(lines)
    y0 = H - bottom - block_h

    # soft dark gradient behind the text (starts well above the block)
    grad_top = max(0, y0 - round(block_h * 0.9) - 120)
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    shade.putalpha(bottom_gradient(W, H, grad_top))
    base = Image.alpha_composite(base, shade)

    # text with a soft drop shadow
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    txt = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(txt)
    for i, line in enumerate(lines):
        lw = text_w(td, line, font)
        x = (W - lw) / 2
        y = y0 + i * lh
        sd.text((x + 2, y + 4), line, font=font, fill=(0, 0, 0, 200))
        td.text((x, y), line, font=font, fill=(255, 255, 255, 255))
    shadow = shadow.filter(ImageFilter.GaussianBlur(max(3, size // 12)))
    base = Image.alpha_composite(base, shadow)
    base = Image.alpha_composite(base, txt)

    if credit:
        cf = ImageFont.truetype(CREDIT_FONT, 20 if fmt != "story" else 22)
        cd = ImageDraw.Draw(base)
        cw = cd.textlength(credit, font=cf)
        if fmt == "story":   # right side, above the sticker/UI zone
            pos = (W - cw - 36, H - 250)
        else:                # tiny, bottom-right corner
            pos = (W - cw - 22, H - 34)
        cd.text(pos, credit, font=cf, fill=(255, 255, 255, 170))
    return base.convert("RGB"), size, lines


def smart_quotes(t):
    """Typographic apostrophes/quotes (she’ll, “...”)."""
    out, dq = [], True
    for i, ch in enumerate(t):
        if ch == "'":
            prev = t[i - 1] if i else " "
            out.append("\u2018" if prev in " (\u201c" else "\u2019")
        elif ch == '"':
            out.append("\u201c" if dq else "\u201d"); dq = not dq
        else:
            out.append(ch)
    return "".join(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("photo"); ap.add_argument("text"); ap.add_argument("prefix")
    ap.add_argument("--credit", default="")
    ap.add_argument("--focus", default="0.5,0.4")
    ap.add_argument("--precrop", default="")
    ap.add_argument("--font", default=DEFAULT_FONT)
    ap.add_argument("--story-mode", default="auto", choices=["auto", "cover", "fit"])
    ap.add_argument("--formats", default="feed,square,story")
    ap.add_argument("--zip", action="store_true")
    a = ap.parse_args()

    a.text = smart_quotes(a.text)
    img = Image.open(a.photo).convert("RGB")
    if a.precrop:
        img = img.crop(tuple(int(v) for v in a.precrop.split(",")))
    fx, fy = (float(v) for v in a.focus.split(","))
    os.makedirs(os.path.dirname(os.path.abspath(a.prefix)), exist_ok=True)
    outs = []
    for fmt in a.formats.split(","):
        out, size, lines = render(img, a.text, fmt, a.font, a.credit, fx, fy, a.story_mode)
        path = f"{a.prefix}-{fmt}.jpg"
        out.save(path, quality=92, optimize=True)
        outs.append(path)
        print(f"{path}  {out.size}  font {size}px  {len(lines)} lines")
        for l in lines:
            print("   ", l)
    if a.zip:
        zp = f"{a.prefix}-images.zip"
        with zipfile.ZipFile(zp, "w") as z:
            for p in outs:
                z.write(p, os.path.basename(p))
        print(zp)


if __name__ == "__main__":
    main()
