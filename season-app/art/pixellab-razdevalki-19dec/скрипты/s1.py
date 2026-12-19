from obshee import *
STAL = ("Repaint this hockey locker room as the room of an old club with history from a steel town, 'Сталевары'. Слова владельца: «железные шкафы, вымпелы, лавка углом, старый хоккейный город». "
 "Instead of wooden lockers: old tall grey-green iron lockers in a row at the back wall, a little dented and scratched, open, with rivets and vents; in each hangs an orange hockey jersey (#f77622) with one teal stripe (#17a7b8) and an old helmet on the shelf; the hero's locker first on the left has a yellow frame. "
 "Above the lockers a row of small triangular pennants in faded orange, teal, cream and dark red, plain, without any signs. "
 "The wall is old dark red brick with a painted dark green lower panel, warm light. The bench is old worn wood and goes in a corner: the long bench along the wall and a short side bench at the right edge of the room coming towards the viewer. "
 "The round carpet is a worn orange mat with a teal rim. Old wooden plank floor. The league table on the left is a chalk board in a wooden frame, the calendar on the right is paper sheets on a cork board. The toolbox is an old dented metal box at the same place; tactics board and sticks stay at the same places. ")
AW = ("Keep the same camera, pixel density and flat clean pixel art style, thin dark outlines only on objects, no dithering. Keep the layout: two ceiling lamps, the floor line, the bench at the same height and place, the three hanging teal jerseys at the same positions and in exactly the same teal colour. No people, no text, no letters, no digits, no real logos.")
AWAY2 = ("Repaint this visitors' locker room of an away arena as a different visitors' room in another, older arena. It is still a чужая раздевалка: cold, unfriendly, dim. "
 "Instead of open blue cubbies: a bare wall of old cracked white-grey tiles with a row of metal hooks and a narrow shelf above; three teal jerseys hang on hooks. "
 "A long low grey metal bench bolted to the floor at the same place. A heating pipe runs along the wall, in the corner a rusty radiator. Instead of the window on the right: a small ventilation grille and a round wall clock without digits. "
 "Bare concrete floor with a drain grate, a puddle. On the floor two big sport bags and a bundle of sticks leaning in the left corner. One of the two lamps is dimmer. Colours: cold grey, dirty green, dark navy. ")
ACAD = ("Repaint this locker room as the locker room of the elite hockey Academy where children come for a tryout. Слова владельца: «чисто, холодно, строго». "
 "Everything is new, perfectly clean and strict: a straight row of identical white and light-grey closed-front stalls with thin steel edges, each with a small blank white plate; in three stalls hangs a white jersey with one dark navy stripe, folded towels on the shelves. "
 "Bright cold white light from two long ceiling lamps, pale blue-grey walls with one thin navy line, glossy pale grey floor without a single thing on it. A straight white bench with steel legs at the same place and height. "
 "On the right instead of the window: a blank steel notice board with one white sheet. No bags, no mess, nothing personal. Colours: white, pale grey, steel, dark navy; no teal, no warm colours. "
 "Keep the same camera, pixel density and flat clean pixel art style, thin dark outlines only on objects, no dithering. Keep the floor line and the bench height. No people, no text, no letters, no digits, no real logos.")
if __name__ == "__main__":
    par([(edit, "stal/s1_a", [A + "room_warm.png"], STAL + KEEP, 320, 480, None, 11, False),
         (edit, "away2/a1_a", [A + "bg_away.png"], AWAY2 + AW, 320, 480, None, 11, False),
         (edit, "akad/k1_a", [A + "bg_away.png"], ACAD, 320, 480, None, 11, False)], 3)
    print(balance())
