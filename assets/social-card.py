"""Render assets/social-card.png (1280x640) from assets/logo.png.

Usage:  python3 assets/social-card.py
Needs:  pillow. Fonts are fetched on first run into a temp dir.

The layout is measured, not hard-coded: every string is shrunk until it fits
its column and the script asserts that nothing crosses into the other column,
so re-running after a copy change cannot silently produce an overlap.
"""
import glob
import os
import tempfile
import urllib.request

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = os.path.join(HERE, "logo.png")
OUT = os.path.join(HERE, "social-card.png")

W, H = 1280, 640
BG = (11, 15, 25)
BORDER = (34, 48, 74)
TEXT = (230, 236, 247)
MUTED = (148, 163, 184)
PRIMARY = (249, 115, 22)
ACCENT = (56, 189, 248)

FONT_URLS = {
    "grotesk": "https://raw.githubusercontent.com/google/fonts/main/ofl/spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf",
    "mono": "https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/ttf/JetBrainsMono-Regular.ttf",
    "monobold": "https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/ttf/JetBrainsMono-Bold.ttf",
}


def fonts():
    cache = os.environ.get("FOX_FONT_DIR") or os.path.join(tempfile.gettempdir(), "fox-card-fonts")
    os.makedirs(cache, exist_ok=True)
    paths = {}
    for name, url in FONT_URLS.items():
        path = os.path.join(cache, name + ".ttf")
        if not os.path.exists(path):
            urllib.request.urlretrieve(url, path)
        paths[name] = path
    return paths


F = fonts()


def sg(size, wght=700):
    f = ImageFont.truetype(F["grotesk"], size)
    try:
        f.set_variation_by_axes([wght])
    except Exception:
        pass
    return f


def fit(d, text, kind, size, max_w, wght=None):
    """Largest size <= size whose rendered text fits max_w."""
    while size > 8:
        f = sg(size, wght) if kind == "grotesk" else ImageFont.truetype(F[kind], size)
        if d.textlength(text, font=f) <= max_w:
            return f, size
        size -= 1
    f = sg(size, wght) if kind == "grotesk" else ImageFont.truetype(F[kind], size)
    return f, size


img = Image.new("RGB", (W, H), BG)

# ember glow, bottom right: a den fire, not a photograph
glow = Image.new("RGB", (W, H), BG)
gd = ImageDraw.Draw(glow)
for i in range(90, 0, -1):
    r = i * 9
    a = int(24 * (1 - i / 90) ** 1.4)
    gd.ellipse(
        [W - 260 - r, H - 90 - r, W - 260 + r, H - 90 + r],
        fill=(BG[0] + a, BG[1] + a // 3, BG[2]),
    )
img = Image.blend(img, glow, 0.55)
d = ImageDraw.Draw(img)
d.rectangle([0, 0, W - 1, H - 1], outline=BORDER, width=2)

L = 84
RIGHT_X = 740
RIGHT_EDGE = W - 84
LEFT_BUDGET = RIGHT_X - L - 40

logo = Image.open(LOGO).convert("RGBA")
lh = 138
logo = logo.resize((int(logo.width * lh / logo.height), lh), Image.LANCZOS)
img.paste(logo, (L, 78), logo)

wm_f, wm_s = fit(d, "FOX", "grotesk", 112, LEFT_BUDGET, wght=700)
d.text((L, 232), "FOX", font=wm_f, fill=TEXT)

tag = "Focus Orchestration & eXecution"
tag_f, tag_s = fit(d, tag, "grotesk", 34, LEFT_BUDGET, wght=500)
d.text((L, 372), tag, font=tag_f, fill=MUTED)

claim = "plain files in Git  \u00b7  MIT  \u00b7  zero install"
claim_f, claim_s = fit(d, claim, "mono", 22, LEFT_BUDGET)
d.text((L, 468), claim, font=claim_f, fill=PRIMARY)

steps = ["propose", "plan", "claim", "checkpoint", "prove", "wrap"]
head_f = ImageFont.truetype(F["monobold"], 18)
head = "ONE LOOP.  EVERY AGENT."
assert d.textlength(head, font=head_f) <= RIGHT_EDGE - RIGHT_X
d.text((RIGHT_X, 246), head, font=head_f, fill=ACCENT)

step_f, _ = fit(d, "checkpoint", "mono", 23, RIGHT_EDGE - RIGHT_X - 30)
for i, s in enumerate(steps):
    y = 292 + i * 42
    d.ellipse([RIGHT_X, y + 9, RIGHT_X + 9, y + 18], fill=PRIMARY)
    d.text((RIGHT_X + 26, y), s, font=step_f, fill=TEXT)
    if i < len(steps) - 1:
        d.line([RIGHT_X + 4, y + 20, RIGHT_X + 4, y + 42], fill=BORDER, width=2)
assert 292 + 5 * 42 + 30 < 552, "loop runs into the footer rule"

d.line([L, 556, RIGHT_EDGE, 556], fill=BORDER, width=2)
url = "sabiniano-technology-public.github.io/FOX-Framework-Public"
url_f, _ = fit(d, url, "mono", 17, 700)
d.text((L, 574), url, font=url_f, fill=MUTED)
right = "v0.1  \u00b7  MIT"
right_f = ImageFont.truetype(F["mono"], 17)
d.text((RIGHT_EDGE - d.textlength(right, font=right_f), 574), right, font=right_f, fill=MUTED)

# measured layout: nothing may cross its column or leave the canvas
assert L + d.textlength("FOX", font=wm_f) < L + LEFT_BUDGET
assert L + d.textlength(tag, font=tag_f) < L + LEFT_BUDGET
assert L + d.textlength(claim, font=claim_f) < L + LEFT_BUDGET
assert L + d.textlength(url, font=url_f) < RIGHT_EDGE - d.textlength(right, font=right_f) - 40
assert RIGHT_X + 26 + d.textlength("checkpoint", font=step_f) <= RIGHT_EDGE

img = img.quantize(colors=64, method=Image.MEDIANCUT, dither=Image.NONE)
img.save(OUT, optimize=True)
print("wrote %s  wordmark=%dpx tagline=%dpx claim=%dpx" % (OUT, wm_s, tag_s, claim_s))
