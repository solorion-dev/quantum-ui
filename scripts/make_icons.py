"""Render the Solorion Horizon Disc mark to PNG app icons (no SVG renderer needed)."""
from PIL import Image, ImageDraw

BG = (20, 20, 20, 255)
FG = (252, 251, 247, 255)

def quad(p0, p1, p2, n=40):
    return [((1-t)**2*p0[0] + 2*(1-t)*t*p1[0] + t*t*p2[0],
             (1-t)**2*p0[1] + 2*(1-t)*t*p1[1] + t*t*p2[1]) for t in [i/n for i in range(n+1)]]

def star(cx, cy, ry, rx, k):
    pts = []
    pts += quad((cx, cy-ry), (cx+k, cy-k), (cx+rx, cy))
    pts += quad((cx+rx, cy), (cx+k, cy+k), (cx, cy+ry))
    pts += quad((cx, cy+ry), (cx-k, cy+k), (cx-rx, cy))
    pts += quad((cx-rx, cy), (cx-k, cy-k), (cx, cy-ry))
    return pts

def render(size, disc_ratio=0.34, rounded=True, out='icon.png'):
    S = size * 4
    u = S / 100
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, S-1, S-1], radius=int(22*u), fill=BG)
    else:
        d.rectangle([0, 0, S, S], fill=BG)
    r = disc_ratio * 100
    # disc
    disc = Image.new('L', (S, S), 0)
    dd = ImageDraw.Draw(disc)
    dd.ellipse([(50-r)*u, (50-r)*u, (50+r)*u, (50+r)*u], fill=255)
    scale = r / 34
    band_top = 50 + 3*scale; band_h = 7*scale
    dd.rectangle([0, band_top*u, S, (band_top+band_h)*u], fill=0)
    cy = band_top + band_h/2
    dd.polygon([(x*u, y*u) for x, y in star(50, cy, 20.5*scale, 16*scale, 2.2*scale)], fill=0)
    fg = Image.new('RGBA', (S, S), FG)
    img.paste(fg, (0, 0), disc)
    img = img.resize((size, size), Image.LANCZOS)
    img.save(out)

render(192, out='public/icons/icon-192.png')
render(512, out='public/icons/icon-512.png')
render(512, disc_ratio=0.27, rounded=False, out='public/icons/icon-maskable-512.png')
render(180, rounded=False, out='public/icons/apple-touch-icon.png')
print('icons written')
