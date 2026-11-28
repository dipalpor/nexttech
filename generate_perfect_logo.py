import subprocess

w, h = 2064, 762

with open('public/assets/logo.raw', 'rb') as f:
    raw = f.read()

rgba = bytearray(w * h * 4)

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

# Exact front facet of the left stem
poly_front_stem = [
    (410, 618),
    (670, 118),
    (750, 118),
    (730, 360),
    (665, 618)
]

# Top curve bridge
poly_top_bridge = [
    (670, 118),
    (960, 118),
    (1015, 240),
    (740, 200)
]

for y in range(h):
    for x in range(w):
        idx3 = (y * w + x) * 3
        idx4 = (y * w + x) * 4
        r, g, b = raw[idx3], raw[idx3+1], raw[idx3+2]
        
        diff = 255 - min(r, min(g, b))
        sat = max(r, max(g, b)) - min(r, min(g, b))
        
        is_orange = (r > 150 and (r - b) > 18)
        is_grey_shaded = (diff > 8)
        
        in_stem = point_in_poly(x, y, poly_front_stem)
        in_top = point_in_poly(x, y, poly_top_bridge)
        
        if in_stem:
            alpha = 255
            # Beautiful smooth metallic silver gradient
            t = max(0.0, min(1.0, (y - 118) / 500.0))
            # top is 250, bottom is 226
            val = int(250 - t * 24)
            r, g, b = val, val + 1, val + 3
        elif in_top:
            alpha = 255
            if r > 245 and g > 245 and b > 245:
                r, g, b = 245, 247, 250
        elif is_orange or is_grey_shaded:
            alpha = 255
        else:
            alpha = 0
            
        rgba[idx4] = r
        rgba[idx4+1] = g
        rgba[idx4+2] = b
        rgba[idx4+3] = alpha

with open('public/assets/logo_perfect.rgba', 'wb') as f:
    f.write(rgba)

subprocess.run(['convert', '-size', f'{w}x{h}', '-depth', '8', 'rgba:public/assets/logo_perfect.rgba', '-trim', '+repage', 'public/assets/nexttech_logo_perfect.png'])
subprocess.run(['convert', '-size', '1650x550', 'xc:#0B1F3A', 'public/assets/nexttech_logo_perfect.png', '-geometry', '+20+20', '-composite', 'public/assets/perfect_dark_preview.png'])
subprocess.run(['cp', 'public/assets/nexttech_logo_perfect.png', 'public/assets/nexttech_logo.png'])
print('Perfect Logo Generated!')
