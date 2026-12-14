Put your object cut-outs in this folder.

1. Use PNG files with a transparent background (a photo of a real object,
   background removed). Around 600-1000 px on the longest side is plenty.
2. Open js/data.js, find `objects:` and write the file path next to the slot,
   for example:   disc: "img/objects/my-cd.png",

Slots and where they appear:
  sparkles, pencil, disc, camera, letter  -> inside the opening sentence
  folder, disc, books, letter             -> the "Collecting Objects" row
  stamp                                   -> default stamp on the postcard
  postbox                                 -> "Postcard sent!" screen
  cherries, star, mushroom, snail,
  strawberry, teacup                      -> the pink "hello!" postcard front
  clover, planet                          -> floating in the footer

Want different objects in the sentence? Add a new slot (e.g. guitar:
"img/objects/guitar.png") and write [guitar] in the `hero` text.
Empty slots fall back to a placeholder 3D emoji.
