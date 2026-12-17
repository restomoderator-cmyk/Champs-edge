# Сверка английского перевода с текущей игрой (17 декабря)

Перевод переводчика сделан 11 декабря (5 010 строк). С тех пор игра менялась: круги правок 12–15, новый «Матч дня», двор, рисунки. Ночью 17 декабря весь русский текст текущей сборки сверен с таблицей перевода.

## Итог в цифрах

- Строк в таблице переводчика: 5 077 (вместе со словарём).
- Русских строк, которых в таблице не было (новые или изменённые после 11 декабря): 594. Все переведены заново, как пишет носитель языка, по словарю проекта (Gramps, Kiddo, BACKYARD, Focus, Aim, Character, Reset).
- Строк таблицы, которых в игре больше нет: 133. Они остались в словаре и ничему не мешают.
- Мини-игры двора, 3 на 3, слалом, квиз и «Матч дня» двуязычные сами, их английский писался вместе с русским; в них проверено, что в английском режиме не остаётся русских букв.

## Что изменилось по сюжету и смыслу

- **Путь 3, смерть Деда и финал.** Сцены после ухода Деда, финальные сцены и «воспоминания» в шкафчике появились или переписаны после перевода. Английский написан заново, тон спокойный, без пафоса, как и в русском.
- **«Цена Метеора».** Карточка перед матчем и её итог после матча (гол, без гола) новые.
- **Удаления, большинство и блок броска.** Новые надписи на льду («У НИХ НА ОДНОГО МЕНЬШЕ», «ВАС МЕНЬШЕ») и подсказки.
- **Подарки.** Реплики дарителей (Дед, Батя, Шеф, Кэп и другие), сроки службы подарка, полка «На память» с вещами прошлых путей.
- **Главный экран (хаб) и листы.** Новые кнопки, подписи листов «Ещё», «Двор», «Матч дня», таблица сезона.
- **Дерево навыков, коды, настройки.** Новые подписи, починка навыка, ввод кода, выбор гудка, выбор языка.
- **Празднования гола и приёмы.** Названия празднований, замки приёмов («откроется после матча N»).
- **Дед, истории ребят.** Подписи карточек (Тихий, Порох, Трибуна) и новые реплики.
- **Журнал для тестера.** Строки журнала («открыл раздел», «начато заново») тоже переведены: журнал английского тестера читается по-английски.

## Что поправлено в старом переводе

- Старый черновой словарь внутри игры (слова exhale, core, line) больше не используется: всё идёт по словарю переводчика.
- «1 times», «1 shots» и подобное исправляется само на единственное число (вопрос переводчика о формах слова).
- Кавычки-ёлочки заменяются на английские.
- «← YARD» в квизе стало «← BACKYARD».
- Составные строки (имя + реплика, «44 · МАЛОЙ», «Кедры», Кедроград · вратарь-стена) собираются из переведённых частей.

## Как игра подбирает перевод

Игра часто склеивает один текст из нескольких готовых фраз (карточка перед матчем, итог, подсказка). Поэтому перевод ищется по шагам: вся строка целиком; строка с подстановками (числа, имена); та же строка в другом регистре; отдельные предложения (каждое по словарю); известные куски внутри строки; отдельные имена. Всё, что не перевелось, попадает в журнал проверки `encheck.js`, и боты в английском режиме тоже пишут такие находки.

Что нарисовано, а не написано:
- Табличка «ВЫХОД НА ЛЁД» в раздевалке нарисована художницей по-русски. В английском поверх неё игра пишет TO THE ICE. Лучше попросить у художницы английскую табличку.
- Реклама на бортах «ГРАНИ ЧЕМПИОНОВ» тоже рисунок. В английском вместо него игра пишет текст CHAMPION'S EDGE.
- Диктор арены («Гол! Номер 9...») в английском говорит английским голосом телефона.

## Полный список новых и изменённых строк

### Движок и общие экраны (124)

