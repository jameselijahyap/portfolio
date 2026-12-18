/* ==========================================================
   LIGHTBOX
   Opens artworks full screen on the Illustration page.
   The HTML is in src/components/Lightbox.astro, and the styles
   are in src/styles/style.css section 9.

   To add an artwork: add a card in src/pages/illustration.astro. This file
   finds it by itself, so nothing here needs to change.
   ========================================================== */

/* ---------- 1. Find everything we need ---------- */

const lightbox = document.querySelector(".lightbox");
const closeButton = lightbox.querySelector(".lightbox-close");
const previousButton = lightbox.querySelector(".lightbox-previous");
const nextButton = lightbox.querySelector(".lightbox-next");
const hintButton = lightbox.querySelector(".lightbox-hint");
const scrollArea = lightbox.querySelector(".lightbox-scroll");
const imageHolder = lightbox.querySelector(".lightbox-images");

// Every artwork link, sorted by the "order" number on its card
const links = [...document.querySelectorAll(".lightbox-link")].sort(
  (a, b) => a.closest(".card").style.order - b.closest(".card").style.order
);

// Speeds, in milliseconds (1000 = 1 second)
const OPEN_TIME = 250;  // opening and closing
const CHANGE_TIME = 200; // previous and next

// Has the visitor asked their device for less motion?
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Things that change while the lightbox is used
let current = 0;         // which artwork is showing. Counting starts at 0.
let openedFrom = 0;      // which artwork was clicked
let state = "closed";    // "closed", "opening", "open" or "closing"
let finishOpening = null; // jumps to the end of the opening animation


/* ---------- 2. Small helpers ---------- */

// The small image on an artwork's card
const thumbnailOf = (index) => links[index].querySelector("img");

// The thumbnail file the browser picked. Astro offers several sizes, and
// this is the one already on screen, so there's nothing new to download.
const thumbnailFile = (index) => thumbnailOf(index).currentSrc || thumbnailOf(index).src;

// The artwork's images in the lightbox, as a list
const shownImages = () => [...imageHolder.children];

// Which image is in the middle of the screen: 0 = first, 1 = second...
function visibleImageIndex() {
  const images = shownImages();
  const distances = images.map((image) => Math.abs(image.offsetTop - scrollArea.scrollTop));
  return distances.indexOf(Math.min(...distances));
}

// Where the picture really is on screen. The <img> fills the whole
// screen, so we work out the part that "object-fit: contain" uses.
function pictureBox(image) {
  const box = image.getBoundingClientRect();
  const style = getComputedStyle(image);
  const maxWidth = box.width - parseFloat(style.paddingLeft) * 2;
  const maxHeight = box.height - parseFloat(style.paddingTop) * 2;

  // Use the thumbnail's shape if the large image hasn't loaded yet
  const source = image.naturalWidth ? image : thumbnailOf(current);
  const shape = source.naturalWidth / source.naturalHeight || maxWidth / maxHeight;

  const width = Math.min(maxWidth, maxHeight * shape);
  const height = width / shape;
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top + (box.height - height) / 2,
    width,
    height,
  };
}

// Turns a box into position styles, such as left: "24px"
const asStyles = (box) => ({
  left: box.left + "px",
  top: box.top + "px",
  width: box.width + "px",
  height: box.height + "px",
});

// Makes a temporary copy of an image, placed over the page
function makeCopy(src, box) {
  const copy = document.createElement("img");
  copy.className = "lightbox-copy";
  copy.src = src;
  copy.alt = "";
  Object.assign(copy.style, asStyles(box));
  document.body.append(copy);
  return copy;
}

// The large image if it's ready, otherwise the thumbnail
function bestSource(image) {
  const ready = image.complete && image.naturalWidth > 0;
  return ready ? image.src : thumbnailFile(current);
}


/* ---------- 3. Show an artwork ---------- */

