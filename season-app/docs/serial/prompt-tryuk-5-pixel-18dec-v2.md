# Промпт для пиксельных героев ролика «Трюк 5 Критик», версия 2, 18.12.2026

Версия 2 по ответам владельца. Что изменилось против версии 1 (`prompt-tryuk-5-pixel-18dec.md`):

- Руки Деда на теле рисуем без ограничений, как в v1: основной промпт листа D3 теперь с кистями и пальцами. Вариант без кистей оставлен запасным.
- Жест «палец у подбородка» возвращён: в листе D3 две фазы жеста для сцен «на трибуну» и шпаргалки. Тело «руки опущены» больше не нужно, значок «нет» тоже.
- Кадр «пишет в блокноте» больше не генерируется: карандаш поверх тела с блокнотом рисует код.
- Чёлка из-под шлема остаётся, слеза одна: так и было, листы M1, M2, M3, D1, D2 не менялись.
- Новый референс `13-ded-palec-dve-fazy-iz-v1-x8.png`.

Запрет на руки и пальцы на ЛИЦАХ остаётся: в листах голов рук нет, а в жесте кисть стоит рядом с шеей, ниже бороды, и лицо не закрывает.

Зачем: лица от художницы и наши перерисовки в ролик не подошли. Владелец генерирует героев сам (ChatGPT с генерацией картинок или PixelLab), присылает листы, мы режем их и собираем ролик кодом по режиссуре v1 (`season-app/tools/video/sceny_kritik.py`, описание `primery/tryuk-5-kritik-ru.json`).

Здесь ровно те картинки, которые рисует этот ролик: 13 голов Малого в шлеме, 12 голов Деда и 4 тела Деда по пояс. Больше ролику ничего от генератора не нужно.

Шесть листов. Каждый промпт вставляется целиком и работает сам по себе.

| Лист | Что получится | Размер картинки | Клетки | Точка |
|---|---|---|---|---|
| M1 | Малой в шлеме, облик и спокойные лица: 3/4 и профиль | 1536x1024 | 3x2, по 512x512 | голова 64x64, увеличение x8 |
| M2 | Малой в шлеме, 3/4, четыре эмоции | 1024x1024 | 2x2, по 512x512 | 64x64, x8 |
| M3 | Малой в шлеме, профиль, три эмоции и опорная клетка | 1024x1024 | 2x2, по 512x512 | 64x64, x8 |
| D1 | Дед анфас: спокойный и строгий, по три положения рта | 1536x1024 | 3x2, по 512x512 | 64x64, x8 |
| D2 | Дед анфас: прищур с усмешкой (три положения рта), моргнул, смотрит вниз, подмигнул | 1536x1024 | 3x2, по 512x512 | 64x64, x8 |
| D3 | Дед по пояс, четыре тела: руки скрещены, палец (две фазы), с блокнотом | 1024x1536 | 2x2, по 512x768 | 64x96, x8 |

Во всех листах одна «точка» равна квадрату 8x8: клетка 512 = 64 точки, клетка 768 = 96 точек. Поэтому головы Деда из листов D1 и D2 встают на тела из листа D3 без изменения размера, а в кадре у Малого и Деда один размер точки.

## 1. Опись: что рисует ролик

Снято с кода `sceny_kritik.py` (функции `bust`, `_halves`, сцены `sc_q` ... `sc_card`) и с листа кадров v1.

| Сцена (секунды v1) | Малой | Дед | Рисует код |
|---|---|---|---|
| Вопрос, 0-3,5 | 3/4, в шлеме, крупно справа: мягкое удивление (до 0,9 с), потом тревога | по пояс слева, руки скрещены, прищур с усмешкой, говорит | трибуны, борт, облачко «БЛА-БЛА» |
| «В шлеме двое», 3,5-5,6 | кадр пополам: слева 3/4 спокойный (критик), справа профиль спокойный (игрок); оба моргают | нет | жёлтая черта, искры |
| «Раздели их», 5,6-7,0 | слева 3/4 мягкое удивление, потом спокойный; справа профиль решимость | нет | удар черты |
| «Критик говорит», 7,0-10,8 | слева 3/4: спокойный, тревога, «подвёл» (одна слеза); справа профиль спокойный, притемнён | нет | облачко растёт и трясётся, слова критика |
| «Игрок делает», 10,8-13,2 | слева 3/4 спокойный, притемнён; справа профиль решимость, потом радость | нет | искры |
| «Критик лезет в игру», 13,2-16,2 | слева 3/4 спокойный, потом хитрый; справа профиль решимость, тревога, «подвёл» | нет | облачко переползает черту, красная заливка |
| «На трибуну», 16,2-19,6 | 3/4 крупно: спокойный, мягкое удивление, хитрый | по пояс, показывает пальцем на трибуну (две фазы, пока говорит), строгий | полёт облачка, блокнот критика |
| «Разберёте на тренировке», 19,6-21,5 | 3/4 крупно: спокойный, потом собран; моргает | по пояс с блокнотом: спокойный говорит, через раз смотрит вниз и пишет | блокнот критика на трибуне, карандаш Деда |
| «Доверь игроку», 21,5-24,3 | 3/4 собран (доля секунды), потом профиль: решимость, радость | нет | схема на странице, свободный лёд |
| Шпаргалка, 24,3-26,0 | нет | по пояс, показывает пальцем (те же две фазы), прищур с усмешкой, говорит, один раз подмигивает | карточка трёх шагов |
| Заставка, 26,0-28,2 | нет | нет | «СЕЗОН СКОРО» |

Итого от генератора:

| Кто | Вид | Картинки | Где |
|---|---|---|---|
| Малой в шлеме | 3/4, повёрнут вправо | спокойный, моргнул, собран, мягкое удивление, тревога, «подвёл» (одна слеза), хитрый: 7 | M1, M2 |
| Малой в шлеме | профиль вправо | спокойный, моргнул, решимость, радость, тревога, «подвёл» (одна слеза): 6 | M1, M3 |
| Дед, голова | анфас | спокойный x 3 рта, строгий x 3 рта, прищур с усмешкой x 3 рта, моргнул, смотрит вниз, подмигнул: 12 | D1, D2 |
| Дед, тело по пояс | анфас | руки скрещены; палец у подбородка, фаза 1; палец, фаза 2; с блокнотом: 4 | D3 |

Что важно знать про код:

