/* Shared helpers, hero, folders, footer, overlay */
(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.$ = $; window.$$ = $$; window.esc = esc;

  document.title = `${S.name} — ${S.role}`;
  $$("[data-site=name]").forEach((el) => (el.textContent = S.name));
  $$("[data-obj]").forEach((img) => (img.src = OBJ(img.dataset.obj)));
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* clock */
  const clock = $("[data-clock]");
  const tick = () => {
    clock.textContent = `${S.city} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: S.timeZone })}`;
  };
  tick(); setInterval(tick, 30_000);

  /* ---------- light / dark ----------
     The theme is chosen before the page draws (a small script in index.html's <head>).
     The switch flips it, remembers the choice, and the new look spreads out from the switch. */
  const root = document.documentElement, toggle = $("[data-theme-toggle]");
  const themeMeta = $('meta[name="theme-color"]');
  const paintTheme = () => {
    const dark = root.dataset.theme === "dark";
    toggle.setAttribute("aria-pressed", dark);
    toggle.title = dark ? "Light mode" : "Dark mode";
    toggle.setAttribute("aria-label", toggle.title);
    themeMeta && themeMeta.setAttribute("content", dark ? "#121211" : "#f6f5f1");
  };
  const setTheme = (t, remember) => {
    const apply = () => { root.dataset.theme = t; paintTheme(); };
    if (remember) try { localStorage.setItem("theme", t); } catch (_) {}
    if (!document.startViewTransition || reducedMotion()) return apply();
    const r = toggle.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" });
    });
  };
  paintTheme();
  toggle.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark", true));
  // no choice made yet? follow the device when it switches
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (_) {}
    if (!saved) setTheme(e.matches ? "dark" : "light", false);
  });

  /* ---------- intro collage (index.html): drag the objects around with a mouse ----------
     On touch screens the objects stay put so the page still scrolls. */
  const intro = $("[data-intro]");
  if (intro) {
    // phones get a taller crop: the rows are restacked in CSS (see .intro in style.css)
    const narrow = matchMedia("(max-width: 600px)");
    const crop = () => intro.setAttribute("viewBox", narrow.matches ? "24 22 524 498" : "0 0 736 459");
    crop(); narrow.addEventListener("change", crop);
    const toSvg = (e) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(intro.getScreenCTM().inverse());
      return { x: p.x, y: p.y };
    };
    $$(".io", intro).forEach((g) => {
      const m = g.getAttribute("transform").match(/translate\(([-\d.]+) ([-\d.]+)\)(.*)/);
      let x = +m[1], y = +m[2];
      const rest = m[3];
      const inner = $(".io__in", g);
      let start = null, lastX = 0, tilt = 0, raf = 0;
      const settle = () => {
        tilt *= 0.82;
        inner.style.setProperty("--tilt", `${tilt.toFixed(2)}deg`);
        raf = Math.abs(tilt) > 0.1 ? requestAnimationFrame(settle) : 0;
      };
      g.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch" || e.button !== 0) return;
        e.preventDefault();
        const p = toSvg(e);
        start = { px: p.x, py: p.y, x, y };
        lastX = p.x;
        g.setPointerCapture(e.pointerId);
        g.classList.add("is-held");
      });
      g.addEventListener("pointermove", (e) => {
        if (!start) return;
        const p = toSvg(e);
        x = start.x + p.x - start.px;
        y = start.y + p.y - start.py;
        g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})${rest}`);
        tilt = Math.max(-14, Math.min(14, tilt * 0.6 + (p.x - lastX) * 1.6));
        lastX = p.x;
        inner.style.setProperty("--tilt", `${tilt.toFixed(2)}deg`);
      });
      const drop = () => {
        if (!start) return;
        start = null;
        g.classList.remove("is-held");
        if (!raf) raf = requestAnimationFrame(settle);
      };
      g.addEventListener("pointerup", drop);
      g.addEventListener("pointercancel", drop);
    });
  }

  /* ---------- overlay ----------
     Overlay.open(node, { onClose, beforeClose })
     beforeClose may return a promise (e.g. an exit animation) before it hides. */
  const overlay = $("[data-overlay]");
  const body = $("[data-overlay-body]");
  let hooks = {}, closing = false;
  window.Overlay = {
    open(node, opts = {}) {
      hooks = typeof opts === "function" ? { onClose: opts } : opts;
      body.replaceChildren(node);
      overlay.classList.remove("is-leaving");
      overlay.hidden = false;
      document.body.style.overflow = "hidden";
      $("[data-overlay-close]").focus({ preventScroll: true });
    },
    async close() {
      if (overlay.hidden || closing) return;
      closing = true;
      overlay.classList.add("is-leaving");
      try { hooks.beforeClose && (await hooks.beforeClose()); } catch (_) {}
      overlay.hidden = true;
      overlay.classList.remove("is-leaving");
      document.body.style.overflow = "";
      body.replaceChildren();
      const cb = hooks.onClose;
      hooks = {}; closing = false;
      cb && cb();
    },
    get isOpen() { return !overlay.hidden; },
  };
  window.reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("[data-overlay-close]").addEventListener("click", () => Overlay.close());
  overlay.addEventListener("click", (e) => { if (e.target === overlay || e.target === body || e.target.hasAttribute("data-dismiss")) Overlay.close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") Overlay.close(); });

  /* ---------- (1) folders ---------- */
  $("[data-folders]").innerHTML = S.projects
    .map((p, n) => `
      <button class="folder" style="--c:${esc(p.tint)}" data-project="${n}" aria-label="Open ${esc(p.title)}">
        <div class="folder__art">
          <div class="folder__tab"></div>
          <div class="folder__back"></div>
          <div class="folder__paper folder__paper--b"></div>
          <div class="folder__paper folder__paper--a"></div>
          <div class="folder__front"></div>
        </div>
        <div class="folder__meta"><strong>${esc(p.title)}</strong><span class="mono">${[p.kind, p.year].filter(Boolean).map(esc).join("<br>")}</span></div>
      </button>`)
    .join("");

  $("[data-folders]").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-project]");
    if (btn && !btn.classList.contains("is-opening")) openProject(btn);
  });

  /* The page's flight between the sheet in the folder and its full size, driven by springs
     (sampled into keyframes so the browser plays it smoothly).
     - move: carries the page from the folder to the middle, rising in an arc on the way
     - grow: scales it up with a soft overshoot, so it lands with a little bounce */
  function spring(zeta, omega) {               // damped spring from 0 to 1, starting at rest
    const wd = omega * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
    return (t) => 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
  }
  function sheetPose(el, paper) {               // where the page must sit (and how small) to cover the sheet
    const pr = paper.getBoundingClientRect(), to = el.getBoundingClientRect();
    return {
      dx: pr.left + pr.width / 2 - (to.left + to.width / 2),
      dy: pr.top + pr.height / 2 - (to.top + to.height / 2),
      sx: pr.width / to.width, sy: pr.height / to.height,
    };
  }
  const poseCss = (p, k) => {                   // k: 0 = on the sheet, 1 = full size
    const { m, g, arc } = k;
    const lift = arc * Math.sin(Math.PI * Math.min(1, Math.max(0, m)));
    return `translate(${(p.dx * (1 - m)).toFixed(2)}px, ${(p.dy * (1 - m) - lift).toFixed(2)}px) ` +
           `rotate(${(-2.5 * (1 - g)).toFixed(3)}deg) ` +
           `scale(${(p.sx + (1 - p.sx) * g).toFixed(4)}, ${(p.sy + (1 - p.sy) * g).toFixed(4)})`;
  };
  const OUT = { move: spring(0.9, 8.5), grow: spring(0.66, 9), T: 1.2 };   // out of the folder: soft bounce
  const IN = { move: spring(1, 13), grow: spring(1, 14), T: 0.6 };          // back in: no bounce
  // keyframes from progress `from` ({m, g}, 1 = full size) towards 1 (out) or 0 (in)
  function flight(p, dir, from = { m: dir > 0 ? 0 : 1, g: dir > 0 ? 0 : 1 }) {
    const k = dir > 0 ? OUT : IN, arc = Math.min(60, innerHeight * 0.07);
    const frames = [], dt = 1 / 60;
    for (let t = 0; t <= k.T + 1e-9; t += dt) {
      const end = t + dt > k.T, a = end ? 1 : k.move(t), b = end ? 1 : k.grow(t);
      const goal = dir > 0 ? 1 : 0;
      const m = from.m + (goal - from.m) * a, g = from.g + (goal - from.g) * b;
      frames.push({ transform: poseCss(p, { m, g, arc }) });
    }
    return { frames, duration: k.T * 1000 };
  }

  const pointList = (points) => (points ? `<ul class="project__points">${points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "");

  const videoClip = (v) => {
    const w = v.w || 1920, h = v.h || 1080;
    return `
      <figure class="clip" style="--r:${(w / h).toFixed(4)}">
        <video src="${esc(v.src)}"${v.poster ? ` poster="${esc(v.poster)}"` : ""} width="${w}" height="${h}" controls playsinline preload="metadata" aria-label="${esc(v.title || "Video")}"></video>
        ${v.title || v.note ? `<figcaption><strong>${esc(v.title || "")}</strong>${v.note ? `<em>${esc(v.note)}</em>` : ""}</figcaption>` : ""}
      </figure>`;
  };
  // one thing plays at a time: starting a clip stops the other clips and the song preview
  document.addEventListener("play", (e) => {
    if (e.target.tagName !== "VIDEO") return;
    $$(".clip video").forEach((v) => v !== e.target && v.pause());
    dispatchEvent(new Event("clip:play"));
  }, true);

  function openProject(btn) {
    const p = S.projects[+btn.dataset.project];
    const paper = $(".folder__paper--a", btn);
    const el = document.createElement("article");
    el.className = `project is-folded${p.images ? " project--pics" : ""}`;
    el.innerHTML = `
      ${p.sections ? "" : `<p class="mono" style="color:var(--muted)">${[p.kind, p.year].filter(Boolean).map(esc).join(" · ")}</p>`}
      <h3>${esc(p.title)}</h3>
      ${p.text ? `<p>${esc(p.text)}</p>` : ""}
      ${p.tools ? `<ul class="project__tools mono">${p.tools.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      ${pointList(p.points)}
      ${(p.sections || []).map((s) => `
        <section class="project__section">
          <h4 class="mono">${esc(s.title)}</h4>
          ${s.items.map((it) => `
            <div class="job">
              <div class="job__head">
                <strong>${esc(it.name)}</strong>
                <em>${esc(it.role)}</em>
                <span class="mono">${esc(it.when)}<br>${esc(it.place)}</span>
              </div>
              ${pointList(it.points)}
            </div>`).join("")}
        </section>`).join("")}
      ${p.videos ? (p.videos.length ? `<div class="project__videos">${p.videos.map(videoClip).join("")}</div>` : `<p class="project__note">Clips coming soon.</p>`) : ""}
      ${p.note ? `<p class="project__note">${esc(p.note)}</p>` : ""}
      ${p.links ? `<div class="project__links">${p.links.map((l) => `<a class="pill" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>` : ""}
      ${p.images ? `<div class="project__imgs">${p.images.map((im) => `<img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${im.w}" height="${im.h}">`).join("")}</div>` : ""}`;
    // 1. the folder flap drops and the top sheet slides up out of it (CSS)
    btn.classList.add("is-opening");
    setTimeout(() => {
      // 2. the sheet leaps out in an arc, growing to full size and settling with a soft bounce
      Overlay.open(el, {
        onClose: () => btn.focus({ preventScroll: true }),
        beforeClose: () => tuckBack(el, paper, btn),
      });
      if (reducedMotion()) { el.classList.remove("is-folded"); return; }
      const { frames, duration } = flight(sheetPose(el, paper), 1);
      paper.style.visibility = "hidden";
      el.style.transformOrigin = "50% 50%";
      const anim = el.animate(frames, { duration, easing: "linear" });
      const timer = setTimeout(() => el.classList.remove("is-folded"), duration * 0.42);   // writing fades in as it lands
      el._open = { anim, timer };
    }, reducedMotion() ? 0 : 400);
  }

  // reverse: the page shrinks back down onto the sheet, then the sheet drops into the folder
  function tuckBack(el, paper, btn) {
    el.classList.add("is-folded");
    const done = () => {
      paper.style.visibility = "";
      requestAnimationFrame(() => btn.classList.remove("is-opening"));
    };
    // closed before it finished landing? start the trip back from wherever the page is right now
    let from;
    if (el._open) {
      const { anim, timer } = el._open;
      clearTimeout(timer);
      if (anim.playState === "running") {
        const t = (anim.currentTime || 0) / 1000;
        from = { m: OUT.move(t), g: OUT.grow(t) };
      }
      anim.cancel();
      el._open = null;
    }
    if (reducedMotion()) return done();
    el.style.transformOrigin = "50% 50%";
    const { frames, duration } = flight(sheetPose(el, paper), -1, from);   // measured with no animation applied
    return el.animate(frames, { duration, delay: from ? 0 : 80, easing: "linear", fill: "both" }).finished.then(done);
  }

  /* credit the placeholder emoji only while some are still in use */
  addEventListener("DOMContentLoaded", () => { $("[data-credit]").hidden = !OBJ.placeholders; });

  /* ---------- footer: floating objects you can pick up and move (kept inside the footer) ---------- */
  $$(".footer__float").forEach((el) => {
    const foot = el.closest(".footer");
    let dx = 0, dy = 0, start = null, lastX = 0, tilt = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      start = { x: e.clientX, y: e.clientY, dx, dy };
      lastX = e.clientX; tilt = 0;
      el.setPointerCapture(e.pointerId);
      el.classList.remove("is-settling");
      el.classList.add("is-held");
    });
    el.addEventListener("pointermove", (e) => {
      if (!start) return;
      // keep it inside the footer
      const f = foot.getBoundingClientRect(), r = el.getBoundingClientRect();
      const baseL = r.left - dx, baseT = r.top - dy;
      dx = Math.min(f.right - r.width - baseL, Math.max(f.left - baseL, start.dx + e.clientX - start.x));
      dy = Math.min(f.bottom - r.height - baseT, Math.max(f.top + 16 - baseT, start.dy + e.clientY - start.y));
      el.style.setProperty("--dx", `${dx}px`);
      el.style.setProperty("--dy", `${dy}px`);
      tilt = Math.max(-18, Math.min(18, tilt * 0.6 + (e.clientX - lastX) * 1.2));
      lastX = e.clientX;
      el.style.setProperty("--tilt", `${tilt.toFixed(1)}deg`);
    });
    const drop = () => {
      if (!start) return;
      start = null;
      el.classList.remove("is-held");
      el.classList.add("is-settling");
      el.style.setProperty("--tilt", "0deg");
      setTimeout(() => el.classList.remove("is-settling"), 400);
    };
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);
  });

  /* ---------- footer list ---------- */
  // long addresses may only wrap after a slash or before an @, never inside a hyphenated name
  const wrapAt = (v) => (v.match(/@?[^/@]+\/?|[/@]/g) || []).map((p) => `<span class="nb">${esc(p)}</span>`).join("<wbr>");
  $("[data-links]").innerHTML = S.links
    .map((l) => `<li><a href="${esc(l.href)}" ${/^https?:/.test(l.href) ? 'target="_blank" rel="noopener"' : ""}><span class="big">${esc(l.label)}</span><span class="mono">${wrapAt(l.value)}</span></a></li>`)
    .join("");
})();
