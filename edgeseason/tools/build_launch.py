#!/usr/bin/env python3
"""edgeseason.com: файлы напоминания о выходе игры и иконки для установки на экран.

Запуск из папки edgeseason:  python3 tools/build_launch.py
Делает: season-ru.ics, season-en.ics, img/icon-192.png, img/icon-512.png.
Если дата выхода меняется, поменять LAUNCH_UTC здесь, затем data-launch и подписи в index.html.
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAUNCH_UTC = "20261231T210000Z"   # 1 января 2027, 00:00 по Москве
END_UTC = "20261231T213000Z"
STAMP = "20261216T120000Z"
SITE = "https://edgeseason.com/"

# Второе напоминание: днём 1 января по местному времени зрителя канала.
# RU: +12 ч = полдень по Москве. EN: +20 ч = полдень на востоке Северной Америки.
CAL = {
    "ru": dict(
        summary="Сезон: игра вышла",
        desc="Хоккейная игра «Сезон» открыта. Заходи: " + SITE + "?lang=ru",
        alarm="Сезон начался. Игра открыта.",
        again="Сезон уже идёт. Заходи играть.",
        later="PT12H", url=SITE + "?lang=ru"),
    "en": dict(
        summary="Season: the game is out",
        desc="Season, the hockey game, is open. Play here: " + SITE + "?lang=en",
        alarm="Season is on. The game is open.",
        again="Season is already on. Come play.",
        later="PT20H", url=SITE + "?lang=en"),
}


def esc(s):
    return s.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")


def fold(line):
    """Строка календаря не длиннее 75 байт, продолжение с пробела."""
    out, cur = [], ""
    for ch in line:
        limit = 75 if not out else 74
        if len((cur + ch).encode("utf-8")) > limit:
            out.append(cur)
            cur = ch
        else:
            cur += ch
    out.append(cur)
    return "\r\n ".join(out)


def ics(lang):
    c = CAL[lang]
    lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0",
        "PRODID:-//Champion's Edge//Season//" + lang.upper(),
        "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:season-launch-2027-" + lang + "@edgeseason.com",
        "DTSTAMP:" + STAMP, "DTSTART:" + LAUNCH_UTC, "DTEND:" + END_UTC,
        "SUMMARY:" + esc(c["summary"]),
        "DESCRIPTION:" + esc(c["desc"]),
        "URL:" + c["url"],
        "TRANSP:TRANSPARENT",
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(c["alarm"]), "TRIGGER:PT0M", "END:VALARM",
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(c["again"]),
        "TRIGGER;RELATED=START:" + c["later"], "END:VALARM",
        "END:VEVENT", "END:VCALENDAR",
    ]
    with open(os.path.join(ROOT, "season-" + lang + ".ics"), "wb") as f:
        f.write(("\r\n".join(fold(l) for l in lines) + "\r\n").encode("utf-8"))


def icons():
    """Иконка та же, что apple-touch-icon (лицо Деда из спрайта художницы), без перекраски:
    целое увеличение точка в точку на фоне цвета страницы."""
    src = Image.open(os.path.join(ROOT, "img", "apple-touch-icon.png")).convert("RGB")
    for size, k in ((192, 1), (512, 2)):
        big = src.resize((src.width * k, src.height * k), Image.NEAREST)
        canvas = Image.new("RGB", (size, size), (0x18, 0x14, 0x25))
        canvas.paste(big, ((size - big.width) // 2, (size - big.height) // 2))
        canvas.save(os.path.join(ROOT, "img", "icon-%d.png" % size), optimize=True)


if __name__ == "__main__":
    for l in CAL:
        ics(l)
    icons()
    print("ok")
