"""Transparent logo without the white sticker edge: public/brand/hello-wokil-logo-clear.png.
Only near-white pixels that touch the outside (through white, at most HALO px deep) are cleared, so the
white inside the drawing (face, shirt, scales) stays."""
import numpy as np
from PIL import Image
HALO = 14
im = Image.open("public/brand/hello-wokil-logo.png").convert("RGBA"); a = np.asarray(im).astype(np.float32)
rgb, al = a[..., :3], a[..., 3] / 255
dark = 1 - rgb.min(axis=2) / 255  # how much ink a pixel holds (0 = white)
pad = 2; H, W = al.shape
grow = lambda m: np.logical_or.reduce([np.roll(np.roll(m, y, 0), x, 1) for y in (-1, 0, 1) for x in (-1, 0, 1)])
light = np.pad(dark < 0.42, pad, constant_values=True); out = np.pad(al < 0.5, pad, constant_values=True)
for _ in range(4): out = grow(out)  # the sticker's own thin dark rim
for _ in range(HALO): out = out | (grow(out) & light)  # whitish pixels reachable from outside
word = np.zeros_like(light); word[575:] = True  # the wordmark has no white of its own: clear between the letters too
for _ in range(60): out = out | (grow(out) & light & word)
edge = grow(grow(out))
out = out[pad:-pad, pad:-pad]; edge = edge[pad:-pad, pad:-pad] & ~out
alpha = np.where(out, 0, al)
# the anti-aliased rim: read its alpha back from how much white is mixed in, and give it the ink colour
k = np.clip(dark / 0.92, 0, 1); alpha = np.where(edge, np.minimum(alpha, k), alpha)
# drop specks: islands smaller than 400 px
seen = alpha < 0.12
for y0, x0 in np.argwhere(~seen):
    if seen[y0, x0]: continue
    seen[y0, x0] = True; isle = [(y0, x0)]
    for y, x in isle:
        for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= v < H and 0 <= u < W and not seen[v, u]: seen[v, u] = True; isle.append((v, u))
    if len(isle) < 400:
        for y, x in isle: alpha[y, x] = 0
alpha = np.where(alpha < 0.12, 0, alpha)
rim = edge & (k > 0.02); col = rgb.copy(); kk = np.clip(k, 0.05, 1)[..., None]
col = np.where(rim[..., None], np.clip(255 - (255 - rgb) / kk, 0, 255), col)
res = np.dstack([col, alpha * 255]).round().astype(np.uint8); im2 = Image.fromarray(res, "RGBA"); im2 = im2.crop(im2.getbbox()); im2.save("public/brand/hello-wokil-logo-clear.png"); print(im2.size)

# The same artwork with a thin white edge, so the navy parts can also be read on the dark glass background. Still no box.
import numpy as np
from PIL import ImageFilter
L = Image.open("public/brand/hello-wokil-logo-clear.png").convert("RGBA"); P = 60
c = Image.new("RGBA", (L.width + 2 * P, L.height + 2 * P)); c.paste(L, (P, P)); a = c.split()[3].point(lambda v: 255 if v > 90 else 0)
e = np.clip((np.array(a.filter(ImageFilter.GaussianBlur(9))) / 255 - .055) / .05, 0, 1); W = np.full((*e.shape, 4), 255, np.uint8); W[..., 3] = (e * 255).astype(np.uint8)
Image.alpha_composite(Image.fromarray(W), c).save("public/brand/hello-wokil-logo-light-edge.png", optimize=True)
