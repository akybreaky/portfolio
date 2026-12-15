/* Runs on Cloudflare, for the videos only (see run_worker_first in wrangler.jsonc).
   Cloudflare's file hosting always sends whole files, but browsers ask for videos in parts:
   skipping around needs it, and iPhones won't play a video without it. This sends the part asked for. */
export default {
  async fetch(request, env) {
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
  },
};
