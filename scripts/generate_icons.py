import os
from PIL import Image, ImageDraw

icons_dir = r"D:\Projects\agent-money\dashboard\public\icons"
public_dir = r"D:\Projects\agent-money\dashboard\public"
os.makedirs(icons_dir, exist_ok=True)

def create_anndevinance_icon(size, is_maskable=False):
    # High resolution canvas for super-sampled anti-aliasing
    scale = 4
    w = size * scale
    img = Image.new("RGBA", (w, w), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Gradient background
    bg_color_top = (0, 120, 212)    # #0078d4
    bg_color_bot = (0, 90, 158)     # #005a9e

    if is_maskable:
        # Full bleed square for maskable icon
        for y in range(w):
            ratio = y / w
            r = int(bg_color_top[0] * (1 - ratio) + bg_color_bot[0] * ratio)
            g = int(bg_color_top[1] * (1 - ratio) + bg_color_bot[1] * ratio)
            b = int(bg_color_top[2] * (1 - ratio) + bg_color_bot[2] * ratio)
            draw.line([(0, y), (w, y)], fill=(r, g, b, 255))
    else:
        # Rounded rect squircle
        corner_r = int(w * 0.22)
        # Create mask for rounded rect
        mask = Image.new("L", (w, w), 0)
        mask_draw = ImageDraw.Draw(mask)
        mask_draw.rounded_rectangle([(0, 0), (w, w)], radius=corner_r, fill=255)

        bg = Image.new("RGBA", (w, w), (0, 0, 0, 0))
        bg_draw = ImageDraw.Draw(bg)
        for y in range(w):
            ratio = y / w
            r = int(bg_color_top[0] * (1 - ratio) + bg_color_bot[0] * ratio)
            g = int(bg_color_top[1] * (1 - ratio) + bg_color_bot[1] * ratio)
            b = int(bg_color_top[2] * (1 - ratio) + bg_color_bot[2] * ratio)
            bg_draw.line([(0, y), (w, y)], fill=(r, g, b, 255))
        img.paste(bg, (0, 0), mask)

    # Now draw the Wallet emblem in center
    # For maskable, safe zone is inner 60% (padded by 20% on each side)
    # For standard, icon occupies ~52% of width
    emblem_scale = 0.44 if is_maskable else 0.52
    ew = int(w * emblem_scale)
    eh = int(ew * 0.78)
    ex = (w - ew) // 2
    ey = (w - eh) // 2

    white = (255, 255, 255, 255)
    accent_blue = (0, 120, 212, 255)
    shadow = (0, 60, 110, 80)
    gold = (255, 215, 0, 255)

    emblem_mask = Image.new("RGBA", (w, w), (0, 0, 0, 0))
    e_draw = ImageDraw.Draw(emblem_mask)

    # 1. Main wallet body (rounded rectangle)
    wallet_r = int(eh * 0.22)
    e_draw.rounded_rectangle([(ex, ey), (ex + ew, ey + eh)], radius=wallet_r, fill=white)

    # 2. Wallet top fold / card peek slot line
    # Slight subtle inset line
    top_slot_y = ey + int(eh * 0.26)
    e_draw.line([(ex + int(ew * 0.08), top_slot_y), (ex + int(ew * 0.92), top_slot_y)], fill=(225, 235, 248, 255), width=max(2, int(scale * 2.5)))

    # 3. Wallet clasp flap on the right
    clasp_w = int(ew * 0.38)
    clasp_h = int(eh * 0.36)
    clasp_x = ex + ew - clasp_w + int(scale * 2)
    clasp_y = ey + (eh - clasp_h) // 2
    clasp_r = clasp_h // 2

    # Flap shadow
    e_draw.rounded_rectangle([(clasp_x - int(scale * 3), clasp_y - int(scale * 2)), (clasp_x + clasp_w, clasp_y + clasp_h + int(scale * 2))], radius=clasp_r, fill=shadow)
    # Flap body
    e_draw.rounded_rectangle([(clasp_x, clasp_y), (clasp_x + clasp_w, clasp_y + clasp_h)], radius=clasp_r, fill=white)

    # Flap snap button (metallic dot)
    button_r = int(clasp_h * 0.22)
    btn_cx = clasp_x + int(clasp_w * 0.36)
    btn_cy = clasp_y + clasp_h // 2
    e_draw.ellipse([(btn_cx - button_r, btn_cy - button_r), (btn_cx + button_r, btn_cy + button_r)], fill=(0, 120, 212, 255))
    e_draw.ellipse([(btn_cx - int(button_r * 0.5), btn_cy - int(button_r * 0.5)), (btn_cx + int(button_r * 0.5), btn_cy + int(button_r * 0.5))], fill=(255, 255, 255, 255))

    img = Image.alpha_composite(img, emblem_mask)

    # Resize down with high quality Lanczos anti-aliasing
    final_img = img.resize((size, size), Image.Resampling.LANCZOS)
    return final_img

# Generate icons
sizes = [72, 96, 128, 144, 152, 192, 384, 512]
for s in sizes:
    icon = create_anndevinance_icon(s, is_maskable=False)
    icon.save(os.path.join(icons_dir, f"icon-{s}.png"), "PNG")
    print(f"Generated icon-{s}.png")

# Generate maskable icons for Android adaptive icons
for s in [192, 512]:
    icon = create_anndevinance_icon(s, is_maskable=True)
    icon.save(os.path.join(icons_dir, f"icon-maskable-{s}.png"), "PNG")
    print(f"Generated icon-maskable-{s}.png")

# Apple Touch Icon (180x180)
apple_icon = create_anndevinance_icon(180, is_maskable=False)
apple_icon.save(os.path.join(public_dir, "apple-touch-icon.png"), "PNG")
print("Generated apple-touch-icon.png")

# Favicon PNG
fav = create_anndevinance_icon(64, is_maskable=False)
fav.save(os.path.join(public_dir, "favicon.png"), "PNG")
print("Generated favicon.png")
