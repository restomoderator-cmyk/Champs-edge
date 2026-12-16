# -*- coding: utf-8 -*-
"""Каталог музыки и звуков «Сезон» (пробы 17 декабря 2026). Тексты запросов к ElevenLabs на английском."""

NOVOC = " Instrumental only, no vocals, no voice."
LOOP = " Starts immediately at full groove with no intro, keeps one steady repeating pattern and constant tempo the whole time, no breakdown, no build-up, no ending."

# Главная тема: 4 разных характера. kind=theme
THEMES = [
 dict(id="theme_a_console", var="A", name="Главная тема A: «Старая приставка»", use="Заставка игры, титульный экран, заставка роликов",
      sec=40, prompt="Heroic 8-bit chiptune main theme for a retro kids ice hockey video game. Pure old game console sound: bright square-wave lead melody, triangle-wave bass, noise-channel drums. 150 BPM, major key, bold catchy four-note fanfare motif stated in the first three seconds and repeated as the hook, energetic and optimistic, sporty drive. Ends with the fanfare motif and a clean final chord." + NOVOC),
 dict(id="theme_b_arena", var="B", name="Главная тема B: «Орган арены»", use="Заставка игры, титульный экран, заставка роликов",
      sec=40, prompt="Main theme for a retro pixel-art ice hockey game: classic hockey arena organ playing a punchy charge-style original riff, combined with 16-bit FM synth bass and chiptune arpeggios, stomp-stomp-clap drum pattern. 126 BPM, major key, playful and proud, crowd-pleasing sports feel, a short memorable organ motif in the first three seconds that returns as the hook. Ends on a big clean organ chord." + NOVOC),
 dict(id="theme_c_yard", var="C", name="Главная тема C: «Тёплый двор»", use="Заставка игры, титульный экран, заставка роликов",
      sec=40, prompt="Warm nostalgic main theme for a cozy retro pixel-art game about kids playing hockey in a snowy backyard in winter. Soft lo-fi chiptune: mellow rounded pulse-wave melody, glockenspiel and small bells, warm analog pad, gentle brushed beat. 96 BPM, major key with a touch of bittersweet, tender simple motif of five notes heard in the first three seconds and repeated as the hook, hopeful, heartfelt, like a childhood memory. Ends softly on a clean chord with a bell." + NOVOC),
 dict(id="theme_d_rock", var="D", name="Главная тема D: «Чип-рок»", use="Заставка игры, титульный экран, заставка роликов",
      sec=40, prompt="High-energy chip-rock main theme for a retro ice hockey video game: fast chiptune square-wave lead melody over real punchy rock drums, driving electric bass and crunchy power-chord guitars. 168 BPM, major key, sports anthem energy, fearless and fun, short shout-along instrumental hook motif in the first three seconds that returns in the chorus. Ends with a tight hit and final power chord." + NOVOC),
]

