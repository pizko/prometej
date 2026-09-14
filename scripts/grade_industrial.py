#!/usr/bin/env python3
"""Цветокоррекция фото для главной (industrial): монохром + сохраняется только сигнальный красный.
Исходники — фото с объектов из карточки Прометей01 на Яндекс Картах (y*.jpg, размер XXXL)."""
import sys
from PIL import Image, ImageChops, ImageEnhance, ImageFilter, ImageOps
SRC = sys.argv[1]; OUT = "assets/img/ind/"
JOBS = [  # файл, выход, размер (w,h) кадрирования, центровка (x,y)
    ("y25.jpg", "hero", (720, 960), (0.9, 0.5)),           # красный шкаф пожарной автоматики и блоки приборов
    ("y18.jpg", "panel", (720, 1280), (0.5, 0.5)),         # панель ПКП: ПОЖАР / ВНИМАНИЕ / СВЯЗЬ
    ("y25.jpg", "svc-fire", (1280, 960), (0.5, 0.5)),      # стена приборов и красный шкаф
    ("y32.jpg", "svc-soue", (1280, 720), (0.5, 0.5)),      # блоки индикации
    ("y53.jpg", "svc-video", (1280, 960), (0.5, 0.5)),     # монитор с камерами
    ("y13.jpg", "svc-skud", (960, 1280), (0.5, 0.45)),     # контроллер в боксе
    ("y15.jpg", "svc-alarm", (720, 1280), (0.5, 0.35)),    # плата прибора
    ("y55.jpg", "svc-domofon", (1280, 750), (0.5, 0.5)),   # входная группа дома
    ("y14.jpg", "break", (1280, 960), (0.5, 0.5)),         # бетонное перекрытие
    ("y11.jpg", "contractor", (960, 1280), (0.5, 0.45)),   # смонтированный ПКП
    ("y2.jpg", "obj-hall", (960, 1280), (0.5, 0.5)),       # зал, вышка-тура под кровлей
    ("y30.jpg", "obj-corridor", (961, 1280), (0.5, 0.5)),  # коридор учреждения
    ("y43.jpg", "obj-attic", (1280, 960), (0.5, 0.5)),     # чердак, трассы
    ("y17.jpg", "about", (960, 1280), (0.5, 0.5)),         # АРМ: план объекта
]
def grade(im):
    im = im.convert("RGB")
    h, s, v = im.convert("HSV").split()
    red = h.point(lambda x: 255 if (x <= 13 or x >= 240) else 0)
    sat = s.point(lambda x: 255 if x > 90 else 0)
    mask = ImageChops.multiply(red, sat).filter(ImageFilter.GaussianBlur(2))
    s_out = Image.composite(s.point(lambda x: min(255, int(x * 1.1))), s.point(lambda x: int(x * 0.06)), mask)
    rgb = Image.merge("HSV", (h, s_out, v)).convert("RGB")
    rgb = ImageEnhance.Contrast(rgb).enhance(1.32)
    rgb = ImageEnhance.Brightness(rgb).enhance(0.66)
    r, g, b = rgb.split()  # холодный металл
    rgb = Image.merge("RGB", (r.point(lambda x: int(x * 0.95)), g, b.point(lambda x: min(255, int(x * 1.05)))))
    return rgb
for src, name, size, cen in JOBS:
    im = Image.open(SRC + "/" + src)
    im = ImageOps.fit(im, (min(size[0], im.width), int(min(size[0], im.width) * size[1] / size[0])), centering=cen)
    g = grade(im)
    g.save(f"{OUT}{name}.webp", "WEBP", quality=74, method=6)
    g.resize((g.width // 2, g.height // 2), Image.LANCZOS).save(f"{OUT}{name}-sm.webp", "WEBP", quality=72, method=6)
    print(name, g.size)
