import subprocess

w, h = 2064, 762

with open('public/assets/logo.raw', 'rb') as f:
    raw = f.read()

# We want an RGBA output
rgba = bytearray(w * h * 4)

# Polygon for the front face of N:
# Let's define the polygon vertices approximately:
# (x, y):
# 1. Top of left stem / top curve: (680, 115)
# 2. Arch over to diagonal top: (960, 210)
# 3. Inner diagonal valley: (790, 415)
# 4. Bottom fold: (1080, 615)
# 5. Bottom edge to bottom left: (420, 615)
# 6. Slanted left edge up: (680, 115)

def point_in_poly(x, y, poly):
    n = len(poly)
    inside = False
    p1x, p1y = poly[0]
    for i in range(n + 1):
        p2x, p2y = poly[i % n]
        if y > min(p1y, p2y):
            if y <= max(p1y, p2y):
                if x <= max(p1x, p2x):
                    if p1y != p2y:
                        xints = (y - p1y) * (p2x - p1x) / (p2y - p1y) + p1x
                    if p1x == p2x or x <= xints:
                        inside = not inside
        p1x, p1y = p2x, p2y
    return inside

poly_front_stem = [
    (670, 115),
    (960, 210),
    (1150, 615),
    (410, 615)
]

for y in range(h):
    for x in range(w):
        idx3 = (y * w + x) * 3
        idx4 = (y * w + x) * 4
        r, g, b = raw[idx3], raw[idx3+1], raw[idx3+2]
        
        # Check if background
        # Background is near pure white:
        diff = 255 - min(r, min(g, b))
        sat = max(r, max(g, b)) - min(r, min(g, b))
        
        is_orange = (r > 160 and b < 140 and (r - b) > 30)
        is_grey_shaded = (diff > 12)
        in_poly = point_in_poly(x, y, poly_front_stem) and diff > 1 # even 1 unit difference from 255
        
        if is_orange or is_grey_shaded or in_poly:
            alpha = 255
        else:
            alpha = 0
            
        rgba[idx4] = r
        rgba[idx4+1] = g
        rgba[idx4+2] = b
        rgba[idx4+3] = alpha

with open('public/assets/logo_clean.rgba', 'wb') as f:
    f.write(rgba)

print('Saved clean RGBA, converting to PNG...')
subprocess.run(['convert', '-size', f'{w}x{h}', '-depth', '8', 'rgba:public/assets/logo_clean.rgba', '-trim', '+repage', 'public/assets/nexttech_logo_clean.png'])
subprocess.run(['convert', '-size', '1650x550', 'xc:#0B1F3A', 'public/assets/nexttech_logo_clean.png', '-geometry', '+20+20', '-composite', 'public/assets/clean_dark_preview.png'])
print('Done!')