# Петли: (id, название, где, bpm, медленная ли, [запрос v1, запрос v2])
LOOPS = [
 ("hub", "Раздевалка (главный экран)", "Раздевалка/хаб между матчами: спокойно, собранно", False, [
   "Calm focused background loop for the locker room menu of a retro pixel-art hockey game. Soft lo-fi chiptune hip-hop: mellow pulse-wave chords, round sub bass, laid-back dusty drum beat, tiny sparkling arpeggio. 86 BPM, relaxed and confident, not sleepy.",
   "Calm background loop for the home hub screen of a retro hockey game. Gentle 16-bit console style: warm electric piano chords, soft square-wave arpeggio, light shaker and rimshot groove, smooth bass. 92 BPM, friendly, composed, ready-for-the-game mood."]),
 ("match_calm", "Матч, спокойный", "Игра на льду: движение, ровный пульс, не надоедает", False, [
   "Steady in-game background loop for a retro pixel-art ice hockey match. Soft warm chiptune: pulsing triangle bass on eighth notes, light tight drum machine, short muted square-wave riffs, no big melody. 122 BPM, focused, gliding motion, cool-headed, unobtrusive, pleasant on repeat.",
   "Steady in-game background loop for an arcade ice hockey match. Mellow synthwave mixed with chiptune: rolling analog bass sequence, crisp soft drums, airy pad, small plucky arpeggio, no lead melody. 118 BPM, smooth forward motion, concentrated and calm, never aggressive."]),
 ("match_tense", "Матч, напряжение (последняя минута)", "Последняя минута, равный счёт, давление", False, [
   "Tense final-minute loop for a retro pixel-art ice hockey match. Chiptune in a minor key: urgent sixteenth-note pulse bass, ticking clock-like hi-hat, rising square-wave ostinato, tight snare. 132 BPM, pressure and suspense, heart racing but controlled, no melody resolution.",
   "Tense last-minute loop for an arcade hockey game. Dark synth and chiptune: throbbing low bass heartbeat, staccato minor-key arpeggio, alarm-like high blips, driving kick drum. 128 BPM, countdown tension, do-or-die mood, restrained not chaotic."]),
 ("yard", "Двор (уютная зима)", "Двор зимним вечером: фонарь, снег, уют", True, [
   "Cozy winter evening backyard loop for a retro pixel-art game. Very gentle: soft music-box and glockenspiel melody, warm lo-fi pad, quiet rounded chiptune bass, faint sleigh-bell shaker. 76 BPM, snowy, peaceful, a street lamp glowing over a small ice rink, tender and safe.",
   "Quiet snowy yard at dusk, loop for a cozy retro game. Soft felt piano with simple warm chords, tiny 8-bit bell twinkles, gentle vinyl warmth, very light brushed rhythm. 72 BPM, calm, homely, nostalgic winter childhood mood."]),
 ("slalom", "Слалом", "Мини-игра «слалом»: быстро, игриво", False, [
   "Fast playful loop for a slalom skating mini-game in a retro pixel-art hockey game. Bright chiptune: bouncing square-wave melody, quick arpeggios, snappy noise drums, running bass. 156 BPM, zig-zag energy, cheerful, light on its feet.",
   "Speedy fun loop for a downhill-style skating slalom mini-game, 16-bit arcade console style: funky slap synth bass, quick FM bell riff, tight breakbeat drums. 150 BPM, agile, sporty, upbeat."]),
 ("quiz", "Викторина (студия телешоу)", "Мини-игра «викторина»: студия телешоу", False, [
   "TV game show quiz studio loop in retro 16-bit style: jazzy walking bass, bright brass-like synth stabs, vibraphone comping, swinging hi-hat, playful thinking-time feel. 112 BPM, cheerful, a little cheeky, light suspense.",
   "Retro quiz show thinking music loop, chiptune and funk: ticking woodblock, funky clavinet-like square-wave riff, round bass, hand claps, sparkly glissando accents. 108 BPM, fun studio atmosphere, friendly tension."]),
 ("airhockey", "Аэрохоккей", "Мини-игра «аэрохоккей»: аркада", False, [
   "Bouncy arcade loop for an air hockey mini-game, retro arcade cabinet sound: punchy electro bass, neon synth plucks, crisp claps, ping-pong stereo blips. 136 BPM, quick reflexes, bright and fun.",
   "Arcade hall air hockey loop, 8-bit meets electro-funk: rubbery square-wave bass line, short catchy chip riff, four-on-the-floor kick, shaker. 130 BPM, playful competitive bounce."]),
 ("3x3", "3 на 3 (дворовое веселье)", "Мини-матч 3 на 3 во дворе: весело, по-дворовому", False, [
   "Goofy joyful loop for a kids three-on-three backyard hockey game, retro chiptune ska: off-beat square-wave chords, bouncing bass, cheerful whistle-like lead, lively drums. 142 BPM, neighbourhood fun, laughing, mischievous.",
   "Happy backyard pickup hockey loop for a retro pixel-art game: chiptune polka-rock feel, hand claps, toy xylophone melody, jumping bass, tambourine. 138 BPM, carefree winter fun with friends."]),
 ("motd", "Итоги «Матч дня»", "Экран итогов «Матча дня»: спортивная передача", False, [
   "Sports highlights results show loop in retro 16-bit style: confident brass-like synth fanfare riff, steady rock drums, driving bass, broadcast news energy. 116 BPM, proud summary-of-the-day mood, upbeat but not frantic.",
   "Scoreboard results screen loop for a retro hockey game: bright chiptune fanfare phrases over a relaxed funky groove, warm bass, soft claps, sparkling arpeggio. 104 BPM, satisfied, celebratory, tidy."]),
 ("ded", "Сцена с Дедом (тепло)", "Разговор с Дедом: тёплый фон под чтение", True, [
   "Warm gentle background loop for a heartfelt scene with a wise kind grandfather coach in a retro pixel-art game. Soft nylon guitar picking, warm analog pad, a quiet rounded chiptune melody far in the background, no drums. 70 BPM, tender, reassuring, text-reading background, very unobtrusive.",
   "Tender grandfather-and-grandson scene loop for a cozy retro game: soft accordion-like reed pad, mellow music box, upright bass on long notes, faint warm tape hiss. 66 BPM, loving, calm, wise, a kitchen with tea on a winter evening, background only."]),
 ("sad", "Грустный момент", "Грустная сцена: тихо, без трагедии", True, [
   "Sad quiet moment loop for a retro pixel-art game: slow lonely soft square-wave melody with long notes, sparse felt piano, dark warm pad, lots of space, no drums. 62 BPM, minor key, gentle sorrow, not tragic, a kid sitting alone after a lost game.",
   "Melancholic reflective loop for a cozy retro game: slow music-box notes, low warm strings pad, single soft 8-bit tone answering, no percussion. 60 BPM, minor key, wistful, comforting sadness with a little hope."]),
]