| Русский | English |
|---|---|
| , без гола | , no goal |
| , гол | , goal |
| . Какие именно, покажет следующая игра в этом матче. | . The next game of this series will show which ones. |
| 6 знаков или длинный код | 6 characters or a long code |
| II ПАУЗА | II PAUSE |
| {} {} −{}. Починить можно в «Навыках» за {} {} | {0} {1} −{2}. You can fix it in Skills for {3} {4} |
| {}Матч пойдёт дальше, когда нажмёшь «Продолжить матч». {} | {0}The game picks back up when you tap "Keep Playing." {1} |
| «Возьмите мою дощечку, на ней нарисована вся наша игра. Когда знаешь, куда бежать, голова остаётся холодной. И улыбайтесь почаще.» Голова греется меньше. | "Take my clipboard. Our whole game is drawn on it. When you know where to go, your head stays cool. And smile more often." Your head heats up less. |
| «Держи мои старые перчатки. В них я забил свою первую сотню, и рука в них не дрожит. Только не потеряй.» Бросок сильнее. | "Take my old gloves. I scored my first hundred in them, and your hand won't shake in them. Just don't lose them." Harder shot. |
| «Забирай мою запасную клюшку. В этой лиге она играет дольше тебя, зато бросает от души.» Бросок сильнее. | "Take my spare stick. It's been in this league longer than you have, but it shoots like it means it." Harder shot. |
| «Коньки я наточил тебе сам, своим камнем. Лезвие теперь держит лёд, а остальное зависит от твоих ног.» Скорость выше. | "I sharpened your skates myself, with my own stone. The blades will hold the ice now. The rest is up to your legs." Speed goes up. |
| «Мы расписались на нём всем сектором. Носи его и помни, что за тебя здесь болеют даже в самый плохой вечер.» Голова греется меньше. | "Our whole section signed it. Wear it and remember: we're pulling for you here, even on your worst night." Your head heats up less. |
| «Натри крюк моим воском, и шайба сама к нему прилипнет. Только никому не рассказывай, что это я с тобой поделился.» Бросить в касание можно дольше. | "Rub my wax on your blade and the puck sticks to it all by itself. Just don't tell anybody I shared it with you." Longer window for one-timers. |
| «Они вощёные. Затягивай туже, тогда конёк сидит как родной. Свои я меняю раз в сезон, а эти держи себе.» Скорость выше. | "They're waxed. Pull them tight and the skate fits like it grew there. I swap mine once a season, but these are yours to keep." Speed goes up. |
| «Это мой первый тренерский свисток, ещё с тех времён, когда я носил конусы. Повесь его в шкафчике: как вспомнишь мой свист, ноги сами побегут.» Скорость выше. | "That's my first coaching whistle, from back when I was the guy carrying the cones. Hang it in your locker: think of my whistle and your legs will get going on their own." Speed goes up. |
| «Это мой счастливый напульсник, я в нём забил первую шайбу за „Сталеваров“. Возьмите, вам он сейчас нужнее. Кисть в нём работает как пружина.» Бросок сильнее. | "This is my lucky wristband. I scored my first goal for the Steelmen in it. Take it, you need it more than I do right now. Your wrist snaps like a spring in it." Harder shot. |
| «Это мой термос, в нём чай с чабрецом. Глотни между сменами, и голова сразу встанет на место. Мне помогает даже после третьей штанги за вечер.» Голова греется меньше. | "That's my thermos. Thyme tea. Take a sip between shifts and your head snaps right back into place. Works for me even after my third post of the night." Your head heats up less. |
| «Это моя счастливая лента. С ней я попал в штангу всего два раза за матч, а это мой рекорд. Мотай её на крюк.» Бросить в касание можно дольше. | "This is my lucky tape. With it on, I only hit the post twice in one game, and that's my record. Wrap it on your blade." Longer window for one-timers. |
| «Я связала их сама, пока смотрела твои матчи. В хоккее я так ничего и не поняла, зато руки у тебя теперь будут тёплые и мягкие.» Бросить в касание можно дольше. | "I knitted them myself while I watched your games. I still don't get hockey, but now your hands will be warm and soft." Longer window for one-timers. |
| · ИГРА | · GAME |
| АНКЕТА НОВИЧКА | ROOKIE PROFILE |
| Быстро нажми правым: сильный бросок без прицела. Летит быстро, но широко. | Quick tap with your right finger: a hard shot with no aim. It flies fast but wide. |
| В ВОРОТАХ: | IN NET: |
| В ИГРЕ | IN THE GAME |
| ВАРЕЖКИ АНИ | ANYA'S MITTENS |
| ВЕДЁШЬ В ДВЕ ШАЙБЫ: ИХ ВРАТАРЬ СЕЙЧАС БЕРЁТ ВСЁ | UP BY TWO: THEIR GOALIE IS STOPPING EVERYTHING NOW |
| ВОСК ПРИНЦА | PRINCE'S WAX |
| ВЫЙТИ ИЗ МАТЧА | LEAVE THE GAME |
| Введи 6 знаков или вставь длинный код. Текущий прогресс на этом телефоне заменится. | Enter 6 characters or paste a long code. It will replace the progress on this phone. |
| Води слева внизу: ведёшь игрока. Отпустил: он катится дальше туда же. С шайбой не въезжай в красную рамку вратаря и не касайся защитников. | Slide your finger at bottom left to skate. Let go and your player keeps gliding the same way. With the puck, stay out of the goalie's red box and don't touch the defensemen. |
| Выбери три черты характера. Когда ты верен им в игре, заряжается характер. | Pick three character traits. When you stay true to them in the game, your Character charges. |
| Выбрано: | Picked: |
| ДЛИННЫЙ КОД (БЕЗ ИНТЕРНЕТА) | LONG CODE (NO INTERNET) |
| ДОЩЕЧКА ШЕФА | CHIEF'S CLIPBOARD |
| Длинный код пересылай файлом или почтой: Telegram режет длинные сообщения. | Send the long code as a file or by email: chat apps can cut long messages off. |
| Доверие: в концовке тебе дадут меньше времени | Trust: you'll get less ice time late in the game |
| Доверие: характер заряжен на старте | Trust: Character starts charged |
| Если выйдешь, матч дня встанет на паузу: доиграть его можно до полуночи. Не доиграешь: засчитается счёт на момент выхода. | If you leave, the Daily Game pauses: you can finish it until midnight. If you don't, the score at the moment you left counts. |
| Если выйдешь, счёт этого матча не сохранится. | If you leave, this game's score won't be saved. |
| ЖМИ «ФИНТ»: ЛАКРОСС ИЗ-ЗА ВОРОТ | TAP "DEKE": LACROSSE FROM BEHIND THE NET |
| ЖМИ СПРАВА | TAP RIGHT |
| ЗАМРИ | HOLD STILL |
| ЗАРЯЖЕН | CHARGED |
| ЗАЧЕМ | WHY |
| ЗВЁЗДЫ | STARS |
| Заряжается, когда ты верен своим чертам характера: в решениях на скамейке и поступками на льду. Сейчас: | It charges when you stay true to your traits: in your choices on the bench and in what you do on the ice. Right now: |
| Звёзд: | Stars: |
| Здесь можно включить или выключить звук. | You can turn the sound on or off here. |
| Здесь можно сменить {} и звук. | You can change {0} and the sound here. |
| ИТОГ ПУТИ 3: путь пройден | PATH 3 RESULT: path complete |
| КНОПКА СПРАВА | BUTTON ON THE RIGHT |
| КОМАНДА | TEAM |
| КОМБИНАЦИИ НЕТ | NO PLAY SET |
| КОРОТКИЙ КОД | SHORT CODE |
| КТО ТЫ БЕЗ ШАЙБЫ, МАЛОЙ? | WHO ARE YOU WITHOUT THE PUCK, KIDDO? |
| Как ты провёл вечер, так и начнёшь матч. Вратарь почти не греется: его берут терпением. | How you spent last night is how you start the game. Their goalie barely heats up: you beat him with patience. |
| Код работает на любом телефоне с интернетом. В коде только матчи, звёзды и выбор, имени нет. | The code works on any phone with internet. It holds only your games, stars and choices. No name. |
| Красная полоса сверху: давление соперника. Растёт само и прыгает от каждой твоей потери. Заполнилась: тебе забили. Твой гол её отбрасывает. | The red bar up top is opponent pressure. It grows on its own and jumps every time you lose the puck. When it fills up, they score. Your goal knocks it back. |
| ЛЕВЫЙ | LEFT |
| Линия стала шире ворот. Потяни палец и держи, пока она не сожмётся в точку. Это около секунды. | The line got wider than the net. Pull your finger back and hold until it shrinks to a dot. That takes about a second. |
| МОИ ЗВЁЗДЫ И РЕШЕНИЯ | MY STARS AND CHOICES |
| НАПУЛЬСНИК МАЛОГО | KIDDO'S WRISTBAND |
| НАЧАТО ЗАНОВО: прогресс сброшен, журнал сохранён | STARTED OVER: progress reset, log kept |
| Нарисовать партнёру новую линию. Она заработает со следующего выхода 2 в 1 или 2 в 0. | Draw your teammate a new route. It kicks in on your next 2-on-1 or 2-on-0 rush. |
| Ничьих в хоккее нет. Двадцать секунд до первого гола. Давление соперника растёт: потеряешь шайбу, забьют тебе. | There are no ties in hockey. Twenty seconds, next goal wins. Opponent pressure is climbing: lose the puck and they score. |
| Новая линия сохранена. Она заработает со следующего выхода 2 в 1 или 2 в 0. | New route saved. It kicks in on your next 2-on-1 or 2-on-0 rush. |
| Новое: кураж. Три идеальных гола подряд, и на восемь секунд фокус и пас становятся быстрее. Любой промах или гол соперника его обрывает. | New: flow. Three perfect goals in a row, and for eight seconds your focus and passes get faster. Any miss or goal against breaks it. |
| ПАУЗА И НАСТРОЙКИ | PAUSE & SETTINGS |
| ПЕРЧАТКИ КОРОЛЯ | KING'S GLOVES |
| ПРАВЫЙ | RIGHT |
| ПУСТ | EMPTY |
| ПУТЬ 1 · ТАЛАНТ | PATH 1 · TALENT |
| Пауза и настройки | Pause and settings |
| Подержи палец ровно секунду. Это фокус: прицел сужается, голова остывает. Кистевой бросок, точный. | Hold your finger still for one full second. That's focus: your aim tightens and your head cools. A wrist shot, right on target. |
| Получи код из 6 знаков и введи его на другом телефоне. | Get a 6-character code and enter it on your other phone. |
| Раздевалка: пас быстрее обычного | Locker room: passes are faster than usual |
| Раздевалка: пас медленнее обычного | Locker room: passes are slower than usual |
| Репутация: решит, куда ты попадёшь в конце пути | Reputation: it decides where you land at the end of the path |
| СВИСТОК БАТИ | POPS' WHISTLE |
| СКОПИРОВАТЬ ДЛИННЫЙ КОД | COPY LONG CODE |
| СТЫЧКИ: ВКЛЮЧЕНЫ. Примерно в каждом третьем матче соперник цепляет тебя, не чаще раза за матч. Ответить или удержаться, решаешь ты | SCRAPS: ON. In about every third game an opponent gets in your face, no more than once a game. Hit back or hold back: your call |
| Серия идёт до | First to |
| Скопировано. Telegram режет длинный код, пересылай файлом или почтой. | Copied. Chat apps can cut a long code off, so send it as a file or by email. |
| Слева | On the left |
| Справа | On the right |
| ТЕЛЕФОН В ДРУГУЮ КОМНАТУ | PHONE IN ANOTHER ROOM |
| ТЕРМОС ШТАНГИ | POSTY'S THERMOS |
| Твой выбор отмечен точкой и уже работает. Можно выбрать другой. Вернуться к паузе: кнопка «Назад». | Your pick is marked with a dot and already working. You can pick another one. To get back to the pause menu, tap "Back." |
| Третья звезда этого матча: | This game's third star: |
| Три периода по 35 секунд. | Three periods, 35 seconds each. |
| Финал выигран, и его итог остаётся в истории. | You won the final, and that result stays in the books. |
| Форма: фокус медленнее обычного | Form: focus builds slower than usual |
| Форма: фокус набирается быстрее обычного | Form: focus builds faster than usual |
| Форма: фокус обычный | Form: normal focus |
| ХАРАКТЕР: ЗАРЯЖЕН | CHARACTER: CHARGED |
| ХАРАКТЕР: ПУСТ | CHARACTER: EMPTY |
| Характер это твои три черты. Два быстрых тапа левым пальцем: горячая голова сразу остывает. Потом его надо зарядить заново. | Character is your three traits. Two quick taps with your left finger and a hot head cools right down. After that you have to charge it up again. |
| Цена: | Cost: |
| ШНУРКИ КЭПА | CAP'S LACES |
| ШУМ УШЁЛ | NOISE GONE |
| Шайбу тебе пасует партнёр у борта. Принял: коснись справа внизу и держи: появится прицел. Веди палец вбок: метка в воротах едет за ним. Отпусти: бросок. | A teammate at the boards passes you the puck. Got it? Touch bottom right and hold: your aim shows up. Slide your finger sideways and the mark in the net follows it. Let go to shoot. |
| Это теперь твой ритуал перед игрой | This is your pre-game ritual now |
| Юниорская лига. Ты в команде «Северный Ветер» из Ледогорска. Тренер выпускает тебя в первой смене. Вратарь соперника новичок: двигается медленно. | Junior league. You're on the North Wind, out of Icemont. Coach sends you out on the first shift. Their goalie is a rookie: he moves slowly. |
| бросил сам | shot it himself |
| в паузе нарисовал новую линию на планшете | drew a new route on the board during a pause |
| вратарь | goalie |
| заряжен. | charged. |
| из 12 | of 12 |
| из 3 | of 3 |
| из 36 | of 36 |
| карточка «Цена Метеора» перед матчем | "Meteor's Price" card before the game |
| карточка «Цена Метеора»: Метеор № {}{} | "Meteor's Price" card: Meteor #{0}{1} |
| комбинацию на планшете | the play on your board |
| отдал пас | passed |
| открыл раздел {} | opened section {0} |
| очка | points |
| очко | point |
| очков | points |
| побед. | wins. |
| последняя атака финала: {} | last rush of the final: {0} |
| пуст. | empty. |
| слева | on the left |
| справа | on the right |
| ★ Твоя черта: | ★ Your trait: |

### составные строки и найденное при обходе экранов и прогонах ботов (111)

