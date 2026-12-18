# Промпт для генератора пиксельных лиц (Малой и Дед), 18.12.2026

Зачем: лица от художницы и наши перерисовки в ролик не подошли. Здесь готовые промпты, чтобы получить головы и лица героев в нейросети (ChatGPT с генерацией картинок или другой генератор). Промпты на английском: генераторы понимают его точнее. Перевод рядом.

Пять частей, каждая вставляется целиком и работает сама по себе:

| Часть | Что получится | Размер | Сколько раз генерировать |
|---|---|---|---|
| A | Лист облика Малого: анфас, 3/4, профиль, без шлема и в шлеме | 1536x1024, 6 клеток | 1 (пока не понравится) |
| B | Эмоции Малого анфас без шлема, 16 штук | 1024x1024, 4x4 | 1 |
| C | Эмоции Малого в шлеме, 16 штук | 1024x1024, 4x4 | 2: в 3/4 и в профиль |
| D | Лист облика Деда: анфас, 3/4, профиль и три положения рта | 1536x1024, 6 клеток | 1 (пока не понравится) |
| E1 | Эмоции Деда, 16 штук | 1024x1024, 4x4 | 2: анфас и 3/4 |
| E2 | Речь Деда: 4 эмоции x (рот закрыт, полуоткрыт, открыт, моргнул) | 1024x1024, 4x4 | 4-5, по четыре эмоции |

Размеры выбраны так, чтобы клетка делилась на голову 64x64 точки без остатка (256 = 64x4, 512 = 64x8): так кадры режутся ровно.

## Как пользоваться

### 1. Что приложить

Папка `season-app/art/referensy-dlya-generatora-18dec/` (спрайты игры увеличены в 8 и 16 раз без размытия, фон пурпурный):

| Файл | Что это | К каким частям |
|---|---|---|
| `01-maloy-figura-v-forme-x8.png` | Малой в полный рост в бирюзовой форме | A, B, C |
| `02-maloy-lico-spokoynoe-x16.png` | лицо Малого из игры, крупно | A, B, C |
| `03-maloy-shest-lic-iz-igry-x8.png` | шесть лиц Малого из игры | A, B, C |
| `04-maloy-lico-referens-vladelca.png` | ваш референс лица Малого (обрезан, без надписей) | A, B, C |
| `05-ded-figura-x8.png` | Дед в полный рост | D, E1, E2 |
| `06-ded-lico-spokoynoe-x16.png` | лицо Деда из игры, крупно | D, E1, E2 |
| `07-ded-shest-lic-iz-igry-x8.png` | шесть лиц Деда из игры | D, E1, E2 |
| `08-shlem-tolko-forma-shlema-x8.png` | шлем в 3/4 и в профиль. Только форма шлема, лицо на ней не наше | A, по желанию |

Если прикладываете файл 08, допишите в конец промпта A строку: `The last attached image is a reference for the HELMET SHAPE ONLY. Ignore the face in it.`

Откуда взяты исходники: `season-app/assets/ch_hero_stand_kit.png`, `season-app/assets/fc_hero_*_o.png`, `season-app/assets/ch_grandfather_cross.png`, `season-app/assets/fc_grandfather_*_o.png`, `season-app/docs/serial/oblozhki/referens-lico-maloy-ot-vladelca.png`, `season-app/art/designer-18dec/maloy-shlem/`.

### 2. Порядок

1. Новый чат. Приложить файлы 01-04, вставить промпт **A**. Перегенерировать, пока Малой не станет похож на себя. Это самый важный шаг: одобренный лист A дальше прикладывается ко всем частям Малого.
2. В том же чате (или в новом, приложив одобренный лист A и файлы 02-04): промпт **B**.
3. Промпт **C** два раза. Вместо `[VIEW]` вписать сначала `three-quarter view, turned to the viewer's right`, потом `strict side profile, facing right`.
4. Новый чат. Файлы 05-07, промпт **D**. Перегенерировать, пока Дед не станет похож.
5. Приложить одобренный лист D, промпт **E1** два раза. Вместо `[VIEW]`: сначала `front view, looking at the viewer`, потом `three-quarter view, turned to the viewer's left`.
6. Приложить листы D и E1, промпт **E2** по группам. Вместо `[EMOTION 1..4]` вписать по строке из списка в части E2.

Если что-то одно в листе не так, не начинайте заново, а напишите в том же чате, что исправить, например: `Keep everything, but in cell 7 make the eyes twice as big and the forehead pale blue` или `Cells are not the same size, redraw on an even 4x4 grid`.

Малой смотрит вправо, Дед влево: так они стоят в кадре лицом друг к другу. В другую сторону я отражу сам.

### 3. Как проверить результат

1. **Похож.** Положите рядом с файлом 02 (или 06): та же причёска, форма головы, цвета. Малой на всех клетках один и тот же мальчик, не старше и не младше.
2. **Эмоции читаются без подписи.** Покажите лист кому-нибудь или уменьшите до размера ладони на экране телефона: каждое чувство называется сразу. Страх, тревога, стыд, обида, «подвёл всех» и усталость не путаются между собой.
3. **Сетка ровная.** Голов ровно столько, сколько клеток; все одного размера и на одной высоте; ни одна не обрезана и не залезает на соседа.
4. **Пиксели чистые.** Края ступеньками, без размытия и плавных переходов, точка одного размера по всей картинке. Фон ровный пурпурный.
5. **Нет лишнего.** Ни рук, ни пальцев, ни букв и цифр, ни эмблем, ни решётки на шлеме, ни теней на фоне.
6. **В строке речи Деда (E2)** меняются только рот, борода и веки: брови, глаза, волосы стоят на месте.

