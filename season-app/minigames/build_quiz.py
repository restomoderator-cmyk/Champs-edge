"""Собирает песочницу квиза в один файл: minigames/quiz-all.html. Его можно переслать на телефон и открыть без остальных папок.
Саму игру и её сборку не трогает. Запуск: python3 minigames/build_quiz.py"""
import base64, json, os, re
here = os.path.dirname(os.path.abspath(__file__)); app = os.path.dirname(here); repo = os.path.dirname(app)
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
s = open(here + '/quiz.html', encoding='utf-8').read()
s = re.sub(r'url\("\.\./\.\./fonts/([^"]+)"\)', lambda m: 'url("data:font/woff2;base64,%s")' % b64(repo + '/fonts/' + m.group(1)), s)
ded = "'../assets/ch_grandfather_point.png'"; assert ded in s
s = s.replace(ded, "'data:image/png;base64,%s'" % b64(app + '/assets/ch_grandfather_point.png'))
js = open(app + '/quiz-next.js', encoding='utf-8').read()
data = json.load(open(here + '/quiz-questions.json', encoding='utf-8'))
tag = '<script src="../quiz-next.js"></script>'
assert tag in s and '/*QUESTIONS*/' in s
for name, text in (('quiz.html', s), ('quiz-next.js', js), ('quiz-questions.json', json.dumps(data, ensure_ascii=False))):
    assert '—' not in text, 'длинное тире в ' + name
s = s.replace('/*QUESTIONS*/', 'window.__quizQuestions = ' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + ';')
s = s.replace(tag, '<script>\n' + js + '</script>')
open(here + '/quiz-all.html', 'w', encoding='utf-8').write(s)
print('quiz-all.html', len(s))
