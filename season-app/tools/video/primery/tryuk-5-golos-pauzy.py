"""Укоротить паузы после конца фраз (после . ! ? : ") длиннее 0,45 с до 0,40 с. Режется только тишина, слова и паузы внутри фраз не трогаются, скорость не меняется.
Запуск: python3 pauzy.py запись.mp3 слова.json выход.mp3 выход-слова.json"""
import sys, json, os, tempfile
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/Champs-edge/season-app/tools/video')
import golos as G
src, wj, dst, wout = sys.argv[1:5]
rec = [r for r in json.load(open(wj)) if G.norm(r['w'])]
d = tempfile.mkdtemp(); wav = os.path.join(d, 'a.wav'); G.ff('-i', src, '-ar', str(G.SR), '-ac', '1', wav)
after = {i: 0.40 for i in range(len(rec) - 1) if rec[i]['w'].rstrip()[-1:] in '.!?:"”»' and rec[i + 1]['start'] - rec[i]['end'] > 0.45}
pw = os.path.join(d, 'p.wav'); ws, cuts = G.cut_pauses(wav, pw, rec, 99.0, after, fade=0.03)
G.ff('-i', pw, '-c:a', 'libmp3lame', '-b:a', '128k', dst)
json.dump(ws, open(wout, 'w'), ensure_ascii=False, indent=1)
gaps = sorted(((round(ws[i + 1]['start'] - ws[i]['end'], 2), ws[i]['w']) for i in range(len(ws) - 1)), reverse=True)
print('было', round(G.wav_len(wav), 2), 'стало', round(G.wav_len(pw), 2), 'вырезов', len(cuts), 'всего', round(sum(c[1] for c in cuts), 2), 'паузы теперь', gaps[:6])
print('уровни на стыках', [c[2] for c in cuts])
