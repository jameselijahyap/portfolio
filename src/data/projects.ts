// THE ONE LIST OF PROJECTS, in portfolio order.
// To add, remove or reorder a project, edit this list only.
// slug = the end of the page address: /work/peppa-pig -> "peppa-pig"

export const projects = [
  { slug: "link-in-bio", title: "Link in Bio" },
  { slug: "document-components", title: "Document Components" },
  { slug: "peppa-pig", title: "Canva x Peppa Pig" },
  { slug: "disney-brand-partnerships", title: "Disney Brand Partnerships" },
  { slug: "apple-music-podcasts", title: "Canva x Apple Music & Apple Podcasts" },
  { slug: "pinterest-predicts", title: "Pinterest Predicts" },
];

// Finds where a project sits in the list. Stops the build with a clear
// message if a page isn't in the list, so a typo can't go live.
function positionOf(slug: string) {
  const position = projects.findIndex((project) => project.slug === slug);
  if (position === -1) throw new Error(`"${slug}" is missing from src/data/projects.ts`);
  return position;
}

// The project after this one. After the last project it goes back to the first.
export function nextProject(slug: string) {
  return projects[(positionOf(slug) + 1) % projects.length];
}

// 1, 2, 3... for the "order" on the Design page cards.
export function orderOf(slug: string) {
  return positionOf(slug) + 1;
}
