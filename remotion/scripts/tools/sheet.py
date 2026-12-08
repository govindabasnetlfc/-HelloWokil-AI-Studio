import sys, os
from PIL import Image, ImageDraw
src, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 6
files = sorted(f for f in os.listdir(src) if f.endswith('.png') and f.startswith('f'))
if len(sys.argv) > 4:
    keep = set(sys.argv[4].split(','))
    files = [f for f in files if str(int(f[1:5])) in keep]
tw = 270; th = 480
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * (th + 22)), 'white')
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(os.path.join(src, f)).convert('RGB').resize((tw, th))
    x, y = (i % cols) * tw, (i // cols) * (th + 22)
    sheet.paste(im, (x, y + 22))
    d.text((x + 4, y + 4), f[1:5], fill='black')
sheet.save(out)
print(out, sheet.size)
