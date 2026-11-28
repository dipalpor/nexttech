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

# Left stem polygon (including front face)
# (410, 618) -> (670, 118) -> (770, 118) -> (720, 350) -> (660, 618)
poly_left_stem = [
    (405, 620),
    (670, 115),
    (780, 115),
    (730, 360),
    (670, 620)
]

# Top curve and diagonal bridge
poly_top_bridge = [
    (670, 115),
    (960, 115),
    (1010, 240),
    (750, 200)
]

for y in range(h):
    for x in range(w):
        idx3 = (y * w + x) * 3
        idx4 = (y * w + x) * 4
        r, g, b = raw[idx3], raw[idx3+1], raw[idx3+2]
        
        diff = 255 - min(r, min(g, b))
        is_orange = (r > 160 and b < 140 and (r - b) > 30)
        is_grey_shaded = (diff > 10)
        
        in_stem = point_in_poly(x, y, poly_left_stem)
        in_top = point_in_poly(x, y, poly_top_bridge)
        
        if is_orange or is_grey_shaded or in_stem or in_top:
            alpha = 255
            # If inside the front stem and was pure white due to background leak, soften to crisp white/silver
            if (in_stem or in_top) and r > 250 and g > 250 and b > 250:
                r, g, b = 245, 247, 250
        else:
            alpha = 0
            
        rgba[idx4] = r
        rgba[idx4+1] = g
        rgba[idx4+2] = b
        rgba[idx4+3] = alpha

with open('public/assets/logo_clean_v2.rgba', 'wb') as f:
    f.write(rgba)

subprocess.run(['convert', '-size', f'{w}x{h}', '-depth', '8', 'rgba:public/assets/logo_clean_v2.rgba', '-trim', '+repage', 'public/assets/nexttech_logo_clean.png'])
subprocess.run(['convert', '-size', '1650x550', 'xc:#0B1F3A', 'public/assets/nexttech_logo_clean.png', '-geometry', '+20+20', '-composite', 'public/assets/clean_dark_preview2.png'])
print('V2 Done!')
