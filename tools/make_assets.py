#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): carrinho de limpeza
(prateleiras com frascos, balde amarelo, esfregão, rodinhas) ao lado do
checklist plastificado, com os dados reais da demo. O GIF marca as
pendências uma a uma e carimba 'INSPECIONADO' no fim."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 820, 460
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def fonte(tam, bold=False):
    try:
        return ImageFont.truetype(SANS_B if bold else SANS, tam)
    except OSError:
        return ImageFont.load_default()


# (nome, estoque+unidade, cor, abaixo do mínimo?)
QUIMICOS = [("Deterg.", "18 L", (42, 157, 143), False),
            ("Desinf.", "6 L", (69, 123, 157), True),
            ("Álcool", "14 L", (231, 111, 81), False)]
DESCARTAVEIS = [("Papel hig.", "240 rolos", (106, 142, 174), False),
                ("Saco lixo", "90 un", (132, 169, 140), True),
                ("Luvas", "350 pares", (188, 108, 37), False)]
ESCALA = ["06:00 Banheiros — Bruno", "06:00 Recepção — Ana", "07:00 Garagem — Elisa",
          "11:00 Copa — Carla", "17:00 Recepção — Fábio"]
PENDENCIAS = ["Repor desinfetante (6 L)", "Repor saco de lixo (90 un)",
              "Álcool vence em 13 dias", "Reinspecionar banheiros (7,0)",
              "Reinspecionar auditório (7,67)"]


def frascos(d, itens, x0, y_base):
    x = x0
    for nome, rotulo, cor, alerta in itens:
        d.rectangle([x + 14, y_base - 58, x + 24, y_base - 48], fill=(51, 65, 63))
        d.rounded_rectangle([x, y_base - 48, x + 38, y_base], 6, fill=cor,
                            outline=(242, 183, 5) if alerta else (10, 60, 56),
                            width=3 if alerta else 2)
        d.rectangle([x + 4, y_base - 34, x + 34, y_base - 16], fill=(255, 253, 244))
        d.text((x + 19, y_base - 25), rotulo.split()[0], font=fonte(11, True),
               fill=(13, 59, 55), anchor="mm")
        d.text((x + 19, y_base + 10), nome, font=fonte(10), fill=(191, 232, 225), anchor="ma")
        x += 62


