/*
 * Loaded by sw.js. Two screens the phone draws by itself, with no help from
 * our server, so nobody looks at an empty screen:
 *
 * - the opening screen: in the iPhone home-screen app (registered as
 *   /sw.js?home=1) the first page is asked for at once, and until it comes the
 *   logo shows. When it has come, the screen opens the same address and is handed
 *   that answer, so nothing is asked for twice;
 * - "No internet": when a page can't be reached at all.
 *
 * Neither holds anything about a person, and no page is ever kept. The logo is
 * openingLogo.js, drawn by scripts/make-launch-images.mjs. See decision 0050.
 */

const IN_HOME_SCREEN_APP = new URL(self.location.href).searchParams.has("home");
/** An answer that came longer ago than this is not handed over; the page is asked for again. */
const HOLD_MS = 30_000;
/** The logo screen asks this address, which only this file answers, whether the page has come. */
const READY = "/opening-ready";

/** The first page of an opening: { url, answer, settled, at (when it came) }. */
let opening = null;

const WORDS = {
  slow: ["Still opening", "The signal may be weak."],
  offline: ["No internet", "Check the signal, then try again."],
};

/* The logo sits where the iPhone's own opening picture and LaunchBoot
   (src/app/admin/layout.styled.ts) have it, so they look like one screen. */
function screen({ offline }) {
  const say = (name) => `<div id="${name}" role="status"${name === "slow" ? " hidden" : ""}><h1>${WORDS[name][0]}</h1><p>${WORDS[name][1]}</p><button type="button" onclick="location.reload()">Try again</button></div>`;
  const script = offline
    ? `addEventListener("online",function(){location.reload()})`
    : `var slow=function(){document.getElementById("slow").hidden=false;document.getElementById("wait").hidden=true};
       var last=0;try{last=+sessionStorage.getItem("ss-opening")||0;sessionStorage.setItem("ss-opening",Date.now())}catch(e){}
       if(Date.now()-last<20000){slow()}else{setTimeout(slow,10000);
       // Leaving any sooner stops an iPhone from drawing this screen at all.
       var go=function(){location.replace(location.href)};fetch("${READY}").then(go,go)}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SS Logistics</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0f172a"><meta name="apple-mobile-web-app-capable" content="yes">
<style>
html{background:#0f172a}
body{margin:0;height:100dvh;position:relative;background:#0f172a url("${self.OPENING_LOGO}") center/200px no-repeat;color:#f8fafc;font:16px/1.5 -apple-system,system-ui,sans-serif;text-align:center}
#tint{position:fixed;top:0;left:0;right:0;height:11px;background:#0f172a}
#wait,#slow,#offline{position:absolute;left:24px;right:24px;top:calc(50% + 84px)}
#wait i{display:inline-block;width:28px;height:28px;border:3px solid #a9b6d6;border-top-color:transparent;border-radius:50%;opacity:0;animation:turn .8s linear infinite,show .2s .6s forwards}
h1{margin:0;font-size:20px;font-weight:600}p{margin:4px 0 20px;color:#a9b6d6}
button{min-height:48px;padding:0 28px;border:0;border-radius:24px;background:#60a5fa;color:#0f172a;font:600 16px -apple-system,system-ui,sans-serif}
[hidden]{display:none}
@keyframes turn{to{transform:rotate(1turn)}}@keyframes show{to{opacity:1}}
@media (prefers-reduced-motion:reduce){#wait i{animation:show .2s .6s forwards}}
</style></head><body><div id="tint"></div>${offline ? say("offline") : `<div id="wait" role="status" aria-label="Opening"><i></i></div>${say("slow")}`}
<script>${script}</script></body></html>`;
}

const reply = (offline) =>
  new Response(screen({ offline }), {
    status: offline ? 503 : 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });

const orNoInternet = (answer) => answer.catch(() => reply(true));

/** True for the tap on the icon: nothing of the app is open yet, and no page led here. */
async function isOpening(request, url) {
  if (!IN_HOME_SCREEN_APP || request.referrer || !url.pathname.startsWith("/admin")) return false;
  return (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).length === 0;
}

async function answerPage(request, url, event) {
  const held = opening;
  opening = null;
  if (held && held.url === url.href && Date.now() - (held.at ?? Date.now()) < HOLD_MS) return orNoInternet(held.answer);

  // Asked for before anything else, so showing the logo costs no time.
  const answer = fetch(request);
  answer.catch(() => undefined);
  if (await isOpening(request, url)) {
    const mine = { url: url.href, answer };
    mine.settled = answer.catch(() => undefined).then(() => void (mine.at = Date.now()));
    opening = mine;
    event.waitUntil(mine.settled);
    return reply(false);
  }
  return orNoInternet(answer);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (new URL(request.url).pathname === READY) {
    event.respondWith(Promise.resolve(opening?.settled).then(() => new Response(null, { status: 204 })));
    return;
  }
  // Only whole pages. Everything else (data, pictures, code) goes as if this file were not here.
  if (request.mode !== "navigate" || request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) return;
  event.respondWith(answerPage(request, url, event));
});
