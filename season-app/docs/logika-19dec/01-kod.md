# 1. Где лежит код игры и как его собрать

Разбор сделан по коду на коммите `81b1f51` (19.12.2026 19:36 UTC), ветка `claude/retro-game-style-site-do0xje`.

- Репозиторий (публичный): https://github.com/restomoderator-cmyk/Champs-edge/tree/claude/retro-game-style-site-do0xje/season-app
- Полный архив папки `season-app` без тяжёлых папок (`art/`, `audio-draft/`, `assets/`) и без больших сборок html лежит в закрытом хранилище `champs-edge-files`, папка «Игра/Код и логика игры (20.12.2026 …)», и на Google Диске (частями до 1 МБ).
- Готовая сборка одной страницей `season-next.html` лежит там же в закрытом хранилище (на Диск не кладётся, она 13,8 МБ: в неё вшиты все картинки и звуки).

## Как собрать

```
cd season-app
python3 build_next.py                     # пишет season-next.html, test-next.html и check-next.js в season-app
SEASON_OUT=/tmp/sb python3 build_next.py  # то же, но в другую папку (так делался этот разбор)
```

`check-next.js` это весь код игры одним файлом, уже после всех патчей (около 10 100 строк, 1,8 МБ). Его удобно читать и разбирать скриптами. `season-next.html` то же самое плюс шрифты, спрайты и картинки из `assets/` (без `assets/` игра рисует заглушки).

Нужны: Python 3, папка `js/` и `css/`, `fonts/` уровнем выше (`Champs-edge/js/main.js`, `css/style.css`). Сеть не нужна.

## Как устроена сборка (`build_next.py`)

1. Берёт каркас `base.html` и движок матча `engine-next.js`.
2. По порядку накладывает патчи. Каждый патч это скрипт Python, который ищет кусок текста в собранной странице и заменяет его (`rep`, `fin`) или вставляет модуль `*-next.js` перед якорем (`function runMatch(id) {`, `pxHomeFix();\n  home();`):

| # | Патч | Что делает |
|---|---|---|
| 1 | `patch2.py` | вставляет матч из `engine-next.js` в каркас, первые правки текстов |
| 2 | `patch-next.py` | главный патч: 418 замен текста; вставляет `scenes-next.js`, `extras-next.js`, `fx-next.js` … `fx7-next.js`, `show-next.js`, `show2-next.js`, `lessons-next.js`, `kit-next.js`, `air-next.js`, `week-next.js`, `daily-next.js`, `char-next.js`, `season-next.js`, `ded-next.js`, `net-next.js`, `ui3-next.js`, а в конец `paths-next.js`, `scenes23-next.js`, `p3-next.js` |
| 3 | `patch-r12.py` | `r12-next.js`, `r12c-next.js`: механики пути 3 и финал, древо навыков |
| 4 | `patch-r13.py` | `r13-next.js`: карточка «Цена Метеора», звук |
| 5 | `patch-r14.py` | `hub-next.js`: главный экран с нижней панелью |
| 6 | `patch-art.py` | `art-next.js`: рисунки художницы |
| 7 | `patch-r15.py` | `slalom-next.js`, `quiz-next.js`: новый «Матч дня» |
| 8 | `patch-dvor.py` | `minigames/dvor-next.js`, `3na3-next.js`, `air2-next.js`, `rekord-next.js` и клей `yard-next.js`: живой двор |
| 9 | `patch-gift.py` | `gift-next.js`: подарок первому составу |
| 10 | `patch-pl.py` | `pl-next.js`: графика PixelLab (игроки, эффекты) |
| 11 | `patch-pl2.py` | `pl2-next.js`: графика PixelLab (раздевалки, арены) |
| 12 | `patch-en.py` | `en-next.js` и словарь `en-data.json`: английская версия |

3. Вшивает шрифты, спрайты из `../js/main.js` и файлы из `assets/` (картинки, звук) и пишет три файла.

**Важно для чтения логики.** Тексты и условия в `*-next.js` не всегда окончательные: `patch-next.py` правит часть строк при сборке. Поэтому документы этого пакета собраны по `check-next.js`, а номера строк даны по исходникам. Где строка в сборке отличается от исходника, у номера стоит звёздочка (`engine-next.js:1189*`); где строки в исходниках нет совсем (её целиком пишет патч), стоит `сборка:N`, номер строки в `check-next.js`.

Кроме патчей, часть сюжета меняется уже при запуске игры: `chain20()` переносит 12 сюжетных матчей пути 1 в цепочку из 20, `story58()` и `story912()` (в `engine`, собраны патчем) заменяют решения трёх матчей пути 1. Это учтено в документах 03–06.