- **«Второй» Малой не отдельная картинка.** Критик слева и игрок справа это одни и те же головы 3/4 и профиль; молчащая половина притемняется кодом (смешивание с тёмно-синим). Серый шлем на кадрах v1 это та же белая голова в тени. Отдельного Малого в сером шлеме рисовать не надо.
- Размер головы Малого в коде 64x64 точки (голова в шлеме и плечи). В кадре она стоит в размерах 6 и 7 экранных точек на точку рисунка (384 и 448 точек экрана).
- Малой моргает сам: раз в 3,1 с на два кадра, только на спокойных лицах. Нужен один кадр моргания на каждый вид.
- Рот у Малого не двигается: говорит только Дед. У Деда три положения рта (закрыт, полуоткрыт, открыт), код переключает их по громкости голоса 12 раз в секунду.
- Малой смотрит вправо, Дед стоит анфас. В другую сторону отражает код.
- Кодом рисуются и в генератор не идут: трибуны, борт, лёд, облачко критика, жёлтая черта, блокнот критика с карандашом, карандаш Деда над его блокнотом, схема со свободным льдом, карточка-шпаргалка, все надписи, заставка.
- Жест Деда «палец у подбородка» как в v1 (кадры `ded_palec_1` и `ded_palec_2`): пока Дед говорит, код меняет две фазы 5 раз в секунду, в паузе стоит первая. На шпаргалке те же две фазы, мельче.
- Головы Деда из листов D1 и D2 код ставит на тела из листа D3, поэтому кисть в жесте не должна заходить на бороду и лицо.

## 2. Что приложить

Папка `season-app/art/referensy-tryuk-5-18dec/` (в закрытом репозитории: `Документы, промпты, ТЗ/Референсы Трюк 5 пиксель-арт (...)`, там же zip).

| Файл | Что это | К каким листам |
|---|---|---|
| `01-maloy-udachnyy-ryad-popytka-1-x1.png` | удачный верхний ряд из вашей попытки 1: Малой без шлема анфас и 3/4. Вырезан без изменений. Это закреплённый облик | M1 первым файлом; M2, M3 вторым |
| `02-maloy-figura-iz-igry-x8.png` | Малой из игры в полный рост | M1 |
| `03-maloy-lico-iz-igry-x16.png` | лицо Малого из игры, крупно | M1 |
| `04-maloy-shest-lic-iz-igry-x8.png` | шесть лиц Малого из игры | M1 |
| `05-shlem-tolko-forma-NE-lico-x8.png` | шлем в 3/4 и в профиль. Только форма шлема, лицо на ней не наше | M1, по желанию |
| `06-ded-figura-iz-igry-x8.png` | Дед из игры в полный рост | D1, D3 |
| `07-ded-lico-iz-igry-x16.png` | лицо Деда из игры, крупно | D1, D2 |
| `08-ded-shest-lic-iz-igry-x8.png` | шесть лиц Деда из игры | D1, D2 |
| `09-ded-pozy-po-poyas-iz-v1-x8.png` | четыре позы Деда из v1: руки скрещены, руки опущены, с блокнотом, пишет | D3 |
| `13-ded-palec-dve-fazy-iz-v1-x8.png` | две фазы жеста из v1: палец у подбородка | D3, последним |
| `10-...`, `11-...`, `12-kadr-v1-...-lica-ne-kopirovat.png` | три кадра v1: общий кадр, кадр пополам, Дед с блокнотом. Только образец того, как герои стоят в кадре | в генератор не прикладывать, это для сверки глазами |

Кадры v1 (10-12) лучше в генератор не давать: он срисует с них лица художницы, которые не подошли. Если всё же прикладываете кадр 12 к листу D3, допишите в конец промпта: `The last attached image shows the composition only. Do not copy the faces from it.`

Если прикладываете файл 05, допишите в конец промпта M1: `The last attached image is a reference for the HELMET SHAPE ONLY. Ignore the face in it.`

## 3. Порядок

1. **M1.** Новый чат. Приложить 01 (обязательно первым), 02, 03, 04. Вставить промпт M1. Перегенерировать, пока Малой в шлеме не станет тем же мальчиком, что на файле 01. Это шаг «закрепить облик»: одобренный лист M1 дальше прикладывается к M2 и M3.
2. **M2.** В том же чате или в новом: первым приложить одобренный лист M1, вторым файл 01. Промпт M2.
3. **M3.** Так же: одобренный M1, файл 01. Промпт M3.
4. **D1.** Новый чат. Приложить 06, 07, 08. Промпт D1. Перегенерировать, пока Дед не станет похож на себя.
5. **D2.** Первым приложить одобренный лист D1, потом 07 и 08. Промпт D2.
6. **D3.** Первым приложить одобренный лист D1, потом 06, 09 и 13 (09 и 13 последними). Вставить основной промпт D3. Запасной (без кистей) нужен, только если кисти и палец после двух-трёх попыток выходят плохо.

Если в листе не так что-то одно, не начинайте заново, а напишите в том же чате, что исправить, например: `Keep everything, but in cell 4 make the eye a narrow 2-pixel slit with a white glint at the outer corner and add the eyebrow` или `Cells are not the same size, redraw on an even 3x2 grid`.

## 4. Как проверить результат

1. **Глаза Малого в шлеме такие же, как без шлема.** Положите лист рядом с файлом 01. Глаз это узкая тёмная щёлочка с белым бликом у внешнего угла. Широкие чёрные прямоугольники вместо глаз это брак, как во втором ряду попытки 1.
2. **Брови на месте в каждой клетке.** Шлем их не закрывает.
3. **Один и тот же мальчик** во всех клетках и во всех трёх листах: не старше, не младше, та же челюсть и нос.
4. **Эмоции мягкие и читаются без подписи.** Удивление это «ой?», а не шок. Тревога это волнение, а не ужас. Слеза одна.
5. **В строке рта Деда меняются только рот и борода.** Брови, глаза, волосы стоят на месте.
6. **Сетка ровная.** Голов ровно столько, сколько клеток; все одного размера и на одной высоте; ни одна не обрезана сверху и не залезает на соседа.
7. **Пиксели чистые.** Края ступеньками, без размытия; точка одного размера по всей картинке; фон ровный пурпурный.
8. **Нет лишнего.** Ни рук и пальцев на лицах (в листе D3 кисть с пальцем стоит рядом с шеей и не заходит на бороду), ни букв и цифр, ни эмблем, ни решётки и визора на шлеме, ни теней на фоне.

Точности «точка в точку» от генератора ждать не надо: чуть неровную сетку и лишние оттенки я исправлю, когда буду приводить листы к сетке 64x64 и палитре игры. Не исправить другое: герой не похож, глаза не те, эмоция не читается. Такие листы лучше перегенерировать.

## 5. Что прислать обратно

- Шесть листов файлами PNG в исходном размере, как их отдал генератор (скачать и отправить файлом, не снимком экрана и не сжатой картинкой из мессенджера).
- К каждому: какой это лист (M1, M2, M3, D1, D2, D3; если D3 запасной, так и написать).
- Если вариантов несколько, какой нравится больше; если какая-то клетка не нравится, её номер.

Дальше я нарежу листы, приведу к сетке и палитре, уберу фон и соберу ролик по режиссуре v1.

## 6. Если PixelLab

PixelLab рисует сразу в настоящих точках и листы сеткой не делает, поэтому там каждая клетка генерируется отдельной картинкой: холст 64x64 (для листа D3 64x96), прозрачный фон, без контурного сглаживания. В поле описания вставить блок CHARACTER (для Малого вместе с EYES AND EYEBROWS и HELMET) и одну строку нужной клетки из списка CELLS. В поле образца (init image / style reference) дать файл 01 для Малого и 07 для Деда, а после первой удачной головы давать её же: так лицо держится от картинки к картинке. Присылать картинки как есть, 64x64, с именем клетки (например `M2-3.png`).

