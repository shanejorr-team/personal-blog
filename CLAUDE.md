# Photography Blog & Portfolio

An Astro-based photography blog with TypeScript and Tailwind CSS.

## Technical Stack

- **Astro** - Static site generator with file-based routing
- **Tailwind CSS** - Utility-first CSS framework with dark mode support
- **TypeScript** - Strict mode enabled
- **Content Collections** - Type-safe content management for blog posts
- **SQLite** - Database for portfolio photo metadata (via better-sqlite3)
- **Git LFS** - Large File Storage for managing high-resolution photography

## Git Large File Storage (LFS)

This repository uses **Git LFS** to efficiently manage large photo files. All photography images (JPG, PNG, WebP, AVIF, etc.) are stored in Git LFS rather than directly in the Git repository.

### Why Git LFS?

Keep full-resolution portfolio and journal originals in a verified private archive outside the checkout. Store web exports through LFS. Committing full-resolution photos directly to Git would:
- Create a multi-gigabyte repository
- Slow down git operations (clone, pull, status)
- Bloat the `.git` folder with every photo version in history

Git LFS solves this by:
- Storing only small pointer files (~150 bytes) in the Git repository
- Keeping actual photos in LFS storage
- Downloading photos on-demand when needed
- Maintaining fast git operations regardless of photo collection size

### Files Tracked by LFS

The following file types are automatically tracked by LFS (configured in [.gitattributes](.gitattributes)):

**Photography formats:**
- `*.jpg`, `*.jpeg` - JPEG images (primary format)
- `*.png` - PNG images
- `*.webp`, `*.avif` - Modern web formats
- `*.tif`, `*.tiff` - High-quality formats

**Video formats** (for future use):
- `*.mp4`, `*.mov`, `*.avi`, `*.webm`

**Design files** (for future use):
- `*.psd`, `*.ai`, `*.sketch`, `*.fig`

**Note:** SVG files are NOT in LFS as they are text-based and Git handles them efficiently.

### Setup for New Contributors

If you're cloning this repository:

1. **Install Git LFS** (one-time setup):
   ```bash
   # macOS
   brew install git-lfs

   # Linux
   apt-get install git-lfs  # Debian/Ubuntu
   yum install git-lfs      # RedHat/CentOS

   # Windows
   # Download from https://git-lfs.github.com/
   ```

2. **Initialize Git LFS**:
   ```bash
   git lfs install
   ```

3. **Clone the repository**:
   ```bash
   git clone https://github.com/shanejorr-team/personal-blog.git
   cd personal-blog
   ```

   Git LFS will automatically download the photo files during clone.

4. **Verify LFS files**:
   ```bash
   git lfs ls-files
   # Should show all tracked photos
   ```

### Working with LFS Files

**Normal git commands work as expected:**
```bash
git add src/photography/nature/new-photo.jpg
git commit -m "Add new photo"
git push
```

Git LFS handles the large file transfer automatically.

**Checking LFS status:**
```bash
git lfs ls-files              # List all LFS-tracked files
git lfs status                # Show LFS file status
```

### Deployment Considerations

Keep Git LFS enabled in Vercel's Git settings. Astro emits web exports into `dist/`, then the Vercel adapter copies them into `.vercel/output/static/`. Vercel optimizes those exports on request. Use `npm run dev` for routine work. Keep `imagesConfig.sizes` aligned with the component widths.

LFS downloads use bandwidth and replacing files adds new versions to remote storage. Check the repository owner's usage in GitHub billing.

### Important Notes

- Build outputs in `dist/` are **not** in LFS (already in `.gitignore`)
- LFS files appear as normal files in your working directory
- First clone may take several minutes to download all photos
- The local `.git/lfs/objects` cache can be as large as all checked-out photos or larger
- History rewrites (like the initial LFS migration) require force push

## Project Structure

