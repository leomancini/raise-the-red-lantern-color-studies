// The gallery: script for index.html and its copies in share/.

// Link preview follows the card: previewers that run scripts get this card's title and image.
// The rest never see the #part of an address, so on the site the address bar shows
// /gallery/blue instead: share/blue.html, a copy of index.html with Blue's preview in its head
// (.htaccess maps the addresses to the files; process/share.sh makes the copies).
const setPreview = (page) => {
  const set = (key, value) => document.querySelector(`meta[property="og:${key}"]`).setAttribute("content", value);
  set("title", page[0].toUpperCase() + page.slice(1));
  set("image", `https://rtrl-color-studies.leo.gd/og-${page}.jpg`);
  set("url", `https://rtrl-color-studies.leo.gd/gallery/${page}`);
};

const PAGES = ["red", "rose", "amber", "jade", "gold", "umber", "grey", "white", "blue", "purple", "black"];
const WASH = {"red": "#c2200a", "rose": "#e7a79b", "amber": "#c37d38", "gold": "#d79a2b", "grey": "#8d847b", "white": "#dfe3dc", "blue": "#1c6fa0", "purple": "#7d3fc0", "black": "#10201f", "umber": "#6b4424", "jade": "#5fb39a"};   // each page's colour wash, for its reflection
const STRENGTH = {"red": 45, "rose": 40, "amber": 45, "gold": 45, "grey": 25, "white": 20, "blue": 40, "purple": 45, "black": 25, "umber": 35, "jade": 35};   // matches --wash-strength in each page
const EDGE = 2;   // copies of the far end placed at each side, so the row can loop without a visible seam
const row = document.getElementById("row"), track = document.getElementById("track");
const title = (page) => page[0].toUpperCase() + page.slice(1);
const ONLINE = location.protocol.startsWith("http");
const pageUrl = (page) => ONLINE ? "/" + page : page + ".html";   // a page on its own: /blue on the site

const ICON = {
  link: '<svg class="idle" viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg>'
      + '<svg class="done" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};

// Load every background at once, before anything is shown.
const images = PAGES.map((p) => new Promise((done) => {
  const im = new Image(); im.onload = im.onerror = done; im.src = `bg-${p}.webp`;
}));
["gold", "grey", "white", "blue", "black", "umber", "jade"].forEach((p) => { new Image().src = `accent-${p}.webp`; });

// DOM order: [last EDGE pages as copies] [all pages] [first EDGE pages as copies]
const N = PAGES.length;
const order = [];
for (let k = -EDGE; k < N + EDGE; k++) order.push({ index: ((k % N) + N) % N, copy: k < 0 || k >= N });

const cards = order.map(({ index, copy }) => {
  const page = PAGES[index];
  const card = document.createElement("div");
  card.className = "card";
  card.dataset.index = index;
  if (copy) card.dataset.copy = "1";
  card.innerHTML = `
    <div class="bar">
      <button class="link" aria-label="Copy link to ${title(page)}" title="Copy link">${ICON.link}</button>
      <span class="name">${title(page)}</span>
      <button class="full" aria-label="Open ${title(page)} full screen in a new tab" title="Full screen">${ICON.full}</button>
    </div>
    <div class="frame"><iframe src="${page}.html?nofade" title="${title(page)}"></iframe></div>
    <div class="reflection" style="--img: url(bg-${page}.webp); --wash: color-mix(in srgb, ${WASH[page]} ${STRENGTH[page]}%, transparent)"></div>`;
  track.append(card);
  return card;
});
const real = (index) => cards.find((c) => +c.dataset.index === index && !c.dataset.copy);

// ---- buttons ----
row.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const page = PAGES[+button.closest(".card").dataset.index];
  if (button.classList.contains("full")) {
    window.open(`${pageUrl(page)}?fullscreen`, "_blank", "noopener");
  } else {
    const url = new URL(pageUrl(page), location.href).href;
    const flash = () => { button.classList.add("copied"); setTimeout(() => button.classList.remove("copied"), 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(flash, () => {});
    else {                                             // older browsers and file:// pages
      const t = Object.assign(document.createElement("textarea"), { value: url });
      document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); flash();
    }
  }
});

