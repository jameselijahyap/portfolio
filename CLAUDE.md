# Portfolio website: context for Claude Code

## About me and how to help
- I'm James Yap, a graphic designer and illustrator (formerly 5+ years at Canva), building my own portfolio website to support job applications.
- I'm an absolute beginner at coding, working on a Mac. Teach as you go:
  - Explain things in plain language, one step at a time.
  - When you write code, add comments explaining each part and tell me which file it goes in.
  - Stop after each step so I can try it and ask questions.
  - Don't do several milestones at once, and don't change files I didn't ask about.
  - Before I accept a change, summarise what you changed and why.
- Keep costs minimal: free tools only, unless I ask.

## The plan (from my beginner's guide)
- Guide doc: https://claude.ai/artifact/DYhA11dZezayHGwDknG6GZ
- Phase 1: one-page site in plain HTML and CSS (`index.html`, `style.css`) to learn the basics.
- Phase 2: publish with Git → GitHub → Cloudflare Workers (static assets, `wrangler.jsonc` pointing at the published folder).
- Phase 3: rebuild in Astro (layouts, components, Markdown content for projects, `work/[slug].astro` case-study template), deployed to Cloudflare.
- Phase 4: custom domain bought through Cloudflare Registrar.

## Design source: Figma
- File: https://www.figma.com/design/N9DMxHM0NHRMLvUw8lI3iG/Portfolio-website
- Pages:
  - Foundations: variables and text styles.
  - Components: Header, Footer, Project card, Case study information, Button, Gallery rows.
  - Site: every web page as a Desktop (1440px) frame and a Mobile (390px) frame side by side.
  - Archive: old layers.
- Desktop layout: 24px side margins, 1392px content width, 24px gutters. Mobile: 20px side margins.

## Site map (multi-page site)
| Page | Figma frames | URL |
| --- | --- | --- |
| Home: Design | Home / Design / Desktop + Mobile | `/` (2-column masonry work grid) |
| Home: Illustration | Home / Illustration / Desktop + Mobile | `/illustration` (3-column masonry work grid) |
| Case study: Link in bio | Case study / Link in bio | `/work/link-in-bio` |
| Case study: Pinterest Predicts | Case study / Pinterest Predicts | `/work/pinterest-predicts` |
| Case study: Apple Music and Apple Podcasts | Case study / Apple Music and Apple Podcasts | `/work/apple-music-podcasts` |
| Case study: Disney Brand Partnerships | Case study / Disney Brand Partnerships | `/work/disney-brand-partnerships` |
| Info | not designed yet | `/info` |

- The Design and Illustration tabs in the header switch between the two home pages. Project cards link to their case studies.
- Build order: foundations, then shared components, then Home: Design, then Home: Illustration, then the first case study (Link in bio) as the reusable template, then the other case studies as content only.
- All case studies use one template: title, intro (details + summary + button), gallery rows (1-up, 2-up, 3-up), with an optional mid-page details block (as in Apple).

### Design tokens (use these as CSS variables)
- Colours (placeholders I may change):
  - `--color-background: #FFFFFF`
  - `--color-surface: #F4F4F2`
  - `--color-text: #111111`
  - `--color-text-muted: #6B6B6B`
  - `--color-accent: #2E5BFF`
  - `--color-border: #E2E2DE`
- Spacing: `--space-xs: 4px`, `--space-sm: 8px`, `--space-md: 16px`, `--space-lg: 24px`, `--space-xl: 32px`, `--space-2xl: 48px`, `--space-3xl: 64px`, `--space-4xl: 96px`
- Radius: `--radius-card: 8px`

### Typography (fonts are free on Google Fonts)
- Heading/Large: Work Sans 400, 36px, letter-spacing -0.05em
- Body/Regular: Inter 400, 14px
- Label/Regular: Work Sans 400, 14px, letter-spacing -0.05em
- Label/Caps: as Label/Regular, plus `text-transform: uppercase` (used for navigation)

### Layout decisions
- Home work grid: 2-column masonry. Use CSS `columns: 2; column-gap: 24px;` with cards `break-inside: avoid`, and 1 column on mobile.
- Project card: thumbnail, title, and an optional description. Each card has an aspect ratio (2:1, 16:9, 4:3, 1:1 or 4:5) applied with `aspect-ratio` and `object-fit: cover`.
- Some thumbnails are videos: use `<video autoplay muted loop playsinline poster="...">`, with short, small files.
- Case study gallery: a vertical stack of rows with 48px between rows. Each row holds 1–3 photos in a flex row with a 24px gap, children `flex: 1`, and rows stack on mobile.

## Responsive rules
- One page per URL, never separate mobile pages. One breakpoint at 768px: below it, match the Mobile frame; above it, match the Desktop frame.
- Below 768px: header stacks, work grids become 1 column, the case study intro stacks, and 2-up and 3-up gallery rows stack.
- Exception: rows named "Row / Swipe" in the Mobile frames (Pinterest) become a horizontal swipe row (overflow-x: auto with scroll-snap, 260px-wide items).
- On wide screens, content fills the full width with 24px side margins. There is no maximum width.

## Photos and videos
- In Astro, images go in `src/assets/work/<project-slug>/` and are rendered with Astro's `<Image>` component (WebP, responsive sizes). In Phase 1, use `images/` and `videos/` next to index.html.
- Videos go in `public/videos/<project-slug>/` as compressed MP4s (H.264, no audio, short loops, ideally under 5MB, always under Cloudflare's 25MiB per-file limit), each with a poster JPG of the same name.
- Name files in lowercase with hyphens, numbered in gallery order (01-hero.jpg). `cover.jpg` is the card thumbnail.
- Use my original files for quality; use Figma links for layout and order only.

## Folder notes
- Commit after each working step with a clear message.
