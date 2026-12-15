/* (3) Bookshelf → photo albums
   click a book: it slides out and turns to show its cover
   click it again: you pick it up and it lands in front of you, closed
   click the cover (or drag a corner): it opens, pages turn from the corner */
(() => {
  const books = window.SITE.books;
  const shelf = $("[data-shelf]");
  const row = $("[data-shelf-books]");
  const cap = (k) => $(`[data-shelf=${k}]`);

  const inkOf = (b) => (b.ink === "rainbow" ? "#fff" : b.ink);
  const depth = (b) => Math.round(b.tall * 0.74);
  // sizes are multiplied by --bk (set in CSS per screen size) so books render sharp at their real size
  const vars = (b) => `--t:calc(${b.thick}px * var(--bk, 1));--h:calc(${b.tall}px * var(--bk, 1));--d:calc(${depth(b)}px * var(--bk, 1));--c:${b.color};--ink-c:${inkOf(b)}`;
  const colors = (b) => `--c:${b.color};--ink-c:${inkOf(b)}`;
  const spineTitle = (b) => (b.style === "bracket" ? `[ ${b.title} ]` : b.title);

  // the cover is laid out in container units, so it looks identical on the shelf, in your hands and in the album
  const coverInner = (b) => `
    <div class="cover__inner">
      <div class="cover__title">${esc(b.title)}</div>
      ${b.photos[0] ? `<img class="cover__photo" src="${esc(b.photos[0].src)}" alt="" draggable="false">` : "<span></span>"}
      <div class="cover__foot"><span>${esc(b.category)}</span><span>${esc(b.date)}</span></div>
    </div>`;

  const bookFaces = (b, i) => `
    <div class="bface bface--spine"><div class="spine__text"><small>${String(i + 1).padStart(2, "0")}</small><b>${esc(spineTitle(b))}</b><small>${esc(b.date.split(" ").pop())}</small></div></div>
    <div class="bface bface--cover">${coverInner(b)}</div>
    <div class="bface bface--back"></div>
    <div class="bface bface--pages"></div>
    <div class="bface bface--top"></div>`;

  row.innerHTML = books
    .map((b, i) => `
      <div class="bslot st-${b.style}" data-i="${i}" style="${vars(b)}" role="button" tabindex="-1" aria-label="${esc(b.title)}">
        <div class="book">${bookFaces(b, i)}</div>
      </div>`)
    .join("");
  const slots = $$(".bslot", row);

  cap("ticks").innerHTML = books.map(() => "<i></i>").join("");
  const ticks = $$("i", cap("ticks"));

  let open = -1, hover = -1, busy = false;
  function caption() {
    const i = hover >= 0 ? hover : open >= 0 ? open : 0;
    const b = books[i];
    cap("title").textContent = b.title;
    cap("category").textContent = b.category;
    cap("date").textContent = `${b.date} · ${b.photos.length} photos`;
    const touch = matchMedia("(hover: none)").matches;
    cap("hint").textContent = open >= 0 && (hover < 0 || hover === open)
      ? (touch ? "Tap it again to pick it up" : "Click it again to pick it up")
      : (touch ? "Tap a book · swipe or use the arrows" : "Pick a book · scroll for more");
    ticks.forEach((t, n) => t.classList.toggle("on", n === i));
  }
  function select(i) {
    open = i;
    slots.forEach((s, n) => s.classList.toggle("is-open", n === i));
    caption();
    recenter();
  }
  // When the open book makes the row wider than the stage (phones), slide the row so that
  // book sits in the middle, but never further than it takes to bring an end of the row into view.
  // Widths come from the same numbers the CSS uses, so this is right before the transition ends.
  function recenter() {
    const cs = getComputedStyle(row);
    const bk = parseFloat(cs.getPropertyValue("--bk")) || 1, gap = parseFloat(cs.columnGap) || 0;
    const w = books.map((b, n) => (n === open ? depth(b) * bk + 10 + 100 : b.thick * bk));
    const total = w.reduce((a, x) => a + x, 0) + gap * (books.length - 1);
    const over = Math.max(0, total - shelf.clientWidth + 32);
    let shift = 0;
    if (open >= 0 && over > 0) {
      const mid = w.slice(0, open).reduce((a, x) => a + x + gap, 0) + w[open] / 2;
      shift = Math.max(-over / 2, Math.min(over / 2, total / 2 - mid));
    }
    row.style.setProperty("--shift", `${shift.toFixed(1)}px`);
  }
  addEventListener("resize", recenter);

  row.addEventListener("click", (e) => {
    const s = e.target.closest(".bslot");
    if (!s || busy) return;
    const i = +s.dataset.i;
    if (i === open) pickUp(i);
    else select(i);
  });
  row.addEventListener("pointerover", (e) => {
    const s = e.target.closest(".bslot");
    hover = s ? +s.dataset.i : -1;
    caption();
  });
  row.addEventListener("pointerleave", () => { hover = -1; caption(); });

  const step = (dir) => select(Math.max(0, Math.min(books.length - 1, (open < 0 ? (dir > 0 ? -1 : books.length) : open) + dir)));
  $$("[data-shelf-step]").forEach((btn) => btn.addEventListener("click", () => { if (!busy) step(+btn.dataset.shelfStep); }));
  shelf.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if ((e.key === "Enter" || e.key === " ") && open >= 0) { e.preventDefault(); pickUp(open); }
  });
  let wheelAcc = 0, lock = 0;
  shelf.addEventListener("wheel", (e) => {
    const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!dx) return;
    e.preventDefault();
    wheelAcc += dx;
    if (Math.abs(wheelAcc) > 50 && Date.now() > lock) { step(Math.sign(wheelAcc)); wheelAcc = 0; lock = Date.now() + 300; }
  }, { passive: false });
  let sx = null;
  shelf.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  shelf.addEventListener("touchend", (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    sx = null;
  });

  caption();

  /* ---------------- flying book (shelf ⇄ hands) ---------------- */
  /* The flying book is built at the album's full size (so it is sharp when it lands)
     and shrunk down to the shelf book's size when it starts. */
  const pose = (f, x, y, s, rx, ry, rz) =>
    `translate(${x}px, ${y}px) translateZ(${(-f.t * s) / 2}px) scale(${s}) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`;

  function makeFlyer(b, i, pw, ph) {
    const t = Math.round(b.thick * (ph / b.tall));
    const layer = document.createElement("div");
    layer.className = "bookfly";
    layer.innerHTML = `<div class="bookfly__shadow"></div><div class="book st-${b.style}" style="--t:${t}px;--h:${ph}px;--d:${pw}px;${colors(b)}">${bookFaces(b, i)}</div>`;
    document.body.appendChild(layer);
    return { layer, t, ph, book: layer.lastElementChild, shadow: layer.firstElementChild };
  }
  // where a cover is on screen, as a pose for the flyer
  const poseOf = (r, f) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.height / f.ph, w: r.width, h: r.height });
  const shelfRect = (slot) => $(".bface--cover", slot).getBoundingClientRect();

  function fly(f, from, to, dir) {
    const lift = -Math.max(40, from.h * 0.22);
    const mid = dir > 0
      ? pose(f, from.x, from.y + lift, from.s * 1.06, 14, -64, -4)   // pulled up off the shelf, tipped toward you
      : pose(f, to.x, to.y + lift, to.s * 1.06, 14, -64, -4);         // lowering back down
    const a = pose(f, from.x, from.y, from.s, dir > 0 ? -7 : 0, -90, 0);
    const z = pose(f, to.x, to.y, to.s, dir > 0 ? 0 : -7, -90, 0);
    const timing = { duration: reducedMotion() ? 1 : 950, easing: "cubic-bezier(.45,.05,.2,1)", fill: "forwards" };
    const frames = dir > 0
      ? [{ transform: a, offset: 0 }, { transform: mid, offset: 0.32 }, { transform: z, offset: 1 }]
      : [{ transform: a, offset: 0 }, { transform: mid, offset: 0.68 }, { transform: z, offset: 1 }];
    const sh = (p, o, blur) => ({ transform: `translate(${p.x}px, ${p.y + p.h * 0.5}px) scale(${p.w / 100}, ${Math.max(8, p.h * 0.08) / 20})`, opacity: o, filter: `blur(${blur}px)` });
    f.shadow.animate(dir > 0 ? [sh(from, 0.55, 6), sh(to, 0, 30)] : [sh(from, 0, 30), sh(to, 0.55, 6)], timing);
    return f.book.animate(frames, timing).finished;
  }

  /* ---------------- photo album (flipbook) ---------------- */
  // the album's faces in order: front cover, inside cover, pages…, inside back, back cover
  function buildFaces(b) {
    const rot = () => `${(Math.random() * 5 - 2.5).toFixed(1)}deg`;
    const snap = (p) => `<figure class="snap" style="--r:${rot()}"><img src="${esc(p.src)}" alt="${esc(p.caption || "")}" loading="lazy" draggable="false"><figcaption>${esc(p.caption || "")}</figcaption></figure>`;
    const pages = [
      { cls: `album__cover st-${b.style}`, html: coverInner(b) },
      { cls: "album__inside", html: "" },
      { cls: "page", html: `<div class="page__text">${esc(b.title)}<small>${esc(b.category)} · ${esc(b.date)}</small></div>` },
    ];
    let k = 0, one = true;
    while (k < b.photos.length) {                 // alternate 1 photo / 2 photos per page
      const ps = b.photos.slice(k, k + (one ? 1 : 2));
      pages.push({ cls: "page", html: `<div class="page__photos ${ps.length === 2 ? "two" : ""}">${ps.map(snap).join("")}</div>` });
      k += ps.length; one = !one;
    }
    pages.push({ cls: "page", html: `<div class="page__text">the end ♡<small>more soon</small></div>` });
    // faces pair up front/back on each leaf: the inside back cover must start a leaf so the
    // back cover ends up on the other side of it
    if (pages.length % 2 === 1) pages.push({ cls: "page", html: "" });
    pages.push({ cls: "album__inside", html: "" }, { cls: `album__cover album__cover--back st-${b.style}`, html: `<p class="cover__back">${esc(b.title)} · ${esc(b.date)}</p>` });
    let n = 0;
    return pages.map((p, i) => {
      const num = p.cls === "page" && p.html ? `<span class="page__num">${String(++n).padStart(2, "0")}</span>` : "";
      const side = i % 2 ? "--left leaf__face--back" : "--right leaf__face--front";
      return `<div class="leaf__face pg ${p.cls} ${side}"><div class="pg__in">${p.html}${num}</div></div>`;
    });
  }

  async function pickUp(i) {
    if (busy) return;
    busy = true;
    const b = books[i], slot = slots[i];

    // page size: same proportions as the book's cover; the album opens to a two-page spread
    const ratio = b.tall / depth(b);
    // phones show one page at a time, so a page can take most of the screen width
    const solo = innerWidth < 720;
    const pw = Math.floor(solo
      ? Math.min(innerWidth * 0.8, (innerHeight * 0.64) / ratio, 440)
      : Math.min(innerWidth * 0.4, (innerHeight * 0.74) / ratio, 440));
    const ph = Math.round(pw * ratio);

    // pair the faces into leaves that turn over the spine
    const faces = buildFaces(b);
    let leavesHtml = "";
    for (let l = 0; l < faces.length; l += 2) leavesHtml += `<div class="leaf">${faces[l]}${faces[l + 1]}</div>`;

    const wrap = document.createElement("div");
    wrap.className = solo ? "album-stage is-solo" : "album-stage";
    wrap.dataset.dismiss = "";
    wrap.innerHTML = `
      <div class="album-shift is-closed">
        <div class="album" style="${colors(b)};--pw:${pw}px;--ph:${ph}px;width:${pw * 2}px;height:${ph}px">${leavesHtml}</div>
      </div>
      <p class="mono album__hint">${solo ? "Tap the cover to open it" : "Click the cover to open it"}</p>
      <div class="album__nav">
        <button class="pill" data-a="prev" aria-label="Previous page">←</button>
        <span class="mono" data-a="count"></span>
        <button class="pill" data-a="next" aria-label="Next page">→</button>
      </div>`;
    const shift = $(".album-shift", wrap), albumEl = $(".album", wrap), hint = $(".album__hint", wrap);
    const leaves = $$(".leaf", albumEl), n = leaves.length;
    wrap.classList.add("is-arriving");

    // f = how many leaves have been turned over (0 = closed, n = showing the back cover)
    // side = which page of the spread a phone is showing
    let f = 0, timer = 0, side = "right";
    function render(moving) {
      leaves.forEach((leaf, l) => {
        leaf.classList.toggle("is-flipped", l < f);
        leaf.style.zIndex = l === moving ? 999 : l < f ? l + 1 : 2 * n - l;
      });
      const showLeft = f === n || (solo && f > 0 && side === "left");
      shift.classList.toggle("is-closed", solo ? !showLeft : f === 0);
      shift.classList.toggle("is-ended", showLeft && (solo || f === n));
      $("[data-a=count]", wrap).textContent = f === 0 ? "cover" : f === n ? "back" : `${f} / ${n - 1}`;
      $("[data-a=prev]", wrap).disabled = f === 0;
      $("[data-a=next]", wrap).disabled = f === n;
      if (f > 0) hint.textContent = solo ? "Tap or swipe to turn the page" : "Click a page or use ← → to flip";
      clearTimeout(timer);
      if (moving != null) timer = setTimeout(() => render(), 1000);   // after the turn, restack
    }
    const ready = () => !wrap.classList.contains("is-arriving") && !wrap.classList.contains("is-leaving-album");
    // on phones, "next" first slides from the left page to the right one, then turns the leaf
    const next = () => {
      if (!ready()) return;
      if (solo && f > 0 && f < n && side === "left") { side = "right"; render(); return; }
      if (f < n) { f++; side = f === 1 ? "right" : "left"; render(f - 1); }
    };
    const prev = () => {
      if (!ready()) return;
      if (solo && f > 1 && f < n && side === "right") { side = "left"; render(); return; }
      if (f > 0) { f--; side = "right"; render(f); }
    };
    albumEl.addEventListener("click", (e) => {
      const leaf = e.target.closest(".leaf");
      if (!leaf) return;
      if (solo) e.clientX < innerWidth * 0.3 ? prev() : next();
      else leaves.indexOf(leaf) < f ? prev() : next();
    });
    if (solo) {
      let tx = null;
      wrap.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
      wrap.addEventListener("touchend", (e) => {
        if (tx == null) return;
        const dx = e.changedTouches[0].clientX - tx;
        tx = null;
        if (Math.abs(dx) < 40) return;
        e.preventDefault();                      // a swipe is not also a tap
        dx < 0 ? next() : prev();
      });
    }
    $(".album__nav", wrap).addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (a === "next") next();
      if (a === "prev") prev();
    });
    const keys = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    addEventListener("keydown", keys);
    render();

    Overlay.open(wrap, {
      beforeClose: () => putBack(),
      onClose: () => { removeEventListener("keydown", keys); clearTimeout(timer); shelf.focus({ preventScroll: true }); busy = false; },
    });

    const coverRect = () => {
      const r = albumEl.getBoundingClientRect();
      return new DOMRect(r.left + r.width / 2, r.top, r.width / 2, r.height);
    };
    // fly from the shelf to the closed album's cover
    const flyer = makeFlyer(b, i, pw, ph);
    const from = poseOf(shelfRect(slot), flyer), to = poseOf(coverRect(), flyer);
    slot.classList.add("is-away");
    await fly(flyer, from, to, 1);
    wrap.classList.remove("is-arriving");
    requestAnimationFrame(() => flyer.layer.remove());

    // reverse: close the album, then put the book back on the shelf
    async function putBack() {
      wrap.classList.add("is-leaving-album");
      if (f > 0) {
        // shut it like a real book: everything on the left swings over in one go, the cover on top
        clearTimeout(timer);
        const turned = f;
        for (let l = turned - 1; l >= 0; l--) {
          leaves[l].style.zIndex = 900 + (turned - l);
          leaves[l].classList.remove("is-flipped");
        }
        f = 0; side = "right";
        shift.classList.remove("is-ended");
        shift.classList.add("is-closed");
        await new Promise((r) => setTimeout(r, reducedMotion() ? 0 : 1000));
      }
      const back = makeFlyer(b, i, pw, ph);
      const start = poseOf(coverRect(), back);
      wrap.classList.add("is-arriving");                    // hide the flat album, the 3D book takes over
      await fly(back, start, poseOf(shelfRect(slot), back), -1);
      slot.classList.remove("is-away");
      requestAnimationFrame(() => back.layer.remove());
    }
  }
})();