def cena(t):
    """t em 0..1: pendências sendo marcadas + carimbo descendo."""
    img = Image.new("RGB", (W, H), (223, 233, 228))
    d = ImageDraw.Draw(img, "RGBA")
    for x in range(0, W, 48):
        d.line([x, 0, x, H], fill=(205, 217, 210), width=2)
    for y in range(0, H, 48):
        d.line([0, y, W, y], fill=(205, 217, 210), width=2)
    # placa piso molhado
    d.rounded_rectangle([28, 16, 330, 58], 6, fill=(242, 183, 5), outline=(58, 44, 0), width=3)
    d.text((44, 37), "PISO MOLHADO · ARA 582", font=fonte(16, True), fill=(58, 44, 0), anchor="lm")

    # ===== carrinho =====
    d.arc([70, 66, 300, 150], 180, 360, fill=(90, 107, 104), width=9)  # alça
    d.rounded_rectangle([52, 108, 318, 392], 12, fill=(14, 124, 116), outline=(10, 90, 84), width=4)
    d.rounded_rectangle([66, 122, 304, 216], 8, fill=(10, 90, 84))
    d.text((78, 132), "QUÍMICOS", font=fonte(11, True), fill=(191, 232, 225))
    frascos(d, QUIMICOS, 84, 196)
    d.rounded_rectangle([66, 228, 304, 322], 8, fill=(10, 90, 84))
    d.text((78, 238), "DESCARTÁVEIS E EPI", font=fonte(11, True), fill=(191, 232, 225))
    frascos(d, DESCARTAVEIS, 84, 302)
    # balde amarelo + esfregão
    d.polygon([(74, 334), (238, 334), (226, 384), (86, 384)], fill=(242, 183, 5),
              outline=(185, 138, 4), width=3)
    d.text((156, 352), "93 h/semana", font=fonte(17, True), fill=(58, 44, 0), anchor="mm")
    d.text((156, 372), "5 locais · 6 turnos", font=fonte(11), fill=(58, 44, 0), anchor="mm")
    d.line([292, 268, 268, 368], fill=(138, 107, 66), width=7)
    for i in range(6):
        d.line([252 + i * 7, 366, 248 + i * 8, 390], fill=(207, 197, 166), width=5)
    for cx in (92, 278):
        d.ellipse([cx - 23, 392, cx + 23, 438], fill=(38, 49, 47), outline=(90, 107, 104), width=6)
        d.ellipse([cx - 8, 407, cx + 8, 423], fill=(159, 179, 174))
    d.ellipse([52, 436, 318, 448], fill=(183, 200, 191))

    # ===== checklist plastificado =====
    d.rounded_rectangle([352, 28, 792, 436], 10, fill=(255, 253, 244),
                        outline=(216, 210, 186), width=2)
    for cy in (78, 168, 258, 348):
        d.ellipse([366, cy - 9, 384, cy + 9], fill=(223, 233, 228), outline=(216, 210, 186), width=3)
    d.text((404, 46), "Checklist do turno", font=fonte(22, True), fill=(10, 90, 84))
    d.text((404, 76), "terça 15/12/2026 · qualidade média 8,17/10", font=fonte(13), fill=(91, 125, 120))
    d.text((404, 100), "ESCALA DE HOJE · 16 h", font=fonte(12, True), fill=(14, 124, 116))
    d.line([404, 120, 768, 120], fill=(242, 183, 5), width=3)
    y = 128
    for linha in ESCALA:
        d.text((404, y), linha, font=fonte(14), fill=(13, 59, 55))
        y += 21
    d.text((404, y + 8), "CONFERIR NO CARRINHO", font=fonte(12, True), fill=(14, 124, 116))
    d.line([404, y + 28, 768, y + 28], fill=(242, 183, 5), width=3)
    y += 36
    marcadas = round(t * len(PENDENCIAS))
    for i, pendencia in enumerate(PENDENCIAS):
        d.rounded_rectangle([404, y, 426, y + 22], 4, outline=(10, 90, 84), width=3)
        if i < marcadas:
            d.line([408, y + 12, 414, y + 19], fill=(192, 57, 43), width=4)
            d.line([414, y + 19, 424, y + 3], fill=(192, 57, 43), width=4)
            d.line([436, y + 12, 436 + d.textlength(pendencia, font=fonte(14)), y + 12], fill=(160, 170, 165), width=2)
        d.text((436, y + 3), pendencia, font=fonte(14),
               fill=(122, 138, 134) if i < marcadas else (13, 59, 55))
        y += 26
    # barra de conferência (avança a cada quadro)
    d.rounded_rectangle([404, 414, 768, 426], 6, fill=(227, 221, 196))
    if t > 0:
        d.rounded_rectangle([404, 414, 404 + int(364 * t), 426], 6, fill=(14, 124, 116))
    # brilho do plástico laminado
    d.polygon([(470, 28), (610, 28), (470, 436), (380, 436)], fill=(255, 255, 255, 46))
    d.polygon([(700, 28), (760, 28), (620, 436), (580, 436)], fill=(255, 255, 255, 34))
    # carimbo no fim
    if t > 0.8:
        escala = 1.5 - 0.5 * ((t - 0.8) / 0.2)
        carimbo = Image.new("RGBA", (250, 64), (0, 0, 0, 0))
        cd = ImageDraw.Draw(carimbo)
        cd.rounded_rectangle([4, 4, 246, 60], 8, outline=(192, 57, 43, 220), width=5)
        cd.rounded_rectangle([13, 13, 237, 51], 6, outline=(192, 57, 43, 220), width=2)
        cd.text((125, 32), "INSPECIONADO · 582", font=fonte(18, True),
                fill=(192, 57, 43, 220), anchor="mm")
        carimbo = carimbo.resize((int(250 * escala), int(64 * escala)))
        carimbo = carimbo.rotate(7, expand=True, resample=Image.BICUBIC)
        img.paste(carimbo, (520, 356), carimbo)
    return img


def main():
    os.makedirs(os.path.join(ROOT, "assets"), exist_ok=True)
    cena(1.0).save(os.path.join(ROOT, "assets", "print.png"))
    quadros = [cena(i / 11) for i in range(12)]
    quadros[0].save(os.path.join(ROOT, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("assets gerados: print.png, demo.gif (12 quadros)")


if __name__ == "__main__":
    main()
