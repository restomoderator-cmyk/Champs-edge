from obshee import *
MED = ("Repaint this hockey locker room as the room of the poor lower-league farm team 'Малая Медведица'. Слова владельца: «бедная комната, печка, ящик конусов». "
 "Instead of the lockers: just a long wooden shelf with a row of iron hooks on a bare wall; on the hooks hang purple hockey jerseys (#7a4bc4) with one yellow stripe (#fee761), the hero's hook first on the left is marked with a yellow frame painted on the wall. "
 "The wall is old plaster with peeling pale grey-violet paint, a crack and a damp stain; the two lamps are bare dim bulbs. "
 "Against the wall at the right end of the bench stands a small old black cast-iron stove (буржуйка) with a pipe going up the wall, it is cold, no fire. "
 "Next to the toolbox on the left a wooden crate full of orange training cones. The bench is an old rough plank bench at the same place. The round carpet is a thin worn-out purple mat with frayed edge. Bare grey concrete floor. "
 "The league table on the left is a sheet of paper pinned to plywood, the calendar on the right is a cheap paper wall calendar. Tactics board and sticks stay at the same places. ")
DED = ("Repaint this same hockey locker room as it looks many years later, when it became a children's team room (boys 10-12 years old). Слова владельца: «низкая лавка, детские свитеры, рисунки на стене». "
 "The room, wooden lockers, walls and lamps stay the same, only a little older. In the lockers hang small children's hockey jerseys in bright light cyan (#2ce8f5) with a white stripe, clearly smaller than adult ones, on low hooks, with small children's helmets on the shelves. "
 "On the wall above and between things: several children's crayon drawings on paper sheets taped to the wall (a sun, a stick figure hockey player, a goal, a cup), bright and naive, no letters. "
 "Above the league table a small old framed team photo with only tiny faceless dark silhouettes. A small wooden shelf with a notebook and a whistle on a cord. "
 "The bench is a low children's bench at the same place; under it small skates and a pair of small felt boots. The sticks in the rack are short children's sticks. The round carpet stays cyan. ")
ACAD = ("Repaint this locker room as the locker room of the elite hockey Academy where children come for a tryout. Слова владельца: «чисто, холодно, строго». "
 "Keep the dark navy palette and the dim cold light of this picture: dark navy-blue walls and ceiling, cold blue-grey floor. Everything is new, perfectly clean and strict: a straight row of five identical open stalls of dark steel-blue with thin light steel edges and a small blank steel plate on each; "
 "in three stalls hangs a white jersey with one dark navy stripe, the other two are empty; folded white towels on the shelves. "
 "Two long cold white ceiling lamps. One thin white line along the wall. A straight bench with a pale grey seat and steel legs at the same place and height. Glossy clean dark blue-grey floor with a faint reflection and nothing on it: no bags, no sticks, nothing personal. "
 "On the right instead of the window a steel notice board with one white sheet. Colours: dark navy, steel blue, cold grey, white; no teal, no warm colours. "
 "Keep the same camera, pixel density and flat clean pixel art style, thin dark outlines only on objects, no dithering. Keep the floor line and the bench height. No people, no text, no letters, no digits, no real logos.")
if __name__ == "__main__":
    print(len(MED+KEEP), len(DED+KEEP), len(ACAD))
    par([(edit, "med/m1_a", [A + "room_warm.png"], MED + KEEP, 320, 480, None, 11, False),
         (edit, "ded/d1_a", [A + "room_warm.png"], DED + KEEP, 320, 480, None, 11, False),
         (edit, "akad/k2_a", [A + "bg_away.png"], ACAD, 320, 480, None, 12, False)], 3)
    print(balance())
