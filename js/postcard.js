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

  /* Handwritings, picked so their letters are (nearly) the same size as Casual and sit at the
     same height on a ruled line. scale evens out what's left; A / D are the font's own ascent /
     descent (per 1px of font-size), measured once, used to rest every hand on the rule. */
  const FONTS = [
    { name: "Caveat",         label: "Casual",     scale: 1,     A: 0.96, D: 0.30 },
    { name: "Homemade Apple", label: "Loopy",      scale: 0.66,  A: 1.30, D: 0.85 },
    { name: "Reenie Beanie",  label: "Scrawl",     scale: 1.04,  A: 0.84, D: 0.30 },
    { name: "Caveat Brush",   label: "Marker",     scale: 0.96,  A: 0.96, D: 0.30 },
  ];
  const INKS = [
    { c: "#1c2fb8", name: "Ballpoint blue" },
    { c: "#1a1a1a", name: "Black" },
    { c: "#d2301e", name: "Red" },
    { c: "#1f7a3a", name: "Green" },
    { c: "#6b3fa0", name: "Purple" },
    { c: "#7b7b78", name: "Pencil" },
  ];
  // card fronts: each picture fills the whole card. Phones have a vertical card, so they get the vertical (-tall) one
  const FRONTS = Object.fromEntries(["blue", "cream", "lace"].map((k) => [k, () =>
    `<div class="front front--pic"><picture><source media="(max-width: 560px)" srcset="img/fronts/${k}-tall.webp"><img src="img/fronts/${k}.webp" alt="" draggable="false"></picture></div>`]));

  const BASE = 30;                 // handwriting size (px on an 820px-wide card), for Casual
  const MIN_SHRINK = 0.75;         // as the card fills up, writing gets up to 25% smaller (the lines stay put)
  const state = { font: FONTS[0], ink: INKS[0].c, front: "blue", shrink: 1 };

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
    const f = state.font;
    return L / 2 + ((f.A - f.D) * fs) / 2;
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
      .then(() => document.fonts.ready).then(refit);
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
    stampImg.removeAttribute("src");                 // back to the blank stamp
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
    if (!S.postcardKey) {
      const body = `${payload.message}\n\n— ${payload.name || "someone"} (${payload.email})`;
      location.href = `mailto:${S.email}?subject=${encodeURIComponent("A postcard from your website")}&body=${encodeURIComponent(body)}`;
      return;
    }
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    const reply = await res.json().catch(() => ({}));
    if (!res.ok || !reply.success) throw new Error(reply.message || `error ${res.status}`);
  }

  // a picture of the card, front and back. If it can't be made, the postcard goes without it
  const takePicture = (message) => window.postcardPicture({
    message, to: S.name, name: nameIn.value.trim(), email: emailIn.value.trim(),
    font: state.font, shrink: state.shrink, ink: state.ink, front: state.front,
    photo: stampURL, date: $("[data-pc-date]").textContent,
  }).catch(() => null);

  /* The usual way: the site emails the postcard itself, with the picture attached (see worker.js). */
  async function sendDirect(payload, token, jpeg) {
    const form = new FormData();
    for (const k of ["name", "email", "message"]) form.append(k, k === "name" ? nameIn.value.trim() : payload[k]);
    form.append("token", token);
    if (jpeg) form.append("picture", jpeg, "postcard.jpg");
    const res = await fetch("/postcards", { method: "POST", body: form, signal: AbortSignal.timeout(20000) });
    if (!res.ok || !(await res.json()).sent) throw new Error(`error ${res.status}`);
  }

  /* The backup: Web3Forms. It can't attach files, so the picture is kept on the site and linked. */
  async function keepPicture(jpeg) {
    if (!jpeg) return null;
    try {
      const res = await fetch("/postcards", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: jpeg, signal: AbortSignal.timeout(8000) });
      return res.ok ? (await res.json()).url : null;
    } catch { return null; }
  }
  async function deliverPostcard(payload, pass) {
    if (!pass.turnstile && !pass.hcaptcha) return deliver(payload);      // no keys: the visitor's email app
    const jpeg = await takePicture(payload.message);
    if (pass.turnstile) {
      try { return await sendDirect(payload, pass.turnstile, jpeg); } catch (err) {
        if (!S.postcardKey) throw err;
        console.warn("postcard: using the backup", err.message);
        pass = { hcaptcha: await provedHuman() };
      }
    }
    const url = await keepPicture(jpeg);
    return deliver({ ...payload, access_key: S.postcardKey, "h-captcha-response": pass.hcaptcha, ...(url && { picture: url }) });
  }

  /* ---------- keeping spam out ----------
     1. Cloudflare Turnstile: a robot check, run when Send is pressed, usually unseen. worker.js verifies the result.
        (The backup has its own: hCaptcha, verified by Web3Forms.)
     2. a few postcards a day from one browser
     3. no link-stuffed messages */
  const PER_DAY = 3, MAX_LINKS = 2;
  let turnstileReady = null, answer = null;
  function loadTurnstile() {
    turnstileReady ||= new Promise((ok, no) => {
      window.onPostcardTurnstile = () => ok(window.turnstile.render("[data-pc-check]", {
        sitekey: S.turnstileKey, execution: "execute", appearance: "interaction-only",
        retry: "never", "refresh-expired": "never", "response-field": false,
        callback: (token) => answer?.ok(token),
        "error-callback": (code) => { answer?.no(new Error(`robot check error ${code}`)); return true; },
        "timeout-callback": () => answer?.no(new Error("the robot check timed out")),
        "unsupported-callback": () => answer?.no(new Error("the robot check isn't supported here")),
        "before-interactive-callback": () => {
          answer?.wait();
          say("One quick check: tick the box below.");
          $("[data-pc-check]").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });   // on phones Send is far below it
        },
        "after-interactive-callback": () => say("One quick check…"),
      }));
      const js = document.createElement("script");
      js.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onPostcardTurnstile";
      js.onerror = () => { turnstileReady = null; js.remove(); no(new Error("the robot check couldn't load")); };
      document.head.appendChild(js);
    });
    return turnstileReady;
  }
  function turnstileToken() {
    return new Promise((ok, no) => {
      let timer = setTimeout(() => no(new Error("the robot check didn't answer")), 12000);
      const end = (fn) => (v) => { clearTimeout(timer); answer = null; fn(v); };
      answer = { ok: end(ok), no: end(no), wait: () => { clearTimeout(timer); timer = setTimeout(() => no(new Error("the robot check wasn't finished")), 120000); } };
      loadTurnstile().then((id) => { window.turnstile.reset(id); window.turnstile.execute(id); }).catch(answer.no);
    });
  }

  const CAPTCHA_SITE = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";   // Web3Forms' shared site key for free plans
  let captcha = null;
  function loadCaptcha() {
    $("[data-pc-legal]").hidden = false;             // hCaptcha asks for this note wherever it's used unseen
    captcha ||= new Promise((ok, no) => {
      window.onPostcardCaptcha = () => {
        const spot = document.body.appendChild(document.createElement("div"));
        ok(window.hcaptcha.render(spot, { sitekey: CAPTCHA_SITE, size: "invisible" }));
      };
      const js = document.createElement("script");
      js.src = "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=onPostcardCaptcha";
      js.onerror = () => { captcha = null; js.remove(); no(new Error("the robot check couldn't load")); };
      document.head.appendChild(js);
    });
    return captcha;
  }
  async function provedHuman() {
    const id = await loadCaptcha();
    try {
      return (await window.hcaptcha.execute(id, { async: true })).response;
    } catch (why) {
      throw new Error(why === "challenge-closed" ? "the robot check was closed" : "the robot check didn't finish");
    } finally {
      window.hcaptcha.reset(id);
    }
  }
  // which check this visitor passed: Turnstile, or the backup's if Turnstile can't run
  async function checkVisitor() {
    if (S.turnstileKey) {
      try { return { turnstile: await turnstileToken() }; } catch (err) { if (!S.postcardKey) throw err; }
    }
    return S.postcardKey ? { hcaptcha: await provedHuman() } : {};
  }
  const online = !!(S.turnstileKey || S.postcardKey);
  if (online) $("#postcard").addEventListener("focusin", () => (S.turnstileKey ? loadTurnstile() : loadCaptcha()).catch(() => {}), { once: true });   // ready by the time they're done writing

  const recentlySent = () => {
    try { return JSON.parse(localStorage.getItem("postcards") || "[]").filter((t) => Date.now() - t < 864e5); } catch { return []; }
  };
  const rememberSent = () => { try { localStorage.setItem("postcards", JSON.stringify([...recentlySent(), Date.now()])); } catch {} };

  sendBtn.addEventListener("click", async () => {
    const message = text.value.trim();
    const email = emailIn.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    emailIn.closest(".pc__line").classList.toggle("is-invalid", !emailOk);
    clearTimeout(setFront.t);
    const wasFlipped = card.classList.contains("is-flipped");
    card.classList.remove("is-flipped");
    if (!message) { say("Your postcard is blank! Write a little something first.", true); text.focus(); return; }
    if (!emailOk) { say("Add your email on the “Reply to” line so I can write back.", true); emailIn.focus(); return; }
    if (online && recentlySent().length >= PER_DAY) { say(`That's ${PER_DAY} postcards today! The mailbox opens again tomorrow.`, true); return; }
    if ((message.match(/https?:\/\/|\b(?<!\/)www\./gi) || []).length > MAX_LINKS) { say(`That's a lot of links. Keep it to ${MAX_LINKS} and try again.`, true); return; }
    sendBtn.disabled = true;

    let pass = {};
    if (online) {
      say("One quick check…");
      try { pass = await checkVisitor(); } catch (err) {
        sendBtn.disabled = false;
        say(`Not sent: ${err.message}. Try again, or email ${S.email}.`, true);
        return;
      }
    }
    say("Stamping…");

    const payload = {
      subject: `Postcard from ${nameIn.value.trim() || email}`,
      from_name: "Your portfolio",
      name: nameIn.value.trim() || "(no name)",
      email,
      message,
      handwriting: state.font.name,
      ink: state.ink,
      front: state.front,
      stamp: stampURL ? "their own photo" : "default",
    };

    card.classList.add("is-stamped");
    // on phones the Send button is below the card: bring the card back into view for the show
    const r = desk.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight) desk.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
    const sent = sentScreen();                       // set up (unseen) while the stamp lands, so nothing has to load mid-move
    try {
      await Promise.all([boxPic.decode().catch(() => {}), deliverPostcard(payload, pass), new Promise((r) => setTimeout(r, wasFlipped ? 1100 : 700))]);
      say("");
      if (online) rememberSent();
      post(sent);
    } catch (err) {
      sent.remove();
      card.classList.remove("is-stamped");
      sendBtn.disabled = false;
      say(`Hmm, the post office is closed (${err.message}). Try again, or email ${S.email}.`, true);
    }
  });

  /* Where the slot is in the postbox picture, as fractions of its width / height */
  const SLOT = { left: 0.154, right: 0.849, top: 0.244, lip: 0.327 };
  const boxPic = new Image();
  boxPic.src = OBJ("postbox");                       // loaded ahead, so it's there when the card is sent

  let moves = [];                                    // animations that hold their last pose until cleaned up
  function sentScreen() {
    const sent = document.createElement("div");
    sent.className = "pc__sent is-waiting";
    sent.inert = true;
    sent.innerHTML = `<div><span class="pc__box"><img src="${esc(OBJ("postbox"))}" alt=""></span><h3>Postcard sent!</h3><p>Thank you, I'll write back soon.</p><button class="pill" type="button">Write another</button></div>`;
    $("button", sent).addEventListener("click", () => {
      sent.remove();
      form.reset();
      lastGood = ""; lastCaret = 0; fit();
      moves.forEach((m) => m.cancel()); moves = [];
      card.classList.remove("is-stamped", "is-flipped");
      card.style.visibility = "";
      sendBtn.disabled = false;
      if (!reducedMotion()) card.animate([{ opacity: 0, transform: "translateY(40px) rotate(-1.5deg)" }, { opacity: 1, transform: "none" }], { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" });
      text.focus({ preventScroll: true });
    });
    desk.appendChild(sent);
    return sent;
  }

  /* The card goes from the desk into the postbox in one unbroken move: up in an arc while it turns and
     shrinks, then straight down into the slot. Everything is scheduled at once, on one clock. */
  const UP = 1050, IN = 800, DONE = UP + IN;         // ms: rise to the top of the arc, drop into the slot
  async function post(sent) {
    const box = $(".pc__box", sent);
    let lip = null;
    const move = (el, frames, opts) => {
      const m = el.animate(frames, { fill: "both", ...opts });
      moves.push(m);
      return m.finished;
    };
    const finish = () => {
      card.style.visibility = "hidden";
      card.classList.remove("is-posting");
      if (lip) lip.remove();
      sent.classList.remove("is-waiting");
      sent.inert = false;
    };
    if (reducedMotion()) { finish(); return; }

    try {
      // the box waits a little larger, in the middle of where the card was
      const c = { x: card.offsetLeft, y: card.offsetTop, w: card.offsetWidth, h: card.offsetHeight };
      const d = desk.getBoundingClientRect(), b = box.getBoundingClientRect();
      const small = { x: b.left - d.left, y: b.top - d.top, w: b.width, h: b.height };
      const k = 1.4, w = small.w * k, h = small.h * k;
      const big = { x: c.x + (c.w - w) / 2, y: c.y + (c.h - h) * 0.6, w, h };
      const bigAt = (dy = 0) => `translate(${big.x + big.w / 2 - small.x - small.w / 2}px, ${big.y + big.h - small.y - small.h + dy}px) scale(${k})`;

      // in front of the card: the same box, from the slot's lower lip down
      lip = $("img", box).cloneNode();
      lip.className = "pc__lip";
      lip.style.cssText = `left:${big.x}px;top:${big.y}px;width:${big.w}px;clip-path:inset(${SLOT.lip * 100}% 0 0 0);opacity:0`;
      desk.appendChild(lip);

      // the card's path, worked out frame by frame so size, turn and height all flow into each other
      const s = (big.w * (SLOT.right - SLOT.left) * 0.86) / c.w;
      const dx = big.x + (big.w * (SLOT.left + SLOT.right)) / 2 - c.x - c.w / 2;
      const mid = c.y + c.h / 2, ch = c.h * s;
      const top = big.y + big.h * SLOT.top - 22 - ch / 2 - mid;        // top of the arc: just above the slot
      const end = big.y + big.h * SLOT.lip + 8 + ch / 2 - mid;         // fully behind the lip
      const clamp = (v) => Math.max(0, Math.min(1, v));
      const smooth = (v) => v * v * v * (v * (v * 6 - 15) + 10);       // starts and stops gently
      const path = Array.from({ length: 93 }, (_, n) => {
        const t = (n / 92) * DONE;
        const e = smooth(clamp(t / (UP + 120)));
        const u = clamp((t - UP) / IN);
        const y = t < UP ? top * smooth(t / UP) : top + (end - top) * u * u * (2 - u);
        const tilt = -5 * Math.sin(Math.PI * clamp(t / (UP + 120)));
        return { offset: n / 92, transform: `translate(${(dx * e).toFixed(2)}px, ${y.toFixed(2)}px) scale(${Math.pow(s, e).toFixed(4)}) rotate(${tilt.toFixed(2)}deg) rotateY(${(180 * e).toFixed(2)}deg)` };
      });

      // gone once it's inside. (Not with opacity: fading a 3D card flattens it and shows its back mirrored.)
      path.push({ offset: 1, transform: path[92].transform.replace(/scale\([^)]*\)/, "scale(0)") });

      card.classList.add("is-posting");
      sent.classList.remove("is-waiting");
      move(card, path, { duration: DONE });
      move(box, [{ opacity: 0, transform: bigAt(36) }, { opacity: 1, transform: bigAt() }], { duration: 750, delay: 260, easing: "cubic-bezier(.22,.8,.3,1)" });
      move(lip, [{ opacity: 1 }, { opacity: 1 }], { duration: DONE + 40 - UP, delay: UP, fill: "none" });
      // the message comes up under the box as it eases down to its final size
      const settle = DONE + 60;
      $$("h3, p, .pill", sent).forEach((el, n) =>
        move(el, [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
          { duration: 650, delay: settle + 260 + n * 80, easing: "cubic-bezier(.22,.8,.3,1)", fill: "backwards" }));
      await move(box, [{ opacity: 1, transform: bigAt() }, { opacity: 1, transform: "translate(0px, 0px) scale(1)" }],
        { duration: 800, delay: settle, easing: "cubic-bezier(.45,.05,.2,1)", fill: "forwards" });
      finish();
    } catch {
      moves.forEach((m) => m.cancel());              // whatever happens, end on the "sent" message
      finish();
    }
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  apply();
})();