```
/
├── backups/                 # JSON exports from database (gitignored)
├── public/
├── src/
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── Breadcrumbs.astro
│   │   ├── DarkModeToggle.astro
│   │   ├── Lightbox.astro   # Photo lightbox with auto-initialization
│   │   ├── CardCarousel.astro  # One-at-a-time image carousel that opens the Lightbox
│   │   └── PhotoGridItem.astro  # Reusable photo grid button component
│   ├── content/
│   │   ├── config.ts        # Content collection schemas
│   │   ├── pages/           # Standalone pages (e.g., about.md)
│   │   ├── photography-journal/  # MDX posts (folder-per-post with co-located images)
│   │   │   └── {slug}/      # Each post is a folder
│   │   │       ├── index.mdx    # Post content
│   │   │       └── *.jpg        # Non-portfolio images co-located with post
│   │   ├── writings/        # MDX posts (folder-per-post with co-located images)
│   │   │   └── {slug}/      # Each post is a folder
│   │   │       ├── index.mdx    # Post content
│   │   │       └── *.png        # Illustrations co-located with post
│   │   └── adoption/        # Adoption journey posts (folder-per-post)
│   │       └── {slug}/      # Each post is a folder
│   │           ├── index.mdx    # Post content
│   │           └── *.png        # Images co-located with post
│   ├── db/
│   │   ├── photos.db        # SQLite database with photo metadata
│   │   └── schema.sql       # Database schema definition
│   ├── photography/         # Portfolio-worthy photos
│   │   ├── _staging/        # Staging directory for bulk imports
│   │   ├── nature/
│   │   ├── street/
│   │   └── concert/
│   ├── layouts/
│   │   └── BaseLayout.astro
│   ├── pages/               # File-based routing
│   │   ├── index.astro
│   │   ├── about.astro
│   │   ├── journal/
│   │   │   ├── index.astro
│   │   │   └── [slug].astro
│   │   ├── writings/
│   │   │   ├── index.astro
│   │   │   └── [slug].astro
│   │   ├── adoption/
│   │   │   ├── index.astro
│   │   │   └── [slug].astro
│   │   ├── portfolio/
│   │   │   ├── index.astro
│   │   │   ├── [category].astro
│   │   │   └── [country].astro
│   │   ├── rss-journal.xml.ts
│   │   ├── rss-writings.xml.ts
│   │   └── rss-adoption.xml.ts
│   ├── scripts/             # CLI tools for database management
│   │   ├── shared/
│   │   │   └── validation.ts  # Shared validation utilities
│   │   ├── migrate-json-to-db.ts  # One-time migration from JSON
│   │   ├── add-photo.ts     # Interactive CLI for adding photos
│   │   ├── generate-template.ts # Generate CSV template from staging
│   │   ├── import-photos-csv.ts # Bulk import from CSV
│   │   ├── update-photos-csv.ts # Bulk update from CSV
│   │   └── export-backup.ts # Export database to JSON
│   ├── styles/
│   │   └── global.css
│   └── utils/
│       ├── db.ts            # Database query functions
│       ├── helpers.ts
│       ├── imageLoader.ts   # Dynamic image imports using Vite glob
│       ├── categories.ts    # Category configuration (titles, nav info)
│       └── processPhotos.ts # Shared image processing for portfolio pages
```

## Content Schemas

### Bilingual publishing

Use the project `translate` skill for Spanish content updates (`$translate` in Codex, `/translate` in Claude Code). Both use `.claude/skills/translate/SKILL.md` through the shared skills directory.

- Write and import in English. Generate static Spanish pages at `/es/` using the same Astro templates. Use `locale(Astro.url)` for interface strings, dates, links and photo metadata. Preserve English identifiers for routes, filters and database queries. Both versions of Encuentro must stay out of the sitemap and have noindex metadata.
- After English edits or photo imports, run `npm run translate:pending`. Translate pending content directly into natural Latin American Spanish, keeping the author's voice and legal precision. Do not send personal material to an external translation service without approval. The optional `npm run translate` command uses the paid Gemini API and rewrites changed translations in full.
- Keep Spanish posts beside `index.md[x]` as `es.md[x]` with matching extension. For pages use `about.es.md`. Translate title, description, location when present, all prose, notes, captions, carousel labels and alt text. Retain imports, links, citations, filenames and JSX. Add `/es` to site page links. Reuse English dates, tags, draft status and featured images through `src/i18n/content.ts`. Set `sourceHash` from the pending report after translating. Skip drafts.
- Fill missing keys in `src/i18n/es.json` under `places`, `captions` and `tags`. Keep English SQLite and CSV input unchanged. Run `npm run build` followed by `npm run test:i18n` and review both versions. Include translations in the same commit as their source.

### Photography Journal Posts
Location: `src/content/photography-journal/{slug}/index.mdx`

Uses **folder-per-post structure** with co-located images:

```
src/content/photography-journal/2025-12-01-argentina-cerro-penitentes-summit/
├── index.mdx           # Post content
└── *.jpg               # Non-portfolio images co-located with post
```

**Frontmatter:**
```markdown
---
title: string
description: string
date: Date
location?: string
country?: string
featuredImage?: ./image.jpg or ../../../photography/nature/photo.jpg
tags: string[]
draft: boolean
---
```

**Inline images (MDX):**
```jsx
import InlineFigure from '../../../components/InlineFigure.astro';
import photo from './photo.jpg';

<InlineFigure src={photo} alt="Description" caption="Optional caption text" />
```

The `InlineFigure` component provides:

- Responsive images at multiple widths (400, 800, 1200, 1792px)
- Modern formats (AVIF, WebP) with automatic fallback
- Lazy loading by default (`loading="eager"` for above-fold images)
- Dark mode support for figcaptions
- High quality (90%) for crisp photography display
- Proper `sizes` attribute for optimal browser image selection

**Note:** Non-portfolio images are co-located with the post for easier management. Portfolio images (in `src/photography/`) can still be referenced via relative paths like `../../../photography/nature/photo.jpg`. The slug is derived from the folder name.

### Writings Posts
Location: `src/content/writings/{slug}/index.mdx`

Uses **folder-per-post structure** with co-located images:

```
src/content/writings/2025-12-01-llm-audience/
├── index.mdx           # Post content
├── featured.png        # Featured image
└── llm-pretraining.png # Inline illustrations
```

**Frontmatter:**
```markdown
---
title: string
description: string
date: Date
featuredImage?: ./image.png  # Relative to post folder
tags: string[]
draft: boolean
---
```

**Inline images (MDX):**
```jsx
import InlineFigure from '../../../components/InlineFigure.astro';
import illustration from './illustration.png';

<InlineFigure src={illustration} alt="Description" caption="Optional caption text" />
```

The `InlineFigure` component provides:

- Responsive images at multiple widths (400, 800, 1200, 1792px)
- Modern formats (AVIF, WebP) with automatic fallback
- Lazy loading by default (`loading="eager"` for above-fold images)
- Dark mode support for figcaptions
- High quality (90%) for crisp photography display
- Proper `sizes` attribute for optimal browser image selection

**Note:** Images are co-located with the post for easier management. Each post folder contains the MDX file and all its illustrations. The slug is derived from the folder name.

**Generating illustrations:** Use the `blog-illustrations` skill (`.agents/skills/blog-illustrations/SKILL.md` / `.claude/skills/blog-illustrations/SKILL.md`) whenever creating hero or inline illustrations or converting `{/* Illustration note ... */}` comments, so all posts maintain the site's light color-pencil style, 16:9 2K PNG dimensions, and style-anchor references.

**Image carousel with lightbox (MDX):**

For a set of tall, text-heavy images (e.g. story cards), `CardCarousel` shows one image at a time in a swipeable carousel with previous/next and enlarge buttons. Clicking an image or the enlarge button opens the site Lightbox, where the arrows scroll through the whole set. The Lightbox shows no caption block for these images, and they get the freed height.

