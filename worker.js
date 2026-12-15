/* Runs on Cloudflare, only for the addresses listed under run_worker_first in wrangler.jsonc:
   /videos/*      sends videos in parts
   /postcards     emails a postcard, with its picture attached */
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/postcards" || pathname.startsWith("/postcards/")) return postcards(request, env, pathname);
    return video(request, env);
  },
};

/* ---------- postcards ----------
   POST /postcards  (a form)  checks the visitor isn't a robot, then emails the postcard -> { sent: true }
   POST /postcards  (a JPEG)  backup, for when that email can't be sent: keeps the picture -> { url }
   GET  /postcards/<id>.jpg   a kept picture. The id can't be guessed: only whoever has the link can see it.
   Needs the secret TURNSTILE_SECRET (Cloudflare > portfolio > Settings > Variables and Secrets). */
const MAX_BYTES = 400 * 1024, PER_DAY = 50;   // limits, so nobody can flood the inbox or the storage
const FROM = "postcard@ankhiemle.com", TO = "ankhiemle02@gmail.com";   // TO has to be a verified address in Email Routing
const say = (status, error) => Response.json({ error }, { status });

async function postcards(request, env, pathname) {
  const store = env.POSTCARDS;
  if (!store) return say(503, "no storage");

  const id = /^\/postcards\/([0-9a-f-]{36})\.jpg$/.exec(pathname)?.[1];
  if (id && (request.method === "GET" || request.method === "HEAD")) {
    const picture = await store.get(`card:${id}`, "stream");
    if (!picture) return say(404, "no such postcard");
    return new Response(picture, { headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": 'inline; filename="postcard.jpg"',
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    } });
  }
  if (pathname !== "/postcards" || request.method !== "POST") return say(404, "nothing here");

  const { origin } = new URL(request.url);
  if (request.headers.get("Origin") !== origin) return say(403, "only from the website");
  if ((+request.headers.get("Content-Length") || Infinity) > MAX_BYTES) return say(413, "too big");
  if ((request.headers.get("Content-Type") || "").startsWith("multipart/form-data")) return sendPostcard(request, env, store);

  const data = new Uint8Array(await request.arrayBuffer());
  if (data.length > MAX_BYTES) return say(413, "too big");
  if (!isJpeg(data)) return say(415, "not a JPEG");

  const day = await today(store);
  if (day.full) return say(429, "enough for today");
  const fresh = crypto.randomUUID();
  try {
    await store.put(`card:${fresh}`, data);
    await day.add();
  } catch {
    return say(503, "storage is full for today");
  }
  return Response.json({ url: `${origin}/postcards/${fresh}.jpg` });
}

const isJpeg = (d) => d.length > 3 && d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff;
const safe = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function today(store) {
  const key = `count:${new Date().toISOString().slice(0, 10)}`;
  const count = +(await store.get(key)) || 0;
  return { full: count >= PER_DAY, add: () => store.put(key, String(count + 1), { expirationTtl: 2 * 86400 }).catch(() => {}) };
}

async function isHuman(token, env, ip) {
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip || undefined }),
  });
  const reply = await res.json();
  if (!reply.success) console.warn("robot check refused", reply["error-codes"]);
  return reply.success === true;
}

async function sendPostcard(request, env, store) {
  if (!env.EMAIL || !env.TURNSTILE_SECRET) return say(503, "email isn't set up");
  const form = await request.formData().catch(() => null);
  if (!form) return say(400, "unreadable");
  const field = (k, max) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = field("name", 60).replace(/\s+/g, " "), email = field("email", 120), message = field("message", 1200);
  if (!message || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email)) return say(400, "something is missing");

  try {
    if (!(await isHuman(field("token", 2048), env, request.headers.get("CF-Connecting-IP")))) return say(403, "robot check failed");
  } catch { return say(502, "robot check unavailable"); }
  const day = await today(store);
  if (day.full) return say(429, "enough for today");

  const file = form.get("picture");
  const picture = file && typeof file !== "string" ? new Uint8Array(await file.arrayBuffer()) : null;
  const withPicture = picture && isJpeg(picture);
  const who = name || email;
  try {
    await env.EMAIL.send({
      to: TO,
      from: { email: FROM, name: "Your portfolio" },
      replyTo: email,
      subject: `Postcard from ${who}`,
      text: `${message}\n\n${name ? `${name}, ` : ""}${email}\nReply to this email to write back.`,
      html: `<div style="max-width:600px;font:16px/1.5 Helvetica,Arial,sans-serif;color:#111110">
${withPicture ? '<img src="cid:postcard" alt="The postcard, front and back" width="600" style="display:block;width:100%;height:auto;border:0">' : ""}
<p style="white-space:pre-wrap;margin:24px 0">${safe(message)}</p>
<p style="margin:0;color:#77766f;font-size:14px">${name ? `${safe(name)}, ` : ""}${safe(email)}<br>Reply to this email to write back.</p>
</div>`,
      attachments: withPicture ? [{ content: picture, filename: "postcard.jpg", type: "image/jpeg", disposition: "inline", contentId: "postcard" }] : [],
    });
  } catch (err) {
    console.error("postcard email failed", err.code, err.message);
    return say(502, "email couldn't be sent");
  }
  await day.add();
  return Response.json({ sent: true });
}

/* ---------- videos ----------
   Cloudflare's file hosting always sends whole files, but browsers ask for videos in parts:
   skipping around needs it, and iPhones won't play a video without it. This sends the part asked for. */
async function video(request, env) {
  const asked = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
  const plain = new Request(request.url, { method: request.method });
  const file = await env.ASSETS.fetch(asked ? plain : request);
  const headers = new Headers(file.headers);
  headers.set("Accept-Ranges", "bytes");

  if (!asked || (!asked[1] && !asked[2]) || file.status !== 200 || request.method !== "GET") {
    return new Response(file.body, { status: file.status, headers });
  }

  const data = await file.arrayBuffer();
  const size = data.byteLength;
  const start = asked[1] ? +asked[1] : Math.max(0, size - +asked[2]);
  const end = asked[1] && asked[2] ? Math.min(+asked[2], size - 1) : size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(data.slice(start, end + 1), { status: 206, headers });
}
