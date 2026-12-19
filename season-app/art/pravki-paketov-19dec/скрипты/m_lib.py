"""Функции сборки матча (из скрипты/sborka8.py пакета, без запуска сборки)."""
import sys,os,tempfile
PK='/home/user/Champs-edge/season-app/art/pixellab-match-8storon-19dec'
sys.path.insert(0,PK+'/скрипты')
_src=open(PK+'/скрипты/sborka8.py').read().split('# ---------- нападающий')[0]
_argv=sys.argv; sys.argv=['x',tempfile.mkdtemp(),'/home/user/Champs-edge/season-app/assets']
exec(_src,globals()); sys.argv=_argv
