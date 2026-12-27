/* ==========================================================
   INFO BUTTON
   Opens and closes the info panel in the header.
   This file flips the button between "open" and "closed", and on phones
   it also holds the page still behind the panel.
   The button always says "Info", whether the panel is open or not.
   style.css does the showing, hiding and animating.

   The panel closes in three ways:
   1. clicking Info again
   2. clicking anywhere outside the header
   3. pressing Escape
   On phones the panel covers the whole screen, so instead of 2, tapping
   Close or any blank space closes it.
   ========================================================== */

// Find the header and the Info button. "const" gives something a name.
const header = document.querySelector(".site-header");
const infoButton = header.querySelector('button[aria-controls="info-panel"]');

const panel = header.querySelector(".info-panel");
const panelScroll = header.querySelector(".info-columns"); // the part that scrolls on phones
const closeButton = header.querySelector(".info-close");   // only shows on phones

// On phones the panel covers the whole screen. "phone.matches" is true on
// screens narrower than 768px, the same as the mobile section in style.css.
const phone = window.matchMedia("(max-width: 767px)");

// isOpen() answers true or false. setOpen(true) opens, setOpen(false) closes.
const isOpen = () => infoButton.getAttribute("aria-expanded") === "true";

function setOpen(open) {
  if (open === isOpen()) return;
  infoButton.setAttribute("aria-expanded", open);
  if (open && phone.matches) coverPage();
  if (!open) uncoverPage();
}

// Closes the panel and puts keyboard focus back on the Info button.
function closeAndFocus() {
  setOpen(false);
  infoButton.focus({ preventScroll: true });
}

/* ---------- Phones: hold the page still behind the panel ---------- */

const root = document.documentElement; // the <html> tag
const viewportTag = document.querySelector('meta[name="viewport"]');
const viewportNormal = viewportTag.content;
let covered = null; // what to put back when the panel closes. null = nothing.

function coverPage() {
  // inert = can't be clicked, or reached with Tab or a screen reader.
  // Skip parts that are inert already (landing.js uses it too), so we
  // only ever undo our own.
  const parts = [...document.body.children].filter((part) => part !== header && !part.inert);
  covered = { parts, scrollY: window.scrollY };
  parts.forEach((part) => (part.inert = true));

  // Stop the page scrolling. In a narrow window on a computer, the padding
  // fills the scrollbar's gap so the bar doesn't jump.
  root.style.paddingRight = window.innerWidth - root.clientWidth + "px";
  root.classList.add("info-open");

  // This makes iPhones tell style.css how big the safe area is
  viewportTag.content = viewportNormal + ", viewport-fit=cover";

  panelScroll.scrollTop = 0; // always start at the top of the bio
}

function uncoverPage() {
  if (!covered) return;
  covered.parts.forEach((part) => (part.inert = false));
  root.classList.remove("info-open");
  root.style.paddingRight = "";
  viewportTag.content = viewportNormal;
  // "instant" = jump back to the same place, with no animation
  window.scrollTo({ top: covered.scrollY, behavior: "instant" });
  covered = null;
}

// iPhones can still drag the page behind, so cancel drags that the panel
// can't use: ones on the bar, or when all the text already fits.
header.addEventListener("touchmove", (event) => {
  if (!covered || event.touches.length > 1) return; // allow pinch to zoom
  const canScroll = panelScroll.scrollHeight > panelScroll.clientHeight;
  if (!canScroll || !panelScroll.contains(event.target)) event.preventDefault();
}, { passive: false });

// Turning the phone sideways can switch to the desktop layout, so start fresh
phone.addEventListener("change", () => setOpen(false));

/* ---------- Opening and closing ---------- */

// 1. Clicking Info switches to the opposite.
infoButton.addEventListener("click", () => (isOpen() ? closeAndFocus() : setOpen(true)));

// The Close button (phones)
closeButton.addEventListener("click", closeAndFocus);

// Tapping blank space (phones).
// Is this point on top of some words? A "range" is like a text selection:
// it gives us one box per line of text, so the space to the right of a
// short line counts as blank.
function isOnWords(x, y) {
  return [...panel.querySelectorAll("h2, p")].some((text) => {
    const range = document.createRange();
    range.selectNodeContents(text);
    return [...range.getClientRects()].some(
      (box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
    );
  });
}

// Remember where each press starts, to tell a tap from a drag
let pressX = 0, pressY = 0;
header.addEventListener("pointerdown", (event) => {
  pressX = event.clientX;
  pressY = event.clientY;
});

header.addEventListener("click", (event) => {
  if (!covered || event.target.closest("a, button")) return; // links and buttons do their own job
  const dragged = Math.hypot(event.clientX - pressX, event.clientY - pressY) > 10;
  const selecting = !window.getSelection().isCollapsed; // some text is highlighted
  if (dragged || selecting || isOnWords(event.clientX, event.clientY)) return;
  closeAndFocus();
});

// On the home page, JY and Design move the page without loading a new one,
// and so does the Back button. Close the panel first, so they can be seen.
// "true" makes these run before landing.js.
header.addEventListener("click", (event) => {
  const link = event.target.closest(".header-bar a");
  if (covered && link && document.getElementById("landing") && link.pathname !== "/illustration") setOpen(false);
}, true);
window.addEventListener("popstate", () => { if (covered) setOpen(false); }, true);

// 2. Clicking outside the header closes the panel.
// "true" at the end makes this run FIRST, before the page reacts to the
// click. That lets us cancel the click, so it only closes the panel and
// doesn't also open the project card or artwork underneath.
window.addEventListener("click", (event) => {
  // Only act while the panel is open, and only on clicks outside the header
  if (!isOpen() || header.contains(event.target)) return;

  event.preventDefault();  // don't follow a link that was clicked
  event.stopPropagation(); // don't let anything else react to this click
  setOpen(false);
}, true);

// James Yap on any page except the home page: leave a note, so the home
// page knows to pull the landing down from above (see Landing.astro).
// sessionStorage = a small notebook the browser keeps for this tab.
// On the home page itself, landing.js handles the click instead.
const logoLink = header.querySelector(".logo a, a.logo");
logoLink.addEventListener("click", () => {
  if (!document.getElementById("landing")) sessionStorage.setItem("pullLanding", "1");
});

// 3. Escape closes the panel.
// "keydown" runs each time any key is pressed anywhere on the page.
document.addEventListener("keydown", (event) => {
  // On phones, keep keys away from landing.js, so the arrow keys
  // scroll the panel and not the landing behind it
  if (covered) event.stopPropagation();
  if (event.key === "Escape" && isOpen()) closeAndFocus();
});
