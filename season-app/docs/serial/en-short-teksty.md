# Короткие английские версии серий 2, 3, 4: тексты

11 декабря 2026. Только текст, видео не собиралось, ничего не записывалось и не публиковалось.

Основа: `en-adaptaciya.md` (правила и полные английские тексты), `PROMPT.md` разделы 17 и 18 (решения по коротким русским версиям), английские полные сборки `ep2-en`, `ep3-en`, `ep4-en` и короткие русские `ep2-short`, `ep3-short`, `ep4-short` в рабочей папке сессии. Индексы реплик ниже это индексы массива `C` в `vo.json` английской полной серии, времена в секундах внутри записи байки.

## Как считалась длина

В коротких русских сборках всё, что не крючок и не байка (тишина до крючка, паузы, карточка с голосом), занимает 7,7 с (серия 2: 7,66; серия 3: 7,83; серия 4: 7,71). Формула для английской: крючок + байка после вырезов + 7,7 с. Вырез считается от начала первой убранной реплики до начала первой оставшейся, то есть пауза перед вырезом сохраняется, как в русских. Все цифры расчётные, точная длина будет известна после сборки.

## Сводка

| Серия | Крючок | Байка после вырезов | Итого (расчёт) | Влезает в 60 с | Что записать заново |
|---|---|---|---|---|---|
| 2 | 3,0 с, уже записан | 49,6 с | около 60,3 с | на грани, скорее нет | только принцип на карточку (по желанию) |
| 3 | около 2,4 с, новый | 47,3 с | около 57,4 с | да | крючок, принцип на карточку |
| 4 | около 3,5 с, новый | 45,0 с | около 56,2 с | да | крючок, принцип на карточку (по желанию) |

---

## Серия 2 (Овечкин)

### 1. Крючок
Уже записан, менять не нужно:

> How do you break a record you don't believe in?

Ключ `d_hook`, файл `ep2-en/voice/d_hook.wav`, 2,99 с.

### 2. Что убрать из байки
Ключ байки `d_bayka` (56,19 с).

| Индекс C | Время | Текст |
|---|---|---|
| 5 | 16,22–19,30 | At the Dynamo school he stayed after practice with his father: |
| 6 | 19,68–22,28 | his father fed him pucks, and he kept shooting. |

Вырез 6,61 с (с 16,22 до 22,83). Байка после выреза: 49,58 с.

Стык после выреза:

> ...until you knock them all down, you do not go out to play. And in the evenings the boys begged the rink man not to turn off the lights, so they could shoot some more.

Читается связно, правка связки не нужна, новая запись байки не нужна.

Попутно для сборки: надпись `DYNAMO / AFTER PRACTICE` уходит вместе с вырезом (в русской короткой на этом месте стоит «ПО ВЕЧЕРАМ / СВЕТ НЕ ВЫКЛЮЧАТЬ», по-английски `IN THE EVENINGS / KEEP THE LIGHTS ON`).

### 3. Принцип на карточке
Текст карточки в полной английской серии: `A little better than yesterday. / Every day.`

Отдельной записи принципа голосом Деда нет. Слова звучат в двух репликах диалога:
- `d_l5` (`ep2-en/voice/d_l5.wav`), хвост фразы «...it means: a little better than yesterday», слова с 10,08 до 11,74 с. Перед ними пауза всего 0,24 с, и это конец длинной фразы.
- `d_l6` (`ep2-en/voice/d_l6.wav`), «Every day.», 1,16 с. Это ответ Малому.

Склеить можно, но интонация будет от разговора, а не от итога. В русской короткой принцип записан отдельно (`d2_fin_s`, «[тепло, спокойно] Чуть лучше, чем вчера. Каждый день.»). Совет: записать отдельно, тем же приёмом.

Текст для записи (Gramps, тепло и спокойно):

> A little better than yesterday. Every day.

Ожидаемая длина около 3,0 с.

### 4. Длина
3,0 (крючок) + 49,6 (байка) + 7,7 = около 60,3 с. Английский принцип на карточке чуть длиннее русского (около 3,0 с против 2,74 с), так что реально 60,3–60,6 с. В 60 с не влезает примерно на полсекунды.

Что можно сделать (ничего из этого не сделано, выбор за владельцем):
1. Без правки текста: поджать паузы между фразами байки при сборке. В английской записи паузы по 0,55–0,70 с, их больше десяти; если снять по 0,1 с с восьми пауз, выйдет около 59,5 с. Это решение сборки, слова те же.
2. Убрать C14 «And do you know what he said?» (вырез 1,71 с, итог около 58,6 с). Стык: «...they asked him if he would catch Gretzky's record. "I think it's impossible."» читается связно. Минус: расходится с русской короткой, где эта фраза осталась.
3. Убрать C8 «so they could shoot some more.» (вырез около 1,9 с, итог около 58,4 с). Стык: «...begged the rink man not to turn off the lights. You think he already had that shot back then?» читается связно, но C7 записана с интонацией продолжения (запятая), на слух может быть обрыв.

Совет: первый вариант, второй как запасной.