// ---- position ----
// x is how far the track is pulled to the left, in px. at[i] is the x that centres card i;
// measured once per layout, so moving the row never has to read the page.
let x = 0, at = [];
// A card smaller than this is a miniature: its page keeps the proportions it has at this width.
// The page isn't laid out big and shrunk (fifteen of those is more than a phone's memory holds);
// instead the card tells its page how big 1rem is, and every size in the page follows from that.
const DRAWN = 1000;
const measure = () => {
  at = cards.map((c) => c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2);
  const rem = Math.min(1, cards[0].offsetWidth / DRAWN) * 16 + "px";
  cards.forEach((c) => {
    const frame = c.querySelector("iframe");
    if (frame.dataset.rem === rem) return;
    frame.dataset.rem = rem;                             // texts.js reads this as the page starts
    try {                                                // and a page that is already up is told now
      const doc = frame.contentDocument;
      if (!doc || doc.readyState === "loading" || !doc.querySelector(".marquee")) return;
      doc.documentElement.style.fontSize = rem;
      frame.contentWindow.dispatchEvent(new Event("resize"));
    } catch {}                                           // file:// pages can't reach into their frames
  });
};
const moveTo = (to) => { x = to; track.style.transform = `translate3d(${-x}px,0,0)`; };
const nearest = () => {
  let best = 0;
  for (let i = 1; i < at.length; i++) if (Math.abs(at[i] - x) < Math.abs(at[best] - x)) best = i;
  return best;
};

let current = null;
let pos = 0;                                           // DOM index of the card we are on or heading to
const setCurrent = (card) => {
  if (card === current) return;
  if (current) current.classList.remove("current");
  current = card;
  card.classList.add("current");                       // only the highlight changes while the row is moving
};
// The tab title, address and icon catch up once the row is at rest: changing them mid-swipe
// costs a frame or two on a phone, and Safari refuses address changes that come too fast.
let announced = null;
const announce = () => {
  const page = PAGES[+current.dataset.index];
  if (page === announced) return;
  announced = page;
  document.title = title(page);                        // tab title is just the colour
  // A reload comes back to this card. On the site the address is /gallery/blue, which link
  // previewers can tell apart (see process/share.sh); opened as a file there is no such
  // address, so #blue. A fresh visit to /gallery starts on the first card: /gallery/red.
  try { history.replaceState(null, "", ONLINE ? "/gallery/" + page : "#" + page); } catch {}
  document.querySelector('link[rel="icon"]').href = `favicon-${page}.svg`;   // the tab icon follows the card
  setPreview(page);
};

// Every card is a live page with a drifting marquee, and a phone can't animate all of them and
// slide the row at once. So the marquees hold still while the row is moving, and at rest only
// the cards on screen run. The drift is slow enough that the pause doesn't show.
const found = new Map(), playing = new Map();
const marquees = (card) => {
  if (found.has(card)) return found.get(card);
  let list = [];
  try { list = [...card.querySelector("iframe").contentDocument.querySelectorAll(".marquee.big .track")]; }
  catch { found.set(card, list); }                     // file:// pages can't reach into their frames
  if (list.length) found.set(card, list);              // not found yet just means the page is still loading
  return list;
};
const play = (card, on) => {
  if (playing.get(card) === on) return;
  const list = marquees(card);
  if (list.length) playing.set(card, on);
  list.forEach((m) => { m.style.animationPlayState = on ? "" : "paused"; });
};
const hold = () => cards.forEach((c) => play(c, false));
const rest = () => {
  const reach = row.clientWidth / 2 + cards[0].offsetWidth;
  cards.forEach((c, i) => play(c, Math.abs(at[i] - x) < reach));
  announce();
};

let anim = false, done;                               // anim: a snap is in flight (a CSS transition on the track)
const EASE = "cubic-bezier(.22, 1, .36, 1)";           // fast off the mark, soft landing
const still = () => requestAnimationFrame(() => requestAnimationFrame(() => row.classList.remove("jump")));