| Русский | English |
|---|---|
| + БУМ | + BOOM |
| + НИЗ | + LOW |
| {} · ОТКРОЕТСЯ ПОСЛЕ МАТЧА {} · НА ЭКРАНЕ ▼ | {0} · UNLOCKS AFTER GAME {1} · ON SCREEN ▼ |
| {} · ОТКРОЕТСЯ ПОСЛЕ МАТЧА {} · ПОСМОТРЕТЬ | {0} · UNLOCKS AFTER GAME {1} · WATCH |
| {} · игра {} · счёт в серии {}:{} | {0} · game {1} · series {2}:{3} |
| {}. Ты, № {} | {0}. You, #{1} |
| {}: «{}» | {0}: "{1}" |
| {}: откроется {} | {0}: unlocks {1} |
| «Свои» | Scrimmage |
| БЫСТРЕЕ | FASTER |
| Бросить в касание можно дольше. | Longer window for one-timers. |
| Бросков в полном фокусе: {}, нужно было шесть. | Shots at full focus: {0}. You needed six. |
| Бросок сильнее. | Harder shot. |
| В серии {}, {}: тогда в серии станет 3:3 и всё решит седьмой матч. | Series {0}, {1}: then it's 3:3 and Game 7 decides it all. |
| ВАС МЕНЬШЕ: СОПЕРНИК ДАВИТ СИЛЬНЕЕ | YOU'RE A MAN DOWN: THEY PRESS HARDER |
| ВОСПОМИНАНИЕ | FLASHBACK |
| ВТОРАЯ | TWO |
| ВТОРОЙ | SECOND |
| Веер | Fan |
| Возьмите мою дощечку, на ней нарисована вся наша игра. Когда знаешь, куда бежать, голова остаётся холодной. И улыбайтесь почаще. | Take my clipboard. Our whole game is drawn on it. When you know where to go, your head stays cool. And smile more often. |
| ГОЛОВА ▲ НАМНОГО ТЕПЛЕЕ | HEAD ▲ MUCH WARMER |
| ГОЛОВА ▲ ТЕПЛЕЕ | HEAD ▲ WARMER |
| ГОЛОВА ▼ НАМНОГО ХОЛОДНЕЕ | HEAD ▼ MUCH COOLER |
| ГОЛОВА ▼ ХОЛОДНЕЕ | HEAD ▼ COOLER |
| Голова греется меньше. | Your head heats up less. |
| ДОВЕРИЕ МАЛОГО ▲ +{} | KIDDO'S TRUST ▲ +{0} |
| ДОВЕРИЕ МАЛОГО ▼ −{} | KIDDO'S TRUST ▼ −{0} |
| Двор: игра для себя | Backyard: play for fun |
| Держи мои старые перчатки. В них я забил свою первую сотню, и рука в них не дрожит. Только не потеряй. | Take my old gloves. I scored my first hundred in them, and your hand won't shake in them. Just don't lose them. |
| Ещё: матчи, таблица, планшет, сезоны, неделя, Дед | More: games, standings, board, seasons, week, Gramps |
| ЗАЧЕМ ЭТО БЫЛО. | WHY THIS MATTERED. |
| Забирай мою запасную клюшку. В этой лиге она играет дольше тебя, зато бросает от души. | Take my spare stick. It's been in this league longer than you have, but it shoots like it means it. |
| Зеркало {}: горит черт {} из 3. Нажми, чтобы прочитать, что это значит | The Mirror is {0}: {1} of 3 traits lit. Tap to read what that means |
| Зеркало: потускнело черт {} из 3, кнопке «Характер» на льду нужно на {} {} больше. | The Mirror: {0} of 3 traits have dimmed, so the Character button on the ice needs {1} more {2}. |
| ИГРА БЕЗ СЕТИ: СКАЧАТЬ ФАЙЛ | OFFLINE GAME: DOWNLOAD FILE |
| Коньки я наточил тебе сам, своим камнем. Лезвие теперь держит лёд, а остальное зависит от твоих ног. | I sharpened your skates myself, with my own stone. The blades will hold the ice now. The rest is up to your legs. |
| М{} ×{} | G{0} ×{1} |
| М{}: {} | G{0}: {1} |
| Меня зовут... | My name is... |
| Мы расписались на нём всем сектором. Носи его и помни, что за тебя здесь болеют даже в самый плохой вечер. | Our whole section signed it. Wear it and remember: we're pulling for you here, even on your worst night. |
| На свитере капитанская буква. | You're wearing the C now. |
| Наверное. | I guess. |
| Навыки: очков развития {} | Skills: {0} skill points |
| Нажми сюда, чтобы скрыть. | Tap here to hide. |
| Нажми, чтобы прочитать силу и цену | Tap to read its edge and cost |
| Натри крюк моим воском, и шайба сама к нему прилипнет. Только никому не рассказывай, что это я с тобой поделился. | Rub my wax on your blade and the puck sticks to it all by itself. Just don't tell anybody I shared it with you. |
| Новое: лидер без слов. | New: leading without words. |
| Новое: нажми, чтобы прочитать силу и цену | New: tap to read its edge and cost |
| Новое: чёрная работа. | New: the dirty work. |
| Он сыграл {} : {}. Звёзд за голову: {}. Твой ход. | He played {0} : {1}. Head stars: {2}. Your turn. |
| Они вощёные. Затягивай туже, тогда конёк сидит как родной. Свои я меняю раз в сезон, а эти держи себе. | They're waxed. Pull them tight and the skate fits like it grew there. I swap mine once a season, but these are yours to keep. |
| ПЕРВАЯ | ONE |
| ПЕРВЫЙ | FIRST |
| ПОДРОБНЕЕ О МАТЧЕ ▾ | MORE ABOUT THE GAME ▾ |
| ПОЛЕВОЙ | ATTACKER |
| ПОЛУЧАЮ КОД... | GETTING CODE... |
| ПОЛУЧИТЬ КОРОТКИЙ КОД | GET A SHORT CODE |
| ПРАЗДНОВАНИЕ | CELEBRATION |
| ПРАЗДНОВАНИЕ ГОЛА: {} | GOAL CELEBRATION: {0} |
| Пауза | Pause |
| С другом: матч дня, аэрохоккей и вызов по коду | With a friend: Daily Game, air hockey and code challenges |
| СВЕРНУТЬ ПОДРОБНОСТИ ▴ | HIDE DETAILS ▴ |
| СДЕЛАЛ | DONE |
| СИЛЬНЕЕ | HARDER |
| СИРЕНА ГОЛА: {}. Собрать свою | GOAL HORN: {0}. Build your own |
| СТЕРЕТЬ | ERASE |
| Свои | Scrimmage |
| Скорость выше. | Speed goes up. |
| Слава +{}, теперь она на пределе: {} | Fame +{0}, now it's maxed out: {1} |
| Слава уже на пределе, 5 из 5: {} | Fame is already maxed, 5 of 5: {0} |
| ТРЕТИЙ | THIRD |
| ТРЕТЬЯ | THREE |
| Трибуны гудят весь матч. | The stands roar all game. |
| Ушло {} с. | Took {0} s. |
| Черту гасит выбор славы, зажигает честный поступок. | Choosing fame dims a trait. An honest action lights it back up. |
| ШЕСТОЙ | EXTRA |
| Это мой первый тренерский свисток, ещё с тех времён, когда я носил конусы. Повесь его в шкафчике: как вспомнишь мой свист, ноги сами побегут. | That's my first coaching whistle, from back when I was the guy carrying the cones. Hang it in your locker: think of my whistle and your legs will get going on their own. |
| Это мой счастливый напульсник, я в нём забил первую шайбу за „Сталеваров“. Возьмите, вам он сейчас нужнее. Кисть в нём работает как пружина. | This is my lucky wristband. I scored my first goal for the Steelmen in it. Take it, you need it more than I do right now. Your wrist snaps like a spring in it. |
| Это мой термос, в нём чай с чабрецом. Глотни между сменами, и голова сразу встанет на место. Мне помогает даже после третьей штанги за вечер. | That's my thermos. Thyme tea. Take a sip between shifts and your head snaps right back into place. Works for me even after my third post of the night. |
| Это моя счастливая лента. С ней я попал в штангу всего два раза за матч, а это мой рекорд. Мотай её на крюк. | This is my lucky tape. With it on, I only hit the post twice in one game, and that's my record. Wrap it on your blade. |
| Этот выбор тянет твой характер и к {}, и к {}. | This choice pulls your character toward both {0} and {1}. |
| Я связала их сама, пока смотрела твои матчи. В хоккее я так ничего и не поняла, зато руки у тебя теперь будут тёплые и мягкие. | I knitted them myself while I watched your games. I still don't get hockey, but now your hands will be warm and soft. |
| белое: обычная реплика | white: a regular line |
| вас сняли вдвоём | they filmed you two |
| гол | goal |
| жёлтое: важное | yellow: important |
| за сутки тебя показали три раза | they showed you three times in a day |
| камера поймала твой взгляд | the camera caught your look |
| мальчишка счастлив | the kid is thrilled |
| мимо | miss |
| мутное | cloudy |
| на игру ты едешь мимо самого себя | you ride to the game past yourself |
| новые перчатки в раздевалке заметили все | everyone in the room noticed the new gloves |
| обложка выйдет в пятницу | the cover comes out Friday |
| пас | pass |
| поступка | actions |
| поступков | actions |
| поступок | action |
| приз вручали под камеры | they gave you the award on camera |
| серое: вполголоса | gray: under their breath |
| съёмочный день вместо восстановления | a shoot day instead of recovery |
| съёмочный день теперь каждую неделю | now there's a shoot day every week |
| тебя сняли со всеми, кто там был | you're in photos with everyone there |
| ты запомнил три заголовка | you memorized three headlines |
| тёмное | dark |
| утром в заголовках новое прозвище | a new nickname in the morning headlines |
| утром газета вышла с заголовком «Метеор скромничает» | the morning paper ran the headline "Meteor Plays It Humble" |
| фотографии с банкета вышли утром | the banquet photos came out in the morning |
| цитату разобрали на заголовки | they turned the quote into headlines |
| это цитата дня | the quote of the day |
| ясное | clear |

### r12-next.js (58)