function showArtwork(index) {
  current = index;
  const link = links[index];
  const thumbnail = thumbnailOf(index);
  const title = link.closest(".card").querySelector(".card-title").textContent;

  // The main image, then anything listed in data-extra
  const extras = (link.dataset.extra || "").split(",").map((path) => path.trim()).filter(Boolean);
  const paths = [link.href, ...extras];

  const images = paths.map((path, number) => {
    const image = document.createElement("img");
    image.src = path;
    image.alt = number === 0 ? thumbnail.alt : `${title}, image ${number + 1} of ${paths.length}`;

    // Show the thumbnail underneath until the large image is ready
    if (number === 0) {
      image.style.backgroundImage = `url("${thumbnailFile(index)}")`;
      image.onload = () => { image.style.backgroundImage = ""; };
    }
    return image;
  });

  imageHolder.replaceChildren(...images);
  lightbox.setAttribute("aria-label", title); // read out by screen readers

  // Back to the first image. Show the hint only if there are more.
  scrollArea.scrollTop = 0;
  hintButton.classList.toggle("is-hidden", images.length < 2);

  // Quietly load the artworks on either side, so they appear quickly
  for (const step of [1, -1]) {
    new Image().src = links[(index + step + links.length) % links.length].href;
  }
}

// step is 1 for next and -1 for previous
function changeArtwork(step) {
  if (state === "opening") finishOpening();
  if (state !== "open") return;

  // Leave a copy of the old image behind and fade it out...
  const oldImage = shownImages()[visibleImageIndex()];
  const copy = makeCopy(bestSource(oldImage), pictureBox(oldImage));
  copy.animate({ opacity: [1, 0] }, { duration: CHANGE_TIME, fill: "forwards" })
    .onfinish = () => copy.remove();

  // ...while the new one fades in. "%" makes the order loop around.
  showArtwork((current + step + links.length) % links.length);
  imageHolder.animate({ opacity: [0, 1] }, { duration: CHANGE_TIME });
}


/* ---------- 4. Open and close ---------- */

function openLightbox(index) {
  if (state !== "closed") return;
  state = "opening";
  openedFrom = index;

  // Stop the page scrolling. On computers where the scrollbar takes up
  // space, the padding fills the gap so the page doesn't jump.
  const root = document.documentElement;
  root.style.paddingRight = window.innerWidth - root.clientWidth + "px";
  root.classList.add("lightbox-open");

  lightbox.hidden = false;
  showArtwork(index);
  closeButton.focus();

  // Fade in the white background
  const fade = lightbox.animate(
    { opacity: [0, 1] },
    { duration: reducedMotion.matches ? CHANGE_TIME : OPEN_TIME, easing: "ease-out" }
  );

  // Grow a copy of the thumbnail from the page to its full-screen spot.
  // The real ones are hidden until it lands.
  const thumbnail = thumbnailOf(index);
  let copy = null;
  if (!reducedMotion.matches) {
    const start = thumbnail.getBoundingClientRect();
    const end = pictureBox(shownImages()[0]);
    copy = makeCopy(thumbnailFile(index), start);
    copy.animate([asStyles(start), asStyles(end)], { duration: OPEN_TIME, easing: "ease-out", fill: "forwards" });
    thumbnail.style.visibility = "hidden";
    imageHolder.style.visibility = "hidden";
  }

  finishOpening = () => {
    if (state !== "opening") return;
    state = "open";
    fade.cancel();
    copy?.remove(); // "?." = only if there is one
    thumbnail.style.visibility = "";
    imageHolder.style.visibility = "";
  };
  fade.onfinish = finishOpening;
}

