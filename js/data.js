/* ==========================================================================
   SITE CONTENT — edit everything here. No need to touch the other files.
   ========================================================================== */

window.SITE = {
  name: "An-Khiem Le",
  role: "CS student",
  city: "Montreal, QC",
  timeZone: "America/Toronto",   // Montreal's time zone: the clock in the top bar shows the time there, wherever the visitor is
  email: "ankhiemle02@gmail.com",
  headshot: "img/headshot.webp",   // photo for the ID card by the intro, e.g. "img/headshot.webp" (square works best). Empty = your initials
  // The ID card's LinkedIn link comes from `links` below. Its QR code is a picture, img/qr-linkedin.svg: remake it if that address changes.

  // The opening headline + collage is drawn in index.html (exported from Figma).

  /* ---- Objects: the cut-out pictures used around the site ----------------
     Drop your own PNGs (transparent background) into the img/objects/ folder
     and write the file path next to a slot, e.g.  disc: "img/objects/cd.png".
     Empty slots show a placeholder 3D emoji until you add yours. */
  objects: {
    // (sparkles/pencil/camera are no longer used: the intro has its own pictures in img/intro/)
    sparkles: "",
    pencil:   "",
    disc:     "img/objects/disc.webp",   // also used for "(2) listening" in the row below
    camera:   "",
    letter:   "img/objects/postcard.webp",   // also used for "(4) write to me" in the row below
    // the "Collecting Objects" row
    folder:   "img/objects/folder.webp",
    books:    "img/objects/photos.webp",
    // postcard
    // (the stamp is img/objects/stamp.webp, a blank stamp visitors can fill with their own photo)
    postbox:  "img/objects/postbox.webp",   // the postcard drops into its slot when sent (slot position: SLOT in postcard.js)
    // (the footer's floating objects are in index.html, pictures in img/objects/)
  },

  /* ---- Contact form -------------------------------------------------------
     Postcards are sent through Formspree (free): make a form at formspree.io,
     then paste its endpoint below, e.g. "https://formspree.io/f/abcdwxyz".
     Left empty, "Send" opens the visitor's email app with the postcard text. */
  postcardEndpoint: "",

  links: [
    { label: "Email",     value: "ankhiemle02@gmail.com",       href: "mailto:ankhiemle02@gmail.com" },
    { label: "Instagram", value: "@ankhiemle",                  href: "https://www.instagram.com/ankhiemle/" },
    { label: "LinkedIn",  value: "linkedin.com/in/an-khiem-le", href: "https://www.linkedin.com/in/an-khiem-le" },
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
  ],

  /* ---- (2) Listening: CDs -------------------------------------------------
     cover: put an image URL of the album art to use it on the disc.
     Without one, a disc design is generated from `bg`, `fg` and `pattern`
     (pattern: type | stripes | sun | dots | grid | wave).
     glow: optional, 1-5 colours for the blobs behind the discs. Left out, they are picked from the cover.
     preview: a 30-second clip of the fav track, played by the ▶ button. To find one, open
       https://itunes.apple.com/search?entity=song&limit=3&term=ARTIST+SONG
     in a browser and copy the "previewUrl" (and "trackViewUrl" into previewLink).
     Leave preview out and the play button is hidden for that album. */
  albums: [
    { title: "you seem pretty sad for a girl so in love", artist: "Olivia Rodrigo", year: 2026, track: "maggots for brains", stars: 5,
      take: "The pop star’s third album is a heartbreaking account of an intense romance and its demise. Its mood is perfectly reflected in the music, and her evolution as a songwriter is a sight to behold.",
      bg: "#8fb3d6", fg: "#f2a7a0", pattern: "type", cover: "img/covers/olivia-rodrigo.webp",
      glow: ["#7fb0cc", "#f58f93", "#8fb9d4", "#f7b7a8"],
      preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/46/75/bc/4675bcf4-15a4-1964-1910-e05a3a042d19/mzaf_13727244110973964154.plus.aac.p.m4a",
      previewLink: "https://music.apple.com/us/album/maggots-for-brains/6779097512?i=6779097538" },
    { title: "Who's the Clown?", artist: "Audrey Hobert", year: 2025, track: "Thirst Trap", stars: 5,
      take: "On her debut album, the Los Angeles singer-songwriter—who co-wrote with Gracie Abrams—pokes fun at emotional desperation. Her songs use specificity as a comedic weapon and, occasionally, a crutch.",
      bg: "#e9e1cf", fg: "#1c2433", pattern: "type", cover: "img/covers/audrey-hobert.webp",
      glow: ["#ead9a8", "#e0525f", "#7fa3bd", "#e8b071"],
      preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/3d/bb/d4/3dbbd472-ec05-b69e-1c41-6e91b7d72725/mzaf_14403737829340029258.plus.aac.p.m4a",
      previewLink: "https://music.apple.com/us/album/thirst-trap/1831597802?i=1831598188" },
    { title: "HALO", artist: "Tiffany Day", year: 2026, track: "PRETTY4U", stars: 4,
      take: "The songwriter and producer’s second album pairs bedroom-pop vulnerability with electroclash chaos to capture the emotional overload of growing up.",
      bg: "#5b86b8", fg: "#f1d9c4", pattern: "type", cover: "img/covers/tiffany-day.webp",
      // HALO isn't on Apple Music yet, so this is the preview from the PRETTY4U single
      preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5c/fe/64/5cfe64e7-8780-c3a4-74af-945d5688057b/mzaf_2562552009124502818.plus.aac.p.m4a",
      previewLink: "https://music.apple.com/us/album/pretty4u/1849481157?i=1849481158" },
    { title: "Heaven knows", artist: "PinkPantheress", year: 2023, track: "Another life (feat. Rema)", stars: 4,
      take: "The debut album from the young pop figure transforms her jittery, emotional miniatures into songs that feel more extroverted, more joyful, and sometimes more complete.",
      bg: "#1d1830", fg: "#f2ede6", pattern: "type", cover: "img/covers/pinkpantheress.webp",
      preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/47/17/63/47176370-edd1-29b3-cc3d-e6d7e2b24648/mzaf_16541736358868790230.plus.aac.p.m4a",
      previewLink: "https://music.apple.com/us/album/another-life-feat-rema/1710637196?i=1710637197" },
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
