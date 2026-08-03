from PIL import Image, ImageDraw, ImageFont
import os

width, height = 1200, 630
img = Image.new("RGBA", (width, height), (0, 0, 0, 255))
draw = ImageDraw.Draw(img)

# Background gradient (Burgundy)
for y in range(height):
    r = int(65 - (y / height) * 35)
    g = int(10 - (y / height) * 6)
    b = int(24 - (y / height) * 14)
    draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

# Add radial glow in top right
glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
glow_draw = ImageDraw.Draw(glow)
center_x, center_y = 950, 220
for r in range(450, 0, -5):
    alpha = int((1 - r / 450) ** 2 * 100)
    glow_draw.ellipse([center_x - r, center_y - r, center_x + r, center_y + r], fill=(160, 28, 62, alpha))

img = Image.alpha_composite(img, glow)
draw = ImageDraw.Draw(img)

# Try font loading
font_title = None
font_sub = None
font_tag = None
font_paths = ["C:/Windows/Fonts/tahomabd.ttf", "C:/Windows/Fonts/tahoma.ttf", "C:/Windows/Fonts/arial.ttf"]

for fp in font_paths:
    if os.path.exists(fp):
        try:
            font_title = ImageFont.truetype(fp, 56)
            font_sub = ImageFont.truetype(fp, 28)
            font_tag = ImageFont.truetype(fp, 22)
            break
        except Exception:
            pass

if not font_title:
    font_title = font_sub = font_tag = ImageFont.load_default()

# Gold card container for logo on right
draw.rounded_rectangle([780, 115, 1110, 515], radius=24, fill=(45, 9, 20, 220), outline=(229, 184, 105, 180), width=3)

# Draw Ayn Logo shape inside box
lx, ly = 945, 315
s = 1.3
r_outer, r_inner = int(80 * s), int(30 * s)
cy_eye = ly - int(70 * s)
gold = (229, 184, 105, 255)
bg_dark = (45, 9, 20, 255)

# Outer eye
draw.ellipse([lx - r_outer, cy_eye - r_outer, lx + r_outer, cy_eye + r_outer], fill=gold)
draw.ellipse([lx - r_inner, cy_eye - r_inner, lx + r_inner, cy_eye + r_inner], fill=bg_dark)
draw.rectangle([lx, cy_eye - int(30 * s), lx + int(110 * s), cy_eye - int(30 * s) + int(85 * s)], fill=bg_dark)

# Lower arc curve
arc_cy = ly + int(55 * s)
arc_out, arc_in = int(110 * s), int(50 * s)
draw.ellipse([lx - arc_out, arc_cy - arc_out, lx + arc_out, arc_cy + arc_out], fill=gold)
draw.ellipse([lx - arc_in, arc_cy - arc_in, lx + arc_in, arc_cy + arc_in], fill=bg_dark)

# Left text
draw.rounded_rectangle([80, 130, 240, 175], radius=10, fill=(229, 184, 105, 30), outline=(229, 184, 105, 200), width=2)
draw.text((100, 142), "معرض الأعمال", fill=(229, 184, 105, 255), font=font_tag)

draw.text((80, 210), "عـبـود", fill=(255, 245, 180, 255), font=font_title)
draw.text((80, 295), "مطور ويب ومنظومات ذكاء اصطناعي", fill=(247, 243, 236, 255), font=font_sub)
draw.text((80, 360), "مواقع إلكترونية · أنظمة ذكية · أتمتة العمليات (AI Automation)", fill=(225, 210, 200, 255), font=font_tag)

# Save OG image
out_dir = r"c:\Users\w\Desktop\جديد\assets\img"
og_path = os.path.join(out_dir, "og-image.png")
img.convert("RGB").save(og_path, "PNG", quality=95)

# Generate abood-logo.png and abood-logo.jpg (512x512)
logo_img = Image.new("RGBA", (512, 512), (35, 7, 20, 255))
ldraw = ImageDraw.Draw(logo_img)

lx, ly = 256, 256
s = 1.8
r_outer, r_inner = int(80 * s), int(30 * s)
cy_eye = ly - int(70 * s)

ldraw.ellipse([lx - r_outer, cy_eye - r_outer, lx + r_outer, cy_eye + r_outer], fill=gold)
ldraw.ellipse([lx - r_inner, cy_eye - r_inner, lx + r_inner, cy_eye + r_inner], fill=(35, 7, 20, 255))
ldraw.rectangle([lx, cy_eye - int(30 * s), lx + int(110 * s), cy_eye - int(30 * s) + int(85 * s)], fill=(35, 7, 20, 255))

arc_cy = ly + int(55 * s)
arc_out, arc_in = int(110 * s), int(50 * s)
ldraw.ellipse([lx - arc_out, arc_cy - arc_out, lx + arc_out, arc_cy + arc_out], fill=gold)
ldraw.ellipse([lx - arc_in, arc_cy - arc_in, lx + arc_in, arc_cy + arc_in], fill=(35, 7, 20, 255))

logo_img.convert("RGB").save(os.path.join(out_dir, "abood-logo.png"), "PNG")
logo_img.convert("RGB").save(os.path.join(out_dir, "abood-logo.jpg"), "JPEG", quality=95)
print("SUCCESS")
