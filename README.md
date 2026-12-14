# Photography Blog & Portfolio

A modern photography blog built with Astro, TypeScript, and Tailwind CSS. Features photo stories, writings, and curated portfolio galleries.

## Tech Stack

- **[Astro](https://astro.build)** - Static site generator
- **[Tailwind CSS](https://tailwindcss.com)** - Styling
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[SQLite](https://www.sqlite.org/)** - Portfolio photo metadata
- **[Git LFS](https://git-lfs.github.com/)** - Large file storage for photos

## Quick Start Guide

```bash
# Install Git LFS (one-time setup)
brew install git-lfs
git lfs install

# Clone and setup
git clone https://github.com/shanejorr-team/personal-blog.git
cd personal-blog
npm install

# Start development
npm run dev
```

Open browser to `http://localhost:4321`

## Adding Content

### English and Latin American Spanish

Write in English and use the existing photo commands. Keep English posts in `index.mdx` or `index.md`. Set `draft: true` while writing. Once ready, set it to false and run **`$translate` in Codex** or **`/translate` in Claude Code**. The [project skill](.claude/skills/translate/SKILL.md) updates pending translations and verifies the build using the current assistant. You can also specify a post slug or ask for photos only.

1. Run `npm run translate:pending` to list new or changed posts and untranslated tags, captions and places. This works offline.
2. Translate each post into the indicated `es.mdx` or `es.md` next to the original. Translate the title, description, location, body, notes, alt text and captions. Copy the reported `sourceHash` into Spanish frontmatter. Keep the original imports, image references and citations. Prefix internal page links with `/es`. The About page uses `about.es.md`.
3. Add missing English-to-Spanish pairs in `src/i18n/es.json`. Identical captions share a translation. Keep proper names as needed. There are no extra CSV columns or database changes.
4. Run `npm run build` and then `npm run test:i18n`. Review the Spanish pages under `/es/` and commit the translations alongside the originals.

For automatic translation, `npm run translate` runs the configured, billable `gemini-api` CLI for step 2 and step 3. It sends pending text to Google, including non-draft work that may not yet be published. Run it only when that is appropriate. Use `npm run translate -- photos` for just the catalog or pass a post folder name for one post. It **regenerates the entire Spanish file** for a changed post. Save any edits first and review the diff afterward. For small changes, updating the existing translation with a coding assistant preserves more of your edits.

`npm run translate:check` runs before production builds. Missing or stale translations fail the check. Builds and page views never call a translation service. English and Spanish share image files, slugs, dates, tags and draft status. Both sets of pages and RSS feeds are static. The header links directly to the same page in the other language. A URL without the Spanish prefix always opens in English.

### Blog Posts

**Photography Journal** - Create folder in `src/content/photography-journal/{slug}/index.mdx`:
```markdown
---
title: "Your Story"
description: "Brief description"
date: 2024-03-15
location: "Tokyo, Japan"
featuredImage: ../../../photography/street/photo.jpg
tags: ["travel", "japan"]
---
Your content here...
```
Non-portfolio images can be co-located in the post folder and referenced as `./image.jpg`.

**Writings** - Create folder in `src/content/writings/{slug}/index.mdx`:
```markdown
---
title: "Your Post"
description: "Brief description"
date: 2024-03-15
featuredImage: ./featured.png
tags: ["tutorial"]
---
Your content here...
```
Images are co-located in the post folder.

### Embedding Images in Posts

To embed optimized images within post content (not just as featured image), use MDX:

1. **Rename file to `.mdx`** (e.g., `my-post.mdx`)

2. **Import and use the InlineFigure component**:

```mdx
---
title: "My Photo Story"
description: "Description"
date: 2024-03-15
tags: ["travel"]
draft: false
---

import InlineFigure from '../../../components/InlineFigure.astro';
import photo1 from '../../photography/nature/us-georgia-nature-1.jpg';
import photo2 from '../../photography/nature/us-georgia-nature-2.jpg';

Here's some introductory text.

<InlineFigure src={photo1} alt="Mountain vista at sunrise" caption="Optional caption here" />

More narrative text here.

<InlineFigure src={photo2} alt="Wildflowers in meadow" />
```

**InlineFigure features:**

- Responsive images at multiple widths (400, 800, 1200, 1792px)
- Multiple formats (AVIF → WebP → fallback)
- Lazy loading by default (use `loading="eager"` for above-fold images)
- Dark mode support for figcaptions
- High quality (90%) for crisp photography display
- Proper `sizes` attribute for optimal browser image selection

### Image Carousels in Posts

For a set of tall, text-heavy images such as story cards, use `CardCarousel`. It shows one image at a time; clicking an image or the enlarge button opens the Lightbox, which scrolls through the whole set with no captions.

```mdx
import CardCarousel from '../../../components/CardCarousel.astro';
import card1 from './01-intro.png';
import card2 from './02-stats.png';

<CardCarousel
  label="My cards"
  cards={[
    { src: card1, alt: 'Description of card 1' },
    { src: card2, alt: 'Description of card 2' },
  ]}
/>
```

Use one `CardCarousel` per page (it renders its own Lightbox). Example: `src/content/writings/2026-12-05-claude-wrapped/`.

### Images

- **Portfolio photos**: `src/photography/{category}/` (nature, street, concert)
- **Journal/Writings images**: Co-located in post folders
- Keep full-resolution portfolio and journal JPEGs in a separate private archive. Commit web exports through Git LFS.
- Astro emits the source exports and generates URLs for Vercel to resize on request.
- Social link previews use a 1200×630 JPEG cropped from each post's hero, generated at build time at `/og/{section}/{slug}.jpg` (`src/utils/socialImage.ts`).

### Prepare JPEGs

Archive your originals outside the checkout first. Pass one or more JPEGs from that archive to the preparation command.

```bash
npm run photo:prepare -- /path/to/exports/*.jpg
# For the homepage hero, pass one file separately
npm run photo:prepare -- --hero /path/to/hero.jpg
```

The command writes to `src/photography/_staging/` and refuses to overwrite files. It preserves the crop, honors EXIF orientation and limits the long edge to 2,560px (3,840px for a hero). Resized JPEGs use quality 90 and 4:4:4 chroma. Small correctly oriented JPEGs are copied unchanged, including their metadata. Review metadata before publishing. You can also export directly from Lightroom at these dimensions.

Move journal copies into the post folder or reference existing portfolio exports. Keep illustrations, carousel cards and downloadable Encuentro files separate from this workflow.

### Portfolio Photos

**Quick Add (single photo)**:

Move the prepared file into its category directory first. Both import commands check dimensions.

```bash
npm run photo:add
```

**Bulk Import (recommended)**:

```bash
# 1. Prepare [country]-[location]-[category]-[number].jpg files as above

# 2. Generate a CSV template (save any existing staging CSV first)
npm run photo:template

# 3. Edit _staging/photo-template.csv (add captions, review metadata)

# 4. Move photos to src/photography/{category}/

# 5. Import
npm run photo:import -- src/photography/_staging/photo-template.csv --dry-run
npm run photo:import src/photography/_staging/photo-template.csv
```

**Bulk Update**:

```bash
npm run db:export-csv                           # Export to CSV
# Edit backups/photos-export.csv in Excel
npm run photo:update backups/photos-export.csv  # Import changes
```

**Featured System**:

- `homepage_featured`: Controls the homepage hero image only
  - `1` = This photo is the homepage hero
  - `0` = Not the hero image
- `category_featured`: Controls portfolio page display
  - `0` = Not featured (hidden from portfolio)
  - `1` = Category navigation thumbnail + highest priority
  - `2-4` = Featured with decreasing priority
  - `/portfolio` shows top 6 per category; `/portfolio/[category]` shows all
- `country_featured`: Controls country navigation on `/portfolio/all-countries`
  - `1` = Country navigation thumbnail (one per country)
  - `0` = Not the country thumbnail

See [CLAUDE.md](./CLAUDE.md) for detailed workflows and SQL queries.

## Image Guidelines

Keep `imagesConfig.sizes` in `astro.config.mjs` in sync with the image components. Vercel rounds unsupported widths and filters responsive candidates.

**Recommended Dimensions (2x retina coverage)**:

| Context | Aspect Ratio | Dimensions |
|---------|--------------|------------|
| Homepage Hero | 16:9 | 3840×2160px |
| Portfolio Grids | Native | 2560px long edge (280px row height) |
| Journal/Writings Thumbnails | 16:9 | 800×450px |
| Journal Hero | Native | 1792px display request |
| Social Preview | 1.91:1 | 1200×630px JPEG, generated from the hero |

- **Portfolio**: Native aspect ratios preserved in justified grid layout
- **Thumbnails**: 16:9 with `object-fit: cover`
- **Upload**: JPG/PNG at 85-95% quality
- **Naming**: `[country]-[location]-[category]-[number].jpg`

See [CLAUDE.md](./CLAUDE.md) for detailed image specifications.

## Commands

| Command | Action |
|---------|--------|
| `npm run dev` | Start dev server at `localhost:4321` |
| `npm run build` | Build production site |
| `npm run preview` | Preview production build |
| **Photo Management** | |
| `npm run photo:prepare -- [--hero] <files...>` | Prepare JPEGs in staging from archived originals |
| `npm run photo:add` | Interactive CLI to add single photo |
| `npm run photo:template` | Generate CSV template from staging |
| `npm run photo:import <csv>` | Bulk import photos |
| `npm run photo:update <csv>` | Bulk update existing photos |
| **Database** | |
| `npm run db:export` | Export to JSON |
| `npm run db:export-csv` | Export to CSV |

## Deployment

**Vercel**: Auto-deploy from GitHub with Git LFS support

Use `npm run dev` for regular work. A production build puts the web exports in `dist/` and copies them to `.vercel/output/static/`. Neither generated directory needs to be committed. The local LFS cache holds an additional copy, and previous versions may continue to use remote LFS storage.

## Customization

- **Site metadata**: `src/layouts/BaseLayout.astro`
- **Navigation**: `src/components/Header.astro`
- **Styling**: `tailwind.config.js`
- **Domain**: `astro.config.mjs`

## Project Structure

```
src/
├── components/
│   ├── Lightbox.astro         # Photo lightbox with auto-initialization
│   ├── CardCarousel.astro     # One-at-a-time image carousel that opens the Lightbox
│   └── PhotoGridItem.astro    # Reusable photo grid button
├── content/
│   ├── photography-journal/   # Travel photo stories (folder-per-post)
│   ├── writings/              # Blog posts (folder-per-post)
│   └── pages/                 # Standalone pages (about.md)
├── db/
│   ├── photos.db              # Portfolio metadata (SQLite)
│   └── schema.sql
├── photography/               # Portfolio photos
│   ├── _staging/              # Bulk import staging
│   ├── nature/
│   ├── street/
│   └── concert/
├── scripts/
│   ├── shared/validation.ts   # Shared CLI validation utilities
│   └── ...                    # CLI tools (photo management)
├── pages/                     # File-based routing
└── utils/
    ├── db.ts                  # Database queries
    ├── imageLoader.ts         # Dynamic image imports
    ├── categories.ts          # Category configuration
    └── processPhotos.ts       # Shared image processing
```

---

**Documentation**: See [CLAUDE.md](./CLAUDE.md) for detailed technical documentation

**License**: MIT
