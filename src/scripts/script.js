/* ==========================================================
   INFO BUTTON
   Opens and closes the info panel in the header.
   This file only flips the button between "open" and "closed".
   The button always says "Info", whether the panel is open or not.
   style.css does the showing, hiding and animating.

   The panel closes in three ways:
   1. clicking Info again
   2. clicking anywhere outside the header
   3. pressing Escape
   ========================================================== */

// Find the header and the Info button. "const" gives something a name.
const header = document.querySelector(".site-header");
const infoButton = header.querySelector('button[aria-controls="info-panel"]');

// Small helpers, so each job is written once.
// isOpen() answers true or false. setOpen(true) opens, setOpen(false) closes.
const isOpen = () => infoButton.getAttribute("aria-expanded") === "true";
const setOpen = (open) => infoButton.setAttribute("aria-expanded", open);

// 1. Clicking Info switches to the opposite. "!" means "not".
infoButton.addEventListener("click", () => {
  setOpen(!isOpen());
});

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
  if (event.key === "Escape" && isOpen()) {
    setOpen(false);
    infoButton.focus(); // put keyboard focus back on the button
  }
});