# Короткие отбивки (не петли)
STINGS = [
 ("win", "Отбивка «Победа»", "Итог матча: победа", 5, [
   "Short victory jingle for a retro hockey video game, 8-bit chiptune fanfare, rising major arpeggio and a happy final chord with a sparkle, joyful, four seconds, clean ending.",
   "Short win sting for a retro arcade sports game: hockey arena organ and chiptune playing a triumphant rising phrase, final hit with cymbal, proud and fun, four seconds, clean ending."]),
 ("lose", "Отбивка «Поражение»", "Итог матча: поражение (не обидно)", 5, [
   "Short gentle defeat jingle for a retro video game, soft 8-bit chiptune, descending phrase of four notes that ends on a warm unresolved but kind chord, not mocking, not tragic, four seconds, clean ending.",
   "Short lose sting for a cozy retro sports game: mellow pulse-wave and soft bell, slow falling melody, sigh-like ending with a hint of hope, calm, four seconds, clean ending."]),
]

# Подложки для роликов (30 с)
BEDS = [
 ("tricks", "Подложка роликов «Трюк»", "Ролики-трюки: энергично, не спорит с голосом", 30, [
   "Energetic background music bed for a short social video where a narrator explains a hockey trick. Retro chiptune-funk: tight drums, bouncy bass, short rhythmic square-wave stabs, NO lead melody, sparse mid-range so a speaking voice stays clear. 124 BPM, upbeat, confident, steady level from start to finish.",
   "Driving but unobtrusive music bed under voice-over for a short sports tips video, retro 16-bit style: punchy kick and clap, pumping synth bass, light arpeggio high up, no lead melody, leaves room for speech. 132 BPM, motivating, clean, steady level."]),
 ("tales", "Подложка роликов «Байка»", "Ролики-байки Деда: настроение истории", 30, [
   "Storytelling background music bed for a short video where a grandfather tells a funny old hockey tale. Warm and slightly mischievous: pizzicato-like chiptune plucks, soft upright bass, light brushes, cozy accordion-like pad, no lead melody, leaves room for a speaking voice. 92 BPM, steady level.",
   "Nostalgic story-time music bed under a narrator's voice for a short video, cozy retro style: mellow electric piano, gentle 8-bit twinkles, soft walking bass, brushed snare, no lead melody, warm smile mood, a tale by the fireplace. 84 BPM, steady level."]),
]