---

## Серия 3 (Руа)

### 1. Крючок
Русский: «Половина города хотела его обменять.» (2,27 с).

Основной:

> Half the city wanted to trade him.

7 слов, в темпе Деда около 2,3–2,5 с. Смысл и интрига те же, имя не названо.

Запасные:
- `Half the city wanted him traded.` Чуть короче и резче, для носителя звучит естественно.
- `Half the city wanted him gone.` Самый хлёсткий, но «gone» шире, чем «обменять»: теряется точное слово, которое потом повторяется в байке («time to trade Roy»).

Нужна новая запись (Gramps). Крючок из полной серии (`d3_h3`, про подмигивание, 5,85 с) в короткую не идёт.

### 2. Что убрать из байки
Ключ байки `d3_bayka` (61,04 с).

| Индекс C | Время | Текст |
|---|---|---|
| 0 | 0,06–3,57 | In the spring of ninety-three things were not going well for him, |
| 1 | 3,87–6,90 | and he said later himself that he was not playing well. |
| 8 | 25,39–28,91 | In game two Montreal lost four to one. |
| 12 | 36,42–37,87 | And do you know what happened next? |

Вырезы: 7,44 с (C0–C1), 4,12 с (C8), около 2,2 с (C12). Байка после вырезов: около 47,3 с. Подмигивание (C15–C18) остаётся.

Текст после вырезов:

> In January a Montreal newspaper asked the fans, and more than half of them said it was time to trade Roy. The playoffs began. Game one. Montreal leads two to nothing, and in the last two minutes Roy lets in two goals, and in overtime he lets in a third. You think they put him on the bench? The coach came to him and said: "I'm going to live and die with you." Ten overtimes in a row. And Montreal won all ten. And in the Final, in game four, with the score tied and one minute to go, he caught the puck, looked at the forward who was waiting for a rebound, and winked at him. Soon after, Montreal won the Cup, and the goalie was named the best player of the playoffs.

Стыки:
- «...he lets in a third. You think they put him on the bench?» Связно.
- «"I'm going to live and die with you." Ten overtimes in a row.» Связно, как в русской.
- Начало. Здесь отличие от русской короткой: там байка открывается фразой «Был такой вратарь, великий Патрик Руа, играл за Монреаль.», а в английской байке такой фразы нет (в полной английской серии героя называет реплика на скамейке `d3_n2`). Без неё после крючка сразу идёт «In January a Montreal newspaper asked the fans...», имя звучит в конце этой фразы («time to trade Roy»), а что он вратарь, понятно из надписи `GOALIE PATRICK ROY` и из «Roy lets in two goals». Смысл не теряется, но представления героя нет.

Два пути для начала (выбор за владельцем):
- **А, без вставки** (расчёт ниже сделан по нему). Ничего не записывать, кроме крючка и принципа.
- **Б, вставка из уже записанного.** В `ep3-en/voice/d3_n2.wav` вторая фраза «This was the great Patrick Roy.» стоит отдельно (слова с 3,09 до 4,95 с, перед ней пауза 0,5 с), её можно вырезать и поставить между крючком и байкой: «Half the city wanted to trade him. This was the great Patrick Roy. In January a Montreal newspaper asked the fans...». Новой записи не требует, добавляет около 2,3 с. Если на слух вырезка не ляжет, тот же текст записать заново.

Попутно для сборки: надпись `AFTER GAME 2` уходит (в русской короткой на её месте пусто), `GAME 2. SCORE 1:4` и `DOWN 0:2 IN THE SERIES` уходят вместе с C8. Слова «Stanley Cup» на экране нет, в речи «the Cup» и «the Final», менять не нужно.

### 3. Принцип на карточке
Текст карточки в полной английской серии: `Mess up. / Shake it off. / Play on.`

Голосом не озвучен нигде: в `ep3-en` последняя реплика Деда это `d3_l5` «Just don't get cocky.», принцип только на экране. Нужна запись.

Текст для записи (Gramps, тепло и спокойно, три коротких фразы с паузами):

> Mess up. Shake it off. Play on.

Ожидаемая длина около 2,6–3,0 с (русский `d3_fin_s` 2,5 с).

### 4. Длина
Путь А: 2,4 (крючок) + 47,3 (байка) + 7,7 = около 57,4 с. Влезает с запасом около 2,5 с.

Путь Б: около 59,7 с. Влезает впритык, запас 0,3 с; при сборке, скорее всего, придётся поджать паузы на полсекунды.

---

## Серия 4 (Эйрс)

### 1. Крючок
Русский: «Заливщик льда встал в ворота. И выиграл.» (3,80 с).

Основной:

> The man who cleaned the ice went in goal. And he won.

12 слов, в темпе Деда около 3,4–3,7 с с паузой перед «And he won». Слова «cleaned the ice» те же, что в полной английской серии («A man who drove this machine and cleaned the ice»), товарного знака нет.

