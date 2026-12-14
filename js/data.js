/* ==========================================================================
   SITE CONTENT — edit everything here. No need to touch the other files.
   ========================================================================== */

window.SITE = {
  name: "Your Name",
  role: "designer & maker",
  city: "Your City",
  email: "hello@yourname.com",

  // The big opening sentence. {name} and {role} are filled in for you,
  // [key] inserts an object picture (see `objects` below), *word* is italic.
  hero: "Hi! I'm {name} [sparkles] — a {role} who makes [pencil] things, collects [disc] albums, keeps [camera] *little* memories & loves getting [letter] mail.",

  /* ---- Objects: the cut-out pictures used around the site ----------------
     Drop your own PNGs (transparent background) into the img/objects/ folder
     and write the file path next to a slot, e.g.  disc: "img/objects/cd.png".
     Empty slots show a placeholder 3D emoji until you add yours. */
  objects: {
    // in the opening sentence
    sparkles: "",
    pencil:   "",
    disc:     "",   // also used for "(2) listening" in the row below
    camera:   "",
    letter:   "",   // also used for "(4) write to me" in the row below
    // the "Collecting Objects" row
    folder:   "",
    books:    "",
    // postcard
    stamp:    "",   // default stamp picture (visitors can swap in their own photo)
    postbox:  "",   // shown after a postcard is sent
    // the "hello!" postcard front
    cherries: "", star: "", mushroom: "", snail: "", strawberry: "", teacup: "",
    // floating in the footer
    clover:   "",
    planet:   "",
  },

  /* ---- Contact form -------------------------------------------------------
     Postcards are sent through Formspree (free): make a form at formspree.io,
     then paste its endpoint below, e.g. "https://formspree.io/f/abcdwxyz".
     Left empty, "Send" opens the visitor's email app with the postcard text. */
  postcardEndpoint: "",

  links: [
    { label: "Email",     value: "hello@yourname.com",          href: "mailto:hello@yourname.com" },
    { label: "Instagram", value: "@yourname",                   href: "https://instagram.com/" },
    { label: "LinkedIn",  value: "linkedin.com/in/yourname",    href: "https://linkedin.com/" },
    { label: "Resume",    value: "upon request",                href: "#postcard" },
  ],

  /* ---- (1) Work: each folder is a project --------------------------------
     skin: felt-blue | leather | marble | plastic | wood | felt-grey | shell-red | puffer */
  projects: [
    { title: "Project One",   kind: "Brand identity", year: "2025", skin: "felt-blue",  face: "happy",
      text: "A short paragraph about the project: the brief, what you did, and what came out of it.",
      images: ["https://picsum.photos/seed/p1a/900/600", "https://picsum.photos/seed/p1b/900/600"] },
    { title: "Project Two",   kind: "Web design",     year: "2025", skin: "leather",
      text: "What was the problem, what was your role, what would you do differently?",
      images: ["https://picsum.photos/seed/p2a/900/600"] },
    { title: "Project Three", kind: "Editorial",      year: "2024", skin: "marble",
      text: "Describe the project in two or three sentences.",
      images: ["https://picsum.photos/seed/p3a/900/600", "https://picsum.photos/seed/p3b/900/600"] },
    { title: "Project Four",  kind: "Product",        year: "2024", skin: "plastic",
      text: "Describe the project in two or three sentences.",
      images: ["https://picsum.photos/seed/p4a/900/600"] },
    { title: "Project Five",  kind: "Photography",    year: "2023", skin: "wood",
      text: "Describe the project in two or three sentences.",
      images: ["https://picsum.photos/seed/p5a/900/600"] },
    { title: "Project Six",   kind: "Side project",   year: "2023", skin: "felt-grey", face: "sleepy",
      text: "Describe the project in two or three sentences.",
      images: ["https://picsum.photos/seed/p6a/900/600"] },
    { title: "Project Seven", kind: "Packaging",      year: "2022", skin: "shell-red",
      text: "Describe the project in two or three sentences.",
      images: ["https://picsum.photos/seed/p7a/900/600"] },
    { title: "Archive",       kind: "Odds & ends",    year: "2019–22", skin: "puffer",
      text: "Older work, experiments and sketches.",
      images: ["https://picsum.photos/seed/p8a/900/600"] },
  ],

  /* ---- (2) Listening: CDs -------------------------------------------------
     cover: put an image URL of the album art to use it on the disc.
     Without one, a disc design is generated from `bg`, `fg` and `pattern`
     (pattern: type | stripes | sun | dots | grid | wave). */
  albums: [
    { title: "Soft Static", artist: "Moonlit Arcade", year: 2021, track: "Porchlight", stars: 5,
      take: "The album I put on when I can't decide what to put on.", bg: "#1f3bff", fg: "#d9ff3d", pattern: "type", cover: "" },
    { title: "Lemon Hours", artist: "The Paper Satellites", year: 2019, track: "Citrus Season", stars: 4,
      take: "Sounds exactly like the colour yellow.", bg: "#ffd43b", fg: "#e2471d", pattern: "sun", cover: "" },
    { title: "Blue Hour Radio", artist: "Nana Okoro", year: 2023, track: "Late Bus", stars: 5,
      take: "Night drives, windows down, nowhere to be.", bg: "#0e1a3a", fg: "#8fb7ff", pattern: "wave", cover: "" },
    { title: "Cassette Summer", artist: "Field Day Club", year: 2018, track: "Sprinklers", stars: 4,
      take: "Every song feels like the last week of July.", bg: "#ff6b3d", fg: "#fff3e0", pattern: "stripes", cover: "" },
    { title: "Night Swimming Lessons", artist: "Inès Vale", year: 2022, track: "Deep End", stars: 5,
      take: "Quiet, strange, and better every listen.", bg: "#123d2c", fg: "#c8f2d4", pattern: "dots", cover: "" },
    { title: "Big Feelings, Small Room", artist: "Tomo & the Lamps", year: 2020, track: "Kettle", stars: 4,
      take: "Made for rainy Sundays and too much tea.", bg: "#f2a7c3", fg: "#2b0f1d", pattern: "grid", cover: "" },
    { title: "Heatwave Postcards", artist: "Sol Society", year: 2024, track: "Wish You Were", stars: 5,
      take: "Instantly happy. No skips.", bg: "#e8e2d4", fg: "#d12a1c", pattern: "type", cover: "" },
  ],

  /* ---- (3) Photo albums: each book on the shelf ---------------------------
     colour = spine colour, ink = text colour, thick/tall = size in px.
     photos: [{ src, caption }] — add as many as you like. */
  books: [
    { title: "Tokyo, Spring '24",  category: "Travel",  date: "April 2024", color: "#ff6a1a", ink: "#fff", thick: 44, tall: 230, style: "bracket",
      photos: picsum("tokyo", ["first morning", "konbini dinner", "the quiet street", "cherry blossoms!!", "train window", "last night"]) },
    { title: "Film Rolls Vol. 1",  category: "35mm",    date: "2023",       color: "#23b14d", ink: "#fff", thick: 38, tall: 250, style: "bold",
      photos: picsum("film", ["roll 01", "roll 02", "overexposed but cute", "roll 04"]) },
    { title: "Home",                category: "Family",  date: "Always",     color: "#efe8d2", ink: "#1a1a1a", thick: 30, tall: 240, style: "serif",
      photos: picsum("home", ["the kitchen", "mum's garden", "sunday", "the dog"]) },
    { title: "Summer Nights",       category: "Friends", date: "Aug 2025",   color: "#141414", ink: "#fff", thick: 46, tall: 245, style: "bold",
      photos: picsum("summer", ["rooftop", "fireworks", "3am fries", "beach day", "sunburn", "bye summer"]) },
    { title: "Blue",                category: "Studies", date: "2024",       color: "#1f3bff", ink: "#fff", thick: 22, tall: 205, style: "mono",
      photos: picsum("blue", ["blue 01", "blue 02", "blue 03", "blue 04"]) },
    { title: "Road Trip",           category: "Travel",  date: "June 2023",  color: "#dcd9cf", ink: "#1f3bff", thick: 34, tall: 235, style: "serif",
      photos: picsum("road", ["mile 0", "gas station snacks", "lookout", "motel pool"]) },
    { title: "Little Things",       category: "Everyday", date: "2025",      color: "#f6b8c8", ink: "#7a1035", thick: 32, tall: 255, style: "serif",
      photos: picsum("little", ["coffee", "flowers", "a nice shadow", "post"]) },
    { title: "Year in Review",      category: "Archive", date: "2025",       color: "#191919", ink: "rainbow", thick: 36, tall: 245, style: "rainbow",
      photos: picsum("year", ["january", "march", "may", "july", "september", "december"]) },
  ],
};

function picsum(seed, captions) {
  return captions.map((caption, i) => ({
    src: `https://picsum.photos/seed/${seed}${i}/${i % 3 === 1 ? "600/800" : "800/600"}`,
    caption,
  }));
}

/* ---- no need to edit below ---------------------------------------------- */
// Placeholder 3D emoji (Microsoft Fluent Emoji, MIT licence) for empty object slots.
const PLACEHOLDER = {
  sparkles: "Sparkles", pencil: "Pencil", disc: "Optical disk", camera: "Camera with flash",
  letter: "Love letter", folder: "File folder", books: "Books", stamp: "Sunflower", postbox: "Postbox",
  cherries: "Cherries", star: "Star", mushroom: "Mushroom", snail: "Snail", strawberry: "Strawberry",
  teacup: "Teacup without handle", clover: "Four leaf clover", planet: "Ringed planet",
};
function OBJ(key) {
  const own = window.SITE.objects[key];
  if (own) return own;
  OBJ.placeholders = true;
  const name = PLACEHOLDER[key] || key;
  return `https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/${encodeURIComponent(name)}/3D/${name.toLowerCase().replace(/ /g, "_")}_3d.png`;
}
window.OBJ = OBJ;