// Freeze a snap wherever it has got to, so it can be caught by a finger or re-aimed.
const halt = () => {
  if (!anim) return;
  anim = false; clearTimeout(done);
  const now = -new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
  track.style.transition = "none";
  moveTo(now);
};

// Swap a copy for the real card it stands for, keeping whatever offset the row has right now.
const unwrap = () => {
  const card = cards[pos];
  if (!card.dataset.copy) return;
  const twin = cards.indexOf(real(+card.dataset.index));
  row.classList.add("jump");
  track.style.transition = "none";
  moveTo(x + at[twin] - at[pos]);
  pos = twin;
  setCurrent(cards[pos]);
  still();
};

const land = () => {
  if (!anim) return;
  anim = false; clearTimeout(done);
  track.style.transition = "none";
  unwrap();
  rest();
};
track.addEventListener("transitionend", (e) => { if (e.target === track && e.propertyName === "transform") land(); });

// The snap: one transition from wherever the track is to the card. It can be caught or re-aimed mid-flight.
const glide = (to, ms = 260) => {
  halt();
  hold();
  if (Math.abs(to - x) < 0.5) { moveTo(to); anim = true; land(); return; }
  track.offsetWidth;                                   // make sure the start position has been taken in
  anim = true;
  track.style.transition = `transform ${Math.round(ms)}ms ${EASE}`;
  moveTo(to);
  done = setTimeout(land, ms + 120);                   // in case "transitionend" never comes
};

const step = (dir) => {
  halt();
  unwrap();                                            // never step from a copy, so there is always a next card
  pos += dir;
  setCurrent(cards[pos]);                              // the highlight responds immediately
  glide(at[pos]);
};
addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); step(1); }
  if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
});

let drag = null;
const place = (card) => {                              // instant, no animation
  anim = false; clearTimeout(done); drag = null;
  row.classList.add("jump");
  track.style.transition = "none";
  measure();
  pos = cards.indexOf(card);
  moveTo(at[pos]);
  setCurrent(card);
  still();
  rest();
};
addEventListener("resize", () => place(real(+current.dataset.index)));
// The card to open on: #blue if the address has one (old links, and files opened from disk),
// otherwise the end of /gallery/blue.
const fromUrl = () => {
  const name = location.hash.slice(1) || (location.pathname.match(/\/gallery\/([a-z]+)\/?$/) || [])[1];
  return Math.max(0, PAGES.indexOf(name));
};
place(real(fromUrl()));
addEventListener("hashchange", () => place(real(fromUrl())));

// One fade for everything, at the start only.
const reveal = () => row.classList.add("ready");
const frames = cards.map((c) => new Promise((done) => c.querySelector("iframe").addEventListener("load", done)));
cards.forEach((c) => c.querySelector("iframe").addEventListener("load", () => { if (!anim && !drag) rest(); }));
Promise.all([...images, ...frames]).then(() => setTimeout(reveal, 300));
setTimeout(reveal, 10000);                             // never stay black if something fails to load

// ---- paging with a finger or the mouse ----
// The track follows the pointer. On release it always goes to exactly one card: the next or
// previous one after a quick flick or a pull past a small threshold, otherwise back where it was.
const threshold = () => Math.max(18, Math.min(48, cards[0].offsetWidth * 0.04));
const grab = (px, py, t, sure) => {
  halt();                                              // catch a snap in mid-flight
  unwrap();                                            // start from a real card, so there is one on each side
  hold();
  drag = { x: px, y: py, last: px, left: x, from: pos, sure, trail: [{ t, x: px }] };
};
const pull = (px, py, t) => {
  if (!drag.sure) {                                    // a finger has to show it is going sideways first
    const dx = Math.abs(px - drag.x), dy = Math.abs(py - drag.y);
    if (dx < 6 && dy < 6) return;
    if (dy > dx * 1.5) { release(t, true); return; }   // an up-and-down swipe is not for the row
    drag.sure = true;
    drag.x = px; drag.left = x;                        // start from here, so the row doesn't jump
  }
  drag.last = px;
  drag.trail.push({ t, x: px });
  while (drag.trail.length > 2 && t - drag.trail[0].t > 100) drag.trail.shift();   // the last 100 ms
  moveTo(drag.left - (px - drag.x));
  setCurrent(cards[nearest()]);                        // the highlight follows the finger
};
const release = (t, cancelled) => {
  if (!drag) return;
  const { from, trail } = drag, dx = drag.last - drag.x;
  const span = t - trail[0].t;
  const speed = !cancelled && span > 0 && span < 300 ? (drag.last - trail[0].x) / span : 0;   // px per ms
  drag = null;
  const flick = Math.abs(speed) > 0.25;
  pos = from;
  if (flick) { if (Math.sign(speed) === Math.sign(dx)) pos = from + (dx < 0 ? 1 : -1); }   // flicked back the other way: stay
  else if (Math.abs(dx) > threshold()) pos = from + (dx < 0 ? 1 : -1);
  pos = Math.max(0, Math.min(cards.length - 1, pos));
  setCurrent(cards[pos]);
  const far = Math.abs(at[pos] - x);
  // the curve leaves at about 4.5 × distance ÷ time, so pick the time that matches the finger
  glide(at[pos], flick ? Math.max(220, Math.min(380, 4.5 * far / Math.abs(speed))) : 300);
};