| Русский | English |
|---|---|
| {} С | {0} S |
| {} С ДО СИРЕНЫ | {0} S TO THE HORN |
| {}МЕНЬШИНСТВО: {} СЕКУНД | {0}SHORT-HANDED: {1} SECONDS |
| БРОСОК ПО ВАШИМ ВОРОТАМ! | SHOT ON YOUR NET! |
| В выходах он просит шайбу и с шансом {}% забьёт, даже когда вратарь ждал пас. | On rushes he calls for the puck and has a {0}% chance to score, even when the goalie was expecting the pass. |
| В меньшинстве и в концовке при перевесе в одну шайбу есть кнопка «Лечь под бросок». Раз за матч игра замедлится: успеешь лечь под шайбу, гола не будет, но можно получить ушиб. Ушиб откатывает скорость или бросок на уровень, пока не починишь навык за очки. | Short-handed, and late in a one-goal game, you get a "Block the Shot" button. Once a game, play slows down: get in front of the puck in time and there's no goal, but you might take a bruise. A bruise knocks your speed or shot back a level until you fix the skill with points. |
| ВПЕРЕДИ ОВЕРТАЙМ | OVERTIME IS NEXT |
| ВТОРОЙ МЕТЕОР ЗА МАТЧ | SECOND METEOR THIS GAME |
| ГОЛА НЕТ, РАЗДЕВАЛКА +1. УШИБ: {} −1. ПОЧИНИШЬ В НАВЫКАХ ЗА {} | NO GOAL, LOCKER ROOM +1. BRUISE: {0} −1. FIX IT IN SKILLS FOR {1} |
| ГОЛА НЕТ. ПАРТНЁРЫ СТУЧАТ КЛЮШКАМИ: РАЗДЕВАЛКА +1 | NO GOAL. TEAMMATES TAP THEIR STICKS: LOCKER ROOM +1 |
| ГОЛОВЫ КИПЯТ У ВСЕХ | EVERYBODY'S HEAD IS BOILING |
| Голова у тебя горит. Задержи фокус подольше, и она остынет. | Your head is burning. Hold your focus a little longer and it'll cool down. |
| ДОСИЖИВАЕШЬ УДАЛЕНИЕ | SERVING THE REST OF YOUR PENALTY |
| ЕЩЁ {} С ДОСИДИШЬ В СЛЕДУЮЩЕМ ПЕРИОДЕ | YOU'LL SERVE {0} MORE S NEXT PERIOD |
| ЕЩЁ {} С НА СКАМЕЙКЕ ШТРАФНИКОВ | {0} MORE S IN THE PENALTY BOX |
| Ещё раз так сделаешь, и пойдёшь остывать на скамейку штрафников. | Do that one more time and you'll be cooling off in the penalty box. |
| ЖМИ, ПОКА ИДЁТ ПОЛОСКА | TAP WHILE THE BAR IS RUNNING |
| КНОПКА {}: ДАВЛЕНИЕ СОПЕРНИКА УПАДЁТ | BUTTON {0}: OPPONENT PRESSURE DROPS |
| КОМАНДА ИГРАЕТ БЕЗ ТЕБЯ | THE TEAM PLAYS WITHOUT YOU |
| КУБОК НАШ | THE CUP IS OURS |
| Когда над Малым горит красный знак, он бросает не глядя и может схватить удаление. Поймай фокус: твой фокус остужает и его. | When a red sign lights up over Kiddo, he shoots blind and can take a penalty. Get your focus: your focus cools him too. |
| ЛЁГ ПОД ШАЙБУ | BLOCKED THE SHOT |
| ЛЕЧЬ ПОД ШАЙБУ | BLOCK THE SHOT |
| МАЛОГО ПРОВОЦИРУЮТ | THEY'RE GETTING UNDER KIDDO'S SKIN |
| МАЛОЙ КИПЕЛ И БРОСИЛ НЕ ГЛЯДЯ: СНАЧАЛА ОСТУДИ ЕГО ФОКУСОМ | KIDDO WAS BOILING AND SHOT BLIND: COOL HIM DOWN WITH YOUR FOCUS FIRST |
| МАЛОЙ ОСТЫВАЕТ | KIDDO IS COOLING OFF |
| МАЛОЙ УДАЛЁН | KIDDO GOT A PENALTY |
| МАЛОЙ: «ДАЙ!» | KIDDO: "HERE!" |
| МЕНЬШИНСТВО ВЫСТОЯЛИ | PENALTY KILLED |
| МЕНЬШИНСТВО: {} С | SHORT-HANDED: {0} S |
| МОЖНО ЛЕЧЬ ПОД БРОСОК | YOU CAN BLOCK THE SHOT |
| Малой верит тебе и сам открывается под пас: выходы случаются вдвое чаще. | Kiddo trusts you and gets open for the pass on his own: rushes happen twice as often. |
| Малой верит тебе и сам открывается под пас: выходы случаются чаще. | Kiddo trusts you and gets open for the pass on his own: rushes happen more often. |
| Малой сорвался. Теперь выручайте его все вместе. | Kiddo lost it. Now everybody bails him out together. |
| Метеор теперь стоит дороже: после него головы кипят у всех, трибуны долго скандируют, а партнёры до конца периода играют без тебя. Шесть секунд после Метеора «Характер» голову не остудит. Второй Метеор за матч кончится стычкой, третий удалением на полпериода. | Meteor costs more now: after it, everybody's head boils, the crowd chants for a long time, and your teammates play without you until the end of the period. For six seconds after a Meteor, "Character" won't cool your head. A second Meteor in a game ends in a scrap, a third in a penalty for half a period. |
| ОН ЗАКИПАЕТ. ПОЙМАЙ ФОКУС: ОН ОСТУЖАЕТ И ЕГО | HE'S BOILING OVER. GET YOUR FOCUS: IT COOLS HIM TOO |
| ОН СОРВАЛСЯ НА СОПЕРНИКА. | HE LOST IT ON AN OPPONENT. |
| ОНИ СНЯЛИ ВРАТАРЯ | THEY PULLED THEIR GOALIE |
| СНОВА ВПЯТЕРОМ | BACK TO FIVE |
| СОПЕРНИК ТАКОГО НЕ ПРОЩАЕТ: СЕЙЧАС БУДЕТ СТЫЧКА | THEY WON'T LET THAT GO: HERE COMES A SCRAP |
| СЧЁТ СРАВНЯЛСЯ | TIE GAME |
| Сирена. Скамейка высыпала на лёд, с трибун летят шапки, кубок плывёт над головами. | The horn. The bench pours onto the ice, hats rain down from the stands, and the Cup floats over everyone's heads. |
| Соперник изучил тебя: чем сильнее твои навыки, тем быстрее его давление. Сегодня оно на {}% быстрее. | They've studied you: the stronger your skills, the faster their pressure builds. Today it's {0}% faster. |
| ТРЕТИЙ МЕТЕОР ЗА МАТЧ: {} С НА СКАМЕЙКЕ ШТРАФНИКОВ | THIRD METEOR THIS GAME: {0} S IN THE PENALTY BOX |
| ТРЕТИЙ МЕТЕОР ЗА МАТЧ: {} С НА СКАМЕЙКЕ, ЧАСТЬ ДОСИДИШЬ В СЛЕДУЮЩЕМ ПЕРИОДЕ | THIRD METEOR THIS GAME: {0} S IN THE BOX, YOU'LL SERVE THE REST NEXT PERIOD |
| ТРИБУНЫ НЕ УНИМАЮТСЯ | THE CROWD WON'T QUIET DOWN |
| ТРИБУНЫ СКАНДИРУЮТ: «МЕТЕОР!» | THE CROWD CHANTS: "METEOR!" |
| ТЫ СНОВА НА ЛЬДУ | YOU'RE BACK ON THE ICE |
| ТЫ УДАЛЁН: ЕЩЁ {} | YOU'RE IN THE BOX: {0} MORE |
| У ВАС УДАЛЕНИЕ | PENALTY ON YOUR TEAM |
| У НИХ ПУСТЫЕ ВОРОТА | THEIR NET IS EMPTY |
| УДАЛЕНИЕ КОНЧИЛОСЬ | PENALTY'S OVER |
| Чем больше ведёшь, тем злее соперник: при двух шайбах перевеса их вратарь берёт всё, а в конце третьего периода они снимут вратаря. | The bigger your lead, the meaner they get: up by two, their goalie stops everything, and late in the third they'll pull him. |
| ШАЙБА ЛЕТИТ. РЕШАЙ СЕЙЧАС | THE PUCK'S ON ITS WAY. DECIDE NOW |
| ШЕСТЕРО В ВАШЕЙ ЗОНЕ: «ЗВЕЗДА СТОЛИЦЫ» ИДЁТ ВА-БАНК | SIX SKATERS IN YOUR ZONE: CAPITAL STAR IS GOING ALL IN |
| ШЕСТЕРО ПОЛЕВЫХ ДАВЯТ ВАШУ ПЯТЁРКУ | SIX SKATERS ARE PRESSING YOUR FIVE |
| Я тебя предупреждал. Сиди и остывай, команда пока сыграет без тебя. | I warned you. Sit and cool off. The team will play without you for now. |
| ушиб от шайбы в матче {} | bruise from a puck in game {0} |

### scenes23-next.js (57)

