/* ==========================================================
   LANDING
   Runs only on the home page ("/"). It does five jobs:
   1. loads the pictures in order (picture 1 first)
   2. changes the time of day (click, tap, swipe, hover, page control)
   3. draws the ring that replaces the mouse pointer over the art
   4. pushes the landing up to show Design, and pulls it back down
   5. listens for scrolling, swiping and keys that do the pushing

   style.css does the look and the animation. This file only switches
   classes on and off, mostly on the <html> tag:
   "landing-shown" = the landing is on screen.
   ========================================================== */

// ---------- Things this file uses ----------
// "$" and "$$" are short names: find one thing, or find all of them.
const $ = (selector, inside = document) => inside.querySelector(selector);
const $$ = (selector, inside = document) => [...inside.querySelectorAll(selector)];

const html = document.documentElement;
const landing = $("#landing");
const art = $(".landing-art", landing);
const pictures = $$("img", art);
const ring = $(".landing-ring", landing);
const pageButtons = $$(".landing-pages button", landing);
const header = $(".site-header");
const logoLink = $(".logo a, a.logo", header);
const designLink = $('a[href="/design"]', header);
const infoButton = $('button[aria-controls="info-panel"]', header); // to check if the panel is open
const designPage = [$("main"), $("footer")]; // the Design page under the landing

// Did this event happen inside the header? (Scrolling the open Info panel
// shouldn't move the landing.) "instanceof Node" checks it's a real part
// of the page first.
const inHeader = (event) => event.target instanceof Node && header.contains(event.target);

const HOLD = 1500; // how long to rest the mouse on the art before it changes, in ms
const MOVE = 800;  // how long the push takes, in ms (the same as style.css)

// Has the visitor asked their device for less motion? true or false.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Load the pictures in order ---------- */

// Gives a picture its real addresses (they wait in data-srcset and
// data-src), then tells us when it has finished loading.
function loadPicture(img) {
  $$("source[data-srcset]", img.parentElement).forEach((source) => {
    source.srcset = source.dataset.srcset;
    delete source.dataset.srcset;
  });
  if (img.dataset.src) {
    img.src = img.dataset.src;
    delete img.dataset.src;
  }
  // A Promise is a "tell me when it's done". It's done when the
  // picture loads, or fails, or is already loaded.
  return new Promise((done) => {
    if (img.complete && img.naturalWidth) return done();
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });
}

// The card videos on the Design page also wait, until the pictures are in
// or until someone goes to Design, whichever comes first.
function loadVideos() {
  $$("video[data-src]").forEach((video) => {
    video.src = video.dataset.src;
    delete video.dataset.src;
    video.play().catch(() => {}); // start playing; ignore it if the browser says no
  });
}

// Picture 1 first, then the other three, then the videos
loadPicture(pictures[0])
  .then(() => Promise.all(pictures.slice(1).map(loadPicture)))
  .then(loadVideos);

/* ---------- 2. Time of day ---------- */

let hour = 0;      // which picture is showing: 0, 1, 2 or 3
let held = 0;      // how long the mouse has rested on the art, in ms
let armed = false; // may hovering change the picture? Only after the mouse moves.
let over = false;  // is the mouse over the art right now?

// Show picture number k. "% 4" wraps around, so after 3 comes 0 again,
// and before 0 comes 3.
function show(k) {
  hour = (k + 4) % 4;
  held = 0;
  armed = false; // wait for the mouse to move before hovering counts again
  pictures.forEach((img, i) => img.classList.toggle("on", i === hour));
  art.dataset.hour = hour; // style.css uses this for the background colour
  pageButtons.forEach((button, i) => button.setAttribute("aria-pressed", i === hour));
  paintRing();
}

// The page control: each line shows its own picture
pageButtons.forEach((button, i) => button.addEventListener("click", () => show(i)));

// Click or tap the art: next picture. A sideways swipe on a phone: next or
// previous. "swiped" stops a swipe from also counting as a click.
let startX = null, startY = 0, swiped = false;

art.addEventListener("pointerdown", (event) => {
  startX = event.clientX;
  startY = event.clientY;
  swiped = false;
  if (event.pointerType === "mouse") ring.classList.add("hit"); // the ring shrinks a little
});

