# KA Klaviatura logotipi (app.ico) ni yaratadi
from PIL import Image, ImageDraw, ImageFont
import sys
S = 1024
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.rounded_rectangle([40, 40, S-40, S-40], radius=220, fill=(62, 91, 216, 255))
font = ImageFont.truetype(sys.argv[1], 470)
text = "KA"
bb = d.textbbox((0, 0), text, font=font)
w, h = bb[2]-bb[0], bb[3]-bb[1]
d.text(((S-w)/2 - bb[0], 300 - bb[1]), text, font=font, fill="white")
# klaviatura: probel tugmasi
d.rounded_rectangle([250, 770, S-250, 830], radius=30, fill=(255, 255, 255, 170))
for x in (250, 355, 460, 565, 670):
    d.rounded_rectangle([x, 680, x+80, 740], radius=16, fill=(255, 255, 255, 130))
img.save(sys.argv[2], sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
img.resize((256, 256), Image.LANCZOS).save(sys.argv[3])
