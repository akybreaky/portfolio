/* Runs on Cloudflare, only for the addresses listed under run_worker_first in wrangler.jsonc:
   /videos/*      sends videos in parts
   /postcards     keeps the picture of a postcard and hands back its link */
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/postcards" || pathname.startsWith("/postcards/")) return postcards(request, env, pathname);
    return video(request, env);
  },
};

/* ---------- postcard pictures ----------
   POST /postcards           a JPEG from the postcard form -> { url }
   GET  /postcards/<id>.jpg  the picture. The id can't be guessed: only whoever has the link can see it. */
const MAX_BYTES = 400 * 1024, PER_DAY = 50;   // limits, so nobody can fill up the storage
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
  const data = new Uint8Array(await request.arrayBuffer());
  if (data.length > MAX_BYTES) return say(413, "too big");
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) return say(415, "not a JPEG");

  const today = `count:${new Date().toISOString().slice(0, 10)}`;
  const count = +(await store.get(today)) || 0;
  if (count >= PER_DAY) return say(429, "enough for today");
  const fresh = crypto.randomUUID();
  try {
    await store.put(`card:${fresh}`, data);
    await store.put(today, String(count + 1), { expirationTtl: 2 * 86400 }).catch(() => {});
  } catch {
    return say(503, "storage is full for today");
  }
  return Response.json({ url: `${origin}/postcards/${fresh}.jpg` });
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
