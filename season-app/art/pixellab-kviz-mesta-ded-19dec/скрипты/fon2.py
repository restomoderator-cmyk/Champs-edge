from pl import *
A = ASSETS
D = ("Keep this picture exactly as it is: same stands, glass, ice, white rink board, wooden bench, same positions, sizes, colours and style. Change only this: it is now a children's hockey rink in the daytime during kids practice, the ceiling lamps are all switched on and the hall is a bit lighter. "
     "On the wooden bench put two small children's hockey helmets (one white, one teal) and a pair of small hockey gloves; under the bench a small sports bag and two water bottles; three short children's hockey sticks leaning on the board; a small orange training cone and a few pucks on the floor. On the glass a row of small coloured paper triangle flags. No people, no text, no letters, no numbers.")
edit("fon/bench_a", [A + "bg_rink_side.png"], D, 320, 480, None, None, False)
