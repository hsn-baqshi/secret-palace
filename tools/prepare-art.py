from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "www" / "assets"
SHEETS = {
    "treasures-royal": ["crown", "rose", "shoe", "key"],
    "treasures-accessories": ["bow", "hat", "teacup", "clock"],
    "treasures-keepsakes": ["music", "perfume", "star", "gift"],
    "treasures-garden": ["swan", "apple", "shell", "diamond"],
}

def cutout(image):
    image = image.convert("RGBA")
    # Fade the studio colour globally, including spaces enclosed by gold filigree.
    background = image.getpixel((4, 4))[:3]
    if image.getpixel((4, 4))[3] == 0:
        background = (179, 225, 206)
    pixels = []
    for red, green, blue, alpha in image.getdata():
        distance = ((red - background[0]) ** 2 + (green - background[1]) ** 2 + (blue - background[2]) ** 2) ** .5
        if distance < 62:
            alpha = min(alpha, round(max(0, min(1, (distance - 22) / 40)) * 255))
        pixels.append((red, green, blue, alpha))
    image.putdata(pixels)
    for point in [(2, 2), (image.width - 3, 2), (2, image.height - 3), (image.width - 3, image.height - 3)]:
        ImageDraw.floodfill(image, point, (0, 0, 0, 0), thresh=32)
    bounds = image.getchannel("A").getbbox()
    if bounds:
        image = image.crop(bounds)
    return ImageOps.expand(image, border=7, fill=(0, 0, 0, 0))

for sheet, names in SHEETS.items():
    image = Image.open(ROOT / f"{sheet}.png")
    width, height = image.size
    for index, name in enumerate(names):
        x = index % 2 * width // 2
        y = index // 2 * height // 2
        cell = image.crop((x + 5, y + 5, x + width // 2 - 5, y + height // 2 - 5))
        cutout(cell).save(ROOT / f"{name}.png")
        print(name)
cutout(Image.open(ROOT / "princess-memory-portrait.png")).save(ROOT / "princess-memory-portrait.png")
for name in ["fairy-camera-guide", "friend-princess", "friend-unicorn", "animal-cat", "animal-horse"]:
    cutout(Image.open(ROOT / f"{name}.png")).save(ROOT / f"{name}.png")
