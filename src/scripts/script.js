/* ==========================================================
   INFO BUTTON
   Opens and closes the info panel in the header.
   This file only flips the button between "open" and "closed".
   style.css does the showing, hiding and animating.
   ========================================================== */

// Find the Info button. "const" gives something a name so we can reuse it.
const infoButton = document.querySelector('button[aria-controls="info-panel"]');

// Run the code between the { } each time the button is clicked
infoButton.addEventListener("click", () => {

  // Is the panel open right now? The answer is true or false.
  const isOpen = infoButton.getAttribute("aria-expanded") === "true";

  // Switch to the opposite. "!" means "not".
  infoButton.setAttribute("aria-expanded", !isOpen);

  // Change the word. Read it as: was it open? Then "Info", otherwise "Close".
  infoButton.textContent = isOpen ? "Info" : "Close";
});

// Close the panel when the Escape key is pressed.
// "keydown" runs each time any key is pressed anywhere on the page.
document.addEventListener("keydown", (event) => {
  // Only act on Escape, and only while the panel is open
  if (event.key === "Escape" && infoButton.getAttribute("aria-expanded") === "true") {
    infoButton.setAttribute("aria-expanded", "false");
    infoButton.textContent = "Info";
    infoButton.focus(); // put keyboard focus back on the button
  }
});