| Русский | English |
|---|---|
| {} Играем против «Звезды Столицы». | {0} We're playing Capital Star. |
| {}Седьмая игра через три дня, а прощание завтра. Поедем втроём, я уже договорился. | {0}Game seven is in three days, and the farewell is tomorrow. The three of us will go. I've already arranged it. |
| А Король у них ещё играет? | Is King still playing for them? |
| А он бы сейчас что сказал? «Следующая смена»? | What would he say right now? "Next shift"? |
| А он сам к нам приедет? | Will he come see us himself? |
| А я ведь собирался к нему после плей-офф. Я ему обещал. | And I was going to go see him after the playoffs. I promised him. |
| АНЯ, СООБЩЕНИЕ | ANYA, MESSAGE |
| Без шайбы я пока тот, кто её не отдал. Кубок мы взяли, а пас Штанге так и остался за мной. | Without the puck, for now I'm the guy who didn't pass it. We won the Cup, but I still owe Posty that pass. |
| Без шайбы я тот, кто её отдал. В овертайме, Штанге. | Without the puck, I'm the guy who passed it. In overtime, to Posty. |
| Без шайбы я тот, кто её отдал. Малому, когда пришло его время. | Without the puck, I'm the guy who passed it. To Kiddo, when his time came. |
| Без шайбы я тот, кто её отдаёт. Этому он и учил меня с первого дня. | Without the puck, I'm the guy who passes it. That's what he was teaching me from day one. |
| В серии вы ведёте 3:2. Проиграем сегодня, и сезон для нас кончится. Так что привыкай быстрее. | You lead the series 3-2. If we lose tonight, our season's over. So get used to it faster. |
| Вот наши три медали. Положим их рядом, в один ряд: он не любил, когда кто-то стоит выше других. | Here are our three medals. Let's lay them side by side, in one row: he didn't like anybody standing above the rest. |
| Вчера звонил Дед. Говорит: «Твой мальчишка после каждого гола ищет глазами тебя. Отучи его, пока не привык». | Gramps called yesterday. He says: "Your boy looks for you after every goal. Break him of it before it sticks." |
| Да. Он бы сказал: «Следующая смена». И ещё: «Не облажайся». | Yeah. He'd say, "Next shift." And then: "Don't blow it." |
| Значит, так: выигрываем и едем к нему, все втроём. Длинные речи я не умею, вы знаете. | So here's the plan: we win, and we go see him, all three of us. I'm no good at long speeches, you know that. |
| Знаю, Батя мне уже звонил. Я ему так и сказал: «Смотрите там, не облажайтесь». | I know, Pops already called me. I told him straight: "Just don't blow it over there." |
| Играет. Ему под сорок, это его последний сезон. А капитаном у них теперь Принц. | He is. He's pushing forty, and it's his last season. And Prince is their captain now. |
| Интересно, что бы он сейчас сказал, глядя на нас? | I wonder what he'd say right now, looking at us. |
| Мне звонили из Ледогорска. Деда не стало сегодня утром. Он ушёл тихо, у себя дома. | I got a call from Icemont. Gramps passed away this morning. He went quietly, at home. |
| Мне надо тебе сказать. Давно надо. Про тот день, когда Шеф приезжал в «Малую Медведицу». | I need to tell you something. Should've a long time ago. About the day Chief came to Little Dipper. |
| На финал обещал. Сказал: «Сяду у прохода и уйду, если мне за вас будет стыдно». | He promised to come for the final. Said: "I'll sit on the aisle and leave if you embarrass me." |
| Не облажались. | We didn't blow it. |
| Не передам. Он мне самому нужен. | I won't. I need him myself. |
| Ну вот и финал. | Well, here it is. The final. |
| Ну что, не облажались. | Well. We didn't blow it. |
| Он бы тебе ответил: «Спасибо на табло не пишут. Иди работай». | He'd have told you: "They don't put thank-yous on the scoreboard. Get to work." |
| Он всегда повторял: «Я ращу не чемпионов, а личности. И все они разные». | He always said: "I don't raise champions, I raise people. And every one of them is different." |
| Он же обещал приехать на финал. Я ему уже место взял, у прохода, как он просил. | But he promised to come to the final. I already got him a seat, on the aisle, like he asked. |
| Он не мой, он сам по себе. А к тебе я заеду. Только ты трубку возьми, когда позвоню. | He's not mine, he's his own man. And I will come by. Just pick up when I call. |
| Он не мой, он сам по себе. А ты поставь чайник, я к тебе заеду. | He's not mine, he's his own man. And you, put the kettle on. I'm coming by. |
| Он точил нам коньки перед каждой игрой. Сегодня я наточу их сам, так, как он учил. А блокнот я открою потом, сейчас не смогу. | He sharpened our skates before every game. Today I'll sharpen them myself, the way he taught me. And the notebook I'll open later. I can't right now. |
| Он что, нас смотрит? Он же телевизор за человека не считал. | Wait, he watches us? He never thought a TV counted as company. |
| Опять ты. Пять игр финала позади, сегодня шестая, а я всё не привыкну, что ты в чужом свитере. | You again. Five games of the final behind us, tonight's the sixth, and I still can't get used to you in another team's jersey. |
| Отдашь ещё. Я никуда не тороплюсь, я всё ещё открыт. | You'll get it to me yet. I'm in no hurry. I'm still open. |
| Победную забил Малой, а пас ему отдал ты. Интересно, что бы он на это сказал? | Kiddo scored the winner, and you set him up. I wonder what he'd say about that. |
| Познакомь нас наконец. Я давно хотел пожать ему руку. | Introduce us already. I've wanted to shake his hand for a long time. |
| Приезжай в Ледогорск на годовщину. Я там буду. | Come to Icemont for the anniversary. I'll be there. |
| Приезжай. Аня тут заходила, спрашивала про тебя. А на финал я сам к вам приеду. Только место мне возьми у прохода, чтобы я мог уйти, если будет стыдно. И сам там смотри, не облажайся. | Come. Anya stopped by, asked about you. And for the final I'll come to you myself. Just get me a seat on the aisle, so I can leave if I get embarrassed. And you, don't blow it out there. |
| Приехал всё-таки. Чай наливай себе сам, руки у тебя пока на месте. | So you came after all. Pour your own tea, your hands still work. |
| Пришли все. Даже те, кого он выгонял с тренировки. Эти пришли первыми. | Everybody came. Even the ones he used to kick out of practice. They were the first ones here. |
| Про тебя там всего один абзац, зато честный. Прочитай, пожалуйста. | There's only one paragraph about you in there, but it's an honest one. Read it, please. |
| Прочитал. Спасибо, что написала как было. | Read it. Thanks for writing it the way it was. |
| Раздевалка всё та же. И у окна дует, как двадцать лет назад. Он так и не дал его заделать. | Same old locker room. And there's still a draft by the window, same as twenty years ago. He never did let anyone seal it. |
| Сядьте оба. И не вставайте, пока я не договорю. | Sit down, both of you. And don't get up until I'm finished. |
| ТЫ, СООБЩЕНИЕ | YOU, MESSAGE |
| Тебе теперь самому кого-то растить. Запомни одну вещь: не лепи из него второго себя. Себя ты уже вырастил, одного хватит. | Now you've got somebody of your own to raise. Remember one thing: don't try to make a second you out of him. You already raised one of you. One's plenty. |
| Тебя пишу, с самого первого дня. Голы твои и без меня посчитают, а я записываю, что ты выбирал. Вот допишу, тогда и покажу. | I'm writing about you. Have been since day one. Your goals they'll count without me. I write down what you chose. When I finish it, I'll show you. |
| Теперь считает. Пульт он зовёт «судья» и не пропускает ни одной игры. А после матча ему звонит Аня и спрашивает, как ты сыграл. | He does now. He calls the remote "the ref" and doesn't miss a single game. And after the game Anya calls him and asks how you played. |
| У служебного входа меня никто не ждал. А утром в газете вышла статья о Деде, и под ней стояло имя Ани. | Nobody was waiting for me at the players' entrance. And in the morning the paper ran a story about Gramps, with Anya's name under it. |
| Хороший у тебя Малой. У нас твой шкафчик у окна до сих пор пустует. Передай ему, что место есть. | That's a good Kiddo you've got. Your locker by the window is still empty at our place. Tell him there's a spot. |
| Это его блокнот. Он просил отдать его тебе и передать одно слово: «Дописал». | This is his notebook. He asked me to give it to you and pass along one word: "Finished." |
| Это первое, о чём он меня спросил. Я полжизни искал, что ему ответить. | That's the first thing he ever asked me. I spent half my life looking for an answer. |
| Я всю жизнь опаздываю. А Малому своему передай от меня, что {} был хороший. | I've been late my whole life. And tell your Kiddo from me that it was a good {0}. |
| Я подписал контракт со «Сталеварами». Там теперь и Батя, и Штанга. | I signed with the Steelmen. Pops and Posty are both there now. |
| Я приеду к вам после плей-офф. | I'll come see you after the playoffs. |
| Я так и не сказал ему спасибо. | I never did tell him thank you. |

### hub-next.js (56)