```jsx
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

- Slides are `.photo-grid-item` buttons, so the Lightbox groups them by `data-group` the same way portfolio photos work. Lightbox and LQIP images use the portfolio settings (WebP, 90%), but are never upscaled past the original width.
- The carousel is at most 340px wide (and short enough to fit 62% of the viewport height); the frame takes the first image's aspect ratio.
- `CardCarousel` renders its own `<Lightbox />`: use one per page, and not on a page that already includes `<Lightbox />`.
- Example: `src/content/writings/2026-12-05-claude-wrapped/`.

**Data analysis posts:** Any data analysis for Writings/Other Writings posts should be conducted in Python. Visualizations should be created with Altair, with exported chart artifacts/specs suitable for embedding in the Astro site. Prefer Altair/Vega-Lite interactivity for tooltips, parameter controls, dropdowns, and similar article-friendly controls.

### Adoption Posts
Location: `src/content/adoption/{slug}/index.mdx`

Uses **folder-per-post structure** with co-located images (same as writings):

```
src/content/adoption/2026-01-15-our-adoption-journey/
├── index.mdx           # Post content
├── featured.png        # Featured image
└── *.png               # Inline images
```

**Frontmatter:**
```markdown
---
title: string
description: string
date: Date
featuredImage?: ./image.png  # Relative to post folder
tags: string[]
draft: boolean
---
```

**Note:** Adoption posts use the same schema and structure as Writings posts. Images are co-located with the post for easier management.

### Pages
Location: `src/content/pages/*.md`

```markdown
---
title: string
description: string
---

Content in standard Markdown format.
```

**Note:** Used for standalone pages like About. Simple schema with just title and description for SEO metadata.

### Portfolio Database
Location: `src/db/photos.db` (SQLite database)

**Database Schema:**
```sql
CREATE TABLE photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT UNIQUE NOT NULL,         -- e.g., us-georgia-nature-1.jpg
  category TEXT NOT NULL CHECK(category IN ('nature', 'street', 'concert')),
  caption TEXT NOT NULL CHECK(length(caption) > 0),
  location TEXT NOT NULL CHECK(length(location) > 0),  -- Specific location within country
  country TEXT NOT NULL CHECK(length(country) > 0),
  date TEXT,                             -- ISO 8601 date string
  sub_category TEXT,                     -- Grouping within category
  homepage_featured INTEGER,             -- 1 for hero image, 0 for other photos
  category_featured INTEGER,             -- Priority for category page (0-4)
  country_featured INTEGER,              -- 1 for country nav thumbnail, 0 otherwise
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
```

**Alt Text Generation:**
Alt text is automatically generated from photo metadata using the formula:
```
{country}, {location} - {caption}
```
Example: "United States, Northern Georgia - Fall colors at sunset atop Blood Mountain."

All three fields (country, location, caption) are required and cannot be empty, ensuring every photo has a descriptive, accessible alt attribute.

**Featured System:**
- `homepage_featured`: Controls only the hero image on the homepage
  - `1` = This photo is the homepage hero image
  - `0` = Not the hero image
- `category_featured`: Controls which photos appear on portfolio pages and their display order
  - `0` = Not featured (won't appear on portfolio pages)
  - `1` = Category navigation thumbnail (one per category, also highest priority in grid)
  - `2` = Featured on portfolio - high priority
  - `3` = Featured on portfolio - medium priority
  - `4` = Featured on portfolio - lower priority
  - Lower numbers appear first (sorted ascending)
- `country_featured`: Controls which photo represents each country on `/portfolio/all-countries`
  - `1` = Country navigation thumbnail (exactly one per country)
  - `0` = Not the country thumbnail
- Photos can be featured on homepage (as hero), category page, country page, or any combination

**Portfolio Organization:**
- **Homepage Hero**: Single photo with `homepage_featured = 1`
- **Category Navigation**: Photos with `category_featured = 1` (one per category for homepage Photography section)
- **Country Navigation** (`/portfolio/all-countries`): Photos with `country_featured = 1` (one per country)
  - Displays a thumbnail for each country linking to that country's page
  - Each country must have exactly one photo with `country_featured = 1`
- **Main portfolio page** (`/portfolio`): Shows up to 6 photos per category
  - Takes first 6 photos where `category_featured > 0`, sorted by priority
  - Links to full category pages
- **Category pages** (`/portfolio/[category]`): Shows ALL photos where `category_featured > 0`
  - Photos sorted by `category_featured` priority (ascending)
- **Country pages** (`/portfolio/[country]`): Shows all photos from country
  - Groups by `location` field within country
  - Displays all photos regardless of featured status

**Data Efficiency:**
- Single source of truth: One database for all portfolio metadata
- Indexed queries load only needed data per page
- Scales to thousands of photos without performance degradation
- Build-time queries ensure fast runtime performance

## Key Patterns

### Image Organization
**Single Source of Truth:** All images are stored with automatic optimization:
- **Portfolio photos**: `src/photography/{category}/` - organized by photo type
- **Journal images**: Co-located with posts in `src/content/photography-journal/{slug}/`
- **Writings illustrations**: Co-located with posts in `src/content/writings/{slug}/`

**Content Type Image Usage:**
- **Photography journal posts**: Non-portfolio images co-located in post folder; portfolio images referenced via relative paths
- **Portfolio galleries**: Metadata stored in SQLite database, images loaded through `imageLoader.ts`
- **Writings posts**: Images co-located in post folder, referenced as `./image.png`

**Technical Implementation:**
- **Portfolio images**: Loaded dynamically using Vite's `import.meta.glob()` in `src/utils/imageLoader.ts`
  - Database stores filename only (e.g., `us-georgia-nature-1.jpg`)
  - Full path constructed as `/photography/{category}/{filename}`
  - The image loader maps these paths to imported image objects at build time
  - Database queries in `src/utils/db.ts` provide type-safe metadata access
- **Journal images**: Co-located with posts using folder-per-post structure
  - Non-portfolio images stored alongside `index.mdx` in the post folder
  - Portfolio images referenced via relative paths like `../../../photography/{category}/filename.jpg`
  - Both frontmatter and inline imports supported
- **Writings images**: Co-located with posts using folder-per-post structure
  - Images stored alongside `index.mdx` in the post folder
  - Referenced with simple paths like `./featured.png` or `./illustration.png`
  - Both frontmatter and inline imports use the same co-located images

**Benefits:**
- Automatic image optimization (WebP conversion, resizing, quality adjustment)
- Dramatic file size reductions (1.1MB → ~200-400KB for assets, 2-3MB → ~500-800KB for portfolio)
- No image duplication
- Type-safe image references with build failures on missing images
- Easy maintenance - update once, changes everywhere
- Clear organization by content type and photo category
- Better Core Web Vitals and performance scores

### Routing
- File-based routing in `src/pages/`
- Dynamic routes use `[slug].astro` format
- Content fetched via Astro Content Collections API

### Image Paths
- **Portfolio images (metadata in SQLite database):**
  - Physical location: `src/photography/{category}/filename.jpg`
  - Database stores: `filename` (e.g., `us-georgia-nature-1.jpg`) and `category`
  - Full path constructed by `getPhotoPath()`: `/photography/{category}/{filename}`
  - Loaded via `imageLoader.ts` utility
  - Optimized by Vercel on request (WebP conversion, responsive sizes, lazy loading)
  - Lightbox optimization: Resized to max 1440px width, WebP format, 90% quality

- **Journal images (co-located):**
  - Physical location: `src/content/photography-journal/{slug}/` (same folder as post)
  - Reference path in frontmatter: `./featured.jpg` for co-located, or `../../../photography/nature/photo.jpg` for portfolio images
  - Inline imports: `import img from './photo.jpg'`
  - Non-portfolio images stored alongside `index.mdx` for easy management
  - Portfolio images can still be referenced via relative paths
  - Optimized by Vercel on request

- **Writings images (co-located):**
  - Physical location: `src/content/writings/{slug}/` (same folder as post)
  - Reference path in frontmatter: `./featured.png`
  - Inline imports: `import img from './illustration.png'`
  - Images stored alongside `index.mdx` for easy management
  - Optimized by Vercel on request

### Image Display Behavior

**All Portfolio Pages (Justified Grid):**

- **Homepage Featured Work Grid**: Uses justified grid layout
- **Main Portfolio Page**: Uses justified grid layout for featured photos
- **Category Pages**: Uses justified grid layout for all category photos
- **Country Pages**: Uses justified grid layout for all country photos

**Justified Grid Implementation:**
- Layout similar to Flickr/Google Photos
- Images maintain their **native aspect ratios** without forced cropping
- Flexbox-based layout with calculated dimensions
- Row height: 280px (fixed), widths vary based on actual image aspect ratio
- Formula: `width = 280px × image_aspect_ratio`
- Aspect ratios calculated at build time using Sharp
- Uses `object-fit: cover` to ensure clean fills
- Retina display support: 2x dimensions passed to Astro Image component
- Hover effects include `scale-110` transform on compatible devices
- Clean, professional rows preserving original compositions

**Technical Details:**
- Image dimensions read automatically at build time using Sharp library
- No manual dimension entry required in JSON files
- Fallback to 3:2 aspect ratio if image cannot be read
- Images optimized to AVIF/WebP format at 90% quality
- Lazy loading applied (except hero image)

**Journal & Writings Listing Pages:**

- 16:9 aspect ratio thumbnails with `object-fit: cover`
- Clean fills without letterboxing
- Hover effects on journal thumbnails

**Lightbox:**

- Uses raw `<img>` tag (not Astro Image component)
- Displays optimized images with `object-fit: contain`
- Encuentro offers separate downloads of the original album files
- Letterboxing/pillarboxing preserves aspect ratios
- Max constraints: 100% width, 70vh height (60vh on mobile)
- **Auto-initialization**: Automatically detects `.photo-grid-item` buttons and groups photos by `data-group` attribute
- Supports keyboard navigation (arrow keys, Escape)
- Works with Astro view transitions (re-initializes on `astro:page-load`)

**PhotoGridItem Component:**

Use `PhotoGridItem.astro` for consistent photo grid buttons across all portfolio pages:

```astro
<PhotoGridItem
  photo={processedPhoto}
  group="category-name"  <!-- Groups photos for lightbox navigation -->
  index={0}              <!-- Position in group for lightbox -->
/>
```

The component renders a button with all required data attributes for lightbox auto-initialization.

**Lightbox options and events:**

- `data-lightbox-hide-details="true"` on a grid button hides the caption block for that image and lets the image use the freed height (`calc(100dvh - 140px)` instead of 70vh). `CardCarousel` sets it.
- Closing the Lightbox dispatches a `lightbox:close` event on `document` with `detail.index`, the last image viewed. `CardCarousel` uses it to show that image after the Lightbox closes.
- The Lightbox resets margins on its images, so it works inside post content, where `.prose img` adds margins.

**Key Principle:** All portfolio pages preserve native aspect ratios using justified grid layout. Journal and writings listing pages use fixed aspect ratios with `object-fit: cover` for clean thumbnails. Full images always visible in lightbox with proper aspect ratios.

### Image Quality Settings

Requested display sizes and quality settings:

| Location         | Max Width  | Quality | Formats    |
| ---------------- | ---------- | ------- | ---------- |
| Lightbox         | 1440px     | 90%     | WebP       |
| Portfolio grid   | 2× display | 90%     | AVIF, WebP |
| Homepage hero    | 3840px     | 85%     | AVIF, WebP |
| Post hero images | 1792px     | 90%     | AVIF, WebP |
| Inline images    | 1792px     | 90%     | AVIF, WebP |
| LQIP placeholder | 20px       | 20%     | WebP       |
| Social preview   | 1200×630   | 82%     | JPEG       |

**Configuration locations:**

- Lightbox: `src/utils/processPhotos.ts` (DEFAULT_OPTIONS)
- Portfolio grid: `src/components/PhotoGridItem.astro`
- Hero images: `src/pages/journal/[slug].astro` and `src/pages/writings/[slug].astro`
- Inline images: `src/components/InlineFigure.astro`
- Card carousel (slides and lightbox): `src/components/CardCarousel.astro`
- Social preview images: `src/utils/socialImage.ts`

**Social preview images (Open Graph / Twitter cards):**

- Journal, writings and adoption posts with a `featuredImage` get a 1200×630 JPEG preview, center-cropped from the hero. The build writes it with Sharp to `/og/{journal|writings|adoption}/{slug}.jpg` through the static endpoint `src/pages/og/[section]/[slug].jpg.ts`.
- The post pages pass `getSocialImagePath()` to `BaseLayout`, which uses it for `og:image` and `twitter:image`. Do not pass `featuredImage.src`: that is the full original, often 8–10 MB, which exceeds the preview-image limits of X, LinkedIn and Facebook.
- Pages without a post hero use `public/og-image.jpg` (1200×630). The adoption index uses `public/adoption-og.jpg`.

### Dark Mode
- Implemented with Tailwind's `dark:` classes
- Toggle in header, preference saved to localStorage
- Configure with `darkMode: 'class'` in `tailwind.config.js`

### Content Collections & Database
- **Content Collections**: Blog posts and pages use Astro Content Collections
  - Schemas defined in `src/content/config.ts`
  - Type-safe querying with `getCollection()` and `getEntry()`
  - Collections: `photography-journal`, `writings`, `pages`
- **Portfolio Database**: Photos use SQLite database
  - Schema defined in `src/db/schema.sql`
  - Type-safe queries in `src/utils/db.ts`
  - Indexed for fast querying at scale

### Customization Locations
- Site metadata: `src/layouts/BaseLayout.astro`
- Site domain: `astro.config.mjs`
- Branding: `src/components/Header.astro`, `src/components/Footer.astro`
- Styles: `tailwind.config.js`, `src/styles/global.css`

## Photo Management Tools

### Adding New Photos

Archive full-resolution JPEGs privately outside the repo first. Run `npm run photo:prepare -- /path/to/exports/*.jpg` to create staged web copies (2,560px long edge, quality 90, 4:4:4, no enlargement). For one homepage hero use `npm run photo:prepare -- --hero /path/to/photo.jpg` (3,840px). Existing staged files are never overwritten. Small unrotated JPEGs retain their metadata. Review before publishing. Preserve filenames for the database and MDX. Exclude Encuentro downloads, illustrations and cards from batch resizing.

**Interactive CLI Tool** (for single photos):
```bash
npm run photo:add
```

Prompts for all photo metadata:
- Filename (must be in `src/photography/{category}/`)
- Category (nature, street, concert)
- Caption (required - used for alt text generation)
- Location (required - used for alt text generation)
- Country (required - used for alt text generation)
- Date, sub-category (optional)
- Homepage featured (1 for hero image, 0 otherwise)
- Category featured (any number for category portfolio)

**Staging Directory Workflow** (recommended for bulk imports):

For bulk imports, use the staging directory to generate a pre-populated CSV template:

```bash
# 1. Prepare web copies (use consistent naming: [country]-[location]-[category]-[number].jpg)
npm run photo:prepare -- /path/to/photos/*.jpg

# 2. Generate CSV template with metadata pre-populated from filenames
npm run photo:template
```

This creates `src/photography/_staging/photo-template.csv` with:
- `filename`, `category`, `location`, `country` columns **auto-populated from filename**
- Filename format: `[country]-[location]-[category]-[number].jpg`
  - Example: `us-north_georgia-nature-1.jpg`
  - Country: `us` → `United States` (title case, special conversion for 'us')
  - Location: `north_georgia` → `North Georgia` (underscores → spaces, title case)
  - Category: `nature` → `nature` (lowercase, must be valid: nature, street, concert)
- Invalid categories trigger warnings and are left blank in CSV
- Only valid image files included (.jpg, .jpeg, .png, .webp, .avif)
- System files (.DS_Store, etc.) excluded

**Complete Staging Workflow:**
1. Prepare web copies in `src/photography/_staging/` (use naming format: `[country]-[location]-[category]-[number].jpg`)
2. Run `npm run photo:template` to generate CSV with pre-populated metadata
3. Open `_staging/photo-template.csv` and review/edit:
   - **Review pre-populated fields**: category, location, country (auto-filled from filename)
   - **Fill in required field**: caption (used for alt text generation)
   - **Optionally fill in**: date, sub_category, homepage_featured, category_featured
4. Move photos from `_staging/` to `src/photography/{category}/`
5. Run `npm run photo:import -- src/photography/_staging/photo-template.csv --dry-run`
6. Run `npm run photo:import src/photography/_staging/photo-template.csv` to import

**CSV Bulk Import** (alternative manual workflow):
```bash
npm run photo:import photos.csv
npm run photo:import -- photos.csv --dry-run  # Preview without importing
```

**CSV Format:**
```csv
filename,category,caption,location,country,date,sub_category,homepage_featured,category_featured
us-example-nature-1.jpg,nature,Mountain sunset at golden hour,Rocky Mountains,United States,2024-03-15,Colorado,,1
turkey-istanbul-street-1.jpg,street,Busy market street scene,Istanbul,Turkey,2024-06-10,City Life,4,2
```

**Required columns:** `filename`, `category`, `caption`, `location`, `country`
**Optional columns:** `date`, `sub_category`, `homepage_featured`, `category_featured`

**Note:** Alt text is automatically generated as `{country}, {location} - {caption}`, so all three metadata fields are required to ensure accessibility.

**Validation:**
The import tool validates:
- ✅ All required columns present
- ✅ Category is valid (`nature`, `street`, `concert`)
- ✅ Date format is `YYYY-MM-DD`
- ✅ `homepage_featured` is 0 or 1
- ✅ `category_featured` is 0-4 (0=not featured, 1=nav thumbnail, 2-4=priority levels)
- ✅ `country_featured` is 0 or 1
- ✅ Photo files exist in correct directories
- ✅ No duplicate filenames (in CSV or database)

**Import Features:**
- Transaction-based (all succeed or all fail - atomic operation)
- Detailed error messages with row and column numbers
- Summary statistics by category
- Dry-run mode to preview changes
- Confirmation prompt before importing

**Template:**
Use `photo-import-template.csv` in the project root as a starting point.

**Workflow:**
1. Copy photos to `src/photography/{category}/`
2. Prepare CSV in Excel/Google Sheets using template
3. Export as CSV
4. Run `npm run photo:import -- photos.csv --dry-run` to validate
5. Run `npm run photo:import photos.csv` to import
6. Confirm and import completes

**Direct Database Access** (advanced):
Use [DB Browser for SQLite](https://sqlitebrowser.org/) to open `src/db/photos.db`:
- GUI interface for viewing and editing photos
- Bulk operations with SQL queries
- Example: `UPDATE photos SET sub_category = 'Appalachian Trail' WHERE location LIKE '%Blood Mountain%'`

### Updating Existing Photos

**CSV Update Workflow** (recommended for bulk metadata updates):

For bulk updates to existing photos (e.g., rewriting all captions in a new style):

```bash
# 1. Export all photos to CSV
npm run db:export-csv
# Creates: backups/photos-export.csv with all 186 photos

# 2. Edit metadata in Excel/Google Sheets
# - Open backups/photos-export.csv
# - Edit caption, location, country, or other columns
# - Keep filename column unchanged (used to identify photos)
# - Save as CSV

# 3. Preview changes
npm run photo:update backups/photos-export.csv --dry-run
# Shows: which photos will be updated and what fields will change

# 4. Apply updates
npm run photo:update backups/photos-export.csv
# Confirms, updates database, shows success summary
```

**CSV Format for Updates:**
```csv
filename,caption,location,country
us-example-nature-1.jpg,New caption text,Updated location,United States
turkey-istanbul-street-1.jpg,Another new caption,Istanbul,Turkey
```

**Update Features:**
- **Flexible updates:** Only columns present in CSV are updated (can update just captions, or multiple fields)
- **Identifier:** Uses `filename` to match existing photos (or `id` column)
- **Validation:** Same strict validation as import (caption/location/country cannot be empty, etc.)
- **Transaction-based:** All updates succeed or all fail (atomic operation)
- **Dry-run mode:** Preview changes before committing
- **Auto-timestamp:** `updated_at` field automatically set to current time

**Updateable Columns:**
- `caption` - Photo caption (required, used for alt text)
- `location` - Specific location (required, used for alt text)
- `country` - Country name (required, used for alt text)
- `date` - ISO 8601 date (YYYY-MM-DD)
- `sub_category` - Grouping within category
- `homepage_featured` - Hero image flag (1 for hero, 0 otherwise)
- `category_featured` - Portfolio display (0=hidden, 1=nav thumbnail, 2-4=priority)
- `country_featured` - Country nav thumbnail (1 for thumbnail, 0 otherwise)
- `category` - Photo category (note: changing category requires moving image files)

**Not updateable:**
- `id` - Auto-increment primary key
- `filename` - Used as identifier (would break image references)
- `created_at` - Original creation timestamp

**Example Use Cases:**
- Rewrite all 186 captions in a new style
- Update locations to be more specific
- Add dates to photos that are missing them
- Change featured status for multiple photos
- Bulk update sub-categories for organization

### Bulk Updates

**Common SQL Operations:**
```sql
-- Set sub-category for all photos from a location
UPDATE photos SET sub_category = 'Istanbul' WHERE location LIKE '%Istanbul%';

-- Make photo the homepage hero
UPDATE photos SET homepage_featured = 1 WHERE filename = 'photo.jpg';

-- Remove hero status (set another photo as hero first)
UPDATE photos SET homepage_featured = 0 WHERE homepage_featured = 1;

-- Set category featured for all photos in a country
UPDATE photos
SET category_featured = id
WHERE country = 'Turkey' AND category_featured IS NULL;
```

### Backup & Export

**Export to JSON** (for version control review):
```bash
npm run db:export
```

Creates JSON files in `backups/`:
- `nature.json`, `street.json`, `concert.json` - By category
- `complete-backup.json` - Full database with all metadata

**Note:** Backup files are gitignored but useful for:
- Reviewing changes in human-readable format
- Migrating to another system
- Disaster recovery

### Database Queries in Code

**Available Query Functions** (in `src/utils/db.ts`):

```typescript
// Homepage
getHomepageFeatured(): Photo  // Hero photo (homepage_featured = 1)

// Category pages
getCategoryNavigationPhotos(): Photo[]  // Nav thumbnails (category_featured = 1)
getAllCategoryPhotos(category: string): Photo[]  // Featured photos (category_featured > 0)

// Country pages
getCountryPhotos(country: string): Photo[]
getCountryFeaturedPhotos(): Photo[]  // One photo per country (country_featured = 1)
getAllCountries(): string[]

// Utility
getPhotoPath(photo: Photo): string  // Constructs full image path
getPhotoAlt(photo: Photo): string   // Generates alt text from metadata
```

**Shared Image Processing** (in `src/utils/processPhotos.ts`):

```typescript
// Process single photo with dimensions and imported image
processPhoto(photo: Photo): Promise<ProcessedPhoto>

// Process array of photos for portfolio grids
processPhotos(photos: Photo[]): Promise<ProcessedPhoto[]>

// Process navigation photos (category/country nav)
processNavPhotos(photos: Photo[]): Promise<ProcessedNavPhoto[]>
```

**Category Configuration** (in `src/utils/categories.ts`):

```typescript
// Category display info (title, description)
CATEGORY_INFO: Record<string, { title: string; description: string }>

// Category navigation info (name, url)
CATEGORY_NAV_INFO: Record<string, { name: string; url: string }>
```

### Workflow for Adding Photos

1. **Add the prepared web export** to `src/photography/{category}/`
   - Use descriptive filename: `{country}-{location}-{category}-{number}.jpg`
   - Example: `us-georgia-nature-1.jpg`, `turkey-istanbul-street-12.jpg`

2. **Add metadata** using CLI:
   ```bash
   npm run photo:add
   ```

3. **Verify** the photo appears on the site:
   - Run `npm run dev` to start development server
   - Check category page: `/portfolio/{category}`
   - If featured, check homepage and main portfolio page

4. **Commit changes**:
   ```bash
   git add src/photography/{category}/new-photo.jpg
   git add src/db/photos.db
   git commit -m "Add new photo: {description}"
   ```

### Scaling Considerations

The database architecture is designed to scale to thousands of photos:

- **Performance**: Indexed queries remain fast with 10,000+ photos
- **Maintainability**: No more giant JSON files to edit
- **Flexibility**: SQL queries support complex filtering and sorting
- **Type Safety**: TypeScript interfaces ensure data consistency
- **Build Time**: Only needed photos loaded per page (not all 2000+)

**Current Stats** (as example):
- 61 total photos
- 6 homepage featured
- 6 category featured
- Sub-second build times

**At Scale** (projected for 2000+ photos):
- ~2MB database file
- Same sub-second query times (thanks to indexes)
- 5-15 minute build times (due to image optimization)
- Easy bulk operations via SQL

## Important

When updating code, also update `README.md` and `CLAUDE.md` documentation.
