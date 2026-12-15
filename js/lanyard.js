/* Photo ID card.
   Wide screens: it hangs on a lanyard beside the intro. The strap and card are simulated (gravity, momentum,
   a slightly stretchy strap), so it drops in, swings, and springs back when pulled and let go.
   Phones and medium screens: it peeks in from the right. Tap to bring it in, tap to flip, scroll to send it home. */
(() => {
  const S = window.SITE, hero = $(".hero"), card = $("[data-idcard]");
  const spin = $(".idcard__spin", card), front = $(".idcard__front", card), back = $(".idcard__back", card);
  const hang = $("[data-lanyard]"), peek = $("[data-idpeek]");
  const wide = matchMedia("(min-width: 1101px)"), phone = matchMedia("(max-width: 600px)");
  const low = matchMedia("(max-width: 900px)");          // "Collecting Objects" has a row to itself: the card waits beside it
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- what's on the card (from data.js) ---------- */
  const link = S.links.find((l) => l.label === "LinkedIn");
  $$("[data-id-name]", card).forEach((el) => (el.textContent = S.name));
  $$("[data-id-link]", card).forEach((el) => { el.href = link.href; });
  $("[data-id-url]", card).textContent = link.value.replace(/^.*\/in\//, "/in/");
  const photo = $("[data-id-photo]", card);
  if (S.headshot) photo.innerHTML = `<img src="${esc(S.headshot)}" alt="${esc(S.name)}" draggable="false">`;
  else photo.textContent = S.name.split(/[\s-]+/).map((w) => w[0]).join("");   // initials until there's a photo

  /* ---------- turning the card over ---------- */
  let flipped = false, turn = 0, turnV = 0, sway = 0;    // turn: 0 front, 180 back (springs towards it)
  function setFlip(on) {
    flipped = on;
    front.inert = on; back.inert = !on;                  // the hidden side can't be clicked or tabbed to
    wake();
  }
  function turnStep(dt) {
    const goal = flipped ? 180 : 0;
    if (reducedMotion()) { turn = goal; turnV = 0; return; }
    turnV += ((goal - turn) * 120 - turnV * 15) * dt;
    turn += turnV * dt;
  }

  /* ==========================================================================
     Lanyard (wide screens)
     ========================================================================== */
  const N = 14;                                          // strap pieces
  const G = 2600, STEP = 1 / 120, ROUNDS = 14;           // gravity (px/s²), time step, solver passes
  const GIVE = 1.2e-4;                                     // how stretchy the strap is
  const SAG = 42, TUG = 290;                             // px the card's weight stretches it, and the most a hard pull can add
  const W_STRAP = 1, W_CLIP = 0.5, W_CARD = 0.12;        // 1 / weight: the card is much heavier than the strap
  const strapA = $("[data-strap-a]"), strapB = $("[data-strap-b]"), strapText = $("[data-strap-text]");
  let pts = [], seg = 0, len = 0, arm = 0, ax = 0, ay = -16, held = null, dropped = false;
  const P = () => pts[N], Q = () => pts[N + 1];          // where the clip meets the strap, and the card's centre of weight

  function measure() {
    const h = hero.getBoundingClientRect(), i = $("[data-intro]").getBoundingClientRect();
    const free = i.left - h.left + i.width * 0.9;        // the collage's drawing ends at about 90% of its width
    const x = (free + h.width) / 2;
    const H = card.offsetHeight;
    len = clamp(innerHeight * 0.48 - H * 0.5 - SAG, 100, 400);  // the card hangs around the middle of the first screen (its weight stretches the strap by SAG)
    seg = len / N;
    arm = H * 0.55;                                      // (H includes the clip)
    const dx = x - ax;
    ax = x;
    pts.forEach((p) => { p.x += dx; p.px += dx; });
  }
  const pt = (x, y, w) => ({ x, y, px: x, py: y, w });
  function rest() {                                      // hanging still
    pts = Array.from({ length: N + 1 }, (_, i) => pt(ax, ay + seg * i, i ? (i === N ? W_CLIP : W_STRAP) : 0));
    pts.push(pt(ax, ay + len + arm, W_CARD));
  }
  function bundle() {                                    // gathered up above the page, ready to fall
    const top = -card.offsetHeight - 40;
    pts = Array.from({ length: N + 1 }, (_, i) => pt(ax + (i % 2 ? 7 : -7) * (i && i < N), i === N ? top : ay - (i * 3), i ? (i === N ? W_CLIP : W_STRAP) : 0));
    pts.push(pt(ax + arm * 0.1, top + arm * 0.995, W_CARD));
    pts.slice(N).forEach((p) => { p.px = p.x - 130 * STEP; });   // a little sideways push, so it lands swinging
  }

  function step(dt) {
    const air = Math.exp(-1.15 * dt);
    for (const p of pts) {
      if (!p.w) continue;
      const vx = (p.x - p.px) * air, vy = (p.y - p.py) * air;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + G * dt * dt;
    }
    const lam = new Float64Array(N), soft = GIVE / (dt * dt);
    for (let r = 0; r < ROUNDS; r++) {
      if (held) pull();
      for (let i = N - 1; i >= 0; i--) {                 // strap: pulls back when stretched, goes slack when not
        const a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6;
        const over = d - seg;
        if (over <= 0 && lam[i] >= 0) continue;
        let dl = (-over - soft * lam[i]) / (a.w + b.w + soft);
        if (lam[i] + dl > 0) dl = -lam[i];
        lam[i] += dl;
        const nx = (dx / d) * dl, ny = (dy / d) * dl;
        a.x -= nx * a.w; a.y -= ny * a.w; b.x += nx * b.w; b.y += ny * b.w;
      }
      const a = P(), b = Q(), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6;
      const c = (d - arm) / d / (a.w + b.w);             // card: stiff
      a.x += dx * c * a.w; a.y += dy * c * a.w; b.x -= dx * c * b.w; b.y -= dy * c * b.w;
    }
    // the strap soaks up some of the bounce, and the card's own wobble fades
    const a = P(), b = Q(), tx = a.x - ax, ty = a.y - ay, t = Math.hypot(tx, ty) || 1;
    if (t > len * 0.99) {
      const v = (((b.x - b.px) * tx + (b.y - b.py) * ty) / t) * (1 - Math.exp(-1.1 * dt));
      for (const p of [a, b]) { p.px += (tx / t) * v; p.py += (ty / t) * v; }
    }
    const ux = (b.x - a.x) / arm, uy = (b.y - a.y) / arm;
    const wob = ((a.x - a.px - b.x + b.px) * -uy + (a.y - a.py - b.y + b.py) * ux) * (1 - Math.exp(-5 * dt));
    a.px += -uy * wob; a.py += ux * wob;
    for (const p of pts) {                               // nothing moves absurdly fast
      const vx = p.x - p.px, vy = p.y - p.py, v = Math.hypot(vx, vy), max = 2100 * dt;
      if (v > max) { p.px = p.x - (vx / v) * max; p.py = p.y - (vy / v) * max; }
    }
  }

  // while held: bring the grabbed spot of the card to the pointer (the strap resists once it's taut)
  function pull() {
    const a = P(), b = Q();
    const ux = (b.x - a.x) / arm, uy = (b.y - a.y) / arm;
    let tx = held.x, ty = held.y;
    const reach = held.node ? (len + SAG) * (held.node / N) : len + SAG + Math.max(0, held.u) * arm, rx = tx - ax, ry = ty - ay, d = Math.hypot(rx, ry) || 1;
    if (d > reach) {
      const over = d - reach, r = reach + TUG * (held.node ? 0.35 + (0.65 * held.node) / N : 1) * (1 - Math.exp(-over / 330));
      tx = ax + (rx / d) * r; ty = ay + (ry / d) * r;
    }
    if (held.node) {                                     // holding the strap itself
      const p = pts[held.node];
      p.x += (tx - p.x) * 0.9; p.y += (ty - p.y) * 0.9;
      return;
    }
    tx += uy * held.v; ty -= ux * held.v;                // grabbed off-centre
    const k = held.u, gx = a.x + (b.x - a.x) * k, gy = a.y + (b.y - a.y) * k;
    const s = 0.9 / ((1 - k) * (1 - k) * a.w + k * k * b.w);
    a.x += (tx - gx) * (1 - k) * a.w * s; a.y += (ty - gy) * (1 - k) * a.w * s;
    b.x += (tx - gx) * k * b.w * s; b.y += (ty - gy) * k * b.w * s;
  }

  // strap drawn as two bands that start apart and meet at the clip, like a real lanyard
  function band(side) {
    const at = pts.slice(0, N + 1).map((p, i) => {
      const n = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)];
      const dx = n.x - o.x, dy = n.y - o.y, d = Math.hypot(dx, dy) || 1, off = side * 20 * Math.pow(1 - i / N, 1.15);
      return [p.x + (dy / d) * off, p.y - (dx / d) * off];
    });
    let path = `M${at[0][0].toFixed(1)} ${at[0][1].toFixed(1)}`;
    for (let i = 1; i < N; i++) {
      const [x, y] = at[i], [x2, y2] = at[i + 1];
      path += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + x2) / 2).toFixed(1)} ${((y + y2) / 2).toFixed(1)}`;
    }
    return `${path}L${at[N][0].toFixed(1)} ${at[N][1].toFixed(1)}`;
  }
  function drawHang() {
    const a = P(), b = Q();
    const angle = Math.atan2(-(b.x - a.x), b.y - a.y);
    const vx = (b.x - b.px) / STEP;
    const want = reducedMotion() ? 0 : clamp(vx * 0.022, -28, 28);
    sway += (want - sway) * 0.12;                        // turns a little into its swing
    card.style.transform = `translate(${a.x.toFixed(2)}px, ${a.y.toFixed(2)}px) translateX(-50%) rotate(${angle.toFixed(4)}rad)`;
    spin.style.transform = `rotateY(${(turn + sway).toFixed(2)}deg)`;
    const front = band(-1);
    const taut = Math.hypot(a.x - ax, a.y - ay) / (len + SAG);   // pulled long, the strap gets thinner
    strapA.ownerSVGElement.style.setProperty("--band", `${(15 / Math.sqrt(clamp(taut, 1, 2.2))).toFixed(2)}px`);
    strapA.setAttribute("d", front);
    strapB.setAttribute("d", band(1));
    strapText.setAttribute("d", front);
  }

  /* ---------- grab, throw, click ---------- */
  let press = null, justDragged = false;
  const local = (e) => { const r = hang.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  card.addEventListener("pointerdown", (e) => {
    justDragged = false;
    if (mode !== "hang" || e.button !== 0 || !dropped) return;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  [strapA, strapB].forEach((s) => s.addEventListener("pointerdown", (e) => {   // the strap can be tugged too
    if (e.button !== 0 || !dropped) return;
    e.preventDefault();
    const m = local(e);
    let node = 1;
    for (let i = 2; i < N; i++) if (Math.hypot(pts[i].x - m.x, pts[i].y - m.y) < Math.hypot(pts[node].x - m.x, pts[node].y - m.y)) node = i;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, node };
  }));
  addEventListener("pointermove", (e) => {
    if (!press || e.pointerId !== press.id) return;
    const m = local(e);
    if (!held && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 4) {
      const a = P(), b = Q(), ux = (b.x - a.x) / arm, uy = (b.y - a.y) / arm, gx = m.x - a.x, gy = m.y - a.y;
      held = { u: clamp((gx * ux + gy * uy) / arm, 0.05, 1.7), v: -gx * uy + gy * ux };
      held.v = -held.v;
      held.node = press.node || 0;
      card.classList.add("is-held");
      document.documentElement.classList.add("is-grabbing");
    }
    if (held) { held.x = m.x; held.y = m.y; wake(); }
  });
  const letGo = (e) => {
    if (!press || e.pointerId !== press.id) return;
    press = null;
    if (!held) return;
    held = null; justDragged = true;
    setTimeout(() => (justDragged = false), 60);         // only swallows the click that ends this drag
    card.classList.remove("is-held");
    document.documentElement.classList.remove("is-grabbing");
    wake();
  };
  addEventListener("pointerup", letGo);
  addEventListener("pointercancel", letGo);

  /* ==========================================================================
     Peeking card (phones and medium screens)
     ========================================================================== */
  const now = { x: 0, y: 0, r: 0, k: 1 }, vel = { x: 0, y: 0, r: 0, k: 0 };
  let goal = { ...now }, open = false, openY = 0;
  const show = () => (phone.matches ? 50 : 74);          // px of the card that show while it waits at the edge
  function peekPose() {
    const k = phone.matches ? 0.56 : 0.62;
    return { x: (card.offsetWidth * k) / 2 - show(), y: 0, r: -11, k };
  }
  function openPose() {                                  // the middle of the screen, as seen from its waiting place
    const r = peek.getBoundingClientRect(), w = document.documentElement.clientWidth;
    const k = Math.min(1, (w * 0.8) / card.offsetWidth, ((innerHeight - 150) * 0.95) / card.offsetHeight);
    return { x: w / 2 - r.left, y: (innerHeight + 50) / 2 - r.top, r: 0, k };
  }
  function bringIn() {
    open = true; openY = scrollY; goal = openPose();
    card.classList.add("is-open");
    wake();
  }
  function sendHome() {
    if (!open) return;
    open = false; goal = peekPose();
    card.classList.remove("is-open");
    setFlip(false);
  }
  function peekStep(dt) {
    for (const key in now) {
      if (reducedMotion()) { now[key] = goal[key]; vel[key] = 0; continue; }
      vel[key] += ((goal[key] - now[key]) * 130 - vel[key] * 17) * dt;
      now[key] += vel[key] * dt;
    }
  }
  function drawPeek() {
    const lean = reducedMotion() ? 0 : clamp(vel.x * 0.02, -24, 24);
    card.style.transform = `translate(${now.x.toFixed(2)}px, ${now.y.toFixed(2)}px) translate(-50%, -50%) rotate(${now.r.toFixed(2)}deg) scale(${now.k.toFixed(4)})`;
    spin.style.transform = `rotateY(${(turn + lean).toFixed(2)}deg)`;
  }
  addEventListener("scroll", () => { if (open && Math.abs(scrollY - openY) > 14) sendHome(); }, { passive: true });
  addEventListener("pointerdown", (e) => { if (open && !card.contains(e.target)) sendHome(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") sendHome(); });

  // one click handler for both: waiting card → bring it in; otherwise turn it over (links still work as links)
  card.addEventListener("click", (e) => {
    if (justDragged) { e.preventDefault(); justDragged = false; return; }
    if (mode === "peek" && !open) { e.preventDefault(); bringIn(); return; }
    if (e.target.closest("a")) return;
    setFlip(!flipped);
  });

  /* ==========================================================================
     Running it: only while something is moving and on screen
     ========================================================================== */
  let mode = "", raf = 0, last = 0, spare = 0, calm = 0, seen = false;
  function wake() { calm = 0; if (!raf && seen) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(t) {
    const dt = Math.min(0.04, (t - (last || t - 8)) / 1000);
    last = t; spare += dt;
    let moving = 0;
    while (spare >= STEP) {
      spare -= STEP;
      turnStep(STEP);
      if (mode === "hang" && dropped) step(STEP);
      else if (mode === "peek") peekStep(STEP);
    }
    if (mode === "hang") {
      if (dropped) { drawHang(); for (const p of pts) moving = Math.max(moving, Math.hypot(p.x - p.px, p.y - p.py) / STEP); }
      // gravity alone shows up as about 22px/s on a still strap
      moving = Math.max(0, moving - 24) + Math.abs(sway) * 4;
      if (dropped) moving += Math.abs(Q().x - ax) * 2;   // at the end of a swing it's still for a moment, but not done
    } else {
      drawPeek();
      moving = Math.abs(vel.x) + Math.abs(vel.y) + Math.abs(vel.k) * 100 + Math.hypot(goal.x - now.x, goal.y - now.y);
    }
    moving += Math.abs(turnV) + Math.abs((flipped ? 180 : 0) - turn);
    calm = moving < 1.5 && !held ? calm + 1 : 0;
    raf = calm > 45 || !seen ? 0 : requestAnimationFrame(frame);
  }

  const objects = $(".objects");
  function setMode() {
    const next = wide.matches ? "hang" : "peek";
    const home = low.matches ? objects : hero;           // beside "Collecting Objects", or up by "Hi!" on wider ones
    if (peek.parentElement !== home) { home.prepend(peek); if (mode === "peek") { sendHome(); goal = peekPose(); } }
    if (next !== mode) {
      mode = next; press = held = null; open = false;
      card.classList.remove("is-open", "is-held");
      card.classList.toggle("is-peek", mode === "peek");
      (mode === "hang" ? hang : peek).appendChild(card);
      hang.hidden = mode !== "hang"; peek.hidden = mode !== "peek";
      flipped = false; turn = turnV = sway = 0;
      setFlip(false);
      if (mode === "hang") { measure(); rest(); drawHang(); if (!dropped) card.style.visibility = strapA.ownerSVGElement.style.visibility = "hidden"; }
      else { card.style.visibility = ""; goal = peekPose(); Object.assign(now, goal, { x: goal.x + show() + 40 }); drawPeek(); }
    } else if (mode === "hang") { measure(); drawHang(); }
    else goal = open ? openPose() : peekPose();
    wake();
  }
  function drop() {                                      // the entrance
    if (dropped || mode !== "hang") return;
    dropped = true;
    measure();
    reducedMotion() ? rest() : bundle();
    card.style.visibility = strapA.ownerSVGElement.style.visibility = "";
    drawHang(); wake();
  }

  let lastW = innerWidth;
  addEventListener("resize", () => {
    if (mode === "peek" && innerWidth === lastW && wide.matches === false) return;   // phone address bar sliding away
    lastW = innerWidth; setMode(); drop();
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else sendHome(); }).observe(hero);
  setMode();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => { setMode(); drop(); }, reducedMotion() ? 0 : 900));
})();
