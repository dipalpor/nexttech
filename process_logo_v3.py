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

poly_left_stem = [
    (395, 625),
    (670, 115),
    (780, 115),
    (730, 360),
    (670, 625)
]

poly_top_bridge = [
    (670, 115),
    (960, 115),
    (1010, 240),
    (750, 200)
]

poly_right_arm = [
    (1010, 240),
    (1370, 310),
    (1420, 360),
    (1150, 625),
    (1040, 625)
]

for y in range(h):
    for x in range(w):
        idx3 = (y * w + x) * 3
        idx4 = (y * w + x) * 4
        r, g, b = raw[idx3], raw[idx3+1], raw[idx3+2]
        
        diff = 255 - min(r, min(g, b))
        
        # Check orange
        is_orange = (r > 150 and (r - b) > 20)
        # Check speed line tips
        is_speed_tip = (x < 650 and (
            (210 <= y <= 270 and 50 <= x) or
            (305 <= y <= 365 and 10 <= x) or
            (405 <= y <= 465 and 50 <= x)
        ) and (r > 210 and (r - b) > 8))
        
        is_grey_shaded = (diff > 8)
        
        in_stem = point_in_poly(x, y, poly_left_stem)
        in_top = point_in_poly(x, y, poly_top_bridge)
        in_right = point_in_poly(x, y, poly_right_arm)
        
        in_ribbon = in_stem or in_top or in_right
        
        if is_orange or is_speed_tip or is_grey_shaded or in_ribbon:
            alpha = 255
            # Soft metallic fill for pure white spots in ribbon
            if in_ribbon and r > 248 and g > 248 and b > 248:
                r, g, b = 245, 247, 250
        else:
            alpha = 0
            
        rgba[idx4] = r
        rgba[idx4+1] = g
        rgba[idx4+2] = b
        rgba[idx4+3] = alpha

with open('public/assets/logo_clean_v3.rgba', 'wb') as f:
    f.write(rgba)

subprocess.run(['convert', '-size', f'{w}x{h}', '-depth', '8', 'rgba:public/assets/logo_clean_v3.rgba', '-trim', '+repage', 'public/assets/nexttech_logo_clean.png'])
subprocess.run(['convert', '-size', '1650x550', 'xc:#0B1F3A', 'public/assets/nexttech_logo_clean.png', '-geometry', '+20+20', '-composite', 'public/assets/clean_dark_preview3.png'])
# Also save as final transparent logo asset
subprocess.run(['cp', 'public/assets/nexttech_logo_clean.png', 'public/assets/nexttech_logo.png'])
print('V3 Done!')
