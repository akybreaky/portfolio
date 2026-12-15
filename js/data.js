/* ==========================================================================
   SITE CONTENT — edit everything here. No need to touch the other files.
   ========================================================================== */

window.SITE = {
  name: "An-Khiem Le",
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
     Postcards are emailed by the site itself, picture attached (see worker.js), after a
     Cloudflare Turnstile robot check. turnstileKey is that check's site key, which is public;
     its secret key lives only in Cloudflare, never in these files.
     postcardKey is the backup, used only if that fails: a Web3Forms access key (also public;
     free, 250 a month, with hCaptcha turned on for the form at app.web3forms.com).
     With both empty, "Send" opens the visitor's email app with the postcard text. */
  turnstileKey: "0x4AAAAAAGxN3ONeRAPerlJM",
  postcardKey: "fa5fc7c6-37d9-4910-beb5-d6024da83795",

  links: [
    { label: "Email",     value: "ankhiemle02@gmail.com",       href: "mailto:ankhiemle02@gmail.com" },
    { label: "Instagram", value: "@ankhiemle",                  href: "https://www.instagram.com/ankhiemle/" },
    { label: "LinkedIn",  value: "linkedin.com/in/an-khiem-le", href: "https://www.linkedin.com/in/an-khiem-le" },
    { label: "Resume",    value: "upon request",                href: "#postcard" },
  ],

  /* ---- (1) Work: each folder is a project --------------------------------
     tint: the hint of colour in the frosted glass. Everything else is optional:
     kind, year, text, tools: [...], points: [...], links: [{ label, href }], images: [{ src, alt, w, h }], videos: [...],
     sections: [{ title, items: [{ name, role, when, place, points: [...] }] }]  (used by Work experience) */
  projects: [
    { title: "Work experience", kind: "Internships", tint: "#ec8fa0",
      sections: [
        { title: "Internships", items: [
          { name: "Ericsson", role: "Full Stack Developer Intern", when: "Sept. 2026 – Dec. 2026", place: "Montreal, QC", points: [
            "Ran performance KPI testing for a Kubernetes-based microservices platform, using Apache JMeter to measure response times across 20+ search and dataview scenarios.",
            "Built an automated KPI test pipeline in Bash and Python, from environment checks and JMeter runs to Excel/CSV reports with pass/fail verdicts.",
            "Automated root-cause analysis by matching each request's correlation ID to its backend logs through the OpenSearch API, so the team can trace slow or failed requests.",
          ] },
          { name: "UKG", role: "AI Software Developer Intern", when: "May 2026 – Sept. 2026", place: "Montreal, QC", points: [
            "Maintained a backend agentic RAG application, optimizing retrieval pipelines, caching and model orchestration to improve response times and reduce compute costs.",
            "Engineered RAG pipelines in Python with LangChain and Google Vertex AI to improve document query relevance and search quality.",
            "Automated the ingestion of internal files on Google Cloud Platform, chunking and embedding documents into MongoDB with MySQL-backed metadata.",
          ] },
          { name: "Pratt & Whitney Canada", role: "Data Engineer & Business Analyst Intern", when: "Jan. 2026 – Apr. 2026", place: "Longueuil, QC", points: [
            "Collected, cleaned and processed large-scale datasets using SQL Server, Azure Databricks, SAP and PySpark.",
            "Migrated legacy SQL-based backend workflows to PySpark, improving processing efficiency and scalability.",
            "Developed interactive Power BI dashboards to track key project KPIs for business stakeholders.",
          ] },
          { name: "Desjardins", role: "Backend Software Developer Intern", when: "Sept. 2025 – Dec. 2025", place: "Montreal, QC", points: [
            "Implemented and enhanced RESTful API endpoints in Java and Spring Boot, improving data consistency and reliability across distributed backend services.",
            "Built and maintained unit and integration tests with JUnit and Mockito, and validated APIs using Postman and Swagger.",
            "Containerized backend services with Docker and automated CI/CD workflows using GitHub Actions.",
          ] },
        ] },
        { title: "Extracurricular & leadership", items: [
          { name: "Software Engineering & Computer Science Society (SCS)", role: "Director of Marketing", when: "Apr. 2026 – Present", place: "Montreal, QC", points: [
            "Developed and established the overall brand identity of SCS, including visual style, tone and messaging.",
            "Designed and produced short-form videos, social media graphics and digital campaigns.",
          ] },
          { name: "MPC Hacks", role: "Organizer", when: "May 2026 – Present", place: "Montreal, QC", points: [
            "Designed and produced short-form videos, social media graphics and digital campaigns.",
            "Coordinated social media content to promote the hackathon, engaging with followers and working with the team to increase visibility.",
          ] },
        ] },
      ] },
    { title: "EightEye", year: "Oct. 2026", tint: "#6fb1dc",
      text: "Turn recycled lenses into custom 3D-printed glasses. EightEye is a mobile web app that measures a recycled eyeglass lens from a photo and generates a 3D-printable frame that fits it, even when the left and right lenses have different shapes. Built for the CodeML hackathon, as our answer to the OptiFrame challenge from Santé Numérique Sans Frontières.",
      tools: ["Python", "OpenCV", "FastAPI", "React", "TypeScript", "Three.js"],
      points: [
        "Take a photo of each lens next to a bank card. The card gives the app a known size to measure from.",
        "An OpenCV pipeline finds the card, corrects the perspective and traces the outline of the lens.",
        "Shapely and Trimesh build a custom frame around the exact shape of each lens.",
        "A FastAPI backend and a React frontend handle the measurements, the interactive 3D preview and the STL file for printing.",
        "Every frame is checked before printing: one solid piece, no gaps in the mesh, and printable.",
      ],
      note: "Made with Pamela Daniel, Victor Bruson and Quinton Shannon.",
      images: [{ src: "img/work/eighteye.webp", alt: "EightEye's start screen: Give your lenses a new frame", w: 456, h: 704 }],
      links: [
        { label: "GitHub", href: "https://github.com/VictorBruson/CodeMLEightEye" },
        { label: "Demo video", href: "https://www.youtube.com/watch?v=NqhWV81mBPg" },
        { label: "Devpost", href: "https://devpost.com/software/eighteye-s5tnwm" },
      ] },
    { title: "This portfolio", year: "Dec. 2026", tint: "#8cbf5a",
      text: "The site you're looking at: a small collection of objects to pick up, open and play with, instead of a page to scroll past.",
      tools: ["HTML", "CSS", "JavaScript", "Figma"],
      points: [
        "Plain HTML, CSS and JavaScript, with no framework.",
        "Folders, CDs, photo albums and a postcard you can write and send.",
        "An ID card on a lanyard that swings, stretches and flips.",
        "Light and dark mode, and layouts for phones and large screens.",
      ],
      links: [{ label: "GitHub", href: "https://github.com/akybreaky/portfolio" }] },
    { title: "Video editing", kind: "Videos", tint: "#f2a05c",
      text: "Short-form videos and edits, including promotional work for MPC Hacks. All made in Adobe After Effects.",
      tools: ["Adobe After Effects"],
      /* one line per clip, shown in this order. Change title freely, and add note: "..." for a line under it. Put the files in the "videos" folder:
         { src: "videos/my-clip.mp4", poster: "videos/my-clip.webp", title: "My clip", note: "what it was for", w: 1080, h: 1920 },
         poster = the still shown before it plays. w and h = the video's size. */
      videos: [
        { src: "videos/intro.mp4", poster: "videos/intro.webp", title: "Intro", w: 1920, h: 800 },
        { src: "videos/pinkpantheress.mp4", poster: "videos/pinkpantheress.webp", title: "PinkPantheress", w: 1920, h: 1080 },
        { src: "videos/computer-crash.mp4", poster: "videos/computer-crash.webp", title: "ILLIT", w: 1440, h: 1080 },
        { src: "videos/mpc-hacks.mp4", poster: "videos/mpc-hacks.webp", title: "MPC Hacks", w: 1080, h: 1080 },
        { src: "videos/hanni.mp4", poster: "videos/hanni.webp", title: "Hanni", w: 480, h: 480 },
        { src: "videos/piano.mp4", poster: "videos/piano.webp", title: "Honeybee", w: 1440, h: 1080 },
      ] },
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
