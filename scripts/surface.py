"""Bake a seamless grayscale tile for chipped stone and unglazed clay (Pillow)."""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw

rng = Random(638)
n = 512
tile = Image.new('L', (n, n), 212)
for frequency, amplitude in [(4, 0.18), (16, 0.1), (64, 0.12), (256, 0.15), (512, 0.2)]:
    span = n // frequency
    layer = Image.new('L', (frequency, frequency))
    layer.putdata([rng.randrange(256) for i in range(frequency**2)])
    padded = Image.new('L', (frequency+4, frequency+4))
    for x in range(-1, 2):
        for y in range(-1, 2):
            padded.paste(layer, (2+x*frequency, 2+y*frequency))
    scaled = padded.resize((n+4*span, n+4*span), Image.Resampling.BICUBIC)
    tile = Image.blend(tile, scaled.crop((2*span, 2*span, n+2*span, n+2*span)), amplitude)

tile = tile.point(lambda x: (x-165)*1.38+212)
draw = ImageDraw.Draw(tile)
for i in range(2400):
    x, y = rng.randrange(1, n-4), rng.randrange(1, n-4)
    r = rng.random() ** 4 * 2.5
    draw.ellipse((x, y+1, x+r, y+r+1), fill=241)
    draw.ellipse((x, y, x+r, y+r), fill=rng.randrange(65, 184))
tile.convert('RGB').save(Path(__file__).resolve().parents[1]/'src/textures/mineral.webp', quality=82)