---

## Лист M1. Малой в шлеме: облик и спокойные лица

Приложить: 01 (первым), 02, 03, 04 (и 05 по желанию).

```text
Create a pixel-art CHARACTER SHEET of one character for a 2D animated video: a boy in a hockey helmet, 6 heads.
Attached image 1 is the APPROVED LOOK of this boy without a helmet (front view and three-quarter view). Lock this look: the face in every cell must be this exact face. The other attached images are his sprites from our game (enlarged pixel art on magenta): take the pixel style, the palette and the proportions from them.

CHARACTER (must stay identical in every cell):
A boy, about 10-12 years old, young hockey player. Squarish head with a soft jaw, skin-colored ear visible in side views. Short dark-brown hair: only a 2-pixel strip of the straight fringe shows under the helmet edge. Tiny nose shown by 2-3 shade pixels, small mouth. No freckles, no glasses. Turquoise hockey jersey with a round collar, plain, no logo. Friendly, a bit serious.
His FACE is the face from attached image 1 (the approved look without a helmet). Copy that face exactly: same eyes, same eyebrows, same nose, same mouth, same jaw. The helmet is put ON TOP of this face and changes nothing in it.

EYES AND EYEBROWS (critical, the previous attempt failed exactly here):
- Each eye is a NARROW dark horizontal slit: 4-5 pixels wide and only 2 pixels high on the 64-pixel grid, color #181425, with ONE white glint pixel at the OUTER corner of the eye. Exactly like the eyes in attached image 1.
- NOT wide black rectangles, NOT squares, NOT blocks 3 or more pixels high, NOT solid black eyes without a glint. (Only the cells that say "eyes open" may make the eye taller, and they say how.)
- Above each eye there is a thin short eyebrow: 5-6 pixels wide, 1 pixel high, brown #8A6247, with 1 pixel of skin between eyebrow and eye. The eyebrows are ALWAYS visible in every cell. The helmet never hides or removes them: the helmet edge sits above the eyebrows, then 2 pixels of fringe and forehead, then eyebrows, then eyes.

HELMET (identical in every cell, never moves): simple white kids' hockey helmet, rounded blocky shape, one turquoise stripe over the top, small ear opening in side views, thin dark chin strap. NO cage, NO visor, NO face mask: eyebrows, eyes, nose and mouth are fully visible.

LAYOUT:
- One image 1536x1024 pixels. An invisible, perfectly even grid: 3 columns x 2 rows, every cell 512x512. Exactly 6 heads, one per cell.
- In every cell: head in the helmet and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell: the helmet takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above. Do not number the cells.

CELLS, left to right:
Top row, three-quarter view, turned to the viewer's right:
1. calm: eyebrows flat; eyes are the narrow slits with the glint, looking forward; mouth is a short straight line
2. blink: exactly cell 1, but both eyes closed: each eye is one flat dark line 1 pixel high; eyebrows stay
3. focused: eyebrows lowered by 1 pixel and straight; eyes slightly narrowed, looking forward; lips pressed, a hint of a calm smile; calm, not angry
Bottom row, strict side profile, facing right (one eye and one eyebrow visible):
4. calm: eyebrow flat; the eye is the narrow slit with the glint; mouth is a short straight line
5. blink: exactly cell 4, but the eye closed: one flat dark line; eyebrow stays
6. determination: eyebrow tilted down toward the nose; eye open (3 pixels high: white with a dark pupil), looking forward at the ice; mouth firm, jaw pushed slightly forward
The six heads must clearly be the same boy as in attached image 1, now wearing a helmet.

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat drawing, no perspective tricks.
- Every cell is drawn as if on a 64x64 pixel grid, then enlarged x8 with nearest-neighbor. Each "pixel" is a clean uniform 8x8 square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, eyebrows and mouth line #8A6247
- hair (fringe under the helmet) #4C3426, hair shade #3C1C0F
- outline, eye slits, pupils, chin strap #181425; eye glint and teeth #FFFFFF
- helmet white #FFFFFF, helmet shade #C0CBDC, one turquoise stripe #2CE8F5
- jersey turquoise #2CE8F5, jersey shade #23BAC4, dark teal trim #1D979F
- effects only: tear #ACEFF4

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes, realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different face, age or hairstyle from cell to cell.
```

**Перевод.** Лист персонажа: мальчик в хоккейном шлеме, 6 голов. Приложенная картинка 1 это утверждённый облик мальчика без шлема (анфас и три четверти). Закрепить этот облик: лицо в каждой клетке должно быть именно этим лицом. Остальные картинки это спрайты из игры: с них брать пиксельный стиль, палитру и пропорции.

ГЕРОЙ (одинаковый в каждой клетке): мальчик 10-12 лет, юный хоккеист. Голова почти квадратная, челюсть мягкая, в видах сбоку видно ухо. Короткие тёмно-каштановые волосы: из-под края шлема видна только полоска прямой чёлки в 2 точки. Нос из 2-3 точек тени, маленький рот. Без веснушек и очков. Бирюзовый свитер с круглым воротом, без эмблемы. Его лицо это лицо с картинки 1; шлем надевается поверх и ничего в лице не меняет.

ГЛАЗА И БРОВИ (главное, прошлая попытка ошиблась именно здесь):
- Каждый глаз это УЗКАЯ тёмная горизонтальная щёлочка: 4-5 точек в ширину и всего 2 точки в высоту на сетке 64 точки, цвет #181425, с ОДНОЙ белой точкой блика у ВНЕШНЕГО угла. Точно как на картинке 1.
- НЕ широкие чёрные прямоугольники, НЕ квадраты, НЕ блоки высотой 3 точки и больше, НЕ сплошные чёрные глаза без блика. (Глаз может быть выше только в клетках, где сказано «глаза открыты», и там сказано насколько.)
- Над каждым глазом тонкая короткая бровь: 5-6 точек в ширину, 1 в высоту, коричневая #8A6247, между бровью и глазом 1 точка кожи. Брови видны ВСЕГДА, в каждой клетке. Шлем их не закрывает и не убирает: край шлема выше бровей, потом 2 точки чёлки и лба, потом брови, потом глаза.

ШЛЕМ (одинаковый в каждой клетке, не двигается): простой белый детский хоккейный, округлый, одна бирюзовая полоса поверху, в видах сбоку отверстие у уха, тонкий тёмный ремешок. БЕЗ решётки, визора и маски: брови, глаза, нос и рот видны полностью.

РАСКЛАДКА: одна картинка 1536x1024, невидимая ровная сетка 3x2, клетки 512x512, ровно 6 голов. В каждой клетке только голова в шлеме и плечи; шлем занимает около 70% ширины клетки; место одинаковое, глаза в ряду на одной линии. Ничего не переходит из клетки в клетку, подписей и номеров нет.

