"""Draws the share images, the site icons and the scenes cut from the films.

Run by prepare-assets.mjs: share-images.py <channel dir> <public dir> <content dir>...
"""

import base64
import io
import re
import sys
from pathlib import Path

from PIL import Image
from resvg_py import svg_to_bytes

WIDTH, HEIGHT = 1200, 630
NIGHT, LIGHT, ORANGE, PAPER = "#0b1326", "#ffc54a", "#f0932b", "#fff8ea"
# Centre and radius of the round window in each 1080-wide picture.
COVER_WINDOW = (540, 763, 380)
SQUARE_WINDOW = (540, 500, 480)
LINE_LENGTH = 15

channel, public, *content = (Path(arg) for arg in sys.argv[1:])
media = public / "media"
fonts = [str(path) for path in (channel / "brand/fonts").glob("*.ttf")]


def data_uri(image):
    buffer = io.BytesIO()
    image.save(buffer, "PNG")
    return "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode()


def wrap(title):
    lines = [""]
    for word in title.split():
        joined = f"{lines[-1]} {word}".strip()
        if lines[-1] and len(joined) > LINE_LENGTH:
            lines.append(word)
        else:
            lines[-1] = joined
    return lines


def draw(destination, title, kicker, picture, window):
    x, y, radius = window
    art = Image.open(picture).convert("RGB")
    art = art.crop((x - radius, y - radius, x + radius, y + radius)).resize((520, 520))
    lockup = Image.open(channel / "brand/logo/lockup.png")
    lines = wrap(title)
    size = {1: 132, 2: 100}.get(len(lines), 84)
    middle = 345 - (len(lines) - 1) * size * 0.56
    text = "".join(
        f'<text x="1130" y="{middle + index * size * 1.12 + size * 0.3}" '
        f'font-family="Lalezar" font-size="{size}" fill="{LIGHT}" '
        f'text-anchor="end">{line}</text>'
        for index, line in enumerate(lines)
    )
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{WIDTH}" height="{HEIGHT}">
      <rect width="100%" height="100%" fill="{NIGHT}"/>
      <clipPath id="window"><circle cx="315" cy="315" r="252"/></clipPath>
      <image x="55" y="55" width="520" height="520" clip-path="url(#window)" xlink:href="{data_uri(art)}"/>
      <circle cx="315" cy="315" r="254" fill="none" stroke="{ORANGE}" stroke-width="8"/>
      <image x="870" y="62" width="260" height="80" xlink:href="{data_uri(lockup)}"/>
      {text}
      <text x="1130" y="555" font-family="Tajawal" font-weight="500" font-size="36" fill="{PAPER}" text-anchor="end">{kicker}</text>
    </svg>"""
    png = svg_to_bytes(svg_string=svg, font_files=fonts, skip_system_fonts=True)
    image = Image.open(io.BytesIO(bytes(png))).convert("RGB")
    assert image.size == (WIDTH, HEIGHT)
    if destination.exists():
        raise SystemExit(f"two pages share the address {destination.stem}")
    image.save(destination, "JPEG", quality=86, optimize=True, progressive=True)


def frame(film, number):
    path = channel / "work" / film / "frames" / f"{number:04d}.png"
    return Image.open(path).convert("RGB")


def scene(slug, text):
    """Cuts the frame named in the header to 4:3, in two sizes."""
    found = re.search(
        r'^still: \{ film: "([^"]+)", frame: (\d+), top: (\d+) \}$', text, re.M
    )
    if not found:
        raise SystemExit(f"{slug} has no still")
    top = int(found[3])
    picture = frame(found[1], int(found[2])).crop((0, top, 1080, top + 810))
    for width in (560, 960):
        picture.resize((width, width * 3 // 4), Image.LANCZOS).save(
            media / "scenes" / f"{slug}-{width}.webp", quality=84, method=6
        )


def building():
    near = frame("02-ten-seconds", 20).crop((0, 1000, 1080, 1900))
    near.save(media / "building.webp", quality=84, method=6)
    far = frame("01-fridge", 289).crop((0, 330, 1080, 1710))
    far.resize((860, 1099), Image.LANCZOS).save(
        media / "building-tall.webp", quality=84, method=6
    )


def field(text, name):
    found = re.search(rf'^{name}: "(.+)"$', text, re.M)
    return found and found[1]


def icons():
    profile = Image.open(channel / "brand/logo/profile-1080.png").convert("RGB")
    for name, size in (("logo", 512), ("icon", 192), ("apple-touch-icon", 180)):
        profile.resize((size, size), Image.LANCZOS).save(
            media / f"{name}.png", optimize=True
        )
    profile.save(public / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])


(media / "og").mkdir(parents=True, exist_ok=True)
(media / "scenes").mkdir(exist_ok=True)
icons()
building()
draw(
    media / "social.jpg",
    "كل باب وراه قصّة",
    "قصص لبنانية قصيرة من الخيال",
    channel / "brand/build/behind.png",
    SQUARE_WINDOW,
)
for directory in content:
    for path in sorted(directory.glob("*.md*")):
        text = path.read_text()
        slug, cover = field(text, "slug"), field(text, "cover")
        title = field(text, "title")
        scene(slug or path.stem, text)
        if cover:
            draw(
                media / "og" / f"{slug}.jpg",
                title,
                "قصة لبنانية قصيرة",
                channel / "videos" / cover / "cover.png",
                COVER_WINDOW,
            )
        else:
            draw(
                media / "og" / f"{path.stem}.jpg",
                title,
                "من المدوّنة",
                channel / "brand/build" / f"{field(text, 'art')}.png",
                SQUARE_WINDOW,
            )
