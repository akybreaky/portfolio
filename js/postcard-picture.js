/* Draws a postcard (front on top, writing side below) as one small JPEG, so it can be kept.
   Same layout as the card on the page, measured on its 820px-wide size, always landscape.
   JPEG because every browser can make one (iPhones can't make WebP). */
window.postcardPicture = async (c) => {
  const W = 820, H = 547, GAP = 22, EDGE = 22, SCALE = 1.3, LINE = 44;
  const load = (src) => new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => no(new Error("picture didn't load"));
    im.src = src;
  });
  const hand = (px) => `${px}px "${c.font.name}", cursive`;
  const mono = (px) => `${px}px "JetBrains Mono", monospace`;
  const [front, blank, photo] = await Promise.all([
    load(`img/fronts/${c.front}.webp`), load("img/objects/stamp.webp"), c.photo ? load(c.photo) : null,
    document.fonts.load(hand(30), c.message + c.name + c.email + c.to), document.fonts.load(mono(10), "SENT"),
  ]);

  const cv = document.createElement("canvas");
  cv.width = Math.round((W + EDGE * 2) * SCALE);
  cv.height = Math.round((H * 2 + GAP + EDGE * 2) * SCALE);
  const x = cv.getContext("2d");
  x.scale(SCALE, SCALE);
  x.fillStyle = "#efede6";
  x.fillRect(0, 0, cv.width, cv.height);

  const cover = (im, l, t, w, h) => {              // fill a box, cropping what sticks out
    const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k;
    x.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, l, t, w, h);
  };
  const rule = (l, t, w, color) => { x.fillStyle = color; x.fillRect(l, t, w, 1); };

  // front
  x.translate(EDGE, EDGE);
  cover(front, 0, 0, W, H);

  // writing side
  x.translate(0, H + GAP);
  x.fillStyle = "#fdfbf5";
  x.fillRect(0, 0, W, H);
  const pad = W * 0.044, gap = W * 0.032, cols = W - pad * 2 - gap * 2 - 1;
  const msgW = cols * 0.59, addrL = pad + msgW + gap * 2 + 1, right = W - pad, bottom = H - pad;
  x.fillStyle = "rgba(0,0,0,.22)";
  x.fillRect(pad + msgW + gap, pad + W * 0.02, 1, H - pad * 2 - W * 0.04);

  // message: wrapped like the card, written smaller only if it would run out of lines
  const rows = Math.floor((H - pad * 2) / LINE), room = msgW - W * 0.024;
  const wrap = () => c.message.split("\n").flatMap((para) => {
    const out = [];
    let row = "";
    for (let word of para.split(/(?<=\s)/)) {
      if (row && x.measureText((row + word).trimEnd()).width > room) { out.push(row); row = ""; }
      while (x.measureText(word.trimEnd()).width > room) {        // one very long word: cut it
        let n = word.length - 1;
        while (n > 1 && x.measureText(word.slice(0, n)).width > room) n--;
        out.push(word.slice(0, n)); word = word.slice(n);
      }
      row += word;
    }
    return [...out, row];
  });
  let size = 30 * c.font.scale * c.shrink, lines;
  for (;;) {
    x.font = hand(size);
    lines = wrap();
    if (lines.length <= rows || size < 9) break;
    size *= 0.95;
  }
  for (let i = 0; i < rows; i++) rule(pad, pad + LINE * (i + 1) - 1, msgW, "rgba(31,59,255,.16)");
  x.fillStyle = c.ink;
  lines.slice(0, rows).forEach((l, i) => x.fillText(l, pad, pad + LINE * (i + 1) - 5.4));

  // address lines
  const step = LINE + W * 0.012;
  [["To", c.to], ["From", c.name], ["Reply to", c.email], null].forEach((row, i) => {
    const base = bottom - step * (3 - i);
    rule(addrL, base - 1, right - addrL, "rgba(0,0,0,.28)");
    if (!row) return;
    x.fillStyle = "#77766f";
    x.font = mono(9.8);
    const label = row[0].toUpperCase(), l = addrL + x.measureText(label).width + 10;
    x.fillText(label, addrL, base - 11);
    x.fillStyle = c.ink;
    let s = 27.6 * c.font.scale;
    x.font = hand(s);
    const w = x.measureText(row[1]).width;
    if (w > right - l) x.font = hand((s *= (right - l) / w));      // long emails shrink instead of being cut off
    x.fillText(row[1], l, base - 6.3);
  });

  // stamp
  const sw = W * 0.14, sh = (sw * 460) / 319, inset = sw * 0.13;
  x.save();
  x.translate(right - sw / 2, pad + sh / 2);
  x.rotate((3 * Math.PI) / 180);
  x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 3; x.shadowOffsetY = 1.5;
  x.drawImage(blank, -sw / 2, -sh / 2, sw, sh);
  x.shadowColor = "transparent";
  if (photo) {
    cover(photo, -sw / 2 + inset, -sh / 2 + inset, sw - inset * 2, sh - inset * 2);
    x.fillStyle = "#fff"; x.font = mono(12);
    x.fillText("0.55", -sw / 2 + inset + 6, -sh / 2 + inset + 17);
  }
  x.restore();

  // postmark
  const k = (W * 0.25) / 160;
  x.save();
  x.translate(right - W * 0.07 - W * 0.125, pad + W * 0.03 + 50 * k);
  x.rotate((-10 * Math.PI) / 180);
  x.scale(k, k);
  x.translate(-80, -50);
  x.globalCompositeOperation = "multiply";
  x.strokeStyle = x.fillStyle = "rgba(25,25,40,.72)";
  const ring = (r, w) => { x.lineWidth = w; x.beginPath(); x.arc(58, 50, r, 0, Math.PI * 2); x.stroke(); };
  ring(34, 2.5); ring(24, 1.5);
  x.lineWidth = 2.5;
  for (const y of [34, 46, 58, 70]) {
    x.beginPath(); x.moveTo(96, y);
    for (let n = 0; n < 4; n++) x.quadraticCurveTo(104 + n * 16, y + (n % 2 ? 6 : -6), 112 + n * 16, y);
    x.stroke();
  }
  x.textAlign = "center";
  x.font = mono(7);
  const around = "SENT WITH LOVE · AIR MAIL · ";
  [...around].forEach((ch, n) => {
    x.save();
    x.translate(58, 50);
    x.rotate(((n + 0.5) / around.length) * Math.PI * 2 - Math.PI / 2);
    x.fillText(ch, 0, -26.6);
    x.restore();
  });
  x.font = mono(8);
  x.fillText(c.date, 58, 53);
  x.restore();

  return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", 0.8));
};
