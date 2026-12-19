import pl
O = pl.ROOT + "/ответы/"; V = pl.ROOT + "/вход/"
FLAT = " Flat colours, big square pixels, dark navy outline #181425 one pixel thick. No text, no letters, no numbers."
jobs = [
 (pl.edit, "a6_rastet", [V + "maket_rastet.png"],
  "Image 1: rough blocks for hockey fan items. Redraw each block as finished pixel art at exactly the same place and size: "
  "the big yellow block is a fan banner of yellow cloth hung under the roof on two ropes, soft folds, orange border stripes, the middle stays plain yellow and empty; "
  "the white block is a white cloth streamer stretched on the stands with red border stripes and small ties at the corners, the middle stays plain white and empty; "
  "the three tiny striped blocks are three tiny fan scarves held stretched, with fringe at both ends: red-white, teal-white, orange-black. Transparent background." + FLAT, 184, 64, None, 51, True),
 (pl.edit, "a6_fest", [V + "maket_fest.png"],
  "Image 1: rough blocks for festive ice rink decorations. Redraw each block as finished pixel art at exactly the same place and size, transparent background: "
  "top row: a string of round coloured light bulbs (yellow #fee761, red #e43b44, cyan #2ce8f5, green #63c74d) hanging in arcs on a dark wire, the bulbs stay at the same places; "
  "second row: a string of triangular red paper flags on a cord, each flag one plain flat red colour; "
  "two short straight strings of coloured light bulbs; a small set of eight confetti paper bits; "
  "a decorated Christmas tree with a yellow star, coloured balls and snow on the branches, brown trunk; "
  "two paper lanterns on a thread: the left one is switched off (grey-blue paper), the right one glows warm yellow; "
  "a big ice-blue snowflake with a black hockey puck in its centre." + FLAT, 320, 112, None, 52, True),
 (pl.edit, "a6_duel", [V + "maket_duel.png"],
  "Image 1: half of an ice hockey rink seen from above for a penalty shootout. Finish it in the same style and keep every element at exactly the same place and size: "
  "the goal with white net, the red goal line, the blue crease, the blue circle in the middle with its dot, the light blue ice colour, the white boards with yellow edge on the left, right and top. "
  "Add only: rounded board corners in the two top corners, a red faceoff dot with short red hash marks where the small red dot is near the bottom, "
  "a few faint thin skate scratches on the ice, slightly darker ice shadow along the boards. Flat colours, big square pixels. No text, no letters, no players.", 320, 440, None, 53, False),
 (pl.edit, "a6_playoff", [V + "maket_playoff.png"],
  "Image 1: full hockey stands with rough blocks drawn on top. Redraw only the rough blocks as finished pixel art at exactly the same place and size, the crowd stays as it is: "
  "the dark bar at the very top is a steel lighting truss with eight bright white spotlights; the four white blocks with a yellow line are big waving cloth flags on dark poles, white with a gold stripe, with folds; "
  "the four long blocks at the bottom are cloth banners hung on the front rail, white and gold, with two dark stripes and soft folds, no letters." + FLAT, 320, 64, None, 54, False),
]
pl.par(jobs)