| Русский | English |
|---|---|
| (из шторки) | (from the sheet) |
| (нажал на картинку) | (tapped the picture) |
| (нижняя панель) | (bottom bar) |
| {}<b>НОВАЯ СЦЕНА ▶</b> | {0}<b>NEW SCENE ▶</b> |
| АЭРОХОККЕЙ ВДВОЁМ | TWO-PLAYER AIR HOCKEY |
| Аэрохоккей вдвоём на одном телефоне | Two-player air hockey on one phone |
| Аэрохоккей по сети | Online air hockey |
| Аэрохоккей против Штанги | Air hockey vs. Posty |
| Без чата и без регистрации. Видно только амплуа и номер. | No chat, no sign-up. Others only see your position and number. |
| ВВЕСТИ КОД ДРУГА | ENTER A FRIEND'S CODE |
| ВЫЗОВ ПО КОДУ | CODE CHALLENGE |
| Ввести код друга | Enter a friend's code |
| Вызов по коду | Code challenge |
| ГРАНИ ЧЕМПИОНОВ | CHAMPION'S EDGE |
| Двор на рекорд | Backyard Record Run |
| Ещё | More |
| ЗА ГАРАЖАМИ: ОДИН | BEHIND THE GARAGES: SOLO |
| ЗА ГАРАЖАМИ: С РЕБЯТАМИ | BEHIND THE GARAGES: WITH THE GUYS |
| За гаражами: один | Behind the garages: solo |
| За гаражами: с ребятами | Behind the garages: with the guys |
| Закрыть | Close |
| Звук | Sound |
| Играешь для себя. В сюжет и в таблицу не идёт. | You're playing for fun. It doesn't count for the story or the standings. |
| Клюшки и чемоданчик: твои вещи в шкафчике | Sticks and gear case: your stuff in the locker |
| Матчи | Games |
| НОВОЕ | NEW |
| Навыки | Skills |
| Нажми на игроков: послушаешь, о чём говорят в раздевалке. | Tap the players to hear what they're saying in the locker room. |
| Неделя | Week |
| Новая сцена | New scene |
| Планшет | Board |
| Разделы | Sections |
| С другом | With a friend |
| СЕГОДНЯ НЕ СЫГРАН ! | NOT PLAYED TODAY ! |
| СЕГОДНЯ СЫГРАН | PLAYED TODAY |
| Сезоны | Seasons |
| Таблица | Standings |
| Твой шкафчик: блокнот, вещи и звёзды | Your locker: notebook, gear and stars |
| Шкафчик (клюшки и чемоданчик) | Locker (sticks and gear case) |
| Штанга пасует, выходы 2 в 1 | Posty feeds you, 2-on-1 rushes |
| два телефона, код из 4 цифр | two phones, a 4-digit code |
| календарь | schedule |
| место в лиге | your spot in the league |
| один телефон между вами | one phone between you |
| открыл раздел «{}»{} | opened section "{0}"{1} |
| перед матчем {} | before game {0} |
| после матча {} | after game {0} |
| после трёх матчей подряд с холодной головой | after three games in a row with a cool head |
| принять вызов | take a challenge |
| пять буллитов, код для друга | five shootout shots, a code for a friend |
| сезон за сезоном | season after season |
| слалом, квиз и матч: день один на всех | slalom, quiz and a game: one day, same for everyone |
| тактика, финты | plays and dekes |
| три истории, 18 игр | three stories, 18 games |
| три матча и дело | three games and a task |
| ты, ворота, вратарь | you, a net, a goalie |

### p3-next.js (38)

| Русский | English |
|---|---|
| А начал всё равно я. Это тоже запишите. | And I still started the whole thing. Put that on there too. |
| А начал всё я. Это тоже запишите. | And I started the whole thing. Put that on there too. |
| БРОСАЕШЬ САМ | YOU SHOOT |
| БРОСАЙ САМ. СОПЕРНИК ОТСТУПИЛ, ЦЕНА ПОСЛЕ БРОСКА | SHOOT IT YOURSELF. THEY BACKED OFF, THE PRICE COMES AFTER THE SHOT |
| БРОСАЙ САМ. ЭТО ВТОРОЙ ЗА МАТЧ: БУДЕТ СТЫЧКА | SHOOT IT YOURSELF. SECOND ONE THIS GAME: THERE'LL BE A SCRAP |
| БРОСАЙ САМ. ЭТО ТРЕТИЙ ЗА МАТЧ: БУДЕТ УДАЛЕНИЕ | SHOOT IT YOURSELF. THIRD ONE THIS GAME: THERE'LL BE A PENALTY |
| БРОСИТЬ | SHOOT |
| Без твоей штанги гола бы не было. | Without your post there'd be no goal. |
| В ШТАНГУ! КАК ВСЕГДА | OFF THE POST! LIKE ALWAYS |
| ВЫБИРАЙ: ПАС ИЛИ БРОСОК САМОМУ | CHOOSE: PASS OR SHOOT IT YOURSELF |
| До сирены секунды, соперник ещё рядом. Этот гол снимет все вопросы. Шайба у Малого, и он смотрит на тебя. | Seconds to the horn, and they're still within reach. This goal ends all the questions. Kiddo has the puck, and he's looking at you. |
| ЖМИ НА ЭКРАН: БРОСОК В КАСАНИЕ | TAP THE SCREEN: ONE-TIMER |
| ЗАМЕДЛЕНИЕ: ВРЕМЯ ЕСТЬ, РЕШАЙ | SLOW MOTION: YOU'VE GOT TIME, DECIDE |
| КНОПКА ЗАПОЛНЯЕТСЯ, КАК ШКАЛА | THE BUTTON FILLS UP LIKE A METER |
| КУБОК ТВОЙ. ПАС ШТАНГЕ ЗА ТОБОЙ | THE CUP IS YOURS. YOU STILL OWE POSTY A PASS |
| Кто забьёт, тот и поднимет кубок. Малой отдаёт тебе, справа открывается Штанга. Отдать ему или бросить самому, решаешь ты. | Whoever scores lifts the Cup. Kiddo feeds you, and Posty gets open on the right. Pass to him or shoot it yourself: your call. |
| Ладно. Кубок общий, а должок твой. Я подожду, я привык ждать. | Fine. The Cup's for all of us, and the debt's on you. I'll wait. I'm used to waiting. |
| МАЛОЙ ОТДАЁТ ТЕБЕ | KIDDO FEEDS YOU |
| Метеор: шесть секунд бросаешь сам. Цена приходит после броска | Meteor: for six seconds you shoot on your own. The price comes after the shot |
| Новое: {} вверху кнопка «МЕТЕОР». Что она даёт и чем ты за неё платишь, покажет следующая карточка. | New: the "METEOR" button, up top {0}. The next card shows what it gives you and what you pay for it. |
| ОВЕРТАЙМ. ВЫХОД 2 В 1 | OVERTIME. 2-ON-1 RUSH |
| ОТСКОК У ТЕБЯ | REBOUND'S YOURS |
| ПАС ШТАНГЕ | PASS TO POSTY |
| ПОБЕДНЫЙ. ДОЛГ ШТАНГЕ ОТДАН | THE WINNER. DEBT TO POSTY PAID |
| ПОСЛЕДНЯЯ АТАКА ФИНАЛА | LAST RUSH OF THE FINAL |
| ПОСЛЕДНЯЯ СМЕНА СЕЗОНА | LAST SHIFT OF THE SEASON |
| САМОМУ | MYSELF |
| Слышал. Я увидел угол и решил бить сам. Кубок наш, а пас остался за мной. | I heard you. I saw the corner and decided to take it myself. The Cup is ours, and I still owe you that pass. |
| Счёт равный, до сирены секунды. Шайба у Малого, и он смотрит на тебя. | Tie game, seconds to the horn. Kiddo has the puck, and he's looking at you. |
| Счёт уже сделан, кубок ваш. Остался один долг: пас, который ты должен Штанге ещё с «Малой Медведицы». | The game's decided and the Cup is yours. One debt left: the pass you've owed Posty since Little Dipper. |
| ШАЙБА ЛЕТИТ К ТЕБЕ | THE PUCK'S COMING TO YOU |
| ШТАНГА БРОСАЕТ | POSTY SHOOTS |
| ШТАНГА: «Я ОТКРЫТ!» | POSTY: "I'M OPEN!" |
| ШТАНГЕ | TO POSTY |
| ЭТОТ ПАС ТЫ ЕМУ ДОЛЖЕН | YOU OWE HIM THIS PASS |
| Я был открыт. Я же кричал тебе, ты слышал. | I was open. I yelled for it. You heard me. |
| Я попал в штангу. В финале, в овертайме! Так и запишите на кубке. | I hit the post. In the final, in overtime! Put that on the Cup, just like that. |
| Я с «Малой Медведицы» ждал этого паса. А оказалось, что всю жизнь ждал отскока. | I've been waiting for that pass since Little Dipper. Turns out I'd been waiting my whole life for a rebound. |

### paths-next.js (30)

