#!/usr/bin/env python3
"""Prepare the header art of one article.

    python3 scripts/header-art.py <slug> <picture> [--crop L,T,R,B] [--tone light|dark]

Writes docs/assets/art/<slug>-1600.avif and docs/assets/art/<slug>-800.avif,
and prints the `tone` to put in the article's `art` entry in
docs/articles/index.json. Needs Pillow 11.3 or newer (`pip install pillow`).

The picture is a scan of a work in the public domain. `--crop` cuts it down to
the part to show, as fractions of the scan from its left, top, right and bottom
edges ("0.1,0.2,0.9,0.8"): leave out the sheet's margins, and pick a strip a
bit more than twice as wide as it is tall, because the header is wide. A crop
may reach past the scan ("-0.9,0.2,1.1,0.8"), which sets a tall picture small
on a wide empty ground. Write it as `--crop=-0.9,…` then.

The strip is turned to gray and stretched so that the paper is white and the
darkest ink is black, so that its ground melts into the page and only the
drawing shows, very faintly (site.css, "Header art"). `tone` says which of the
two is the ground: "light" for a print on paper, "dark" for an aquatint or a
photograph with a dark ground. The page shows the picture as it is in the theme
with the same ground, and inverted in the other one. It is guessed from the average brightness; pass `--tone`
when the guess is wrong, which happens with densely worked prints. A picture
with a lot of ink is then eased toward its ground, so that every header ends
up about as faint as the others. Last, it is softened a little: the page shows
it too faintly for the finest lines to be seen, and they are most of the
weight of the file.
"""

import argparse
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

Image.MAX_IMAGE_PIXELS = None  # museum scans are large

# Width in pixels, and how much each size is softened.
SIZES = ((1600, 0.6), (800, 0.4))
QUALITY = 30
# How far the average brightness may sit from the ground (white for a light
# picture, black for a dark one) before the picture is eased toward it.
INK = 0.36
OUT = Path(__file__).resolve().parent.parent / 'docs' / 'assets' / 'art'


def brightness(picture):
    return picture.resize((1, 1), Image.BOX).getpixel((0, 0)) / 255


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('slug')
    parser.add_argument('picture')
    parser.add_argument('--crop', default='0,0,1,1')
    parser.add_argument('--tone', choices=('light', 'dark'))
    args = parser.parse_args()

    picture = Image.open(args.picture).convert('L')
    left, top, right, bottom = (float(part) for part in args.crop.split(','))
    width, height = picture.size
    # The part of the crop that is inside the scan. A crop may reach past the
    # scan's edges: what is outside is filled with the ground further down.
    inside = (max(left, 0), max(top, 0), min(right, 1), min(bottom, 1))
    picture = picture.crop((round(inside[0] * width), round(inside[1] * height),
                            round(inside[2] * width), round(inside[3] * height)))

    # Paper to white and the darkest ink to black, ignoring stray specks.
    picture = ImageOps.autocontrast(picture, cutoff=(2, 4))

    # A print on light paper is "light"; an aquatint with a dark ground is "dark".
    mean = brightness(picture)
    tone = args.tone or ('light' if mean >= 0.38 else 'dark')

    # Ease a heavily inked picture toward its ground with a gamma curve, which
    # keeps white white and black black.
    ink = 1 - mean if tone == 'light' else mean
    if ink > INK:
        low, high = 0.2, 5.0
        for _ in range(24):
            gamma = (low + high) / 2
            eased = picture.point([round(255 * (level / 255) ** gamma) for level in range(256)])
            if (brightness(eased) < 1 - INK) if tone == 'light' else (brightness(eased) < INK):
                high = gamma
            else:
                low = gamma
        picture = eased

    if inside != (left, top, right, bottom):
        # The sheet has to end without an edge showing against the ground it
        # is set on: clip its paper to the ground (most of the sheet's lighter
        # half to white, or of its darker half to black), then fade its sides.
        levels = sorted(level for level in picture.resize((96, 96)).tobytes()
                        if (level > 127) == (tone == 'light'))
        if tone == 'light':
            paper = levels[len(levels) // 5]
            picture = picture.point([min(255, round(level * 255 / paper)) for level in range(256)])
        else:
            paper = levels[-len(levels) // 5]
            picture = picture.point([max(0, round((level - paper) * 255 / (255 - paper))) for level in range(256)])
        canvas = Image.new('L', (round((right - left) * width), round((bottom - top) * height)),
                           255 if tone == 'light' else 0)
        fade = Image.new('L', picture.size, 0)
        border = round(picture.width * 0.04)
        fade.paste(255, (border, border, picture.width - border, picture.height - border))
        fade = fade.filter(ImageFilter.GaussianBlur(border / 2))
        canvas.paste(picture, (round((inside[0] - left) * width), round((inside[1] - top) * height)), fade)
        picture = canvas

    OUT.mkdir(parents=True, exist_ok=True)
    for target, soften in SIZES:
        sized = picture.resize((target, round(picture.height * target / picture.width)), Image.LANCZOS)
        sized = sized.filter(ImageFilter.GaussianBlur(soften))
        path = OUT / f'{args.slug}-{target}.avif'
        sized.save(path, 'AVIF', quality=QUALITY, speed=4)
        print(f'{path.relative_to(OUT.parent.parent.parent)}  {sized.width}x{sized.height}  {path.stat().st_size / 1024:.0f} kB')
    print(f'tone: {tone} (mean brightness {mean:.2f}, {brightness(picture):.2f} as saved)')


if __name__ == '__main__':
    main()
