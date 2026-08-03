import os, math
from PIL import Image, ImageDraw, ImageFont
import arabic_reshaper
from bidi.algorithm import get_display

def fix_ar(text):
    reshaped = arabic_reshaper.reshape(text)
    return get_display(reshaped)

width, height = 1200, 630
img = Image.new("RGBA", (width, height), (0, 0, 0, 255))
draw = ImageDraw.Draw(img)

# Background gradient
for y in range(height):
    r = int(68 - (y / height) * 38)
    g = int(12 - (y / height) * 8)
    b = int(28 - (y / height) * 16)
    draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

# Top right radial glow
glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
glow_draw = ImageDraw.Draw(glow)
center_x, center_y = 950, 220
for r in range(450, 0, -5):
    alpha = int((1 - r / 450) ** 2 * 110)
    glow_draw.ellipse([center_x - r, center_y - r, center_x + r, center_y + r], fill=(168, 30, 65, alpha))

img = Image.alpha_composite(img, glow)

# Helper cubic bezier curve generator
def bezier_curve(p0, p1, p2, p3, steps=30):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        u = 1 - t
        x = u**3 * p0[0] + 3 * u**2 * t * p1[0] + 3 * u * t**2 * p2[0] + t**3 * p3[0]
        y = u**3 * p0[1] + 3 * u**2 * t * p1[1] + 3 * u * t**2 * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts

# Draw Abood's exact S-Ayn logo with code brackets < >
def draw_abood_official_logo(target_img, cx, cy, scale=1.6):
    w_size, h_size = int(320 * scale), int(320 * scale)
    layer = Image.new("RGBA", (w_size, h_size), (0, 0, 0, 0))
    ldraw = ImageDraw.Draw(layer)
    ox, oy = w_size // 2, h_size // 2
    
    # Outer glass box
    bw = int(140 * scale)
    ldraw.rounded_rectangle([ox - bw, oy - bw, ox + bw, oy + bw], radius=int(32 * scale), fill=(45, 8, 19, 230), outline=(229, 184, 105, 230), width=int(3 * scale))
    
    gold = (229, 184, 105, 255)
    light_gold = (255, 247, 173, 255)
    
    # Scale transformation relative to SVG viewBox (200x200)
    def tx(x, y):
        sx = (x - 100) * (scale * 1.1) + ox
        sy = (y - 100) * (scale * 1.1) + oy
        return (sx, sy)

    # 1. Curve 1: M 124 70 C 124 52, 106 42, 88 42 C 68 42, 54 54, 54 70 C 54 84, 66 94, 86 96
    c1_1 = bezier_curve(tx(124, 70), tx(124, 52), tx(106, 42), tx(88, 42))
    c1_2 = bezier_curve(tx(88, 42), tx(68, 42), tx(54, 54), tx(54, 70))
    c1_3 = bezier_curve(tx(54, 70), tx(54, 84), tx(66, 94), tx(86, 96))
    
    # 2. Curve 2: C 106 98, 124 110, 124 128 C 124 146, 104 158, 80 158 C 58 158, 44 146, 44 130
    c2_1 = bezier_curve(tx(86, 96), tx(106, 98), tx(124, 110), tx(124, 128))
    c2_2 = bezier_curve(tx(124, 128), tx(124, 146), tx(104, 158), tx(80, 158))
    c2_3 = bezier_curve(tx(80, 158), tx(58, 158), tx(44, 146), tx(44, 130))
    
    all_points = c1_1 + c1_2 + c1_3 + c2_1 + c2_2 + c2_3
    
    # Draw main Ayn stroke
    for i in range(len(all_points) - 1):
        ldraw.line([all_points[i], all_points[i+1]], fill=gold, width=int(11 * scale))
        
    # Code bracket < (Left)
    b_left = [tx(40, 90), tx(30, 98), tx(40, 106)]
    ldraw.line([b_left[0], b_left[1]], fill=gold, width=int(4 * scale))
    ldraw.line([b_left[1], b_left[2]], fill=gold, width=int(4 * scale))
    
    # Code bracket > (Right)
    b_right = [tx(138, 90), tx(148, 98), tx(138, 106)]
    ldraw.line([b_right[0], b_right[1]], fill=gold, width=int(4 * scale))
    ldraw.line([b_right[1], b_right[2]], fill=gold, width=int(4 * scale))
    
    # Balance dots
    d1 = tx(124, 70)
    d2 = tx(80, 158)
    dr = int(5 * scale)
    ldraw.ellipse([d1[0]-dr, d1[1]-dr, d1[0]+dr, d1[1]+dr], fill=light_gold)
    ldraw.ellipse([d2[0]-dr, d2[1]-dr, d2[0]+dr, d2[1]+dr], fill=gold)
    
    # Composite onto target image
    px = cx - w_size // 2
    py = cy - h_size // 2
    target_img.alpha_composite(layer, (px, py))

# Draw Logo Box on Right
draw_abood_official_logo(img, 950, 315, scale=1.2)

# Fonts
font_title = None
font_sub = None
font_tag = None
font_paths = [
    "C:/Windows/Fonts/tahomabd.ttf",
    "C:/Windows/Fonts/tahoma.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
    "C:/Windows/Fonts/arial.ttf"
]
for fp in font_paths:
    if os.path.exists(fp):
        try:
            font_title = ImageFont.truetype(fp, 64)
            font_sub = ImageFont.truetype(fp, 32)
            font_tag = ImageFont.truetype(fp, 22)
            break
        except Exception:
            pass

if not font_title:
    font_title = font_sub = font_tag = ImageFont.load_default()

# Reshaped Arabic Text
badge_txt = fix_ar("معرض الأعمال والشغف")
title_txt = fix_ar("عـبـود")
sub_txt = fix_ar("مطور ويب ومنظومات ذكاء اصطناعي")
desc_txt = fix_ar("مواقع وتطبيقات إلكترونية · أنظمة ذكية · أتمتة (AI Automation)")

# Badge & text layer
text_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
tdraw = ImageDraw.Draw(text_layer)

tdraw.rounded_rectangle([90, 125, 370, 175], radius=10, fill=(229, 184, 105, 40), outline=(229, 184, 105, 200), width=2)
tdraw.text((108, 137), badge_txt, fill=(229, 184, 105, 255), font=font_tag)

tdraw.text((90, 205), title_txt, fill=(255, 247, 173, 255), font=font_title)
tdraw.text((90, 305), sub_txt, fill=(247, 243, 236, 255), font=font_sub)
tdraw.text((90, 375), desc_txt, fill=(230, 216, 206, 255), font=font_tag)

img = Image.alpha_composite(img, text_layer)

# Save images
out_dir = r"c:\Users\w\Desktop\جديد\assets\img"
img.convert("RGB").save(os.path.join(out_dir, "abood-official-preview.png"), "PNG", quality=98)
img.convert("RGB").save(os.path.join(out_dir, "abood-preview.png"), "PNG", quality=98)
img.convert("RGB").save(os.path.join(out_dir, "og-image.png"), "PNG", quality=98)

# Save logo PNG
logo_sq = Image.new("RGBA", (512, 512), (35, 7, 20, 255))
draw_abood_official_logo(logo_sq, 256, 256, scale=1.3)
logo_sq.convert("RGB").save(os.path.join(out_dir, "abood-logo.png"), "PNG", quality=98)
logo_sq.convert("RGB").save(os.path.join(out_dir, "abood-logo.jpg"), "JPEG", quality=98)

print("OFFICIAL_LOGO_RENDERED")