## Файлы и что в них (по одной строке)

Сюжет и логика (главное для этого пакета):

| Файл | Что в нём |
|---|---|
| `base.html` | каркас страницы, объект сохранения `S` (`blank()`), список матчей пути 1, `save()` в localStorage `ce-season-mvp-3` |
| `engine-next.js` | матч, решения (`decide`, `chose`), итог матча (`finish`), шкалы доверия, раздевалки и репутации (`worldAfter`), порядок экранов после матча (`after`) |
| `scenes-next.js` | движок сцен в раздевалке и сцены пути 1 (сюжеты 1–12), разговоры раздевалки пути 1 (`homeLines`) |
| `extras-next.js` | перенос пути 1 в цепочку из 20 (`chain20`), решения «правда» и «вечер», последняя атака, экран итога пути 1 |
| `char-next.js` | три характера (Капитан, Мастер, Боец), очки характера за решения, сцены характеров |
| `paths-next.js` | пути 2 и 3: матчи 21–60, решения перед и после матчей (`d3`), слава и зеркало, Аня, разговоры раздевалки (`pxTalk2`, `pxHub`), итоги путей, блокнот Деда, ролики «Семь лет» и «Три года» |
| `scenes23-next.js` | сцены путей 2 и 3 (21a … 60d) |
| `p3-next.js` | своя механика пути 3: кнопка «Метеор», рост Малого, последняя атака финала |
| `r12-next.js`, `r12c-next.js`, `r13-next.js` | механики пути 3 и финала, древо навыков, карточка «Цена Метеора» |
| `ded-next.js` | бонусный путь «Ты теперь Дед»: три мальчика, шкала, блокнот |
| `fx6-next.js` | пролог (четыре кадра до первого матча), наборы тестера |
| `fx3-next.js` | «Внутренний лёд», ночной каток, ключ от двора (`coldRow`, `night`) |
| `fx5-next.js` | карточки фишек в раздевалке (`introNext`), книга находок, флаги `ft` |

Остальное (матч, графика, мини-игры, сервис):

| Файл | Что в нём |
|---|---|
| `fx-next.js`, `fx2-next.js`, `fx4-next.js`, `fx7-next.js` | фишки матча: «Зона», судья, газета, перемотка, финты, планшет, празднования |
| `show-next.js`, `show2-next.js` | короткие показы вместо текста |
| `lessons-next.js` | уроки путей 2 и 3 |
| `kit-next.js`, `art-next.js`, `pl-next.js`, `pl2-next.js` | форма клубов и графика |
| `ui3-next.js`, `hub-next.js` | надписи на льду, главный экран |
| `daily-next.js`, `slalom-next.js`, `quiz-next.js` | «Матч дня», слалом, квиз Деда |
| `season-next.js` | «Сезон за сезоном» после сюжета |
| `week-next.js`, `yard-next.js`, `air-next.js`, `minigames/*-next.js` | «Моя неделя», двор и мини-игры |
| `net-next.js`, `gift-next.js`, `en-next.js` | сеть, подарок первому составу, английская версия |

Проверочные скрипты (`*check.js`, `pathbot.js`, `sim*.js`) лежат рядом, в этом разборе они не запускались.

## Скрипты этого пакета (`season-app/tools/logika/`)

| Скрипт | Что делает |
|---|---|
| `razbor.js` | читает `check-next.js` и находит все реплики с условиями, все решения с последствиями и все переменные `S.*` с местами записи и чтения. Пишет JSON в папку вывода |
| `otchet.js` | делает из JSON документы `03-uslovija-replik.md`, `06-resheniya.md`, `02-prilozhenie-mesta.md` |
| `dostizhimost.js` | перебирает все сочетания решений с событиями кода и выводит пределы переменных и какие концовки набираются; проверяет, что условия реплик ссылаются на существующие варианты решений. Вывод: `05-prilozhenie-vyvod.txt` |

```
cd season-app
SEASON_OUT=/tmp/sb python3 build_next.py
node tools/logika/razbor.js /tmp/sb/check-next.js /tmp/sb/vyvod
node tools/logika/otchet.js /tmp/sb/vyvod docs/logika-19dec
node tools/logika/dostizhimost.js /tmp/sb/vyvod /tmp/sb/check-next.js > docs/logika-19dec/05-prilozhenie-vyvod.txt
```

Нужен Node.js и пакет `acorn` (разбор JavaScript). Игра при этом не запускается.
