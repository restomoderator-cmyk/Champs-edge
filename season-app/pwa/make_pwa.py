"""Готовит папку site: игру как страницу, которую можно поставить на экран телефона и открывать без сети.
Запуск из любой папки: python3 season-app/pwa/make_pwa.py
Папку site целиком кладут на сайт, например в https://edgechamps.com/season/ (только по решению владельца)."""
import os, subprocess, sys, hashlib
here = os.path.dirname(os.path.abspath(__file__)); app = os.path.dirname(here); site = here + '/site'
subprocess.check_call([sys.executable, app + '/build_next.py'])
page = open(app + '/season-next.html', encoding='utf-8').read()
ver = hashlib.sha1(page.encode('utf-8')).hexdigest()[:10]
head = ('<!doctype html><html lang="ru"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">'
        '<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#181425">'
        '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Сезон">'
        '<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" type="image/png" href="icon-192.png">'
        '<meta name="format-detection" content="telephone=no"><meta name="robots" content="noindex">'
        '<style>html,body{margin:0;height:100%;background:#181425;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}</style>'
        '</head><body>')
tail = ("<script>if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });</script></body></html>")
open(site + '/index.html', 'w', encoding='utf-8').write(head + page + tail)
sw = open(here + '/sw.template.js', encoding='utf-8').read().replace('__VER__', ver)
open(site + '/sw.js', 'w', encoding='utf-8').write(sw)
print('site готов, версия кэша', ver, ', размер страницы', len(page))
