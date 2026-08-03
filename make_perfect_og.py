import os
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

# Ayn Logo renderer
def draw_ayn_logo(target_img, cx, cy, scale=1.0, gold_color=(229, 184, 105, 255)):
    w_size, h_size = int(400 * scale), int(400 * scale)
    logo_layer = Image.new("RGBA", (w_size, h_size), (0, 0, 0, 0))
    ldraw = ImageDraw.Draw(logo_layer)
    ox, oy = w_size // 2, h_size // 2
    
    # 1. Top Eye
    r_out = int(72 * scale)
    r_in = int(26 * scale)
    eye_cy = oy - int(60 * scale)
    
    ldraw.ellipse([ox - r_out, eye_cy - r_out, ox + r_out, eye_cy + r_out], fill=gold_color)
    ldraw.ellipse([ox - r_in, eye_cy - r_in, ox + r_in, eye_cy + r_in], fill=(0, 0, 0, 0))
    ldraw.rectangle([ox, eye_cy - int(26 * scale), ox + int(100 * scale), eye_cy + int(45 * scale)], fill=(0, 0, 0, 0))
    
    # 2. Lower Arc
    arc_layer = Image.new("RGBA", (w_size, h_size), (0, 0, 0, 0))
    adraw = ImageDraw.Draw(arc_layer)
    
    arc_box = [ox - int(105 * scale), oy - int(35 * scale), ox + int(105 * scale), oy + int(135 * scale)]
    adraw.ellipse(arc_box, fill=gold_color)
    
    inner_box = [ox - int(60 * scale), oy - int(5 * scale), ox + int(60 * scale), oy + int(95 * scale)]
    adraw.ellipse(inner_box, fill=(0, 0, 0, 0))
    
    adraw.rectangle([0, 0, ox - int(15 * scale), oy + int(20 * scale)], fill=(0, 0, 0, 0))
    
    logo_combined = Image.alpha_composite(logo_layer, arc_layer)
    
    px = cx - w_size // 2
    py = cy - h_size // 2
    target_img.alpha_composite(logo_combined, (px, py))

# Draw Logo Box on Right
box_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
bdraw = ImageDraw.Draw(box_layer)
box_x1, box_y1, box_x2, box_y2 = 780, 115, 1110, 515
bdraw.rounded_rectangle([box_x1, box_y1, box_x2, box_y2], radius=28, fill=(45, 9, 20, 220), outline=(229, 184, 105, 180), width=3)
img = Image.alpha_composite(img, box_layer)

draw_ayn_logo(img, (box_x1 + box_x2) // 2, (box_y1 + box_y2) // 2, scale=1.1)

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

# Badge layer with transparency
text_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
tdraw = ImageDraw.Draw(text_layer)

tdraw.rounded_rectangle([90, 125, 370, 175], radius=10, fill=(229, 184, 105, 40), outline=(229, 184, 105, 200), width=2)
tdraw.text((108, 137), badge_txt, fill=(229, 184, 105, 255), font=font_tag)

tdraw.text((90, 205), title_txt, fill=(255, 247, 173, 255), font=font_title)
tdraw.text((90, 305), sub_txt, fill=(247, 243, 236, 255), font=font_sub)
tdraw.text((90, 375), desc_txt, fill=(230, 216, 206, 255), font=font_tag)

img = Image.alpha_composite(img, text_layer)

# Save og-image.png
out_dir = r"c:\Users\w\Desktop\جديد\assets\img"
img.convert("RGB").save(os.path.join(out_dir, "og-image.png"), "PNG", quality=98)

# Save abood-logo.png and abood-logo.jpg
logo_sq = Image.new("RGBA", (512, 512), (35, 7, 20, 255))
draw_ayn_logo(logo_sq, 256, 256, scale=1.4)
logo_sq.convert("RGB").save(os.path.join(out_dir, "abood-logo.png"), "PNG", quality=98)
logo_sq.convert("RGB").save(os.path.join(out_dir, "abood-logo.jpg"), "JPEG", quality=98)

print("PERFECT_OG_RENDERED")