window.addEventListener("pointerup", (event) => {
  ring.classList.remove("hit");
  if (startX === null || event.pointerType === "mouse") return (startX = null);
  const dx = event.clientX - startX, dy = event.clientY - startY;
  if (Math.abs(dy) > 20) swiped = true; // an up or down swipe isn't a tap
  // Mostly sideways and longer than 40px: swipe left = next, right = previous
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    swiped = true;
    show(hour + (dx < 0 ? 1 : -1));
  }
  startX = null;
});

art.addEventListener("click", () => {
  if (!swiped) show(hour + 1);
  swiped = false;
});

/* ---------- 3. The ring cursor ---------- */

// Draws one quarter of a circle: 24px radius, in a 64px box, clockwise from
// the top. quarter 0 = top right, 1 = bottom right, and so on.
function quarter(q) {
  const point = (degrees) => {
    const angle = ((degrees - 90) * Math.PI) / 180;
    return `${(32 + 24 * Math.cos(angle)).toFixed(2)} ${(32 + 24 * Math.sin(angle)).toFixed(2)}`;
  };
  return `M${point(q * 90)}A24 24 0 0 1 ${point(q * 90 + 90)}`;
}

// Each quarter twice: a faint one underneath, and a bright one on top that
// can fill up gradually (pathLength + dasharray let us draw part of it).
ring.innerHTML =
  '<svg viewBox="0 0 64 64">' +
  [0, 1, 2, 3]
    .map((q) => `<path class="base" d="${quarter(q)}"/><path class="fill" pathLength="1" stroke-dasharray="1 2" d="${quarter(q)}"/>`)
    .join("") +
  "</svg>";
const fills = $$(".fill", ring);

// Bright quarter = the picture showing now. The next quarter fills up
// while the mouse rests on the art.
function paintRing() {
  fills.forEach((fill, q) => {
    const amount = q === hour ? 1 : q === (hour + 1) % 4 ? Math.min(held / HOLD, 1) : 0;
    fill.style.strokeDashoffset = 1 - amount;
    fill.style.opacity = amount ? 1 : 0;
  });
}

