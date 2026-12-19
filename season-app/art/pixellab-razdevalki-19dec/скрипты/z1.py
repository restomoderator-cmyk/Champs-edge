from obshee import *
D = ("Repaint this hockey locker room as the room of the richest top club, 'Звезда Столицы', red and white. Слова владельца: «кабинки полукругом, ковёр со звездой, богато». "
 "Instead of plain wooden lockers: personal open player stalls of dark polished wood with white trim and a small blank gold plate, in a gentle semicircle: the middle stalls a little further, the two outer stalls turned a little to the viewer. "
 "In each stall a bright red jersey (#e43b44) with a white stripe and a white helmet on the shelf; the hero's stall on the left has a gold frame. "
 "The bench is one soft padded seat in dark red leather. The round carpet is deep red with a big simple white five-pointed star and a thin gold rim. "
 "Walls: clean light cream-white panels with a thin red line and gold details, bright and expensive; polished dark floor. "
 "The league table is a slim wall screen in a dark frame, the calendar a second small wall screen. The toolbox becomes a neat white-and-red equipment case at the same place; tactics board and sticks stay. ")
print(len(D+KEEP))
par([(edit, "zvezda/z1_a", [A + "room_warm.png"], D + KEEP, 320, 480, None, 11, False)], 1)
print(balance())