Идеальной точности «точка в точку» от генератора ждать не надо: мелкие огрехи (чуть неровная сетка, лишние оттенки) я исправлю сам, когда буду приводить к сетке 64x64 и нашей палитре. Не исправить другое: если герой не похож или эмоция не читается. Такие листы лучше перегенерировать.

### 4. Что прислать обратно

- Листы файлами PNG в исходном размере, как их отдал генератор (скачать и отправить файлом, не снимком экрана и не сжатой картинкой из мессенджера).
- К каждому: какая это часть (A, B, C 3/4, C профиль, D, E1 анфас, E1 3/4, E2 и какие четыре эмоции).
- Если вариантов несколько, какой нравится больше, и если есть клетки, которые не нравятся, их номера.

Дальше я нарежу листы на кадры, приведу к сетке 64x64 и палитре игры, уберу фон и поставлю в ролик.

### 5. Если Midjourney

Midjourney хуже держит ровную сетку и точные цвета, чем ChatGPT, поэтому для него лучше просить меньше клеток за раз (лист A и D как есть, эмоции по 4 штуки сеткой 2x2, вписывая четыре строки из списка клеток). Референсы загрузить в Midjourney и получить ссылки. В версии 6: в конец промпта `--cref <ссылка на лицо 02 или на одобренный лист A> --cw 100 --sref <ссылка на файл 03> --sw 200`. В версии 7 вместо `--cref` работает Omni Reference: `--oref <ссылка> --ow 400`. Остальные параметры: `--ar 3:2` для листов A и D, `--ar 1:1` для листов эмоций, `--style raw --stylize 50 --chaos 0`, и запреты: `--no text, letters, hands, fingers, gradient, blur, anti-aliasing, realistic, anime, shadow, background, cage, visor`. Длинный промпт Midjourney читает невнимательно, поэтому для него оставьте блоки CHARACTER, LAYOUT, CELLS и первые четыре строки STYLE, а палитру замените фразой `limited palette: turquoise, dark brown, skin tone, white, dark navy outline, flat magenta background` (для Деда: `silver grey, skin tone, dark blue, dark navy outline, flat magenta background`).

---

## Часть A. Лист облика Малого

Приложить: 01, 02, 03, 04 (и 08 по желанию).

```text
Create a pixel-art CHARACTER SHEET of one character for a 2D animated video.
I attached reference images of our character from the game (enlarged pixel sprites on magenta) and one large portrait of his face. Keep exactly this boy: same face, same haircut, same proportions, same colors.

CHARACTER (must stay identical in every cell, copy it from the attached references):
A boy, about 10-12 years old, young hockey player. Squarish head with a soft jaw. Short dark-brown hair with a straight side-swept fringe and a small notch above the forehead, hair covers the top third of the head and comes down at the temples. Small dark horizontal eyes with a tiny white glint, short dark eyebrows, tiny nose shown by 2-3 shade pixels, small mouth. No freckles, no glasses. Turquoise hockey jersey with a round collar, plain, no logo. Friendly, a bit serious.

LAYOUT:
- One image 1536x1024 pixels (3:2). An invisible, perfectly even grid: 3 columns x 2 rows, every cell 512x512. Exactly 6 heads, one per cell.
- In every cell: head and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell, the head takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the hair or helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above the heads.

CELLS (all with the same calm neutral face: flat eyebrows, eyes open, short straight mouth):
Top row, WITHOUT helmet:
1. front view, looking at the viewer
2. three-quarter view, turned to the viewer's right
3. strict side profile, facing right
Bottom row, WITH a hockey helmet, same three views in the same order:
4. front view  5. three-quarter view to the right  6. side profile facing right
Helmet: simple white kids' hockey helmet, rounded blocky shape, one turquoise stripe, small ear opening in side views, thin dark chin strap. NO cage, NO visor, NO face mask: eyebrows, eyes and mouth are fully visible. A strip of the brown fringe shows under the helmet edge so he is recognizable.
The six heads must clearly be the same boy seen from different angles.

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat front-on drawing, no perspective tricks.
- Every head is drawn as if on a 64x64 pixel grid, then enlarged with nearest-neighbor. Each "pixel" is a clean uniform square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette of head, hair, helmet and shoulders. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth line #8A6247
- hair #4C3426, hair shade #3C1C0F
- outline, eyebrows, pupils #181425; eye whites and teeth #FFFFFF
- jersey turquoise #2CE8F5, jersey shade #23BAC4, dark teal trim #1D979F, light highlight #ACEFF4
- helmet white #FFFFFF, helmet shade #C0CBDC, one turquoise stripe #2CE8F5, chin strap #181425
- effects only: tears and sweat #ACEFF4, blush #F6757A, anger mark #E43B44, sparkles #FEE761

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes (except where an emotion asks for it), realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different haircut, age or face from cell to cell.
```

**Перевод.** Нарисовать лист персонажа для 2D-ролика по приложенным картинкам: оставить именно этого мальчика, то же лицо, причёску, пропорции и цвета.

ГЕРОЙ (одинаковый в каждой клетке, срисовать с приложенных картинок):
Мальчик 10-12 лет, юный хоккеист. Голова почти квадратная, челюсть мягкая. Короткие тёмно-каштановые волосы с прямой чёлкой набок и маленькой выемкой надо лбом; волосы закрывают верхнюю треть головы и спускаются на виски. Маленькие тёмные горизонтальные глаза с крошечным белым бликом, короткие тёмные брови, нос из 2-3 точек тени, маленький рот. Без веснушек и очков. Бирюзовый хоккейный свитер с круглым воротом, без эмблемы. Добрый, немного серьёзный.

Раскладка: одна картинка 1536x1024, невидимая ровная сетка 3x2, клетки 512x512, ровно 6 голов. В каждой клетке только голова и плечи; размер головы одинаковый (около 70% ширины клетки), место одинаковое, глаза в ряду на одной линии; подписей нет.