// The ring follows the mouse. Moving the mouse "arms" the hover timer again.
art.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse") return;
  const box = art.getBoundingClientRect();
  ring.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top}px)`;
  ring.classList.add("in");
  over = true;
  armed = !still; // with reduced motion, hovering never changes the picture
});

art.addEventListener("pointerleave", () => {
  over = armed = false;
  held = 0;
  paintRing();
  ring.classList.remove("in", "hit");
});

// Runs about 60 times a second. While the mouse rests on the art, count up;
// at 1.5 seconds, change the picture once. It never loops by itself,
// because show() disarms the timer until the mouse moves again.
let lastTime = 0;
function tick(time) {
  const step = Math.min(time - lastTime, 50);
  lastTime = time;
  if (over && armed) {
    held += step;
    held >= HOLD ? show(hour + 1) : paintRing();
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ---------- 4. Push up and pull down ---------- */

let up = false;       // is the landing pushed up (Design showing)?
let busyUntil = 0;    // ignore gestures until the push has finished
let pushedHere = false; // did we add the /design entry to the browser history?

// Move to Design (true) or back to the landing (false).
// remember: also update the address bar and the Back button.
function setUp(next, remember = true) {
  if (next === up) return;
  up = next;
  html.classList.toggle("landing-shown", !up);
  // inert = can't be clicked or reached with Tab. Only the side on screen works.
  landing.inert = up;
  designPage.forEach((part) => (part.inert = !up));
  busyUntil = performance.now() + (still ? 0 : MOVE + 100);

  if (up) loadVideos();
  if (!remember) return;

  if (up) {
    // Change the address to /design, adding a step for the Back button
    history.pushState({ landing: false }, "", "/design");
    pushedHere = true;
  } else if (pushedHere && history.state?.landing === false) {
    // We came from the landing: step back, so Back and Forward stay tidy
    history.back();
  } else {
    history.pushState({ landing: true }, "", "/");
  }
}
const pull = () => setUp(false);

// Back and Forward buttons: show whichever one the address says
window.addEventListener("popstate", () => setUp(location.pathname !== "/", false));

// Header links on this page
logoLink.addEventListener("click", (event) => {
  event.preventDefault();
  setUp(!up); // from the landing: go to Design. From Design: pull the landing down.
});

designLink.addEventListener("click", (event) => {
  event.preventDefault();
  if (!up) setUp(true);
  else window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
});

// Info isn't handled here: script.js opens the panel in place, over the
// art, and style.css makes its text white there.

/* ---------- 5. Scrolling, swiping and keys ---------- */

// Mouse wheel and trackpad. One gesture moves one screen: after a push,
// the rest of that gesture's momentum is ignored ("settling"). A new
// gesture starts after a short pause (160ms) in the scroll events.
let lastWheel = 0, total = 0, settling = false, startedAtTop = false;

window.addEventListener("wheel", (event) => {
  const now = performance.now();
  const fresh = now - lastWheel > 160;
  lastWheel = now;
  if (fresh) {
    settling = false;
    total = 0;
    startedAtTop = window.scrollY <= 0;
  }
  if (now < busyUntil || settling) return event.preventDefault();

  // deltaMode 1 means "lines" (some mice): turn lines into pixels
  const distance = event.deltaY * (event.deltaMode ? 30 : 1);

  // Scrolling inside the open Info panel scrolls the panel, nothing else
  if (inHeader(event) && infoButton.getAttribute("aria-expanded") === "true") return;

  if (!up) {
    // On the landing: scrolling down pushes it up
    event.preventDefault();
    total += distance;
    if (total > 24) { settling = true; setUp(true); }
  } else if (startedAtTop && window.scrollY <= 0 && distance < 0 && !inHeader(event)) {
    // At the very top of Design: a fresh scroll up pulls the landing down
    event.preventDefault();
    total += distance;
    if (total < -60) { settling = true; pull(); }
  }
}, { passive: false }); // "passive: false" lets us cancel the normal scroll

// Phones: swipe up on the landing, or swipe down at the top of Design
let touchY = null, touchX = 0;

window.addEventListener("touchstart", (event) => {
  const touch = event.touches[0];
  // Only count swipes that start on the landing, or at the top of Design
  const counts = !inHeader(event) && (!up || window.scrollY <= 0);
  touchY = counts ? touch.clientY : null;
  touchX = touch.clientX;
}, { passive: true });

window.addEventListener("touchend", (event) => {
  if (touchY === null) return;
  const touch = event.changedTouches[0];
  const dy = touch.clientY - touchY, dx = touch.clientX - touchX;
  touchY = null;
  // Sideways swipes change the picture instead (see part 2)
  if (Math.abs(dy) < Math.abs(dx) || performance.now() < busyUntil) return;
  if (!up && dy < -45) setUp(true);
  else if (up && dy > 70 && window.scrollY <= 0) pull();
}, { passive: true });

// Keys: Down arrow, Page Down or Space push the landing up.
// Up arrow or Page Up at the very top of Design pull it back down.
window.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  // Space on a button presses the button, so leave that alone
  const onControl = event.target.closest?.("button, a, input, textarea, select");
  if (!up && (event.key === "ArrowDown" || event.key === "PageDown" || (event.key === " " && !onControl))) {
    event.preventDefault();
    setUp(true);
  } else if (up && window.scrollY <= 0 && (event.key === "ArrowUp" || event.key === "PageUp")) {
    event.preventDefault();
    pull();
  }
});

/* ---------- Starting up ---------- */

// Mark this history step as the landing, so Back can return to it
history.replaceState({ landing: true }, "", "/");

// Came here from James Yap on another page? The small script in
// Landing.astro has already set things up to start from Design, so
// pull the landing down from above.
if (html.classList.contains("landing-arriving")) {
  up = true;
  landing.inert = true;
  // Wait two frames so the browser has drawn the starting position,
  // then switch classes. The animation plays from there.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    html.classList.remove("landing-arriving");
    setUp(false, false);
  }));
} else {
  designPage.forEach((part) => (part.inert = true));
}

show(0);