# Звуки: (id, название, где, [(запрос, секунд), ...]) — 2–3 варианта
R8 = "retro 8-bit video game sound effect, "
SFX = [
 ("puck_hit", "Удар по шайбе (приём, пас)", "Шайба на крюке, пас", [
   ("Single hockey stick tapping a rubber puck on ice, short crisp wooden knock, close, dry", 0.6),
   ("Hockey puck received on a stick blade, tight single clack on ice, no reverb", 0.6),
   (R8 + "single short woody knock, tight click-thump", 0.5)]),
 ("shot", "Бросок", "Бросок по воротам", [
   ("Powerful ice hockey slapshot, stick whip and loud crack hitting the puck, close, one hit", 1.0),
   ("Quick hockey wrist shot, stick swoosh and snappy puck release on ice, one hit", 0.8),
   (R8 + "fast punchy shot, noise burst with quick downward pitch zap", 0.5)]),
 ("post", "Штанга", "Шайба в штангу", [
   ("Hockey puck hitting the metal goal post, loud bright metallic ping with short ring, single hit", 1.0),
   ("Rubber puck clanging off a steel pipe crossbar, sharp resonant clang, single hit", 1.0),
   (R8 + "bright metallic ping with short ringing decay", 0.7)]),
 ("goal_horn", "Сирена гола", "Гол", [
   ("Ice hockey arena goal horn, one deep loud air horn blast, two seconds", 2.2),
   ("Hockey goal horn, deep ship-like horn blast with arena reverb, single long blast", 2.5),
   (R8 + "goal horn, low square-wave horn blast with two-tone harmony", 1.5)]),
 ("whistle", "Свисток", "Свисток судьи", [
   ("Referee whistle, one sharp short blow, pea whistle, close", 0.8),
   ("Sports referee whistle, one long strong blow in an ice rink with slight echo", 1.3),
   ("Referee whistle, two quick short blows", 1.0)]),
 ("skate_stop", "Торможение коньков", "Резкая остановка", [
   ("Ice skates hockey stop, sharp scraping of blades spraying ice snow, one stop", 1.0),
   ("Hockey player braking hard on ice, short crunchy blade scrape with ice spray", 0.8),
   ("Quick ice skate carve and stop, crisp shhhk scraping sound", 0.7)]),
 ("crowd_cheer", "Трибуны: радость", "После гола", [
   ("Small hockey arena crowd erupts in cheering and applause after a goal, excited, three seconds", 3.0),
   ("Crowd of kids and parents cheering happily at a youth hockey game, yay and clapping", 3.0),
   (R8 + "crowd cheer, rising noise swell with happy sparkle", 1.5)]),
 ("crowd_boo", "Трибуны: недовольство", "Гол соперника, нарушение", [
   ("Hockey arena crowd booing in disappointment, short, not aggressive", 2.5),
   ("Small crowd groaning and booing softly at a sports game, aww no", 2.5)]),
 ("crowd_gasp", "Трибуны: ах!", "Опасный момент, штанга", [
   ("Sports crowd collective gasp, sudden ooh of surprise at a near miss, short", 1.5),
   ("Small arena crowd reacting with a tense oooh as the puck just misses", 2.0)]),
 ("board_hit", "Удар о борт", "Шайба или игрок в борт", [
   ("Hockey puck slamming into the wooden rink boards, deep hollow thud with rattle, single hit", 0.8),
   ("Hockey player body check crashing into the boards and plexiglass, heavy thump and glass rattle", 1.2),
   (R8 + "low thud impact with short noise rattle", 0.5)]),
 ("ui_tap", "Нажатие кнопки", "Любая кнопка", [
   ("Soft quiet UI button tap, tiny gentle click, clean, very short", 0.5),
   (R8 + "tiny soft menu select blip, single short high note, gentle", 0.5),
   ("Soft wooden tick, quiet user interface tap, very short", 0.5)]),
 ("ui_move", "Переход по меню", "Смена экрана, листание", [
   ("Soft quick whoosh swipe for a mobile game menu transition, light and airy, short", 0.5),
   (R8 + "menu cursor move, two quick soft ascending blips", 0.5),
   ("Paper card slide, soft short swish for user interface page change", 0.5)]),
 ("sticker", "Получение наклейки", "Наклейка в альбом", [
   ("Sticker being pressed onto paper with a satisfying pop, followed by a bright short magical chime", 1.2),
   (R8 + "item collected, cheerful three-note ascending chime with sparkle", 1.0),
   ("Peeling a sticker and slapping it down, then a happy little bell ding", 1.3)]),
 ("level_up", "Повышение уровня", "Новый уровень, новое звание", [
   (R8 + "level up fanfare, fast rising arpeggio ending on a bright triumphant chord", 1.5),
   ("Level up jingle, sparkling ascending chime run with a warm final bell chord, joyful", 1.8),
   (R8 + "power-up, upward sweep and three happy notes", 1.2)]),
 ("tick", "Тик отсчёта", "Отсчёт 3-2-1, таймер", [
   ("Single countdown tick, short clean clock tick, dry", 0.5),
   (R8 + "single countdown beep, short mid-pitch square tone", 0.5),
   (R8 + "countdown final go beep, one longer higher tone", 0.7)]),
 ("hot_warning", "Предупреждение «горячая голова»", "Голова перегревается: пора выдохнуть", [
   ("Warning alert for a video game overheating meter, two low pulsing warm buzz tones, tense but not harsh", 1.0),
   (R8 + "danger warning, three quick pulsing alarm blips rising in pitch, overheating", 1.0),
   ("Low heartbeat thump twice with a rising hot sizzling hiss, tension warning", 1.5)]),
 ("exhale", "Выдох спокойствия", "Игрок выдыхает, голова остывает", [
   ("A calm slow human exhale through the mouth, soft, relaxed, close, quiet, no voice", 2.5),
   ("Gentle long relaxing breath out, soft airy sigh of relief, calm, close microphone", 3.0),
   ("Soft calm exhale followed by a faint cool shimmering chime, relaxation", 3.0)]),
 ("snowball", "Снежок", "Бросок и попадание снежка", [
   ("Snowball thrown and hitting a wall, short whoosh then soft crunchy snow splat", 1.0),
   ("Snowball impact on a winter jacket, soft powdery thump and crumble", 0.7),
   ("Snowball hitting a wooden fence, puffy snow thud", 0.7)]),
 ("snowbank_fall", "Падение в сугроб", "Игрок падает в сугроб", [
   ("Kid falling into a deep snowbank, soft muffled whump and snow crunch", 1.2),
   ("Body flopping into fluffy snow pile, deep soft poof with crunchy settling", 1.5),
   ("Cartoon fall into a snowdrift, comic soft thump and snow puff", 1.0)]),
 ("dog_bark", "Лай собаки (дружелюбный)", "Двор: собака", [
   ("Friendly medium-size dog barking happily twice outdoors, playful, not aggressive", 1.5),
   ("Small cheerful dog, two excited playful yaps in a winter yard", 1.2),
   ("Friendly dog single happy woof outdoors with slight yard echo", 1.0)]),
 ("mom_call", "Мама зовёт из окна (без слов)", "Двор: пора домой", [
   ("A mother calling her child from an apartment window far away across a yard, wordless melodic two-note call 'oo-oo', distant, with outdoor echo, no words", 2.0),
   ("Distant woman's voice calling out from a window in a winter courtyard, wordless sing-song hey-ho call, echo, no intelligible words", 2.5),
   ("Window opening with a creak, then a distant woman's wordless two-note calling hum echoing in a yard", 3.0)]),
 ("lamp_on", "Включение фонаря", "Двор: зажёгся фонарь", [
   ("Old street lamp switching on, heavy electric switch clunk then soft flickering electric buzz and hum", 2.0),
   ("Outdoor lamp turning on in the evening, relay click, tink tink flicker of the bulb warming up, gentle hum", 2.0),
   (R8 + "light switching on, click followed by a soft warm rising shimmer", 1.0)]),
 ("quiz_right", "Викторина: верно", "Правильный ответ", [
   ("Game show correct answer ding, bright happy double bell chime", 1.0),
   (R8 + "correct answer, two quick ascending happy notes", 0.6),
   ("TV quiz show correct answer sound, cheerful rising synth chime", 1.0)]),
 ("quiz_wrong", "Викторина: неверно", "Неправильный ответ (не обидно)", [
   ("Game show wrong answer buzzer, short soft low buzz, not harsh", 0.8),
   (R8 + "wrong answer, two short descending low notes, gentle", 0.6),
   ("Soft comic wrong answer sound, low muted bonk with a little wobble", 0.8)]),
 ("slalom_puck", "Шайба в слаломе", "Слалом: шайба обходит фишку", [
   ("Hockey puck sliding fast on ice past a cone, short smooth gliding swish", 0.7),
   ("Quick stickhandling, puck tapped left-right twice on ice, two light taps with slide", 0.8),
   (R8 + "quick swish pass-by, short soft noise sweep with a tiny blip at the end", 0.5)]),
 ("coin_star", "Монета / звезда", "Собрал монету или звезду", [
   (R8 + "coin pickup, classic bright two-note ding", 0.6),
   ("Collecting a shiny star, sparkling magical twinkle chime, short", 1.0),
   ("Single metal coin ping with bright shimmer, short game reward sound", 0.8)]),
 ("video_transition", "Фирменный переход для роликов", "Ролики: смена сцены (свой узнаваемый звук, PROMPT §17.1)", [
   ("Short signature video transition: quick ice skate blade swish whoosh ending in a bright tiny 8-bit chime blip, clean, punchy", 0.8),
   ("Short transition sound for a retro sports video: hockey puck sliding fast across ice then a crisp stick tap, quick whoosh-clack", 0.8),
   (R8 + "quick scene transition, fast upward noise sweep ending with two sparkling notes, like a cartridge game changing screens", 0.7)]),
]