| Русский | English |
|---|---|
| {} Скамейка высыпала на лёд, с трибун летят шапки. | {0} The bench pours onto the ice, and hats rain down from the stands. |
| «Бросать я учу тридцать лет, этому любого научишь. Тебя я учил останавливаться». | "I've been teaching kids to shoot for thirty years. Anybody can learn that. You, I taught how to stop." |
| «Всё, забыли. Играем дальше». | "That's it, it's gone. We keep playing." |
| «Забил, не забил, всё уже прошло. Следующая смена». | "Scored or not, it's already over. Next shift." |
| «Клюшку вижу, коньки вижу. А теперь, смотри-ка, и тебя самого вижу». | "I see the stick, I see the skates. And now, look at that, I see you too." |
| «Кто ты без шайбы, малой?» | "Who are you without the puck, kiddo?" |
| «Малая Медведица» серию проиграла и из плей-офф выбыла. Сезон внизу на этом не кончился: остался матч за третье место. Батя: «Бронза тоже звенит. Потише, но звенит». | Little Dipper lost the series and is out of the playoffs. But the season down here isn't over: there's still the third-place game. Pops: "Bronze rings too. Quieter, but it rings." |
| «Сначала остуди голову. А руки у тебя сами всё вспомнят». | "Cool your head first. Your hands will remember the rest." |
| ВТОРОЙ РАУНД ПРОЙДЕН | SECOND ROUND WON |
| Второй раунд плей-офф твоя команда прошла. Впереди полуфинал. | Your team made it through the second round of the playoffs. The semifinal is next. |
| ЗАПИСАН | NUMBER |
| ЗВЕЗДА | CAPITAL |
| КТО ТЫ БЕЗ ШАЙБЫ | WHO ARE YOU WITHOUT THE PUCK |
| Команда высыпала на лёд и празднует у ворот, с трибун летят шапки | The team pours onto the ice and celebrates at the net, and hats rain down from the stands |
| Команда празднует на льду с кубком, с трибун летят шапки | The team celebrates on the ice with the Cup, and hats rain down from the stands |
| Контракт со «Звездой Столицы» у тебя ещё на три года. Можно было попроситься в другой клуб. | Your contract with Capital Star runs three more years. You could have asked to go to another club. |
| НОМЕР НЕ | UNKNOWN |
| Научился останавливаться. Теперь пусть научит. Спросить у него ещё раз: кто ты без шайбы, малой? | He learned how to stop. Now let him teach it. Ask him one more time: who are you without the puck, kiddo? |
| ПОЛУФИНАЛ ВЗЯТ | SEMIFINAL WON |
| Победа в {} останется в итоге пути. | Your win in the {0} stays in your path summary. |
| Полуфинал твоя команда выиграла и выходит в финал. | Your team won the semifinal and is going to the final. |
| РАУНД ВЗЯТ | ROUND WON |
| СТАР-ШИЙ | OLD-MAN! |
| СТОЛИЦЫ | STAR |
| Старший | Old Man |
| Цена: тело такого уже не прощает, | The price: your body doesn't forgive that anymore, |
| раунде | round |
| серии | series |
| три периода в полную силу в матче 46 | three periods at full speed in game 46 |
| утро с молодыми перед матчем 43 | morning skate with the young guys before game 43 |

### Шкафчик, подарки, мелочи (29)

| Русский | English |
|---|---|
| {}: уровень {} починен.{} | {0}: level {1} fixed.{2} |
| {}Вещи дарят партнёры, тренер и трибуны, когда ты это заслужил. Подарок служит {} матча: решай, когда его надеть. | {0}Teammates, the coach and the fans give you things once you've earned them. A gift lasts {1} games: you decide when to wear it. |
| Вещи прошлых путей на игру уже не влияют. Они лежат здесь, чтобы ты помнил, кто их подарил. | Things from past paths don't affect the game anymore. They're here so you remember who gave them to you. |
| Древо выросло: теперь у каждого навыка пять уровней. Четвёртый уровень стоит 4 очка, пятый стоит 5. | The tree has grown: every skill now has five levels. Level four costs 4 points, level five costs 5. |
| Есть навык с откатом: он отмечен красным. Починка стоит вдвое дешевле нового уровня. | One of your skills got knocked back: it's marked in red. Fixing it costs half as much as a new level. |
| Каждый уровень стоит столько очков, какой он по счёту: от 1 до {}. | Each level costs as many points as its number: from 1 to {0}. |
| НАВЫК ▼ −{} | SKILL ▼ −{0} |
| НОВАЯ СЦЕНА | NEW SCENE |
| На этом пути тебе пока ничего не подарили. | Nobody's given you anything on this path yet. |
| Навык снова в порядке. | The skill is good as new. |
| Новое задание для настоящего льда: «{}{}». Оно для твоей настоящей тренировки, не для игры. Блокнот лежит в шкафчике. | New task for real ice: "{0}{1}." It's for your real practice, not for the game. The notebook is in your locker. |
| Остался ещё один откат. | One more setback to go. |
| Откат чинится за половину цены уровня. Решай сам, что важнее: вернуть старый навык или взять новый. | Fixing a setback costs half the price of the level. Your call what matters more: getting an old skill back or taking a new one. |
| Откат −{}: {}. | Setback −{0}: {1}. |
| Очки за пятые уровни вернулись, их {}. | Your points for fifth levels are back: {0} of them. |
| Очко дают за матч, за вторую и третью звезду и за решение по характеру. {} Всё прокачать не получится: выбирай, каким хоккеистом быть.{} | You get a point for each game, for the second and third star, and for a choice that fits your character. {0} You can't max out everything: choose what kind of player you want to be.{1} |
| ПОЛКА «НА ПАМЯТЬ» | THE KEEPSAKE SHELF |
| Память о «Звезде Столицы». | A keepsake from Capital Star. |
| Память о «Северном Ветре». | A keepsake from the North Wind. |
| Первый уровень стоит 1 очко, второй 2, третий 3. | Level 1 costs 1 point, level 2 costs 2, level 3 costs 3. |
| Пока только своя экипировка. | Just your own gear for now. |
| Починить: | Fix: |
| РАЗГОВОРЫ · ПОСЛУШАТЬ | LOCKER ROOM TALK · LISTEN |
| Реплики на картинке: разговоры в раздевалке о последнем матче. На игру они не влияют. | The speech bubbles on the picture are locker room talk about the last game. They don't affect the game. |
| Тебя ждёт сцена сюжета: нажми «НОВАЯ СЦЕНА» на картинке. | A story scene is waiting: tap "NEW SCENE" on the picture. |
| Ты ветеран: выше четвёртого уровня навык уже не поднять.{} Решения и мелкие травмы теперь могут откатить навык назад, а чинится он за очки. | You're a veteran: skills can't go above level four anymore.{0} Choices and minor injuries can now knock a skill back, and you fix it with points. |
| Улучшить: | Upgrade: |
| ЧИНИТЬ<br>ЗА {} | FIX<br>FOR {0} |
| Это задания для твоей настоящей тренировки, не для игры. В игре их выполнять не нужно. Сделал на своём льду или во дворе: вернись и отметь. | These tasks are for your real practice, not for the game. You don't need to do them in the game. Did one on your own ice or in the backyard? Come back and check it off. |

### fx-next.js (24)

| Русский | English |
|---|---|
| , СЧЁТ {} | , SCORE {0} |
| {} БРОСАЛ, НО ВРАТАРЬ БЫЛ ПРОТИВ | {0} KEPT SHOOTING, BUT THE GOALIE SAID NO |
| {} ГОЛОВ | {0} GOALS |
| {} ЗАБИЛ В КАСАНИЕ, ВРАТАРЬ НЕ УСПЕЛ | {0} BURIES THE ONE-TIMER, GOALIE HAD NO CHANCE |
| {} ЗАБИЛ ДВАЖДЫ | {0} SCORES TWICE |
| {} ЗАБИЛ С СИРЕНОЙ, И ПОБЕДА ВАША | {0} SCORES AT THE HORN, AND THE WIN IS YOURS |
| {} ЗАБИЛ, И «{}» ПОБЕДИЛИ | {0} SCORES, AND {1} WIN |
| {} ЗАБИЛ, НО ЭТОГО НЕ ХВАТИЛО | {0} SCORES, BUT IT WASN'T ENOUGH |
| {} ПОЛОЖИЛ ШАЙБУ ПОД САМУЮ ПЕРЕКЛАДИНУ | {0} TUCKS IT RIGHT UNDER THE CROSSBAR |
| {} ПРОВЁЛ ФИНТ «{}», И ШАЙБА В СЕТКЕ | {0} PULLS OFF THE "{1}" DEKE, AND THE PUCK IS IN THE NET |
| {} РАДУЕТСЯ ВМЕСТЕ С КОМАНДОЙ | {0} CELEBRATES WITH THE TEAM |
| «{}» - «{}»: ПОБЕДА | {0} - {1}: WIN |
| «{}» - «{}»: ПОРАЖЕНИЕ, НО БОЙ ШЁЛ ДО СИРЕНЫ | {0} - {1}: A LOSS, BUT A FIGHT TO THE HORN |
| «{}» - «{}»: ПОРАЖЕНИЕ. ГОРЯЧИЕ ГОЛОВЫ ПОДВЕЛИ | {0} - {1}: A LOSS. HOT HEADS COST THEM |
| «{}» - «{}»: РАЗГРОМ | {0} - {1}: BLOWOUT |
| ГОЛЕВОЙ ПАС: {} ОТДАЛ, ПАРТНЁР ЗАБИЛ | ASSIST: {0} SETS IT UP, TEAMMATE FINISHES |
| ДРАКА У БОРТА: {} НЕ ДАЛ СЕБЯ В ОБИДУ | SCRAP AT THE BOARDS: {0} STOOD UP FOR HIMSELF |
| ДРАКА У БОРТА: {} ПРОИГРАЛ, НО НЕ СПРЯТАЛСЯ | SCRAP AT THE BOARDS: {0} LOST IT BUT DIDN'T BACK DOWN |
| ОП! | WHOA! |
| РАЗГРОМ | BLOWOUT |
| ТРИЖДЫ | THREE |
| ФОТО: {}-Й ПЕРИОД{} | PHOTO: PERIOD {0}{1} |
| ХЕТ-ТРИК: {} ЗАБИЛ {} ЗА МАТЧ | HAT TRICK: {0} SCORES {1} IN ONE GAME |
| ЧЕТЫРЕЖДЫ | FOUR |

### fx4-next.js (20)

