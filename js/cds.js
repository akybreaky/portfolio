/* (2) CD carousel — albums as discs on a diagonal row that comes toward you */
(() => {
  const albums = window.SITE.albums;
  const stage = $("[data-cd-stage]");
  const track = $("[data-cd-track]");
  const field = (k) => $(`[data-cd=${k}]`);

  const fz = (t) => (t.length <= 9 ? 13 : t.length <= 14 ? 10.5 : t.length <= 20 ? 8.6 : 7.4);

  const art = (a) => {
    if (a.cover) return `<div class="disc__art"><img src="${esc(a.cover)}" alt="" draggable="false"></div>`;
    return `
      <div class="disc__art pat-${a.pattern || "type"}" style="--bg-c:${a.bg};--fg-c:${a.fg}">
        <div class="disc__label" style="place-items:start center;padding-top:${a.pattern === "sun" ? 36 : 13}cqw">
          <div class="disc__big" style="font-size:${fz(a.title)}cqw">${esc(a.title)}</div>
        </div>
        <div class="disc__small">${esc(a.artist)} · ℗ ${a.year}</div>
      </div>`;
  };

  track.innerHTML = albums
    .map((a, i) => `
      <button class="disc" data-i="${i}" aria-label="${esc(a.title)} by ${esc(a.artist)}" tabindex="-1">
        <div class="disc__shadow"></div>
        <div class="disc__edge" style="--z:-3px"></div>
        <div class="disc__edge" style="--z:-2px"></div>
        <div class="disc__edge" style="--z:-1px"></div>
        <div class="disc__face">
          <div class="disc__spin">${art(a)}</div>
          <div class="disc__hub"></div>
          <div class="disc__gloss"></div>
          <div class="disc__rim"></div>
        </div>
      </button>`)
    .join("");
  const discs = $$(".disc", track);
  const spins = discs.map((d) => $(".disc__spin", d));

  /* scribble: a pen circling the disc 2-3 times; three slightly different drawings
     are shown one after another (a "boiling" line) */
  track.insertAdjacentHTML("beforeend", `<svg class="cds__scribble" viewBox="0 0 400 400" aria-hidden="true"><path/><path/><path/></svg>`);
  const scribble = $(".cds__scribble", track);
  const loop3 = () => {
    const start = Math.random() * Math.PI * 2, turns = 2.5 + Math.random() * 0.4;
    const wob = [Math.random() * 6, Math.random() * 6, Math.random() * 6];
    $$("path", scribble).forEach((path, f) => {
      const pts = [], steps = Math.round(38 * turns);
      for (let k = 0; k <= steps; k++) {
        const p = k / steps, loop = p * turns;                 // which time round we are
        const t = start + p * Math.PI * 2 * turns + (Math.random() - 0.5) * 0.03;
        const r = 176 + Math.sin(loop * 2.1 + wob[f]) * 7 + Math.sin(k * 0.7 + wob[f]) * 3 + (Math.random() - 0.5) * 5;
        const squash = 0.95 + Math.sin(loop * 1.7 + wob[f]) * 0.03; // each pass a slightly different oval
        pts.push([200 + Math.cos(t) * r, 200 + Math.sin(t) * r * squash]);
      }
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let k = 1; k < pts.length - 1; k++) {
        const mx = (pts[k][0] + pts[k + 1][0]) / 2, my = (pts[k][1] + pts[k + 1][1]) / 2;
        d += ` Q${pts[k][0].toFixed(1)} ${pts[k][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      path.setAttribute("d", d);
    });
  };

  /* ---- layout: discs sit on a curve (like part of a ring seen from above), the ones to
     the sides turned toward the middle; the whole ring tilts lower-left → upper-right ---- */
  const TILT = "rotateZ(-14deg) rotateY(-26deg) rotateX(24deg)";
  let pos = 0, target = 0, active = -1, raf = 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const size = () => discs[0].offsetWidth;
  const spacing = () => size() * 1.15;
  const ACTIVE_SCALE = 1.55, SIDE_SCALE = 0.92;

  // the selected disc can be grabbed and tilted; g eases toward gt
  const g = { x: 0, y: 0, z: 0, rx: 0, ry: 0 }, gt = { ...g };
  // lean: while the row moves, every disc tips toward the way it's going, then settles
  let lean = 0, leanT = 0;

  function layout() {
    const D = size();
    discs.forEach((el, i) => {
      const d = i - pos, ad = Math.abs(d);
      // position on the arc: further out = further back, and turned more toward the middle
      const th = Math.sign(d) * Math.min(ad, 3.2) * 0.52;              // radians round the ring
      const R = D * 2.3;
      const x = Math.sin(th) * R * 1.08;
      const z = -(1 - Math.cos(th)) * R * 1.15 + d * D * 0.18;
      const y = -d * D * 0.2 + (1 - Math.cos(th)) * D * 0.22;
      // side discs face inward (the left ones less: the base tilt already turns them away)
      const turn = (th * 180 / Math.PI) * (d < 0 ? 0.55 : 0.95);
      const s = SIDE_SCALE + (ACTIVE_SCALE - SIDE_SCALE) * Math.max(0, 1 - ad);   // selected disc is bigger
      const held = i === active ? g : null;
      const tip = `rotateY(${(turn + lean).toFixed(2)}deg) rotateZ(${(-lean * 0.25).toFixed(2)}deg)`;
      el.style.transform = held
        ? `translate3d(${x + held.x}px, ${y + held.y}px, ${z + held.z}px) ${tip} rotateX(${held.rx}deg) rotateY(${held.ry}deg) ${TILT} scale(${s})`
        : `translate3d(${x}px, ${y}px, ${z}px) ${tip} ${TILT} scale(${s})`;
      // light: slides across as discs move, and follows the tilt when you hold one
      // (small tilts, big reaction in the light, like a real disc)
      const tilt = (held ? held.ry * 5 - held.rx * 3.5 : 0) + lean * 3;
      el.style.setProperty("--ang", `${(d * 38 + turn * 1.2 + tilt).toFixed(1)}deg`);
      el.style.setProperty("--gx", `${(50 - d * 18 + lean * 1.6 + (held ? held.ry * 2.8 + held.rx * 1.2 : 0)).toFixed(1)}%`);
      el.style.setProperty("--shine", (1 + (held ? (Math.abs(held.rx) + Math.abs(held.ry)) / 35 : 0)).toFixed(3));
      // discs to the sides fade out gradually instead of vanishing
      const o = ad < 0.6 ? 1 : Math.max(0, 1 - (ad - 0.6) * 0.36);
      el.style.opacity = o.toFixed(3);
      el.style.pointerEvents = o < 0.15 ? "none" : "";
    });
    scribble.style.transform = `translate3d(0,0,1px) ${TILT} scale(${ACTIVE_SCALE})`;
    const now = clamp(Math.round(pos), 0, albums.length - 1);
    if (now !== active) setActive(now);
    stage.classList.toggle("is-moving", dragging || Math.abs(target - pos) > 0.04);
  }

  /* moving between albums: an eased glide (slow start, slow finish) so the row shifts smoothly */
  const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2);
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  let tween = null, lastT = 0, lastPos = 0;
  function loop(now) {
    if (tween) {
      const k = Math.min(1, (now - tween.t0) / tween.dur);
      pos = tween.from + (tween.to - tween.from) * tween.ease(k);
      if (k >= 1) { pos = tween.to; tween = null; }
    }
    // lean toward where we're heading (selecting right → discs tip right), springing back after
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000) || 0.016;
    const vel = lastT ? (pos - lastPos) / dt : 0;
    lastT = now; lastPos = pos;
    leanT = reducedMotion() ? 0 : clamp(vel * 11, -18, 18);
    lean += (leanT - lean) * Math.min(1, dt * 9);
    if (Math.abs(lean) < 0.05 && !leanT) lean = 0;
    layout();
    raf = tween || dragging || lean ? requestAnimationFrame(loop) : 0;
    if (!raf) lastT = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  function go(i, ease = easeInOut) {
    target = clamp(i, 0, albums.length - 1);
    const dist = Math.abs(target - pos);
    tween = { from: pos, to: target, t0: performance.now(), ease, dur: reducedMotion() ? 1 : Math.min(1100, 520 + dist * 200) };
    kick();
  }

  /* ---- fav-track preview: play/pause, volume, progress ring ---- */
  const audio = new Audio();
  audio.preload = "none";
  const player = $("[data-cd-player]"), playBtn = $("[data-cd-play]"), vol = $("[data-cd-vol]");
  const timeEl = $("[data-cd-time]"), credit = $("[data-cd-credit]");
  let playing = false;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const setVol = () => { audio.volume = +vol.value; vol.style.setProperty("--v", vol.value); };
  setVol();
  vol.addEventListener("input", setVol);
  // iPhones and iPads only take volume from the device's buttons, so the slider would do nothing there
  if ((() => { const t = new Audio(); t.volume = 0.5; return t.volume !== 0.5; })()) vol.closest(".cds__vol").hidden = true;
  const paint = () => {
    const d = audio.duration || 30, t = audio.currentTime || 0;
    timeEl.textContent = mmss(Math.max(0, d - t));
    playBtn.style.setProperty("--p", (t / d).toFixed(4));
  };
  const setPlaying = (on) => {
    playing = on;
    playBtn.setAttribute("aria-pressed", on);
    playBtn.setAttribute("aria-label", on ? "Pause fav track" : "Play fav track");
  };
  const sync = () => setPlaying(!audio.paused);
  audio.addEventListener("play", sync);
  addEventListener("clip:play", () => audio.pause());   // a video started in the Work folders
  audio.addEventListener("pause", sync);
  audio.addEventListener("timeupdate", paint);
  audio.addEventListener("loadedmetadata", paint);
  audio.addEventListener("ended", () => { audio.currentTime = 0; paint(); });
  playBtn.addEventListener("click", () => (audio.paused ? audio.play().catch(sync) : audio.pause()));
  function loadTrack(a) {
    audio.pause();
    setPlaying(false);   // changing src right after pause() makes the browser drop the "pause" event
    if (a.preview) { if (audio.src !== a.preview) audio.src = a.preview; audio.currentTime = 0; }
    else audio.removeAttribute("src");
    player.hidden = !a.preview;
    credit.hidden = !(a.preview && a.previewLink);
    if (a.previewLink) credit.href = a.previewLink;
    timeEl.textContent = "0:30";
    playBtn.style.setProperty("--p", 0);
    playBtn.setAttribute("aria-label", `Play ${a.track}`);
  }

  /* ---- colour blobs: the cover's strongest, most different colours ---- */
  const glow = $$("[data-cd-glow] i");
  const palettes = albums.map((a) => palette((a.glow || [a.bg, a.fg]).filter(Boolean).map(hexHsl)));   // until (or without) a cover
  function rgbHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), c = max - min, l = (max + min) / 2;
    const h = !c ? 0 : max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
    return [h * 60, c ? c / (1 - Math.abs(2 * l - 1)) : 0, l];
  }
  function hexHsl(hex) { const n = parseInt(hex.slice(1), 16); return rgbHsl(n >> 16, (n >> 8) & 255, n & 255); }
  // five blobs from 1-5 colours, kept pale on the light theme and deep on the dark one so the text stays readable
  function palette(cols) {
    if (!cols.length) return [];
    const mid = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    return glow.map((_, n) => {
      const [h, s, l] = cols[n % cols.length];
      const sat = s < 0.08 ? s : mid(s, 0.5, 0.9);
      const css = (L) => `hsl(${h.toFixed(0)} ${(sat * 100).toFixed(0)}% ${(L * 100).toFixed(0)}%)`;
      return [css(mid(l, 0.7, 0.82)), css(mid(l, 0.3, 0.42))];
    });
  }
  function coverColors(img) {
    const N = 48, c = document.createElement("canvas");
    c.width = c.height = N;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, N, N);
    const d = x.getImageData(0, 0, N, N).data, bins = Array.from({ length: 24 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
    for (let p = 0; p < d.length; p += 4) {
      const [r, g, b] = [d[p], d[p + 1], d[p + 2]], chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
      if (chroma < 0.06) continue;
      const bin = bins[Math.floor(rgbHsl(r, g, b)[0] / 15) % 24], w = chroma * chroma;   // vivid pixels count most
      bin.w += w; bin.r += r * w; bin.g += g * w; bin.b += b * w;
    }
    // take the strongest colour, then keep adding the one that is both strong and unlike those already taken
    const cands = bins.filter((b) => b.w).map((b) => ({ w: b.w, hsl: rgbHsl(b.r / b.w, b.g / b.w, b.b / b.w) })).sort((a, b) => b.w - a.w);
    const picked = [], gap = (a, b) => { const g = Math.abs(a[0] - b[0]); return Math.min(g, 360 - g); };
    while (picked.length < 4) {
      let best = null, score = 0;
      for (const c of cands) {
        const g = picked.length ? Math.min(...picked.map((p) => gap(p, c.hsl))) : 60;
        const s = g < 12 || c.w < cands[0].w * 0.02 ? 0 : Math.sqrt(c.w) * Math.min(g, 60);
        if (s > score) { score = s; best = c; }
      }
      if (!best) break;
      picked.push(best.hsl);
    }
    return picked;
  }
  const paintGlow = (i) => glow.forEach((el, n) => {
    const [light, dark] = palettes[i][n] || ["transparent", "transparent"];
    el.style.setProperty("--cl", light);
    el.style.setProperty("--cd", dark);
  });
  albums.forEach((a, i) => {
    if (!a.cover || a.glow) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try { const cols = coverColors(img); if (cols.length) palettes[i] = palette(cols); } catch { /* unreadable cover: keep bg/fg */ }
      if (i === active) paintGlow(i);
    };
    img.src = a.cover;
  });

  function setActive(i) {
    const changed = i !== active;
    active = i;
    discs.forEach((d, n) => d.classList.toggle("is-active", n === i));
    const a = albums[i];
    field("title").textContent = a.title;
    field("artist").textContent = a.artist;
    field("year").textContent = a.year;
    field("track").textContent = a.track;
    field("stars").textContent = "★".repeat(a.stars || 0) + "☆".repeat(5 - (a.stars || 0));
    field("take").textContent = `“${a.take}”`;
    field("take").classList.toggle("is-long", a.take.length > 90);   // long reviews get smaller type so they stay under the disc
    field("count").textContent = `${String(i + 1).padStart(2, "0")} / ${String(albums.length).padStart(2, "0")}`;
    if (changed) { loadTrack(a); paintGlow(i); }
    $("[data-cd-prev]").disabled = i === 0;
    $("[data-cd-next]").disabled = i === albums.length - 1;
    loop3();
    // the description slides up and fades in, line by line
    if (!reducedMotion())
      [field("title"), $(".cds__meta"), player, field("stars"), field("take")].forEach((el, k) =>
        el.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
          { duration: 560, delay: k * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
  }

  /* ---- spin: only the selected disc turns; others ease to a stop ---- */
  const angle = albums.map(() => Math.random() * 360);
  const speed = albums.map(() => 0);
  let spinRaf = 0, last = 0, visible = false;
  spins.forEach((s, i) => (s.style.transform = `rotate(${angle[i]}deg)`));
  function spinLoop(t) {
    const dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    const settled = !stage.classList.contains("is-moving");
    speed.forEach((v, i) => {
      const goal = i === active && settled && !holding && !reducedMotion() ? (playing ? 150 : 46) : 0;   // deg per second; faster while the song plays
      const nv = v + (goal - v) * Math.min(1, dt * (goal ? 1.6 : 3));
      speed[i] = Math.abs(nv) < 0.05 ? 0 : nv;
      if (speed[i]) {
        angle[i] = (angle[i] + speed[i] * dt) % 360;
        spins[i].style.transform = `rotate(${angle[i].toFixed(2)}deg)`;
      }
    });
    // ease the held disc toward where the hand is (or back to rest)
    let moving = false;
    for (const k in g) {
      const nv = g[k] + (gt[k] - g[k]) * Math.min(1, dt * (holding ? 14 : 7));
      if (Math.abs(nv - g[k]) > 0.01) moving = true;
      g[k] = Math.abs(gt[k] - nv) < 0.01 ? gt[k] : nv;
    }
    if (moving) layout();
    spinRaf = visible ? requestAnimationFrame(spinLoop) : 0;
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !spinRaf) { last = 0; spinRaf = requestAnimationFrame(spinLoop); }
  }).observe(stage);

  /* ---- input: drag, click, wheel, keys ---- */
  let dragging = false, holding = false, startX = 0, startY = 0, startPos = 0, moved = 0, lastX = 0, vel = 0;
  stage.addEventListener("pointerdown", (e) => {
    const disc = e.target.closest(".disc");
    stage.setPointerCapture(e.pointerId);
    startX = lastX = e.clientX; startY = e.clientY; moved = 0;
    // grab the selected disc: tilt it around in the light
    if (disc && +disc.dataset.i === active && Math.abs(target - pos) < 0.05) {
      holding = true;
      gt.z = size() * 0.05;
      stage.classList.add("is-holding");
      return;
    }
    dragging = true; startPos = pos; vel = 0; tween = null;
    stage.classList.add("is-dragging");
    kick();
  });
  stage.addEventListener("pointermove", (e) => {
    if (holding) {
      const D = size(), dx = e.clientX - startX, dy = e.clientY - startY;
      // only a little give: it nudges and tilts, it doesn't wander off
      gt.x = clamp(dx * 0.1, -D * 0.05, D * 0.05);
      gt.y = clamp(dy * 0.1, -D * 0.05, D * 0.05);
      gt.ry = clamp(dx * 0.08, -14, 14);
      gt.rx = clamp(-dy * 0.08, -14, 14);
      return;
    }
    if (!dragging) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    vel = e.clientX - lastX; lastX = e.clientX;
    pos = clamp(startPos - dx / spacing(), -0.4, albums.length - 0.6);
    target = pos;
  });
  const end = (e) => {
    if (holding) {
      holding = false;
      for (const k in gt) gt[k] = 0;               // spring back
      stage.classList.remove("is-holding");
      // on a touchscreen a clear sideways swipe still changes album
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (e.pointerType === "touch" && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) go(target - Math.sign(dx));
      return;
    }
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-dragging");
    if (moved < 6) {
      const hit = document.elementsFromPoint(e.clientX, e.clientY).map((n) => n.closest?.(".disc")).find(Boolean);
      if (hit) return go(+hit.dataset.i);
    }
    go(Math.round(pos - vel / 18), easeOut);
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);

  let wheelAcc = 0, wheelLock = 0;
  stage.addEventListener("wheel", (e) => {
    const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!dx) return;
    e.preventDefault();
    wheelAcc += dx;
    if (Math.abs(wheelAcc) > 60 && Date.now() > wheelLock) {
      go(target + Math.sign(wheelAcc));
      wheelAcc = 0; wheelLock = Date.now() + 260;
    }
  }, { passive: false });

  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(target + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(target - 1); }
  });
  $("[data-cd-prev]").addEventListener("click", () => go(target - 1));
  $("[data-cd-next]").addEventListener("click", () => go(target + 1));
  addEventListener("resize", layout);

  pos = target = 0;                 // open on the first album
  layout();
})();
