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
    clock.textContent = `${S.city} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  };
  tick(); setInterval(tick, 30_000);

  /* ---------- intro collage (index.html): drag the objects around with a mouse ----------
     On touch screens the objects stay put so the page still scrolls. */
  const intro = $("[data-intro]");
  if (intro) {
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
  const faces = {
    happy: `<svg viewBox="0 0 60 40"><circle cx="18" cy="12" r="5" fill="#fff"/><circle cx="42" cy="12" r="5" fill="#fff"/><circle cx="19" cy="13" r="3" fill="#111"/><circle cx="43" cy="13" r="3" fill="#111"/><path d="M20 28 q10 9 20 0" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
    sleepy: `<svg viewBox="0 0 60 40"><path d="M10 14 h14 M36 14 h14" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M14 15 q3 3 7 0 M40 15 q3 3 7 0" stroke="#111" stroke-width="2" fill="none"/><path d="M24 30 h12" stroke="#111" stroke-width="3" stroke-linecap="round"/></svg>`,
  };
  $("[data-folders]").innerHTML = S.projects
    .map((p, n) => `
      <button class="folder skin-${p.skin}" data-project="${n}" aria-label="Open ${esc(p.title)}">
        <div class="folder__art">
          <div class="folder__tab"></div>
          <div class="folder__back"></div>
          <div class="folder__paper folder__paper--a"></div>
          <div class="folder__paper folder__paper--b"></div>
          <div class="folder__front">${p.face ? `<div class="folder__face">${faces[p.face]}</div>` : ""}</div>
        </div>
        <div class="folder__meta"><strong>${esc(p.title)}</strong><span class="mono">${esc(p.kind)}<br>${esc(p.year)}</span></div>
      </button>`)
    .join("");

  $("[data-folders]").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-project]");
    if (btn && !btn.classList.contains("is-opening")) openProject(btn);
  });

  // transform that puts the page (transform-origin top-left) exactly over the sheet in the folder
  function onSheet(el, paper, lift = 0, grow = 1, turn = 0) {
    const pr = paper.getBoundingClientRect(), to = el.getBoundingClientRect();
    const w = pr.width * grow, h = pr.height * grow;
    const x = pr.left - (w - pr.width) / 2, y = pr.top - (h - pr.height) / 2 - lift;
    return `translate(${x - to.left}px, ${y - to.top}px) rotate(${turn}deg) scale(${w / to.width}, ${h / to.height})`;
  }

  function openProject(btn) {
    const p = S.projects[+btn.dataset.project];
    const paper = $(".folder__paper--a", btn);
    const el = document.createElement("article");
    el.className = "project is-folded";
    el.innerHTML = `
      <p class="mono" style="color:var(--muted)">${esc(p.kind)} · ${esc(p.year)}</p>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.text)}</p>
      <div class="project__imgs">${(p.images || []).map((src) => `<img src="${esc(src)}" alt="" loading="lazy">`).join("")}</div>`;

    // 1. the folder flap drops and the top sheet rises out of it
    btn.classList.add("is-opening");
    setTimeout(() => {
      // 2. the sheet jumps out of the folder and grows to full size
      Overlay.open(el, {
        onClose: () => btn.focus({ preventScroll: true }),
        beforeClose: () => tuckBack(el, paper, btn),
      });
      const from = onSheet(el, paper), hop = onSheet(el, paper, paper.offsetHeight * 0.35, 1.12, -3);
      paper.style.visibility = "hidden";
      el.animate(
        [
          { transform: from, borderRadius: "3px", easing: "cubic-bezier(.2,.7,.4,1)" },
          { transform: hop, borderRadius: "3px", offset: 0.3, easing: "cubic-bezier(.3,1.35,.5,1)" },
          { transform: "none" },
        ],
        { duration: reducedMotion() ? 1 : 820 }
      ).finished.then(() => el.classList.remove("is-folded"));
    }, reducedMotion() ? 0 : 420);
  }

  // reverse: the page shrinks, hops back over the folder and drops into it
  function tuckBack(el, paper, btn) {
    el.classList.add("is-folded");
    const done = () => {
      paper.style.visibility = "";
      requestAnimationFrame(() => btn.classList.remove("is-opening"));
    };
    if (reducedMotion()) return done();
    return el.animate(
      [
        { transform: "none", easing: "cubic-bezier(.5,0,.6,1)" },
        { transform: onSheet(el, paper, paper.offsetHeight * 0.35, 1.12, -3), borderRadius: "3px", offset: 0.65, easing: "cubic-bezier(.5,0,.8,.6)" },
        { transform: onSheet(el, paper), borderRadius: "3px" },
      ],
      { duration: 620, delay: 100, fill: "forwards" }
    ).finished.then(done);
  }

  /* credit the placeholder emoji only while some are still in use */
  addEventListener("DOMContentLoaded", () => { $("[data-credit]").hidden = !OBJ.placeholders; });

  /* ---------- footer list ---------- */
  $("[data-links]").innerHTML = S.links
    .map((l) => `<li><a href="${esc(l.href)}" ${/^https?:/.test(l.href) ? 'target="_blank" rel="noopener"' : ""}><span class="big">${esc(l.label)}</span><span class="mono">${esc(l.value)}</span></a></li>`)
    .join("");
})();