| Русский | English |
|---|---|
| БРОСОК В БЛИЖНИЙ УГОЛ | SHOT TO THE NEAR CORNER |
| БРОСОК В ПУСТОЙ УГОЛ | SHOT INTO THE OPEN CORNER |
| ВРАТАРЬ УПАЛ. ШАЙБУ ВЛЕВО | GOALIE'S DOWN. PUCK TO THE LEFT |
| ВРАТАРЬ УСПЕЛ ПОДНЯТЬ ЛОВУШКУ | THE GOALIE GOT HIS GLOVE UP |
| ВЫХОДИШЬ НА БРОСОК | YOU MOVE IN FOR THE SHOT |
| ГОЛОВА ТЁПЛАЯ: ОБЪЕЗД ВЫШЕЛ МЕДЛЕННЫМ, ВРАТАРЬ УСПЕЛ ПОДНЯТЬ ЛОВУШКУ | WARM HEAD: THE WRAP CAME OUT SLOW, AND THE GOALIE GOT HIS GLOVE UP |
| ЗАМАХ В ПРАВЫЙ УГОЛ | FAKE TO THE RIGHT CORNER |
| Код друга | Friend's code |
| ЛАКРОСС ДЕЛАЮТ ИЗ-ЗА ВОРОТ: {} | LACROSSE IS DONE FROM BEHIND THE NET: {0} |
| Лакросс можно начать из любой точки зоны соперника: герой сам объедет ворота. | You can start the lacrosse from anywhere in the offensive zone: your player circles the net on his own. |
| Матч на паузе: новая линия заработает со следующего выхода 2 в 1 или 2 в 0. | Game paused: the new route kicks in on your next 2-on-1 or 2-on-0 rush. |
| НАД ПЛЕЧОМ ВРАТАРЯ, ПОД ПЕРЕКЛАДИНУ | OVER THE GOALIE'S SHOULDER, UNDER THE BAR |
| ОБЪЕЗЖАЕШЬ ВОРОТА ПО ДУГЕ | YOU CIRCLE BEHIND THE NET |
| Объезжаешь ворота по дуге, поднимаешь шайбу на крюк и из-за ворот кладёшь её под перекладину у дальней штанги, над плечом вратаря. Кнопка работает из любой точки зоны соперника: герой сам объедет ворота. | You circle the net, scoop the puck onto your blade and tuck it from behind the net under the crossbar at the far post, over the goalie's shoulder. The button works from anywhere in the offensive zone: your player circles the net on his own. |
| Подходит любой код: буллиты, вызов на матч или код дня из восьми знаков. | Any code works: a shootout, a game challenge, or an eight-character daily code. |
| РАЗВОРОТ ВОКРУГ ЗАЩИТНИКА | SPIN AROUND THE DEFENSEMAN |
| Раз в период, с холодной головой (ниже 20%) и полным фокусом. На льду герой делает финт сам, прямо на площадке. Лакросс начинается из любой точки зоны соперника: герой объезжает ворота по дуге, вратарь едет за ним к дальней штанге. С холодной головой шайба проходит над его плечом, с тёплой он успевает поднять ловушку. Спинорама и ложный замах: первый раз за матч вратарь их не ждёт, дальше может взять. | Once a period, with a cool head (under 20%) and full focus. On the ice, your player does the deke himself, right in the play. The lacrosse starts from anywhere in the offensive zone: your player circles behind the net and the goalie follows him to the far post. With a cool head the puck goes over his shoulder; with a warm one he gets his glove up. Spin-o-rama and fake shot: the first time in a game the goalie doesn't see it coming, after that he might stop it. |
| С холодной головой шайба проходит над плечом вратаря. С тёплой (от 20%) объезд медленнее, и вратарь успевает поднять ловушку. | With a cool head, the puck goes over the goalie's shoulder. With a warm one (20% and up), the wrap is slower and the goalie gets his glove up. |
| Финт уже в планшете: там его можно посмотреть и выбрать. На льду кнопка «ФИНТ» стоит внизу, рядом с «Характером», и загорается в зоне соперника.{} Финт ты делаешь прямо на площадке, игра не останавливается. | The deke is on your board now: you can watch it and pick it there. On the ice, the "DEKE" button sits at the bottom next to "Character" and lights up in the offensive zone.{0} You do the deke right on the ice, and the game doesn't stop. |
| ШАЙБА НА КРЮКЕ | PUCK ON YOUR BLADE |

### r13-next.js (16)

| Русский | English |
|---|---|
| Второй Метеор за матч кончится стычкой. | A second Meteor in a game ends in a scrap. |
| ГОЛОВА ЕЩЁ КИПИТ | HEAD'S STILL BOILING |
| Головы закипят у тебя и у партнёров. | Your head and your teammates' heads will boil. |
| До конца периода партнёры играют без тебя. | Your teammates play without you until the end of the period. |
| Если Малой уже вырос на твоих пасах, он теряет шаг роста. | If Kiddo has already grown on your passes, he loses a step of growth. |
| Кнопка стоит {} вверху и заполняется, как шкала. Полная кнопка готова. | The button sits up top {0} and fills up like a meter. A full button is ready. |
| Нажмёшь кнопку «МЕТЕОР», и шесть секунд ты бросаешь сам. | Tap the "METEOR" button and for six seconds you shoot on your own. |
| ПОМНИ | REMEMBER |
| ПОСЛЕ МЕТЕОРА «ХАРАКТЕР» ЖДЁТ: ЕЩЁ {} С | AFTER A METEOR, "CHARACTER" WAITS: {0} MORE S |
| Соперник отступает, и бросок почти наверняка станет голом. | The other team backs off, and your shot is almost sure to go in. |
| Третий Метеор за матч кончится удалением на полпериода. Если до сирены не хватит времени, ты досидишь удаление в следующем периоде. | A third Meteor in a game ends in a penalty for half a period. If there isn't enough time before the horn, you serve the rest next period. |
| Трибуны долго скандируют, потом шумят. | The crowd chants for a long time, then stays loud. |
| ЦЕНА МЕТЕОРА | METEOR'S PRICE |
| ЦЕНА ПОСЛЕ БРОСКА | THE PRICE AFTER THE SHOT |
| ЧТО ДАЁТ | WHAT YOU GET |
| Шесть секунд «Характер» не остудит голову. | For six seconds, "Character" won't cool your head. |

### fx5-next.js (9)

| Русский | English |
|---|---|
| Вставь код в поле. | Paste the code into the box. |
| Запиши код: {} | Write the code down: {0} |
| Ищу код {}... | Looking up code {0}... |
| Код не подошёл: похоже, он скопирован не целиком. Telegram режет длинные сообщения, пересылай файлом или почтой, или возьми короткий код. | That code didn't work: looks like it wasn't copied all the way. Chat apps can cut long messages off, so send it as a file or by email, or get a short code. |
| Нет связи. Попробуй позже или перенеси длинный код файлом или почтой. | No connection. Try again later, or move the long code as a file or by email. |
| Облако сейчас не принимает записи ({}). Ход теста пока хранится на этом телефоне. | The cloud isn't taking saves right now ({0}). Test progress is kept on this phone for now. |
| Скопировано: {}. Введи эти 6 знаков на другом телефоне. | Copied: {0}. Enter these 6 characters on your other phone. |
| Такого кода нет. Проверь буквы. | No such code. Check the letters. |
| Это код журнала теста, он для разработчиков. Код прогресса на этом экране сверху. | That's a test log code, it's for the developers. The progress code is at the top of this screen. |

### r12c-next.js (8)

| Русский | English |
|---|---|
| {} −{} · {} Починить можно в «Навыках» за {} {}. | {0} −{1} · {2} You can fix it in Skills for {3} {4}. |
| Драку ты проиграл, и рука после неё слушается хуже. | You lost the fight, and your hand hasn't been the same since. |
| К концу сезона прихватило спину. | By the end of the season your back seized up. |
| После игры ноет колено: возраст напомнил о себе. | Your knee aches after the game: age is making itself known. |
| Ушиб после того броска никуда не делся. | The bruise from that shot hasn't gone anywhere. |
| колено после матча {} | knee after game {0} |
| проигранная драка в матче {} | a lost fight in game {0} |
| спина после матча {} | back after game {0} |

### fx6-next.js (7)

| Русский | English |
|---|---|
| В этом наборе уже открыты лакросс (его можно начать из любой точки зоны соперника), планшет тренера, характер и празднования. | This set already has the lacrosse unlocked (you can start it from anywhere in the offensive zone), plus the coach's board, Character and celebrations. |
| Введи номер цифрами, от 1 до 99. | Type your number in digits, 1 to 99. |
| Под каким номером ты играешь? Он будет на свитере, на плакатах трибун и в газете. | What number do you wear? It goes on your jersey, on the fans' signs and in the paper. |
| Спросим один раз. Номер из анкеты первого матча уже подставлен, если ты её проходил. | We only ask once. If you filled out the rookie profile in the first game, your number from it is already here. |
| ТВОЙ НОМЕР | YOUR NUMBER |
| Твой номер | Your number |
| от 1 до 99 | 1 to 99 |

### char-next.js (4)

| Русский | English |
|---|---|
| {}. Характер может смениться, если решения пойдут в другую сторону. | {0}. Your character can change if your choices start pointing another way. |
| {}. Характер останется с тобой, пока решения не пойдут в другую сторону. Теперь он наверху раздевалки, рядом с доверием: нажми на него, чтобы перечитать. | {0}. This character stays with you until your choices point another way. It now sits at the top of the locker room, next to Trust: tap it to read it again. |
| Действует с пятого матча | Kicks in from game five |
| Действует со следующего матча | Kicks in next game |

### Сцены (2)

| Русский | English |
|---|---|
| Клюшку вижу. Коньки вижу. Кто ты без шайбы, малой? | I see the stick. I see the skates. Who are you without the puck, kiddo? |
| ▼ ЛИСТАЙ: НИЖЕ ЕСТЬ ЕЩЁ | ▼ SCROLL: THERE'S MORE BELOW |

### daily-next.js (1)

| Русский | English |
|---|---|
| Он сыграл {}. Твой ход. | He played {0}. Your turn. |