Клетки (везде спокойное лицо): верхний ряд без шлема: 1 анфас, 2 три четверти вправо, 3 профиль вправо. Нижний ряд в шлеме, те же три вида. Шлем: простой белый детский хоккейный, округлый, одна бирюзовая полоса, в видах сбоку отверстие у уха, тонкий тёмный ремешок. Без решётки, визора и маски: брови, глаза и рот видны полностью. Из-под края шлема видна полоска каштановой чёлки, чтобы Малой узнавался. Шесть голов это один и тот же мальчик с разных сторон.

СТИЛЬ (строго):
- Пиксельная графика 16-битных приставок, как портрет героя на SNES / Sega. Плоский рисунок, без перспективы.
- Каждая голова нарисована будто на сетке 64x64 точки и увеличена без сглаживания. Каждая «точка» это ровный квадрат. Размер точки один на всю картинку.
- Только жёсткие края: без сглаживания, размытия, мягких теней, градиентов, «шума», свечения, фактур.
- Плоские заливки и ОДНА тень на каждый материал. Тёмный контур в 1 точку (#181425) вокруг головы, волос, шлема и плеч. Внутри лица контуров нет.
- Только цвета из списка ниже.
- Фон: ровный пурпурный #FF00FF, больше ничего. Без пола, теней, рамок, линий сетки.
- Просто и «кубиками», как в приложенных спрайтах игры: голова почти квадратная, черты мелкие, детали по 2-4 точки. Главное, чтобы читалось.

Палитра: кожа #E8B796, тень #C98A5E, линия рта #8A6247; волосы #4C3426, тень #3C1C0F; контур, брови, зрачки #181425; белки и зубы #FFFFFF; форма #2CE8F5, тень #23BAC4, тёмная отделка #1D979F, блик #ACEFF4; шлем #FFFFFF, тень #C0CBDC, полоса #2CE8F5, ремешок #181425; только для значков: слёзы и пот #ACEFF4, румянец #F6757A, значок злости #E43B44, искры #FEE761.

НЕ РИСОВАТЬ: руки, пальцы, клюшки, шайбы; любой текст, буквы, цифры, подписи, эмблемы, водяные знаки; аниме-глаза и большие блестящие глаза (кроме эмоций, где это прямо сказано), реалистичные или «живописные» лица, 3D, градиенты, мягкие тени, тени на фоне, пейзаж, лишних персонажей, лишние клетки, рамки клеток, разный размер точки, другую причёску, возраст или лицо от клетки к клетке.

---

## Часть B. Эмоции Малого анфас, 16 штук

Приложить: одобренный лист A и файлы 02, 03, 04.

```text
Create a pixel-art EXPRESSION SHEET of one character for a 2D animated video: 16 emotions, front view.
I attached reference images of our character from the game (enlarged pixel sprites on magenta) and one large portrait of his face. Keep exactly this boy: same face, same haircut, same proportions, same colors. If a character sheet of this boy is attached, match it exactly.

CHARACTER (must stay identical in every cell, copy it from the attached references):
A boy, about 10-12 years old, young hockey player. Squarish head with a soft jaw. Short dark-brown hair with a straight side-swept fringe and a small notch above the forehead, hair covers the top third of the head and comes down at the temples. Small dark horizontal eyes with a tiny white glint, short dark eyebrows, tiny nose shown by 2-3 shade pixels, small mouth. No freckles, no glasses. Turquoise hockey jersey with a round collar, plain, no logo. Friendly, a bit serious.
View in every cell: front view, looking at the viewer, WITHOUT helmet.

LAYOUT:
- One image 1024x1024 pixels (1:1). An invisible, perfectly even grid: 4 columns x 4 rows, every cell 256x256. Exactly 16 heads, one per cell.
- In every cell: head and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell, the head takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the hair or helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above the heads.

EMOTIONS: exaggerated and unmistakable, built like Apple emoji: two or three bold details (eyebrows, eyes, mouth, plus one small symbol) carry the whole feeling. Change the features by 3 pixels or more so the difference survives at small size. The head shape, hair, skin, size and position do NOT change, only eyebrows, eyes, mouth and the small symbol do. A person must be able to name each feeling without a caption.

CELLS, left to right, top to bottom:
1. (row 1, column 1) neutral: eyebrows flat; eyes open, looking straight; mouth is a short straight line
2. (row 1, column 2) blink: exactly the neutral face, but both eyes closed: two flat dark lines
3. (row 1, column 3) joy: eyebrows raised and soft; eyes open with a bright glint; wide smile showing a white row of upper teeth
4. (row 1, column 4) laughing: eyebrows high; eyes shut into upward arcs (^ ^); mouth wide open, white teeth on top, dark inside
5. (row 2, column 1) surprise: eyebrows very high; eyes round and wide with small pupils; small round "o" mouth
6. (row 2, column 2) anxiety: eyebrows tilted up in the middle; eyes open, pupils looking to the side; wavy zigzag mouth; one sweat drop at the temple
7. (row 2, column 3) fear: eyebrows tilted up and very high; huge eyes with tiny pupils; clenched teeth shown as a white rectangle; top of the forehead tinted pale blue #ACEFF4; two sweat drops
8. (row 2, column 4) "I let everyone down": eyebrows steeply tilted up in the middle; big wet eyes; two light-blue streams of tears down both cheeks; mouth is a downward arc
9. (row 3, column 1) shame: eyebrows slightly tilted up; eyes look down, pupils at the lower lid; tiny pressed mouth; strong pink blush on both cheeks
10. (row 3, column 2) sulking, hurt: eyebrows low and pulled together; eyelids half closed, gaze to the side; puffed cheeks and pouting lips pushed forward
11. (row 3, column 3) angry at himself: eyebrows in a sharp V down to the nose; eyes squeezed shut like > <; clenched white teeth; small red anger mark at the temple
12. (row 3, column 4) determination: eyebrows sharply down to the nose; eyes wide open, staring straight; one-sided confident smile, jaw pushed forward
13. (row 4, column 1) focused, calm: eyebrows slightly lowered; eyes narrowed, looking straight; straight mouth; calm, not angry
14. (row 4, column 2) sly: one eyebrow raised high, the other low; one eye squinted; smirk lifted at one corner
15. (row 4, column 3) exhausted: eyebrows drooping outward; heavy eyelids half closed; mouth open, panting; one big sweat drop on the forehead
16. (row 4, column 4) delight: eyebrows high; eyes become big yellow stars; mouth open in the widest smile; 3-4 small yellow sparkles around the head

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat front-on drawing, no perspective tricks.
- Every head is drawn as if on a 64x64 pixel grid, then enlarged with nearest-neighbor. Each "pixel" is a clean uniform square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette of head, hair, helmet and shoulders. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth line #8A6247
- hair #4C3426, hair shade #3C1C0F
- outline, eyebrows, pupils #181425; eye whites and teeth #FFFFFF
- jersey turquoise #2CE8F5, jersey shade #23BAC4, dark teal trim #1D979F, light highlight #ACEFF4
- helmet white #FFFFFF, helmet shade #C0CBDC, one turquoise stripe #2CE8F5, chin strap #181425
- effects only: tears and sweat #ACEFF4, blush #F6757A, anger mark #E43B44, sparkles #FEE761

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes (except where an emotion asks for it), realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different haircut, age or face from cell to cell.
```

**Перевод.** Лист эмоций: 16 клеток сеткой 4x4 на картинке 1024x1024, клетка 256x256, в каждой Малой анфас без шлема. Герой, стиль, палитра и запреты те же, что в части A.

ЭМОЦИИ: утрированные, читаются наверняка, как эмодзи Apple: чувство передают две-три крупные детали (брови, глаза, рот и один значок). Черты меняются на 3 точки и больше. Форма головы, волосы, кожа, размер и место не меняются; меняются только брови, глаза, рот и значок. Человек должен назвать чувство без подписи.

| № | Эмоция | Как показана (по-английски в промпте) |
|---|---|---|
| 1 | обычное | eyebrows flat; eyes open, looking straight; mouth is a short straight line |
| 2 | моргание | exactly the neutral face, but both eyes closed: two flat dark lines |
| 3 | радость | eyebrows raised and soft; eyes open with a bright glint; wide smile showing a white row of upper teeth |
| 4 | смех | eyebrows high; eyes shut into upward arcs (^ ^); mouth wide open, white teeth on top, dark inside |
| 5 | удивление | eyebrows very high; eyes round and wide with small pupils; small round "o" mouth |
| 6 | тревога | eyebrows tilted up in the middle; eyes open, pupils looking to the side; wavy zigzag mouth; one sweat drop at the temple |
| 7 | страх | eyebrows tilted up and very high; huge eyes with tiny pupils; clenched teeth shown as a white rectangle; top of the forehead tinted pale blue #ACEFF4; two sweat drops |
| 8 | «подвёл всех» | eyebrows steeply tilted up in the middle; big wet eyes; two light-blue streams of tears down both cheeks; mouth is a downward arc |
| 9 | стыд | eyebrows slightly tilted up; eyes look down, pupils at the lower lid; tiny pressed mouth; strong pink blush on both cheeks |
| 10 | обида | eyebrows low and pulled together; eyelids half closed, gaze to the side; puffed cheeks and pouting lips pushed forward |
| 11 | злость на себя | eyebrows in a sharp V down to the nose; eyes squeezed shut like > <; clenched white teeth; small red anger mark at the temple |
| 12 | решимость | eyebrows sharply down to the nose; eyes wide open, staring straight; one-sided confident smile, jaw pushed forward |
| 13 | собран | eyebrows slightly lowered; eyes narrowed, looking straight; straight mouth; calm, not angry |
| 14 | хитрость | one eyebrow raised high, the other low; one eye squinted; smirk lifted at one corner |
| 15 | усталость | eyebrows drooping outward; heavy eyelids half closed; mouth open, panting; one big sweat drop on the forehead |
| 16 | восторг | eyebrows high; eyes become big yellow stars; mouth open in the widest smile; 3-4 small yellow sparkles around the head |

---

## Часть C. Эмоции Малого в шлеме (3/4 и профиль)

Приложить: одобренный лист A, одобренный лист B и файл 02. Генерировать два раза, заменив `[VIEW]`:

- три четверти: `three-quarter view, turned to the viewer's right`
- профиль: `strict side profile, facing right`

```text
Create a pixel-art EXPRESSION SHEET of one character for a 2D animated video: 16 emotions, in a hockey helmet.
I attached reference images of our character from the game (enlarged pixel sprites on magenta) and one large portrait of his face. Keep exactly this boy: same face, same haircut, same proportions, same colors. The attached character sheet shows how he looks in the helmet from this angle: match it exactly.

CHARACTER (must stay identical in every cell, copy it from the attached references):
A boy, about 10-12 years old, young hockey player. Squarish head with a soft jaw. Short dark-brown hair with a straight side-swept fringe and a small notch above the forehead, hair covers the top third of the head and comes down at the temples. Small dark horizontal eyes with a tiny white glint, short dark eyebrows, tiny nose shown by 2-3 shade pixels, small mouth. No freckles, no glasses. Turquoise hockey jersey with a round collar, plain, no logo. Friendly, a bit serious.
View in every cell: [VIEW]. He wears the helmet in every cell.
Helmet: simple white kids' hockey helmet, rounded blocky shape, one turquoise stripe, small ear opening, thin dark chin strap. NO cage, NO visor, NO face mask: eyebrows, eyes and mouth are fully visible. A strip of the brown fringe shows under the helmet edge. The helmet is identical in every cell and never moves.

LAYOUT:
- One image 1024x1024 pixels (1:1). An invisible, perfectly even grid: 4 columns x 4 rows, every cell 256x256. Exactly 16 heads, one per cell.
- In every cell: head and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell, the head takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the hair or helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above the heads.

EMOTIONS: exaggerated and unmistakable, built like Apple emoji: two or three bold details (eyebrows, eyes, mouth, plus one small symbol) carry the whole feeling. Change the features by 3 pixels or more so the difference survives at small size. The head shape, hair, skin, size and position do NOT change, only eyebrows, eyes, mouth and the small symbol do. A person must be able to name each feeling without a caption.
In side profile only one eye and one eyebrow are visible: make them and the mouth larger and bolder so the emotion still reads.

CELLS, left to right, top to bottom:
1. (row 1, column 1) neutral: eyebrows flat; eyes open, looking straight; mouth is a short straight line
2. (row 1, column 2) blink: exactly the neutral face, but both eyes closed: two flat dark lines
3. (row 1, column 3) joy: eyebrows raised and soft; eyes open with a bright glint; wide smile showing a white row of upper teeth
4. (row 1, column 4) laughing: eyebrows high; eyes shut into upward arcs (^ ^); mouth wide open, white teeth on top, dark inside
5. (row 2, column 1) surprise: eyebrows very high; eyes round and wide with small pupils; small round "o" mouth
6. (row 2, column 2) anxiety: eyebrows tilted up in the middle; eyes open, pupils looking to the side; wavy zigzag mouth; one sweat drop at the temple
7. (row 2, column 3) fear: eyebrows tilted up and very high; huge eyes with tiny pupils; clenched teeth shown as a white rectangle; top of the forehead tinted pale blue #ACEFF4; two sweat drops
8. (row 2, column 4) "I let everyone down": eyebrows steeply tilted up in the middle; big wet eyes; two light-blue streams of tears down both cheeks; mouth is a downward arc
9. (row 3, column 1) shame: eyebrows slightly tilted up; eyes look down, pupils at the lower lid; tiny pressed mouth; strong pink blush on both cheeks
10. (row 3, column 2) sulking, hurt: eyebrows low and pulled together; eyelids half closed, gaze to the side; puffed cheeks and pouting lips pushed forward
11. (row 3, column 3) angry at himself: eyebrows in a sharp V down to the nose; eyes squeezed shut like > <; clenched white teeth; small red anger mark at the temple
12. (row 3, column 4) determination: eyebrows sharply down to the nose; eyes wide open, staring straight; one-sided confident smile, jaw pushed forward
13. (row 4, column 1) focused, calm: eyebrows slightly lowered; eyes narrowed, looking straight; straight mouth; calm, not angry
14. (row 4, column 2) sly: one eyebrow raised high, the other low; one eye squinted; smirk lifted at one corner
15. (row 4, column 3) exhausted: eyebrows drooping outward; heavy eyelids half closed; mouth open, panting; one big sweat drop on the forehead
16. (row 4, column 4) delight: eyebrows high; eyes become big yellow stars; mouth open in the widest smile; 3-4 small yellow sparkles around the head

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat front-on drawing, no perspective tricks.
- Every head is drawn as if on a 64x64 pixel grid, then enlarged with nearest-neighbor. Each "pixel" is a clean uniform square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette of head, hair, helmet and shoulders. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth line #8A6247
- hair #4C3426, hair shade #3C1C0F
- outline, eyebrows, pupils #181425; eye whites and teeth #FFFFFF
- jersey turquoise #2CE8F5, jersey shade #23BAC4, dark teal trim #1D979F, light highlight #ACEFF4
- helmet white #FFFFFF, helmet shade #C0CBDC, one turquoise stripe #2CE8F5, chin strap #181425
- effects only: tears and sweat #ACEFF4, blush #F6757A, anger mark #E43B44, sparkles #FEE761

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes (except where an emotion asks for it), realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different haircut, age or face from cell to cell.
```

**Перевод.** То же, что часть B (те же 16 эмоций в том же порядке), но Малой в шлеме и повёрнут: в три четверти или в профиль. Шлем одинаковый во всех клетках и не двигается; решётки и визора нет, лицо видно полностью. В профиль видны один глаз и одна бровь, поэтому они и рот рисуются крупнее и жирнее.

---

## Часть D. Лист облика Деда

Приложить: 05, 06, 07.

```text
Create a pixel-art CHARACTER SHEET of one character for a 2D animated video.
I attached reference images of our character from the game (enlarged pixel sprites on magenta). Keep exactly this old man: same face, same hair, moustache and beard shape, same proportions, same colors.

CHARACTER (must stay identical in every cell, copy it from the attached references):
An old hockey coach, about 65-70, kind but strict grandfather. Wide squarish head. Thick silver-grey hair combed back, forming one rounded shape with full grey sideburns, a big grey moustache and a short full grey beard that covers the jaw and chin. The face is a small skin-colored window: forehead, eyes, nose, cheeks. Thick grey eyebrows. Small dark horizontal eyes with a tiny white glint. The mouth is hidden under the moustache and shows only when open. No glasses, no hat. Dark-blue sweater with a high collar, no logo.

LAYOUT:
- One image 1536x1024 pixels (3:2). An invisible, perfectly even grid: 3 columns x 2 rows, every cell 512x512. Exactly 6 heads, one per cell.
- In every cell: head and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell, the head takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the hair or helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above the heads.

CELLS (all with the same calm neutral face: flat eyebrows, eyes open, moustache level):
Top row, three views:
1. front view, looking at the viewer
2. three-quarter view, turned to the viewer's left
3. strict side profile, facing left
Bottom row, front view, three mouth positions for speech (everything else identical to cell 1, pixel for pixel):
4. mouth closed, hidden under the moustache
5. mouth half open: a dark slot 2 pixels high under the moustache, beard shifted 1 pixel down
6. mouth wide open: a dark opening 5-6 pixels high with a white strip of upper teeth, beard shifted 3 pixels down
The six heads must clearly be the same man.

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat front-on drawing, no perspective tricks.
- Every head is drawn as if on a 64x64 pixel grid, then enlarged with nearest-neighbor. Each "pixel" is a clean uniform square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette of head, hair, helmet and shoulders. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth inside #8A6247
- hair, moustache, beard #C0CBDC, their shade #747F90, their highlight #F6F7F8
- outline, pupils #181425; eye whites and teeth #FFFFFF
- sweater dark blue #3A4466, sweater shade #262B44
- effects only: sweat #ACEFF4, blush #F6757A, sparkles #FEE761

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes (except where an emotion asks for it), realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different haircut, age or face from cell to cell.
```

**Перевод.** Лист персонажа Деда по приложенным картинкам: оставить именно этого старика, те же волосы, усы, бороду, пропорции и цвета.

ГЕРОЙ (одинаковый в каждой клетке, срисовать с приложенных картинок):
Старый хоккейный тренер 65-70 лет, добрый, но строгий дед. Голова широкая, почти квадратная. Густые серебристо-седые волосы зачёсаны назад и одной округлой формой переходят в седые бакенбарды, большие седые усы и короткую густую бороду на всю челюсть. Лицо это небольшое «окно» кожи: лоб, глаза, нос, щёки. Густые седые брови. Маленькие тёмные горизонтальные глаза с белым бликом. Рот спрятан под усами и виден, только когда открыт. Без очков и шапки. Тёмно-синий свитер с высоким воротом, без эмблемы.

Раскладка: 1536x1024, сетка 3x2, клетки 512x512, 6 голов (голова и плечи). Верхний ряд, спокойное лицо: 1 анфас, 2 три четверти влево, 3 профиль влево. Нижний ряд, анфас, три положения рта для речи (всё остальное точка в точку как в клетке 1): 4 рот закрыт, спрятан под усами; 5 рот полуоткрыт: тёмная щель в 2 точки под усами, борода на 1 точку ниже; 6 рот открыт: тёмный проём в 5-6 точек с белой полоской верхних зубов, борода на 3 точки ниже.

Палитра: кожа #E8B796, тень #C98A5E, рот внутри #8A6247; волосы, усы, борода #C0CBDC, их тень #747F90, блик #F6F7F8; контур и зрачки #181425; белки и зубы #FFFFFF; свитер #3A4466, тень #262B44; только для значков: пот #ACEFF4, румянец #F6757A, искры #FEE761.

Стиль и запреты те же, что в части A.

---

## Часть E1. Эмоции Деда, 16 штук

Спокойное лицо уже есть в листе D, поэтому здесь остальные 16. Приложить: одобренный лист D и файлы 06, 07. Генерировать два раза, заменив `[VIEW]`:

- анфас: `front view, looking at the viewer`
- три четверти: `three-quarter view, turned to the viewer's left`

```text
Create a pixel-art EXPRESSION SHEET of one character for a 2D animated video: 16 emotions.
I attached reference images of our character from the game (enlarged pixel sprites on magenta). Keep exactly this old man: same face, same hair, moustache and beard shape, same proportions, same colors. The attached character sheet shows his approved look: match it exactly.

CHARACTER (must stay identical in every cell, copy it from the attached references):
An old hockey coach, about 65-70, kind but strict grandfather. Wide squarish head. Thick silver-grey hair combed back, forming one rounded shape with full grey sideburns, a big grey moustache and a short full grey beard that covers the jaw and chin. The face is a small skin-colored window: forehead, eyes, nose, cheeks. Thick grey eyebrows. Small dark horizontal eyes with a tiny white glint. The mouth is hidden under the moustache and shows only when open. No glasses, no hat. Dark-blue sweater with a high collar, no logo.
View in every cell: [VIEW].

LAYOUT:
- One image 1024x1024 pixels (1:1). An invisible, perfectly even grid: 4 columns x 4 rows, every cell 256x256. Exactly 16 heads, one per cell.
- In every cell: head and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell, the head takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the hair or helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above the heads.

EMOTIONS: exaggerated and unmistakable, built like Apple emoji: two or three bold details (eyebrows, eyes, mouth, plus one small symbol) carry the whole feeling. Change the features by 3 pixels or more so the difference survives at small size. The head shape, hair, skin, size and position do NOT change, only eyebrows, eyes, mouth and the small symbol do. A person must be able to name each feeling without a caption.
His mouth is hidden under the moustache, so the moustache and beard act: moustache corners go up, down or skew, the beard drops when the mouth opens.

CELLS, left to right, top to bottom:
1. (row 1, column 1) joy: eyebrows raised and soft; eyes open, warm; moustache corners lifted, a white strip of teeth below it
2. (row 1, column 2) laughing: eyebrows high; eyes shut into upward arcs (^ ^); mouth wide open under the moustache, white teeth, dark inside; beard dropped lower
3. (row 1, column 3) smirk: one eyebrow raised; eyes narrowed; one side of the moustache lifted
4. (row 1, column 4) wink: one eyebrow raised; one eye closed as an arc, the other open; moustache corners lifted
5. (row 2, column 1) stern: eyebrows pulled down together; eyes open, staring straight; moustache corners turned down
6. (row 2, column 2) grumbling: eyebrows low and uneven; eyes narrowed, gaze to the side; moustache skewed to one side, small crooked open mouth; a tiny grey scribble puff next to the mouth
7. (row 2, column 3) strict "no": eyebrows in a hard V; eyes closed as two flat lines; moustache flat and tight, mouth shut
8. (row 2, column 4) giving a command: eyebrows down; eyes wide open; mouth open as a big rectangle with teeth; three short white lines flying from the mouth
9. (row 3, column 1) surprise: eyebrows very high; eyes round and wide; round "o" mouth under the moustache
10. (row 3, column 2) fright: eyebrows tilted up and very high; huge eyes with tiny pupils; open rectangular mouth with clenched teeth; moustache ends flared up; two sweat drops
11. (row 3, column 3) worry: eyebrows tilted up in the middle; eyes open, pupils to the side; zigzag mouth under the moustache; one sweat drop
12. (row 3, column 4) pride: eyebrows raised and soft; eyes as warm closed arcs; smile under the moustache, chin lifted; one small yellow sparkle
13. (row 4, column 1) tenderness: eyebrows relaxed and raised; big soft eyes with a large glint; gentle smile; pink blush on the cheeks
14. (row 4, column 2) sympathy: eyebrows tilted up in the middle; eyes open and soft, looking slightly down; moustache slightly drooping, mouth closed
15. (row 4, column 3) sadness: eyebrows steeply tilted up; eyelids lowered, gaze down; moustache hanging down at both ends
16. (row 4, column 4) tired: eyebrows drooping outward; heavy eyelids half closed, a shade line under each eye; mouth slightly open, exhaling; one sweat drop

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat front-on drawing, no perspective tricks.
- Every head is drawn as if on a 64x64 pixel grid, then enlarged with nearest-neighbor. Each "pixel" is a clean uniform square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette of head, hair, helmet and shoulders. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth inside #8A6247
- hair, moustache, beard #C0CBDC, their shade #747F90, their highlight #F6F7F8
- outline, pupils #181425; eye whites and teeth #FFFFFF
- sweater dark blue #3A4466, sweater shade #262B44
- effects only: sweat #ACEFF4, blush #F6757A, sparkles #FEE761

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes (except where an emotion asks for it), realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different haircut, age or face from cell to cell.
```

**Перевод.** Лист эмоций Деда: 16 клеток сеткой 4x4, 1024x1024. Рот у Деда спрятан под усами, поэтому «играют» усы и борода: углы усов идут вверх, вниз или вбок, борода опускается, когда рот открыт.

| № | Эмоция | Как показана (по-английски в промпте) |
|---|---|---|
| 1 | радость | eyebrows raised and soft; eyes open, warm; moustache corners lifted, a white strip of teeth below it |
| 2 | смех | eyebrows high; eyes shut into upward arcs (^ ^); mouth wide open under the moustache, white teeth, dark inside; beard dropped lower |
| 3 | усмешка | one eyebrow raised; eyes narrowed; one side of the moustache lifted |
| 4 | подмигивает | one eyebrow raised; one eye closed as an arc, the other open; moustache corners lifted |
| 5 | строгость | eyebrows pulled down together; eyes open, staring straight; moustache corners turned down |
| 6 | ворчит | eyebrows low and uneven; eyes narrowed, gaze to the side; moustache skewed to one side, small crooked open mouth; a tiny grey scribble puff next to the mouth |
| 7 | строгое «нет» | eyebrows in a hard V; eyes closed as two flat lines; moustache flat and tight, mouth shut |
| 8 | командует | eyebrows down; eyes wide open; mouth open as a big rectangle with teeth; three short white lines flying from the mouth |
| 9 | удивление | eyebrows very high; eyes round and wide; round "o" mouth under the moustache |
| 10 | испуг | eyebrows tilted up and very high; huge eyes with tiny pupils; open rectangular mouth with clenched teeth; moustache ends flared up; two sweat drops |
| 11 | тревога | eyebrows tilted up in the middle; eyes open, pupils to the side; zigzag mouth under the moustache; one sweat drop |
| 12 | гордость | eyebrows raised and soft; eyes as warm closed arcs; smile under the moustache, chin lifted; one small yellow sparkle |
| 13 | умиление | eyebrows relaxed and raised; big soft eyes with a large glint; gentle smile; pink blush on the cheeks |
| 14 | сочувствие | eyebrows tilted up in the middle; eyes open and soft, looking slightly down; moustache slightly drooping, mouth closed |
| 15 | грусть | eyebrows steeply tilted up; eyelids lowered, gaze down; moustache hanging down at both ends |
| 16 | устал | eyebrows drooping outward; heavy eyelids half closed, a shade line under each eye; mouth slightly open, exhaling; one sweat drop |

---

## Часть E2. Речь Деда: три положения рта и моргание для каждой эмоции

Приложить: одобренные листы D и E1. Генерировать по группам, вписывая четыре строки вместо `[EMOTION 1]` ... `[EMOTION 4]` (строки берутся из клеток части E1, без слов про рот):

Группа 1 (нужна в каждом ролике):
- `calm neutral: eyebrows flat; eyes open; moustache level`
- `smirk: one eyebrow raised; eyes narrowed; one side of the moustache lifted`
- `stern: eyebrows pulled down together; eyes open, staring straight; moustache corners turned down`
- `pride: eyebrows raised and soft; eyes as warm closed arcs; moustache corners lifted`

Группа 2:
- `grumbling: eyebrows low and uneven; eyes narrowed, gaze to the side; moustache skewed to one side`
- `strict "no": eyebrows in a hard V; eyes closed as two flat lines; moustache flat and tight`
- `giving a command: eyebrows down; eyes wide open; moustache corners down`
- `worry: eyebrows tilted up in the middle; eyes open, pupils to the side; one sweat drop`

Группа 3:
- `tenderness: eyebrows relaxed and raised; big soft eyes with a large glint; pink blush on the cheeks; moustache corners lifted`
- `sympathy: eyebrows tilted up in the middle; eyes open and soft, looking slightly down; moustache slightly drooping`
- `sadness: eyebrows steeply tilted up; eyelids lowered, gaze down; moustache hanging down at both ends`
- `tired: eyebrows drooping outward; heavy eyelids half closed, a shade line under each eye; one sweat drop`

Группа 4:
- `joy: eyebrows raised and soft; eyes open, warm; moustache corners lifted`
- `surprise: eyebrows very high; eyes round and wide`
- `fright: eyebrows tilted up and very high; huge eyes with tiny pupils; moustache ends flared up; two sweat drops`
- `wink: one eyebrow raised; one eye closed as an arc, the other open; moustache corners lifted` (для этой строки в 4-м столбце закрыты оба глаза)

Смех в речь не входит: Дед смеётся, а не говорит, кадр смеха есть в листе E1. Если понадобится смех в движении, сгенерируйте группу, где одна из строк `laughing: eyebrows high; eyes shut into upward arcs`.

```text
Create a pixel-art LIP-SYNC SHEET of one character for a 2D animated video: 4 emotions x 4 frames.
I attached reference images of our character from the game (enlarged pixel sprites on magenta). Keep exactly this old man: same face, same hair, moustache and beard shape, same proportions, same colors. The attached character sheet and expression sheet show his approved look and emotions: match them exactly.

CHARACTER (must stay identical in every cell, copy it from the attached references):
An old hockey coach, about 65-70, kind but strict grandfather. Wide squarish head. Thick silver-grey hair combed back, forming one rounded shape with full grey sideburns, a big grey moustache and a short full grey beard that covers the jaw and chin. The face is a small skin-colored window: forehead, eyes, nose, cheeks. Thick grey eyebrows. Small dark horizontal eyes with a tiny white glint. The mouth is hidden under the moustache and shows only when open. No glasses, no hat. Dark-blue sweater with a high collar, no logo.
View in every cell: front view, looking at the viewer.

LAYOUT:
- One image 1024x1024 pixels (1:1). An invisible, perfectly even grid: 4 columns x 4 rows, every cell 256x256. Exactly 16 heads, one per cell.
- In every cell: head and shoulders only (head, neck, top of the shoulders cut off by the bottom of the cell). Same head size in every cell, the head takes about 70% of the cell width. Same position in every cell: the head is centered, the top of the hair or helmet is the same distance from the top of the cell, the eyes are on the same line across each row.
- Nothing crosses from one cell into another. No captions under or above the heads.

ROWS are emotions (eyebrows and eyes stay the same along the whole row):
Row 1: [EMOTION 1]
Row 2: [EMOTION 2]
Row 3: [EMOTION 3]
Row 4: [EMOTION 4]
COLUMNS are frames of the same face:
Column 1: mouth closed, hidden under the moustache.
Column 2: mouth half open: a dark slot 2 pixels high under the moustache, beard shifted 1 pixel down.
Column 3: mouth wide open: a dark opening 5-6 pixels high with a white strip of upper teeth, beard shifted 3 pixels down.
Column 4: blink: same as column 1, but the eyes are closed (two flat dark lines).
Inside one row the four heads are identical pixel for pixel except the mouth, beard and eyelids. The moustache keeps the shape of that row's emotion (corners up, down or skewed).

STYLE (strict):
- 16-bit console pixel art, like a SNES / Sega Genesis character portrait. Flat front-on drawing, no perspective tricks.
- Every head is drawn as if on a 64x64 pixel grid, then enlarged with nearest-neighbor. Each "pixel" is a clean uniform square block. One pixel size for the whole image.
- Hard edges only: no anti-aliasing, no blur, no soft shading, no gradients, no dithering, no glow, no texture, no noise.
- Flat color fills plus ONE darker shade per material. Dark 1-pixel outline (#181425) around the outer silhouette of head, hair, helmet and shoulders. No outlines inside the face.
- Use ONLY the palette listed below. No other colors.
- Background: one flat solid magenta #FF00FF, nothing else. No floor, no cast shadows, no frames, no grid lines, no borders between cells.
- Simple and blocky, like the attached game sprites: squarish head, small features, 2-4 pixel details. Readability first.

PALETTE (hex):
- skin #E8B796, skin shade #C98A5E, mouth inside #8A6247
- hair, moustache, beard #C0CBDC, their shade #747F90, their highlight #F6F7F8
- outline, pupils #181425; eye whites and teeth #FFFFFF
- sweater dark blue #3A4466, sweater shade #262B44
- effects only: sweat #ACEFF4, blush #F6757A, sparkles #FEE761

DO NOT DRAW: hands, fingers, arms, sticks, pucks; any text, letters, numbers, captions, labels, logos, emblems, watermarks; anime or manga eyes, big shiny eyes (except where an emotion asks for it), realistic or painted faces, 3D, gradients, soft shadows, shadows on the background, backgrounds or scenery, extra characters, extra cells, cell borders, different pixel sizes in one image, a different haircut, age or face from cell to cell.
```

**Перевод.** Лист речи: 4 строки это 4 эмоции (брови и глаза в строке не меняются), 4 столбца это кадры одного лица: рот закрыт; рот полуоткрыт (тёмная щель в 2 точки, борода на 1 точку ниже); рот открыт (проём в 5-6 точек с белой полоской зубов, борода на 3 точки ниже); моргнул (как первый кадр, но глаза закрыты). В строке четыре головы совпадают точка в точку, кроме рта, бороды и век.

---

## Правила, которые зашиты в промпты

- Эмоции утрированы и читаются наверняка, ориентир эмодзи Apple: чувство передают две-три детали.
- Рук и пальцев нет нигде.
- Без надписей и эмблем.
- В одном кадре один размер точки.
- Облик берётся из утверждённых спрайтов игры: палитра снята с них точно.