Запасные:
- `The ice driver went in net. And he won.` Короче, около 2,8 с. «Went in net» это живой хоккейный оборот; «ice driver» носитель поймёт, но это не устоявшееся слово.
- `The guy who drove the ice machine went in net. And he won.` Самый разговорный, около 3,8 с. «The guy» ближе к речи Малого, чем Деда.

Нужна новая запись (Gramps). Крючок из полной серии (`d4_hook`, 9,67 с) в короткую не идёт.

### 2. Что убрать из байки
Ключ байки `d4_bayka` (67,35 с).

| Индекс C | Время | Текст |
|---|---|---|
| 2 | 6,80–8,32 | He used to be a goalie himself, |
| 3 | 8,62–11,46 | but in two thousand four he had to give up his career. |
| 4 | 12,06–13,84 | But he still went out on the ice: |
| 5 | 14,26–17,08 | for many years he filled in for goalies at practice. |
| 14 | 40,20–43,54 | He said later that he was shaking through the whole second period |
| 15 | 43,84–45,30 | and could not have stopped a puck |
| 16 | 45,36–46,08 | if he had to. |
| 17 | 46,68–47,92 | One of the players told him: |
| 18 | 48,18–51,22 | Just have fun. We don't care if you let ten goals in. |

Вырезы: 10,78 с (C2–C5) и 11,57 с (C14–C18). Байка после вырезов: около 45,0 с (русская 45,8 с).

Текст после вырезов:

> His name was David Ayres. He was forty-two years old, and he worked at a rink in Toronto. And he was also on the arena's list as the emergency backup goalie, in case some team lost both of its goalies at once. And then, on February twenty-second, twenty twenty, the visiting team loses both goalies in one game. They tell him: suit up, you are going in. The very first shot on him goes in, and the second one goes in too. And at the break he promised the room: "I'll be ready to go." And do you know what happened in the third? He stopped all seven shots, and the team won six to three. And the team he beat was the same guys he had helped at practice for many years.

Стыки:
- «...he worked at a rink in Toronto. And he was also on the arena's list...» Проверен отдельно: «also» теперь опирается на «worked at a rink» (работал на катке и ещё числился в списке), звучит естественно, как русское «И ещё числился». Правка не нужна.
- «...and the second one goes in too. And at the break he promised the room...» Связно.
- Концовка «the same guys he had helped at practice for many years» остаётся по решению владельца. После выреза C4–C5 про тренировки до этого места не говорится, фраза работает как развязка, так же, как в русской.

Новая запись байки не нужна.

Попутно для сборки: уходят надписи `BEFORE 2004 / GOALIE`, `2004`, `HOME TEAM PRACTICE / TORONTO`, `SECOND PERIOD` (в части про «трясся»), `VISITING PLAYER` с цитатой. Слова «Zamboni» и названий клубов нет ни в речи, ни на экране.

### 3. Принцип на карточке
Текст карточки в полной английской серии: `Backup / doesn't mean / a night off.`

Голосом звучит, но не на карточке, а в начале реплики на скамейке: `d4_l1` (`ep4-en/voice/d4_l1.wav`), первые слова «Backup doesn't mean a night off.», с 0,06 до 1,98 с, после них пауза 0,42 с, вырезать можно чисто. Интонация там быстрая, это ответ Малому. В русской короткой принцип записан отдельно (`d4_fin_s`, «[негромко, тепло, по-отечески] Запасной не значит выходной.»). Совет: записать отдельно; вырезка из `d4_l1` годится как запасной вариант без траты знаков.

Текст для записи (Gramps, негромко, тепло, по-отечески):

> Backup doesn't mean a night off.

Ожидаемая длина около 2,2–2,4 с.

### 4. Длина
3,5 (крючок) + 45,0 (байка) + 7,7 = около 56,2 с. Влезает с запасом около 3,5 с даже с самым длинным запасным крючком.

---

## Список на запись (всё Gramps)

| Серия | Ключ (предложение) | Текст | Обязательно |
|---|---|---|---|
| 2 | `d_fin_s` | A little better than yesterday. Every day. | желательно (иначе склейка из `d_l5` и `d_l6`) |
| 3 | `d3_hook_s` | Half the city wanted to trade him. | да |
| 3 | `d3_fin_s` | Mess up. Shake it off. Play on. | да |
| 4 | `d4_hook_s` | The man who cleaned the ice went in goal. And he won. | да |
| 4 | `d4_fin_s` | Backup doesn't mean a night off. | желательно (иначе вырезка из `d4_l1`) |

Всего 192 знака текста без пометок интонации. Байки всех трёх серий перезаписывать не нужно: вырезы делаются ножницами по готовым записям.

## Вопросы владельцу

1. Серия 2 не влезает в 60 с примерно на полсекунды. Поджать паузы при сборке (текст тот же) или убрать «And do you know what he said?»?
2. Серия 3: начинать сразу с «In January...» или вставить после крючка уже записанное «This was the great Patrick Roy.» (впритык к 60 с)?
3. Крючки серий 3 и 4: основной вариант или один из запасных?
4. Принцип на карточке в сериях 2 и 4: записать отдельно, как в русских, или взять вырезки из диалога?