| № | Вид | Лицо | Как показано |
|---|---|---|---|
| 1 | 3/4 вправо | спокойный | брови ровные; глаза узкими щёлочками с бликом, смотрят вперёд; рот короткой прямой линией |
| 2 | 3/4 вправо | моргнул | точно клетка 1, но оба глаза закрыты: по одной тёмной линии в 1 точку; брови на месте |
| 3 | 3/4 вправо | собран | брови ниже на 1 точку и прямые; глаза чуть прищурены; губы сжаты, намёк на спокойную улыбку; спокоен, не зол |
| 4 | профиль вправо | спокойный | бровь ровная; глаз узкой щёлочкой с бликом; рот короткой прямой линией |
| 5 | профиль вправо | моргнул | точно клетка 4, но глаз закрыт: одна тёмная линия; бровь на месте |
| 6 | профиль вправо | решимость | бровь наклонена вниз к носу; глаз открыт (3 точки в высоту: белок и тёмный зрачок), смотрит вперёд на лёд; рот твёрдый, челюсть чуть вперёд |

СТИЛЬ (строго): пиксельная графика 16-битных приставок, как портрет героя на SNES / Sega. Каждая клетка нарисована будто на сетке 64x64 точки и увеличена в 8 раз без сглаживания; точка это ровный квадрат 8x8, размер точки один на всю картинку. Только жёсткие края: без сглаживания, размытия, мягких теней, градиентов, «шума», свечения, фактур. Плоские заливки и ОДНА тень на материал. Тёмный контур в 1 точку (#181425) по внешнему силуэту, внутри лица контуров нет. Только цвета из палитры. Фон: ровный пурпурный #FF00FF, без пола, теней, рамок и линий сетки. Просто и «кубиками», как в спрайтах игры.

ПАЛИТРА: кожа #E8B796, тень кожи #C98A5E, брови и линия рта #8A6247; волосы #4C3426, тень #3C1C0F; контур, щёлочки глаз, зрачки, ремешок #181425; блик и зубы #FFFFFF; шлем #FFFFFF, тень шлема #C0CBDC, полоса #2CE8F5; свитер #2CE8F5, тень #23BAC4, тёмная отделка #1D979F; только для значков: слеза #ACEFF4.

НЕ РИСОВАТЬ: руки, пальцы, клюшки, шайбы; любой текст, буквы, цифры, подписи, эмблемы, водяные знаки; аниме-глаза, большие блестящие глаза, реалистичные или «живописные» лица, 3D, градиенты, мягкие тени, тени на фоне, пейзаж, лишних персонажей, лишние клетки, рамки клеток, разный размер точки, другое лицо, возраст или причёску от клетки к клетке.

---

## Лист M2. Малой в шлеме, три четверти: четыре эмоции

Приложить: одобренный лист M1 (первым), файл 01 (вторым).

```text
Create a pixel-art EXPRESSION SHEET of one character for a 2D animated video: a boy in a hockey helmet, 4 emotions, three-quarter view.
Attached image 1 is the APPROVED SHEET of this boy in the helmet: cell 1 of it (three-quarter view, calm) is the base. Redraw that head four times, pixel for pixel, and change ONLY eyebrows, eyes and mouth. Attached image 2 is his approved face without a helmet.

CHARACTER (must stay identical in every cell):
A boy, about 10-12 years old, young hockey player. Squarish head with a soft jaw, skin-colored ear visible in side views. Short dark-brown hair: only a 2-pixel strip of the straight fringe shows under the helmet edge. Tiny nose shown by 2-3 shade pixels, small mouth. No freckles, no glasses. Turquoise hockey jersey with a round collar, plain, no logo. Friendly, a bit serious.
His FACE is the face from attached image 1 (the approved look without a helmet). Copy that face exactly: same eyes, same eyebrows, same nose, same mouth, same jaw. The helmet is put ON TOP of this face and changes nothing in it.

EYES AND EYEBROWS (critical, the previous attempt failed exactly here):
- Each eye is a NARROW dark horizontal slit: 4-5 pixels wide and only 2 pixels high on the 64-pixel grid, color #181425, with ONE white glint pixel at the OUTER corner of the eye. Exactly like the eyes in attached image 1.
- NOT wide black rectangles, NOT squares, NOT blocks 3 or more pixels high, NOT solid black eyes without a glint. (Only the cells that say "eyes open" may make the eye taller, and they say how.)
- Above each eye there is a thin short eyebrow: 5-6 pixels wide, 1 pixel high, brown #8A6247, with 1 pixel of skin between eyebrow and eye. The eyebrows are ALWAYS visible in every cell. The helmet never hides or removes them: the helmet edge sits above the eyebrows, then 2 pixels of fringe and forehead, then eyebrows, then eyes.

HELMET (identical in every cell, never moves): simple white kids' hockey helmet, rounded blocky shape, one turquoise stripe over the top, small ear opening in side views, thin dark chin strap. NO cage, NO visor, NO face mask: eyebrows, eyes, nose and mouth are fully visible.
View in every cell: three-quarter view, turned to the viewer's right, in the helmet.

LAYOUT:
- One image 1024x1024 pixels. An invisible, perfectly even grid: 2 columns x 2 rows, every cell 512x512. Exactly 4 heads, one per cell.
- In every cell: head in the helmet and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell: the helmet takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above. Do not number the cells.

EMOTIONS: clear and readable like Apple emoji (two or three details carry the feeling: eyebrows, eyes, mouth), but in a SOFT key: this is quiet worry before a game, not horror. No screaming, no huge eyes, no blue forehead, no streams of tears, no sweat drops. Change the features by 2-3 pixels so the difference survives at small size. The head shape, helmet, skin, ear, size and position do NOT change from cell to cell, only eyebrows, eyes and mouth do.

CELLS, left to right, top to bottom:
1. soft surprise: eyebrows raised by 2 pixels; eyes open and round (3x3 pixels: white with a dark pupil); small open mouth, a dark "o" 3 pixels wide. Mild "oh?", not shock
2. anxiety: eyebrows tilted up in the middle; eyes open (3 pixels high, white with a dark pupil), looking at the viewer; mouth slightly open with a thin white strip of clenched teeth. Worried, not terrified
3. "I let everyone down": eyebrows steeply tilted up in the middle; eyes open and wet; ONE light-blue tear (#ACEFF4, 2x3 pixels) under the eye closer to the viewer; mouth is a small wavy line with the corners down
4. sly: one eyebrow raised by 2 pixels, the other flat; eyes are the narrow slits, glancing to the side; one-sided smirk, one mouth corner lifted

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat drawing, no perspective tricks.
- Every cell is drawn as if on a 64x64 pixel grid, then enlarged x8 with nearest-neighbor. Each "pixel" is a clean uniform 8x8 square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, eyebrows and mouth line #8A6247
- hair (fringe under the helmet) #4C3426, hair shade #3C1C0F
- outline, eye slits, pupils, chin strap #181425; eye glint and teeth #FFFFFF
- helmet white #FFFFFF, helmet shade #C0CBDC, one turquoise stripe #2CE8F5
- jersey turquoise #2CE8F5, jersey shade #23BAC4, dark teal trim #1D979F
- effects only: tear #ACEFF4

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes, realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different face, age or hairstyle from cell to cell.
```

**Перевод.** Лист эмоций: 4 головы сеткой 2x2 на картинке 1024x1024, клетка 512x512. Картинка 1 это одобренный лист M1: его клетка 1 (3/4, спокойный) это основа. Перерисовать эту голову четыре раза точка в точку и менять ТОЛЬКО брови, глаза и рот. Картинка 2 это утверждённое лицо без шлема. Блоки про героя, глаза и брови, шлем, стиль, палитру и запреты те же, что в листе M1.

ЭМОЦИИ: читаются, как эмодзи Apple (чувство несут две-три детали: брови, глаза, рот), но в МЯГКОМ ключе: это тихое волнение перед игрой, не ужас. Без крика, огромных глаз, синего лба, ручьёв слёз и капель пота. Черты меняются на 2-3 точки. Голова, шлем, кожа, ухо, размер и место не меняются.

| № | Лицо | Как показано |
|---|---|---|
| 1 | мягкое удивление | брови выше на 2 точки; глаза открыты, круглые (3x3 точки: белок и тёмный зрачок); маленький открытый рот, тёмное «о» в 3 точки. Лёгкое «ой?», не шок |
| 2 | тревога | брови домиком; глаза открыты (3 точки в высоту), смотрят на зрителя; рот приоткрыт, тонкая белая полоска сжатых зубов. Волнуется, не в ужасе |
| 3 | «подвёл всех» | брови круто домиком; глаза открыты, влажные; ОДНА голубая слеза (#ACEFF4, 2x3 точки) под ближним к зрителю глазом; рот маленькой волнистой линией, углы вниз |
| 4 | хитрый | одна бровь выше на 2 точки, вторая ровная; глаза узкими щёлочками, косятся в сторону; усмешка одним углом рта |

---

## Лист M3. Малой в шлеме, профиль: три эмоции и опорная клетка

Приложить: одобренный лист M1 (первым), файл 01 (вторым).

```text
Create a pixel-art EXPRESSION SHEET of one character for a 2D animated video: a boy in a hockey helmet, 4 heads, side profile.
Attached image 1 is the APPROVED SHEET of this boy in the helmet: cell 4 of it (side profile, calm) is the base. Redraw that head four times, pixel for pixel, and change ONLY the eyebrow, the eye and the mouth. Attached image 2 is his approved face without a helmet.

CHARACTER (must stay identical in every cell):
A boy, about 10-12 years old, young hockey player. Squarish head with a soft jaw, skin-colored ear visible in side views. Short dark-brown hair: only a 2-pixel strip of the straight fringe shows under the helmet edge. Tiny nose shown by 2-3 shade pixels, small mouth. No freckles, no glasses. Turquoise hockey jersey with a round collar, plain, no logo. Friendly, a bit serious.
His FACE is the face from attached image 1 (the approved look without a helmet). Copy that face exactly: same eyes, same eyebrows, same nose, same mouth, same jaw. The helmet is put ON TOP of this face and changes nothing in it.

EYES AND EYEBROWS (critical, the previous attempt failed exactly here):
- Each eye is a NARROW dark horizontal slit: 4-5 pixels wide and only 2 pixels high on the 64-pixel grid, color #181425, with ONE white glint pixel at the OUTER corner of the eye. Exactly like the eyes in attached image 1.
- NOT wide black rectangles, NOT squares, NOT blocks 3 or more pixels high, NOT solid black eyes without a glint. (Only the cells that say "eyes open" may make the eye taller, and they say how.)
- Above each eye there is a thin short eyebrow: 5-6 pixels wide, 1 pixel high, brown #8A6247, with 1 pixel of skin between eyebrow and eye. The eyebrows are ALWAYS visible in every cell. The helmet never hides or removes them: the helmet edge sits above the eyebrows, then 2 pixels of fringe and forehead, then eyebrows, then eyes.

HELMET (identical in every cell, never moves): simple white kids' hockey helmet, rounded blocky shape, one turquoise stripe over the top, small ear opening in side views, thin dark chin strap. NO cage, NO visor, NO face mask: eyebrows, eyes, nose and mouth are fully visible.
View in every cell: strict side profile, facing right, in the helmet. One eye and one eyebrow are visible: keep them the same size as in the base cell, do not enlarge the eye into a black block.

LAYOUT:
- One image 1024x1024 pixels. An invisible, perfectly even grid: 2 columns x 2 rows, every cell 512x512. Exactly 4 heads, one per cell.
- In every cell: head in the helmet and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell: the helmet takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above. Do not number the cells.

EMOTIONS: clear and readable like Apple emoji (two or three details carry the feeling: eyebrows, eyes, mouth), but in a SOFT key: this is quiet worry before a game, not horror. No screaming, no huge eyes, no blue forehead, no streams of tears, no sweat drops. Change the features by 2-3 pixels so the difference survives at small size. The head shape, helmet, skin, ear, size and position do NOT change from cell to cell, only eyebrows, eyes and mouth do.

CELLS, left to right, top to bottom:
1. calm (an exact copy of the base cell, as an anchor): eyebrow flat; the eye is the narrow slit with the glint; mouth is a short straight line
2. joy: eyebrow raised and soft; eye open with a bright glint; open smile with a white strip of upper teeth. "I can do it!"
3. anxiety: eyebrow tilted up; eye open (3 pixels high, white with a dark pupil); mouth slightly open with a thin white strip of clenched teeth. Worried, not terrified
4. "I let everyone down": eyebrow steeply tilted up; eye open and wet; ONE light-blue tear (#ACEFF4, 2x3 pixels) under the eye; mouth corner turned down, head NOT lowered

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat drawing, no perspective tricks.
- Every cell is drawn as if on a 64x64 pixel grid, then enlarged x8 with nearest-neighbor. Each "pixel" is a clean uniform 8x8 square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, eyebrows and mouth line #8A6247
- hair (fringe under the helmet) #4C3426, hair shade #3C1C0F
- outline, eye slits, pupils, chin strap #181425; eye glint and teeth #FFFFFF
- helmet white #FFFFFF, helmet shade #C0CBDC, one turquoise stripe #2CE8F5
- jersey turquoise #2CE8F5, jersey shade #23BAC4, dark teal trim #1D979F
- effects only: tear #ACEFF4

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes, realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different face, age or hairstyle from cell to cell.
```

**Перевод.** Лист эмоций в профиль: 4 головы сеткой 2x2, 1024x1024. Основа это клетка 4 листа M1 (профиль, спокойный): перерисовать её четыре раза точка в точку и менять ТОЛЬКО бровь, глаз и рот. В профиль видны один глаз и одна бровь: размер у них как в основе, глаз не раздувать в чёрный блок. Остальные блоки те же, что в листе M1, эмоции в том же мягком ключе, что в M2.

| № | Лицо | Как показано |
|---|---|---|
| 1 | спокойный (опора) | точная копия основы. В ролик не идёт (спокойный профиль берётся из M1), нужна, чтобы генератор держал лицо |
| 2 | радость | бровь поднята, мягкая; глаз открыт, с ярким бликом; открытая улыбка с белой полоской верхних зубов. «Получается!» |
| 3 | тревога | бровь домиком; глаз открыт (3 точки в высоту); рот приоткрыт, тонкая белая полоска сжатых зубов |
| 4 | «подвёл всех» | бровь круто домиком; глаз открыт, влажный; ОДНА голубая слеза под глазом; угол рта вниз, голова НЕ опущена |

---

## Лист D1. Дед: спокойный и строгий, по три положения рта

Приложить: 06, 07, 08.

```text
Create a pixel-art LIP-SYNC SHEET of one character for a 2D animated video: an old coach, 2 emotions x 3 mouth frames.
I attached his sprites from our game (enlarged pixel art on magenta). Keep exactly this old man: same face, same hair, moustache and beard shape, same proportions, same colors.

CHARACTER (must stay identical in every cell, copy it from the attached game sprites):
An old hockey coach, about 65-70, kind but strict grandfather. Wide squarish head. Thick silver-grey hair combed back, forming one rounded shape with full grey sideburns, a big grey moustache and a short full grey beard that covers the jaw and chin. The face is a small skin-colored window: forehead, eyes, nose, cheeks. Thick grey eyebrows. Small dark horizontal eyes (narrow slits, 2 pixels high, one white glint pixel). The mouth is hidden under the moustache and shows only when open. No glasses, no hat. Dark-blue sweater with a high collar and one tiny red zipper tab under the chin, no logo.
View in every cell: front view, looking at the viewer.

LAYOUT:
- One image 1536x1024 pixels. An invisible, perfectly even grid: 3 columns x 2 rows, every cell 512x512. Exactly 6 heads, one per cell.
- In every cell: head and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell: the head with hair and beard is 320 pixels wide (about 62% of the cell width) and its top is 48 pixels below the top of the cell. The head is centered, the eyes are on the same line in all six cells.
- Nothing crosses from one cell into another. No captions under or above. Do not number the cells.

MOUTH FRAMES (the three columns of a row are the same face, pixel for pixel, except mouth and beard):
- "closed": mouth hidden under the moustache.
- "half open": a dark slot 2 pixels high under the moustache, beard shifted 1 pixel down.
- "open": a dark opening 5-6 pixels high with a white strip of upper teeth, beard shifted 3 pixels down.
Eyebrows, eyes, hair, moustache shape, head size and position do NOT change inside a row.

CELLS, left to right:
Top row, CALM (eyebrows flat; eyes open, looking at the viewer; moustache level):
1. closed  2. half open  3. open
Bottom row, STERN "no, not like that" (eyebrows pulled down together toward the nose; eyes open, staring straight; moustache corners turned down):
4. closed  5. half open  6. open
The six heads must clearly be the same man.

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat drawing, no perspective tricks.
- Every cell is drawn as if on a 64x64 pixel grid, then enlarged x8 with nearest-neighbor. Each "pixel" is a clean uniform 8x8 square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth inside #8A6247
- hair, moustache, beard, eyebrows #C0CBDC, their shade #747F90, their highlight #F6F7F8
- outline, pupils #181425; eye glint and teeth #FFFFFF
- sweater dark blue #3A4466, sweater shade #262B44, one tiny red zipper tab #E43B44

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes, realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different face, age or hairstyle from cell to cell.
```

**Перевод.** Лист речи Деда: 2 эмоции по 3 кадра рта, 6 голов сеткой 3x2 на картинке 1536x1024, клетка 512x512. Оставить именно этого старика с приложенных спрайтов.

ГЕРОЙ: старый хоккейный тренер 65-70 лет, добрый, но строгий дед. Голова широкая, почти квадратная. Густые серебристо-седые волосы зачёсаны назад и одной округлой формой переходят в бакенбарды, большие усы и короткую густую бороду на всю челюсть. Лицо это небольшое «окно» кожи: лоб, глаза, нос, щёки. Густые седые брови. Маленькие тёмные глаза-щёлочки в 2 точки высотой с одной белой точкой блика. Рот спрятан под усами и виден, только когда открыт. Без очков и шапки. Тёмно-синий свитер с высоким воротом и маленьким красным язычком молнии под подбородком. Во всех клетках анфас.

РАСКЛАДКА: в каждой клетке только голова и плечи. Голова с волосами и бородой шириной 320 точек картинки (около 62% клетки), её верх на 48 точек ниже верха клетки, глаза во всех шести клетках на одной линии.

КАДРЫ РТА (три столбца строки это одно лицо точка в точку, кроме рта и бороды): «закрыт» рот спрятан под усами; «полуоткрыт» тёмная щель в 2 точки под усами, борода на 1 точку ниже; «открыт» тёмный проём в 5-6 точек с белой полоской верхних зубов, борода на 3 точки ниже. Брови, глаза, волосы, форма усов, размер и место головы в строке не меняются.

| № | Эмоция | Рот |
|---|---|---|
| 1, 2, 3 | спокойный: брови ровные; глаза открыты, смотрят на зрителя; усы ровные | закрыт, полуоткрыт, открыт |
| 4, 5, 6 | строгий, «нет, не так»: брови сведены вниз к носу; глаза открыты, смотрят прямо; углы усов вниз | закрыт, полуоткрыт, открыт |

ПАЛИТРА: кожа #E8B796, тень #C98A5E, рот внутри #8A6247; волосы, усы, борода, брови #C0CBDC, их тень #747F90, блик #F6F7F8; контур и зрачки #181425; блик глаз и зубы #FFFFFF; свитер #3A4466, тень #262B44, красный язычок молнии #E43B44. Стиль и запреты те же, что в листе M1.

---

## Лист D2. Дед: прищур с усмешкой, моргнул, смотрит вниз, подмигнул

Приложить: одобренный лист D1 (первым), 07, 08.

```text
Create a pixel-art LIP-SYNC SHEET of one character for a 2D animated video: an old coach, 6 heads.
Attached image 1 is the APPROVED SHEET of this old man: cell 1 of it (calm, mouth closed) is the base. Keep the head, hair, beard, size and position pixel for pixel and change only what each cell says. The other attached images are his sprites from our game.

CHARACTER (must stay identical in every cell, copy it from the attached game sprites):
An old hockey coach, about 65-70, kind but strict grandfather. Wide squarish head. Thick silver-grey hair combed back, forming one rounded shape with full grey sideburns, a big grey moustache and a short full grey beard that covers the jaw and chin. The face is a small skin-colored window: forehead, eyes, nose, cheeks. Thick grey eyebrows. Small dark horizontal eyes (narrow slits, 2 pixels high, one white glint pixel). The mouth is hidden under the moustache and shows only when open. No glasses, no hat. Dark-blue sweater with a high collar and one tiny red zipper tab under the chin, no logo.
View in every cell: front view, looking at the viewer.

LAYOUT:
- One image 1536x1024 pixels. An invisible, perfectly even grid: 3 columns x 2 rows, every cell 512x512. Exactly 6 heads, one per cell.
- In every cell: head and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell: the head with hair and beard is 320 pixels wide (about 62% of the cell width) and its top is 48 pixels below the top of the cell. The head is centered, the eyes are on the same line in all six cells.
- Nothing crosses from one cell into another. No captions under or above. Do not number the cells.

MOUTH FRAMES (the three columns of a row are the same face, pixel for pixel, except mouth and beard):
- "closed": mouth hidden under the moustache.
- "half open": a dark slot 2 pixels high under the moustache, beard shifted 1 pixel down.
- "open": a dark opening 5-6 pixels high with a white strip of upper teeth, beard shifted 3 pixels down.
Eyebrows, eyes, hair, moustache shape, head size and position do NOT change inside a row.

CELLS, left to right:
Top row, SLY SQUINT (one eyebrow raised by 2 pixels, the other low; both eyes narrowed to thin slits; one side of the moustache lifted in a smirk):
1. closed  2. half open  3. open
Bottom row, single frames, mouth closed:
4. calm blink: exactly the calm base face, but both eyes closed: two flat dark lines
5. calm, looking down: exactly the calm base face, but the eyelids are lowered and the pupils sit at the lower edge of the eyes, as if reading a notebook below; the head does not tilt
6. wink: the sly squint face of cell 1, but one eye is closed as a short upward arc and the other eye is open

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat drawing, no perspective tricks.
- Every cell is drawn as if on a 64x64 pixel grid, then enlarged x8 with nearest-neighbor. Each "pixel" is a clean uniform 8x8 square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth inside #8A6247
- hair, moustache, beard, eyebrows #C0CBDC, their shade #747F90, their highlight #F6F7F8
- outline, pupils #181425; eye glint and teeth #FFFFFF
- sweater dark blue #3A4466, sweater shade #262B44, one tiny red zipper tab #E43B44

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes, realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different face, age or hairstyle from cell to cell.
```

**Перевод.** Шесть голов Деда сеткой 3x2. Основа это клетка 1 листа D1 (спокойный, рот закрыт): голова, волосы, борода, размер и место точка в точку, меняется только то, что сказано в клетке. Герой, раскладка, кадры рта, стиль, палитра и запреты те же, что в листе D1.

| № | Лицо | Как показано |
|---|---|---|
| 1, 2, 3 | прищур с усмешкой | одна бровь выше на 2 точки, вторая низко; оба глаза сужены до тонких щёлочек; один край усов поднят. Рот: закрыт, полуоткрыт, открыт |
| 4 | спокойный, моргнул | спокойное лицо основы, оба глаза закрыты: две ровные тёмные линии |
| 5 | спокойный, смотрит вниз | спокойное лицо основы, веки опущены, зрачки у нижнего края глаз, будто читает блокнот внизу; голова не наклоняется |
| 6 | подмигнул | лицо клетки 1, один глаз закрыт короткой дугой вверх, второй открыт |

---

## Лист D3. Дед по пояс: четыре тела

Приложить: одобренный лист D1 (первым), 06, 09, 13 (09 и 13 последними).

**Основной промпт: руки как в v1, с жестом.**

```text
Create a pixel-art POSE SHEET of one character for a 2D animated video: an old coach from the waist up, 4 poses.
Attached image 1 is the APPROVED SHEET of this old man's head: use cell 1 of it (calm, mouth closed) as the head in all four cells, the same size in pixels. The other attached images are his sprites from our game: copy the body proportions and the sweater from them.

CHARACTER (must stay identical in every cell, copy it from the attached game sprites):
An old hockey coach, about 65-70, kind but strict grandfather. Wide squarish head. Thick silver-grey hair combed back, forming one rounded shape with full grey sideburns, a big grey moustache and a short full grey beard that covers the jaw and chin. The face is a small skin-colored window: forehead, eyes, nose, cheeks. Thick grey eyebrows. Small dark horizontal eyes (narrow slits, 2 pixels high, one white glint pixel). The mouth is hidden under the moustache and shows only when open. No glasses, no hat. Dark-blue sweater with a high collar and one tiny red zipper tab under the chin, no logo.
View in every cell: front view, looking at the viewer.

LAYOUT:
- One image 1024x1536 pixels (2:3). An invisible, perfectly even grid: 2 columns x 2 rows, every cell 512x768. Exactly 4 figures, one per cell.
- In every cell: the man from the top of the hair down to the waist (head, neck, shoulders, chest, belly), the figure is cut off by the bottom of the cell. He stands behind a rink board, so nothing below the waist is needed.
- The head is IDENTICAL in all four cells (calm, front view, mouth closed), 320 pixels wide, centered, its top 48 pixels below the top of the cell. The shoulders are about 400 pixels wide. Only the arms change from cell to cell.
- Nothing crosses from one cell into another. No captions. Do not number the cells.

HANDS: draw them like in the attached pose references from our video (the last two attached images): blocky pixel hands in skin color #E8B796, fingers shown by 2-4 short shade lines #C98A5E, the same hand size in every cell (about 6-7 pixels wide on the 64-pixel grid). Five fingers at most, no extra fingers, no nails, no realistic anatomy.

CELLS, left to right, top to bottom:
1. arms crossed on the chest, both hands resting on the forearms
2. pointing, frame 1: the left arm (on the viewer's left) is bent, the fist is raised to shoulder height right next to the chin, the index finger points up and outward, toward the stands. The hand stays BESIDE the neck and BELOW the beard line: it does not cover the beard, the moustache or the face. The other arm hangs straight down, its hand is below the bottom edge of the cell
3. pointing, frame 2: exactly cell 2, but the raised fist is moved 2 pixels up and 1 pixel outward, as if he jabs the finger while speaking. Everything else is identical to cell 2, pixel for pixel
4. holding an open olive notebook in front of the chest with both hands at its left and right edges. The notebook is about 200x180 pixels, olive #9D9E2D with one lighter vertical fold line #D0D170 in the middle, no writing on it

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat drawing, no perspective tricks.
- Every cell is drawn as if on a 64x96 pixel grid, then enlarged x8 with nearest-neighbor. Each "pixel" is a clean uniform 8x8 square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth inside #8A6247
- hair, moustache, beard, eyebrows #C0CBDC, their shade #747F90, their highlight #F6F7F8
- outline, pupils #181425; eye glint and teeth #FFFFFF
- sweater dark blue #3A4466, sweater shade #262B44, one tiny red zipper tab #E43B44
- notebook olive #9D9E2D, notebook fold line #D0D170 (variant A only: pencil #181425 with a red tip #E43B44)

DO NOT DRAW: realistic hands, extra fingers, nails, a hand larger than in the references; hands or any object touching or covering the face; sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; lines of writing on the notebook; anime or manga eyes, realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, the rink board, legs, extra characters, extra cells, cell borders, different pixel sizes in one image, a different face or head size from cell to cell.
```

**Перевод.** Лист поз: Дед от макушки до пояса, 4 фигуры сеткой 2x2 на картинке 1024x1536, клетка 512x768 (64x96 точек). Он стоит за бортом, ниже пояса ничего не нужно. Голова во всех четырёх клетках ОДИНАКОВАЯ: клетка 1 листа D1 (спокойный, анфас, рот закрыт), шириной 320 точек картинки, по центру, верх на 48 точек ниже верха клетки. Плечи около 400 точек. От клетки к клетке меняются только руки. На эти тела код ставит головы из листов D1 и D2.

КИСТИ: как на приложенных позах из нашего ролика (две последние картинки): пиксельные кисти цвета кожи #E8B796, пальцы показаны 2-4 короткими линиями тени #C98A5E, размер кисти одинаковый во всех клетках (6-7 точек в ширину на сетке 64). Не больше пяти пальцев, без ногтей и реалистичной анатомии.

| № | Поза | Как показано | Где в ролике |
|---|---|---|---|
| 1 | руки скрещены на груди | обе кисти лежат на предплечьях | вопрос |
| 2 | палец, фаза 1 | левая для зрителя рука согнута, кулак поднят на высоту плеча у самого подбородка, указательный палец смотрит вверх и в сторону, на трибуну. Кисть РЯДОМ с шеей и НИЖЕ линии бороды: бороду, усы и лицо не закрывает. Вторая рука опущена, её кисть ниже края клетки | «на трибуну», шпаргалка |
| 3 | палец, фаза 2 | точно клетка 2, но кулак на 2 точки выше и на 1 точку в сторону: тычет пальцем, пока говорит | «на трибуну», шпаргалка |
| 4 | с блокнотом | держит раскрытый оливковый блокнот перед грудью двумя руками за края. Блокнот около 200x180 точек картинки, оливковый #9D9E2D, одна светлая линия сгиба #D0D170, без строчек и букв | «разберёте на тренировке» (карандаш дорисует код) |

НЕ РИСОВАТЬ дополнительно: реалистичные руки, лишние пальцы, ногти; руки и предметы, которые касаются лица или закрывают его; борт; ноги.

**Запасной промпт: кистей не видно.** Только если кисти в основном варианте не получаются. В нём жеста с пальцем нет: в сценах «на трибуну» и на шпаргалке Дед тогда стоит с опущенными руками (клетка 2), а смысл передают строгое лицо и значок «нет» кодом.

```text
Create a pixel-art POSE SHEET of one character for a 2D animated video: an old coach from the waist up, 4 poses.
Attached image 1 is the APPROVED SHEET of this old man's head: use cell 1 of it (calm, mouth closed) as the head in all four cells, the same size in pixels. The other attached images are his sprites from our game: copy the body proportions and the sweater from them.

CHARACTER (must stay identical in every cell, copy it from the attached game sprites):
An old hockey coach, about 65-70, kind but strict grandfather. Wide squarish head. Thick silver-grey hair combed back, forming one rounded shape with full grey sideburns, a big grey moustache and a short full grey beard that covers the jaw and chin. The face is a small skin-colored window: forehead, eyes, nose, cheeks. Thick grey eyebrows. Small dark horizontal eyes (narrow slits, 2 pixels high, one white glint pixel). The mouth is hidden under the moustache and shows only when open. No glasses, no hat. Dark-blue sweater with a high collar and one tiny red zipper tab under the chin, no logo.
View in every cell: front view, looking at the viewer.

LAYOUT:
- One image 1024x1536 pixels (2:3). An invisible, perfectly even grid: 2 columns x 2 rows, every cell 512x768. Exactly 4 figures, one per cell.
- In every cell: the man from the top of the hair down to the waist (head, neck, shoulders, chest, belly), the figure is cut off by the bottom of the cell. He stands behind a rink board, so nothing below the waist is needed.
- The head is IDENTICAL in all four cells (calm, front view, mouth closed), 320 pixels wide, centered, its top 48 pixels below the top of the cell. The shoulders are about 400 pixels wide. Only the arms change from cell to cell.
- Nothing crosses from one cell into another. No captions. Do not number the cells.

CELLS, left to right, top to bottom:
1. arms crossed on the chest. The hands are NOT visible: each hand is tucked under the opposite elbow, only the dark-blue sleeves show
2. arms straight down at the sides. The hands are below the bottom edge of the cell and are not visible
3. holding an open olive notebook in front of the chest. The notebook (about 200x180 pixels, olive #9D9E2D with one lighter vertical fold line #D0D170 in the middle) covers both hands completely: the sleeves go behind the notebook, no hands or fingers are visible
4. exactly cell 3, plus a short dark pencil (#181425 with a tiny red tip #E43B44) sticking up diagonally from behind the notebook, as if he is writing

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat drawing, no perspective tricks.
- Every cell is drawn as if on a 64x96 pixel grid, then enlarged x8 with nearest-neighbor. Each "pixel" is a clean uniform 8x8 square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth inside #8A6247
- hair, moustache, beard, eyebrows #C0CBDC, their shade #747F90, their highlight #F6F7F8
- outline, pupils #181425; eye glint and teeth #FFFFFF
- sweater dark blue #3A4466, sweater shade #262B44, one tiny red zipper tab #E43B44
- notebook olive #9D9E2D, notebook fold line #D0D170 (variant A only: pencil #181425 with a red tip #E43B44)

DO NOT DRAW: hands, fingers, palms, fists (hide them as each cell says); hands or any object touching or covering the face; sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; lines of writing on the notebook; anime or manga eyes, realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, the rink board, legs, extra characters, extra cells, cell borders, different pixel sizes in one image, a different face or head size from cell to cell.
```

**Перевод запасного.** Те же 4 клетки 512x768 и та же голова. 1: руки скрещены, кисти спрятаны под локтями, видны только рукава. 2: руки опущены вдоль тела, кисти ниже края клетки. 3: раскрытый оливковый блокнот перед грудью закрывает обе кисти, рукава уходят за него. 4: то же и короткий карандаш наискось из-за блокнота.

---

## Правила, которые зашиты в промпты

- Облик Малого закреплён по удачному ряду попытки 1 (файл 01): в шлеме то же лицо, те же узкие глаза с бликом у внешнего угла, брови на месте, из-под шлема видна полоска чёлки.
- Эмоции читаются, как эмодзи Apple, но в оттенке v1: тревога, мягкое удивление, одна слеза. Не шок.
- На лицах рук и пальцев нет. Руки есть только в листе тел Деда: как в v1, с жестом «палец у подбородка»; кисть не заходит на бороду и лицо. Вариант без кистей запасной.
- Без надписей и эмблем.
- В одном кадре один размер точки: все листы нарисованы в увеличении x8.
- Палитра снята со спрайтов игры.