// Fingers: plain touch events, the same on every iPhone and Android.
let finger = null;
const touchOf = (e) => [...e.changedTouches].find((t) => t.identifier === finger);
row.addEventListener("touchstart", (e) => {
  if (e.touches.length > 1) { finger = null; release(e.timeStamp, true); return; }   // two fingers: a pinch, not a swipe
  if (e.target.closest("button")) return;
  const t = e.changedTouches[0];
  finger = t.identifier;
  grab(t.clientX, t.clientY, e.timeStamp, false);
}, { passive: true });
row.addEventListener("touchmove", (e) => {
  if (!drag || finger === null) return;
  if (e.cancelable) e.preventDefault();                // the swipe is ours: no page panning, no back-swipe rubber band
  const t = touchOf(e);
  if (t) pull(t.clientX, t.clientY, e.timeStamp);
}, { passive: false });
const lift = (e) => {
  if (finger === null || !touchOf(e)) return;
  finger = null;
  release(e.timeStamp, e.type === "touchcancel");
};
row.addEventListener("touchend", lift);
row.addEventListener("touchcancel", lift);

// The mouse drags the same way.
let mouse = null;
row.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button")) return;
  mouse = e.pointerId;
  grab(e.clientX, e.clientY, e.timeStamp, true);
  try { row.setPointerCapture(e.pointerId); } catch {}
});
row.addEventListener("pointermove", (e) => { if (drag && e.pointerId === mouse) pull(e.clientX, e.clientY, e.timeStamp); });
const letGo = (e) => { if (e.pointerId !== mouse) return; mouse = null; release(e.timeStamp, e.type === "pointercancel"); };
row.addEventListener("pointerup", letGo);
row.addEventListener("pointercancel", letGo);

// Trackpad swipes: one push steps one card, however hard it was flicked. After a step, the rest of
// that gesture (the finger still speeding up, then the long coast macOS adds) is ignored. A new
// step needs either a pause, or the coast clearly dying down and then a fresh push or a reversal.
let pushed = 0, locked = false, peak = 0, low = 0, falling = false, sign = 0, steppedAt = 0, quiet;
const unlock = () => { locked = false; pushed = 0; };
addEventListener("wheel", (e) => {
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
  if (!d) return;
  e.preventDefault();
  clearTimeout(quiet);
  quiet = setTimeout(unlock, 140);
  const size = Math.abs(d);
  if (locked) {
    if (!falling) {                                    // still the push itself: wait for it to pass its peak
      peak = Math.max(peak, size);
      if (size < peak * 0.6) { falling = true; low = size; }
      return;
    }
    const fresh = size > low * 3 + 12 || (Math.sign(d) !== sign && size > 8);
    low = Math.min(low, size);
    if (!fresh || performance.now() - steppedAt < 220) return;
    unlock();
  }
  pushed += d;
  if (Math.abs(pushed) > 22) {
    locked = true; falling = false; peak = size; sign = Math.sign(pushed); steppedAt = performance.now();
    step(sign);
    pushed = 0;
  }
}, { passive: false });
