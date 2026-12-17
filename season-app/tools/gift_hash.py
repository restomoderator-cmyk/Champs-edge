"""Отпечаток кода подарка «Первый состав» для сборки игры.
Запуск: python3 tools/gift_hash.py КОД [КОД2 ...]
Печатает по строке на код: отпечаток. Эту строку владелец кладёт в season-app/gift-hashes.txt (одна строка на код)
и пересобирает игру: SEASON_GIFT_TEST=0 python3 build_next.py. Сам код в репозиторий не кладётся.
Регистр, пробелы и чёрточки в коде не важны: остаются только латинские буквы и цифры. Длина от 6 знаков, совет: 10 и больше.
Считается так же, как в gift-next.js: SHA-256 с солью, 3000 кругов."""
import hashlib, re, sys
SALT, N = 'ce-first-line', 3000
def norm(c): return re.sub(r'[^0-9A-Z]', '', str(c).upper())[:40]
def gift_hash(code):
    c = norm(code); h = hashlib.sha256((SALT + ':' + c).encode()).hexdigest()
    for _ in range(1, N): h = hashlib.sha256((h + ':' + c).encode()).hexdigest()
    return h
if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    for a in sys.argv[1:]:
        if len(norm(a)) < 6: print('слишком короткий код (нужно от 6 латинских букв и цифр):', a); sys.exit(1)
        print(gift_hash(a))