function closeLightbox() {
  if (state === "opening") finishOpening();
  if (state !== "open") return;
  state = "closing";

  const link = links[current];
  const thumbnail = thumbnailOf(current);

  // If they moved to another artwork, bring its card into view first
  if (current !== openedFrom) thumbnail.scrollIntoView({ block: "center" });

  const fade = lightbox.animate(
    { opacity: [1, 0] },
    { duration: reducedMotion.matches ? CHANGE_TIME : OPEN_TIME, easing: "ease-out", fill: "forwards" }
  );

  // Shrink a copy of the image back onto its card
  let copy = null;
  if (!reducedMotion.matches) {
    const number = visibleImageIndex();
    const image = shownImages()[number];
    const start = pictureBox(image);
    const end = thumbnail.getBoundingClientRect();
    copy = makeCopy(bestSource(image), start);
    imageHolder.style.visibility = "hidden";

    const frames = [asStyles(start), asStyles(end)];
    if (number === 0) {
      thumbnail.style.visibility = "hidden";
    } else {
      // An extra image doesn't match the thumbnail, so fade it away too
      frames[0].opacity = 1;
      frames[1].opacity = 0;
    }
    copy.animate(frames, { duration: OPEN_TIME, easing: "ease-out", fill: "forwards" });
  }

  fade.onfinish = () => {
    state = "closed";
    lightbox.hidden = true;
    fade.cancel();
    copy?.remove();
    thumbnail.style.visibility = "";
    imageHolder.style.visibility = "";
    imageHolder.replaceChildren();

    document.documentElement.classList.remove("lightbox-open");
    document.documentElement.style.paddingRight = "";
    link.focus({ preventScroll: true }); // back to the card
  };
}


/* ---------- 5. Extra images ---------- */

// Scrolls to another image of the same artwork
function scrollToImage(step) {
  const target = shownImages()[visibleImageIndex() + step];
  if (!target) return; // there isn't one
  scrollArea.scrollTo({
    top: target.offsetTop,
    behavior: reducedMotion.matches ? "auto" : "smooth",
  });
}

hintButton.addEventListener("click", () => scrollToImage(1));

// Once they've scrolled, the hint has done its job
scrollArea.addEventListener("scroll", () => {
  if (scrollArea.scrollTop < 10) return;
  if (document.activeElement === hintButton) closeButton.focus();
  hintButton.classList.add("is-hidden");
});


/* ---------- 6. Mouse, keyboard and touch ---------- */

links.forEach((link, index) => {
  link.addEventListener("click", (event) => {
    // Cmd, Ctrl or Shift-click: let the browser open a new tab or window
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault(); // don't follow the link
    openLightbox(index);
  });

  // Clicking the title or description under the image opens it too.
  // figcaption is the box that holds them.
  const caption = link.closest(".card").querySelector("figcaption");
  caption.addEventListener("click", (event) => {
    // A link in the description (such as Cinematographics) keeps
    // going to its own page. closest("a") finds a link that was clicked.
    if (event.target.closest("a")) return;
    openLightbox(index);
  });
});

closeButton.addEventListener("click", closeLightbox);
previousButton.addEventListener("click", () => changeArtwork(-1));
nextButton.addEventListener("click", () => changeArtwork(1));

document.addEventListener("keydown", (event) => {
  if (state === "closed") return;

  // Leave browser shortcuts alone, such as Cmd + left arrow
  if (event.metaKey || event.ctrlKey || event.altKey) return;

  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") changeArtwork(-1);
  if (event.key === "ArrowRight") changeArtwork(1);

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    scrollToImage(event.key === "ArrowDown" ? 1 : -1);
  }

  // Keep Tab inside the lightbox: after the last button, go to the first
  if (event.key === "Tab") {
    event.preventDefault();
    const buttons = [closeButton, previousButton, nextButton, hintButton].filter(
      (button) => !button.classList.contains("is-hidden")
    );
    const step = event.shiftKey ? -1 : 1;
    const now = buttons.indexOf(document.activeElement);
    buttons[(now + step + buttons.length) % buttons.length].focus();
  }
});

// Swipe left or right on a touch screen
let touchStart = null;

scrollArea.addEventListener("touchstart", (event) => {
  // Ignore two-finger pinches, and swipes while zoomed in
  const zoomedIn = window.visualViewport && window.visualViewport.scale > 1.01;
  touchStart = event.touches.length === 1 && !zoomedIn ? event.touches[0] : null;
}, { passive: true });

scrollArea.addEventListener("touchend", (event) => {
  if (!touchStart) return;
  const across = event.changedTouches[0].clientX - touchStart.clientX;
  const down = event.changedTouches[0].clientY - touchStart.clientY;
  touchStart = null;

  // Count it only if it's at least 40px and more sideways than up or down
  if (Math.abs(across) > 40 && Math.abs(across) > Math.abs(down) * 1.5) {
    changeArtwork(across < 0 ? 1 : -1);
  }
});
