// Cloudflare Worker: forwards every request to the Netlify site, for visitors whose network can't reach *.netlify.app.
const ORIGIN = "superlative-haupia-b48d4c.netlify.app";
export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.hostname = ORIGIN;
    url.protocol = "https:";
    url.port = "";
    const res = await fetch(new Request(url, request), { redirect: "manual" });
    const out = new Response(res.body, res);
    const loc = out.headers.get("location");
    if (loc) out.headers.set("location", loc.replace("https://" + ORIGIN, new URL(request.url).origin));
    return out;
  },
};
