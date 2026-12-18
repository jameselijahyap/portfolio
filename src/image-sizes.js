// IMAGE SIZES: how wide an image appears on the page.
// Astro makes several versions of every photo, from small to large. These
// lines tell the browser how wide the photo will be, so it can download the
// smallest version that still looks sharp.
//
// Read each one as: on phones (767px or less), it's THIS wide. Otherwise, THAT.
//   100vw = the full width of the window
//   calc  = a sum. It takes away the page margins and the gaps between columns.

// One image across the whole page
export const full = '(max-width: 767px) calc(100vw - 40px), calc(100vw - 48px)';

// Two side by side (they stack on phones)
export const half = '(max-width: 767px) calc(100vw - 40px), calc(50vw - 36px)';

// Three side by side (they stack on phones)
export const third = '(max-width: 767px) calc(100vw - 40px), calc(33.3vw - 32px)';

// The same, for rows that swipe sideways on phones, where each image is 260px
export const halfSwipe = '(max-width: 767px) 260px, calc(50vw - 36px)';
export const thirdSwipe = '(max-width: 767px) 260px, calc(33.3vw - 32px)';
