/* (4) Postcard contact form */
(() => {
  const S = window.SITE;
  const fontsBox = $("[data-pc-fonts]");
  const card = $("[data-pc-card]");
  const form = $("[data-pc-form]");
  const text = $("[data-pc-text]");
  const nameIn = $("[data-pc-name]");
  const emailIn = $("[data-pc-email]");
  const status = $("[data-pc-status]");
  const desk = card.parentElement;

  const FONTS = [
    { name: "Caveat", label: "Casual", scale: 1 },
    { name: "Homemade Apple", label: "Loopy", scale: 0.62 },
    { name: "Reenie Beanie", label: "Scrawl", scale: 1.15 },
    { name: "La Belle Aurore", label: "Cursive", scale: 0.78 },
    { name: "Gochi Hand", label: "Marker", scale: 0.82 },
    { name: "Special Elite", label: "Typewriter", scale: 0.7 },
  ];
  const INKS = [
    { c: "#1c2fb8", name: "Ballpoint blue" },
    { c: "#1a1a1a", name: "Black" },
    { c: "#d2301e", name: "Red" },
    { c: "#1f7a3a", name: "Green" },
    { c: "#6b3fa0", name: "Purple" },
    { c: "#7b7b78", name: "Pencil" },
  ];
  const FRONTS = {
    greetings: () => `<div class="front front--greetings"><div class="sun"></div><div class="hills"></div><h4><small>greetings from</small>the<br>internet</h4></div>`,
    photo: () => `<div class="front front--photo"><img src="https://picsum.photos/seed/postcardfront/1200/800" alt=""><p>wish you were here</p></div>`,
    objects: () => {
      const objs = [["cherries", 6, 10, -12], ["star", 74, 8, 14], ["mushroom", 80, 62, -8], ["snail", 8, 64, 10], ["strawberry", 44, 4, 6], ["teacup", 42, 72, -6]];
      return `<div class="front front--objects">${objs.map(([k, x, y, r]) => `<img src="${esc(OBJ(k))}" alt="" style="left:${x}%;top:${y}%;transform:rotate(${r}deg)">`).join("")}<h4>hello!</h4></div>`;
    },
  };

  const BASE = 30;                 // handwriting size (px on an 820px-wide card), for Casual
  const MIN_SHRINK = 0.75;         // as the card fills up, writing gets up to 25% smaller (the lines stay put)
  const state = { font: FONTS[0], ink: INKS[0].c, front: "greetings", shrink: 1 };

  /* Same-size handwriting: every font draws its letters at a different size for the same
     font-size, so measure each one (lowercase and capital height) and scale it to match Casual. */
  const ctx = document.createElement("canvas").getContext("2d");
  const metrics = (f) => {
    if (f.m) return f.m;
    ctx.font = `100px "${f.name}"`;
    const x = ctx.measureText("x"), H = ctx.measureText("H"), m = ctx.measureText("Hxgy");
    if (!x.actualBoundingBoxAscent) return null;
    return { vis: x.actualBoundingBoxAscent * 0.6 + H.actualBoundingBoxAscent * 0.4,
             A: m.fontBoundingBoxAscent / 100, D: m.fontBoundingBoxDescent / 100 };
  };
  function measureFonts() {
    FONTS.forEach((f) => { f.m = null; f.m = metrics(f); });
    const ref = FONTS[0].m;
    if (!ref) return;
    FONTS.forEach((f) => { if (f.m) f.scale = Math.min(1.25, Math.max(0.5, ref.vis / f.m.vis)); });
    $$("[data-font] b", fontsBox).forEach((b, i) => (b.style.fontSize = `${(22 * FONTS[i].scale).toFixed(1)}px`));
  }

  function apply() {
    const s = card.style;
    s.setProperty("--font", `"${state.font.name}"`);
    s.setProperty("--fs", (BASE * state.font.scale * state.shrink).toFixed(2));
    s.setProperty("--fa", (BASE * state.font.scale * 0.92).toFixed(2));   // address lines: same hand, a touch smaller
    s.setProperty("--inkc", state.ink);
    seat();
  }

  /* Every font keeps the same ruled lines. Fonts put their baseline at different heights
     inside a line, so work out where it falls and move the writing so that every font's
     baseline sits the same distance above the rule. */
  const baselineIn = (L, fs) => {                  // baseline position inside a line of height L
    const m = metrics(state.font) || { A: 0.8, D: 0.25 };
    return L / 2 + ((m.A - m.D) * fs) / 2;
  };
  function seat() {
    const cs = getComputedStyle(text);
    const fs = parseFloat(cs.fontSize), L = parseFloat(cs.lineHeight);
    if (fs && L) {
      const want = L - 1 - L * 0.1;                 // just above the rule, same gap for every font
      text.style.setProperty("--text-y", `${Math.max(0, want - baselineIn(L, fs)).toFixed(2)}px`);
    }
    // address lines (To / From / Reply to): fixed height, writing sits just above the line
    const ink = $(".pc__ink", card), H = ink && ink.offsetHeight;
    if (H) {
      const fa = parseFloat(getComputedStyle(ink).fontSize);
      card.style.setProperty("--ink-y", `${(H - 1 - H * 0.12 - baselineIn(H, fa)).toFixed(2)}px`);
    }
  }

  /* ---------- keep the writing inside the card ---------- */
  const overflowing = () => text.scrollHeight > text.clientHeight + 1;
  // write smaller as space runs out; returns false if even the smallest size doesn't fit
  function fit() {
    state.shrink = 1; apply();
    while (overflowing() && state.shrink > MIN_SHRINK + 0.001) {
      state.shrink = Math.max(MIN_SHRINK, state.shrink - 0.05);
      apply();
    }
    return !overflowing();
  }
  let lastGood = "", lastCaret = 0;
  const full = () => say("Your postcard is full! Wrap it up, or send another one after.", true);
  // the writing never scrolls (the browser likes to nudge it to keep the cursor in view)
  text.addEventListener("scroll", () => { if (text.scrollTop) text.scrollTop = 0; });

  text.addEventListener("input", () => {
    if (fit()) {
      lastGood = text.value; lastCaret = text.selectionStart;
      if (status.classList.contains("err")) say("");
      return;
    }
    // keep as much of what was just typed/pasted as fits, drop the rest
    const v = text.value, caret = text.selectionStart;
    let start = 0;
    while (start < lastGood.length && start < v.length && v[start] === lastGood[start]) start++;
    if (caret < start) {
      text.value = lastGood; text.setSelectionRange(lastCaret, lastCaret);
    } else {
      const head = v.slice(0, start), seg = v.slice(start, caret), tail = v.slice(caret);
      let lo = 0, hi = seg.length;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        text.value = head + seg.slice(0, mid) + tail;
        if (fit()) lo = mid; else hi = mid - 1;
      }
      text.value = head + seg.slice(0, lo) + tail;
      text.setSelectionRange(start + lo, start + lo);
    }
    while (text.value && !fit()) text.value = text.value.slice(0, -1);
    lastGood = text.value; lastCaret = text.selectionStart;
    full();
  });
  // after a font change or resize, trim from the end if the text no longer fits
  function refit() {
    if (fit()) return;
    while (text.value && !fit()) text.value = text.value.slice(0, -1);
    lastGood = text.value; lastCaret = text.value.length;
    full();
  }
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(refit, 150); });
  if (document.fonts) {
    Promise.all(FONTS.map((f) => document.fonts.load(`30px "${f.name}"`))).catch(() => {})
      .then(() => document.fonts.ready).then(() => { measureFonts(); refit(); });
  }

  /* font chips */
  fontsBox.innerHTML = FONTS.map((f, i) =>
    `<button type="button" class="font-chip" data-font="${i}" aria-pressed="${i === 0}"><b style="font-family:'${f.name}';font-size:${(22 * f.scale).toFixed(1)}px">Hello</b><span>${f.label}</span></button>`).join("");
  fontsBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-font]");
    if (!b) return;
    const prev = state.font, next = FONTS[+b.dataset.font];
    (document.fonts ? document.fonts.load(`20px "${next.name}"`) : Promise.resolve()).then(() => {
      state.font = next;
      if (!fit()) {                              // a bigger hand wouldn't fit what's written: keep the old one
        state.font = prev; fit();
        say("That handwriting is too big for everything you've written. Shorten it a little or pick another.", true);
        return;
      }
      if (status.classList.contains("err")) say("");
      $$("[data-font]", fontsBox).forEach((x) => x.setAttribute("aria-pressed", x === b));
    });
  });

  /* inks */
  const inksBox = $("[data-pc-inks]");
  inksBox.innerHTML = INKS.map((k, i) => `<button type="button" class="ink" style="--c:${k.c}" data-ink="${k.c}" aria-label="${k.name} ink" aria-pressed="${i === 0}"></button>`).join("");
  inksBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ink]");
    if (!b) return;
    state.ink = b.dataset.ink;
    $$("[data-ink]", inksBox).forEach((x) => x.setAttribute("aria-pressed", x === b));
    apply();
  });

  /* ---------- stamp: visitors can use their own photo ---------- */
  const stamp = $(".pc__stamp");
  const stampImg = $("[data-pc-stamp-img]");
  const stampFile = $("[data-pc-stamp-file]");
  const stampReset = $("[data-pc-stamp-reset]");
  let stampURL = null;
  function setStamp(file) {
    if (!file || !/^image\//.test(file.type)) { say("That doesn't look like a picture. Try a JPG or PNG.", true); return; }
    if (stampURL) URL.revokeObjectURL(stampURL);
    stampURL = URL.createObjectURL(file);
    stampImg.src = stampURL;
    stamp.classList.add("has-photo");
    stampReset.hidden = false;
    stamp.classList.remove("is-new"); void stamp.offsetWidth; stamp.classList.add("is-new");
    say("");
  }
  function resetStamp() {
    if (stampURL) URL.revokeObjectURL(stampURL);
    stampURL = null;
    stampImg.src = OBJ("stamp");
    stamp.classList.remove("has-photo");
    stampReset.hidden = true;
  }
  stampFile.addEventListener("change", () => { setStamp(stampFile.files[0]); stampFile.value = ""; });
  $("[data-pc-stamp-add]").addEventListener("click", () => { card.classList.remove("is-flipped"); stampFile.click(); });
  stampReset.addEventListener("click", resetStamp);
  stamp.addEventListener("dragover", (e) => { e.preventDefault(); stamp.classList.add("is-over"); });
  stamp.addEventListener("dragleave", () => stamp.classList.remove("is-over"));
  stamp.addEventListener("drop", (e) => { e.preventDefault(); stamp.classList.remove("is-over"); setStamp(e.dataTransfer.files[0]); });

  /* fronts */
  const frontEl = $("[data-pc-front]");
  const frontsBox = $("[data-pc-fronts]");
  frontsBox.innerHTML = Object.keys(FRONTS).map((k) => `<button type="button" class="front-chip" data-front="${k}" aria-label="${k} front" aria-pressed="${k === state.front}">${FRONTS[k]()}</button>`).join("");
  const setFront = (k) => {
    state.front = k;
    frontEl.innerHTML = FRONTS[k]();
    $$("[data-front]", frontsBox).forEach((x) => x.setAttribute("aria-pressed", x.dataset.front === k));
  };
  frontsBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-front]");
    if (!b) return;
    setFront(b.dataset.front);
    card.classList.add("is-flipped");               // show it off…
    clearTimeout(setFront.t);
    setFront.t = setTimeout(() => card.classList.remove("is-flipped"), 1800); // …then back to writing
  });
  setFront(state.front);

  $("[data-pc-flip]").addEventListener("click", () => { clearTimeout(setFront.t); card.classList.toggle("is-flipped"); });
  frontEl.addEventListener("click", () => card.classList.remove("is-flipped"));

  /* postmark date */
  const d = new Date();
  $("[data-pc-date]").textContent = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getFullYear()).slice(2)}`;

  /* ---------- send ---------- */
  const sendBtn = $("[data-pc-send]");
  function say(msg, err) { status.textContent = msg; status.classList.toggle("err", !!err); }

  async function deliver(payload) {
    if (!S.postcardEndpoint) {
      const body = `${payload.message}\n\n— ${payload.name || "someone"} (${payload.email})`;
      location.href = `mailto:${S.email}?subject=${encodeURIComponent("A postcard from your website")}&body=${encodeURIComponent(body)}`;
      return;
    }
    const res = await fetch(S.postcardEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  }

  sendBtn.addEventListener("click", async () => {
    const message = text.value.trim();
    const email = emailIn.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    emailIn.closest(".pc__line").classList.toggle("is-invalid", !emailOk);
    card.classList.remove("is-flipped");
    if (!message) { say("Your postcard is blank! Write a little something first.", true); text.focus(); return; }
    if (!emailOk) { say("Add your email on the “Reply to” line so I can write back.", true); emailIn.focus(); return; }
    say("Stamping…");
    sendBtn.disabled = true;

    const payload = {
      _subject: `Postcard from ${nameIn.value.trim() || email}`,
      name: nameIn.value.trim(),
      email,
      message,
      handwriting: state.font.name,
      ink: state.ink,
      front: state.front,
      stamp: stampURL ? "their own photo" : "default",
    };

    card.classList.add("is-stamped");
    try {
      await Promise.all([deliver(payload), new Promise((r) => setTimeout(r, 700))]);
      card.classList.add("is-flying");
      say("");
      setTimeout(showSent, 900);
    } catch (err) {
      card.classList.remove("is-stamped");
      sendBtn.disabled = false;
      say(`Hmm, the post office is closed (${err.message}). Try again, or email ${S.email}.`, true);
    }
  });

  function showSent() {
    const sent = document.createElement("div");
    sent.className = "pc__sent";
    sent.innerHTML = `<div><img src="${esc(OBJ("postbox"))}" alt=""><h3>Postcard sent!</h3><p>Thank you, I'll write back soon.</p><button class="pill" type="button">Write another</button></div>`;
    card.style.visibility = "hidden";
    desk.appendChild(sent);
    $("button", sent).addEventListener("click", () => {
      sent.remove();
      form.reset();
      lastGood = ""; lastCaret = 0; fit();
      card.classList.remove("is-stamped", "is-flying", "is-flipped");
      card.style.visibility = "";
      sendBtn.disabled = false;
      text.focus();
    });
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  apply();
})();
