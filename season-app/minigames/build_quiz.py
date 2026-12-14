"""Собирает песочницу квиза в один файл: minigames/quiz-all.html. Его можно переслать на телефон и открыть без остальных папок.
Саму игру и её сборку не трогает. Запуск: python3 minigames/build_quiz.py
Банк вопросов может лежать в нескольких файлах: quiz-questions.json и quiz-questions-batch*.json. В сборку идут все.
Список файлов пишется в quiz-bank.json: по нему quiz.html грузит банк, когда открыт с сервера."""
import base64, glob, json, os, re
here = os.path.dirname(os.path.abspath(__file__)); app = os.path.dirname(here); repo = os.path.dirname(app)
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
s = open(here + '/quiz.html', encoding='utf-8').read()
s = re.sub(r'url\("\.\./\.\./fonts/([^"]+)"\)', lambda m: 'url("data:font/woff2;base64,%s")' % b64(repo + '/fonts/' + m.group(1)), s)
for pose in ('point', 'cross', 'note', 'paper'):  # Дед: только рисунки художника
    ded = "'../assets/ch_grandfather_%s.png'" % pose; assert ded in s, ded
    s = s.replace(ded, "'data:image/png;base64,%s'" % b64(app + '/assets/ch_grandfather_%s.png' % pose))
js = open(app + '/quiz-next.js', encoding='utf-8').read()
num = lambda p: int((re.search(r'batch(\d+)', p) or [0, 0])[1])
files = ['quiz-questions.json'] + [os.path.basename(p) for p in sorted(glob.glob(here + '/quiz-questions-batch*.json'), key=num)]
questions, seen = [], set()
for name in files:
    part = json.load(open(here + '/' + name, encoding='utf-8'))
    part = part['questions'] if isinstance(part, dict) else part
    for q in part:
        assert q['id'] not in seen, 'номер повторяется: %s в %s' % (q['id'], name)
        seen.add(q['id']); questions.append(q)
    assert '\u2014' not in json.dumps(part, ensure_ascii=False), 'длинное тире в ' + name
    print(name, len(part))
data = {'files': files, 'questions': questions}
tag = '<script src="../quiz-next.js"></script>'
assert tag in s and '/*QUESTIONS*/' in s
for name, text in (('quiz.html', s), ('quiz-next.js', js)):
    assert '\u2014' not in text, 'длинное тире в ' + name
s = s.replace('/*QUESTIONS*/', 'window.__quizQuestions = ' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + ';')
s = s.replace(tag, '<script>\n' + js + '</script>')
open(here + '/quiz-all.html', 'w', encoding='utf-8').write(s)
open(here + '/quiz-bank.json', 'w', encoding='utf-8').write(json.dumps({'files': files, 'total': len(questions)}, ensure_ascii=False) + '\n')
print('quiz-all.html', len(s), 'вопросов', len(questions))
