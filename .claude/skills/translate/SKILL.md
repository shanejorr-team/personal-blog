---
name: translate
description: Update Latin American Spanish translations for this blog’s English posts, About page, tags, places and photo captions. Use after edits or photo imports, or when asked to translate a particular post or check for pending translations.
---

# Translate the blog into Latin American Spanish

Translate directly in the current session. The similarly named `npm run translate` sends text to a paid Gemini API and rewrites whole files. Leave it unused unless Shane specifically requests it.

## Find the work

From the repository root, inspect `git status --short` and run `npm run --silent translate:pending`. The JSON lists non-draft posts and pages under `files` and groups missing catalog values under `missing`. If the command reports a structure error, compare the named translation with its source before continuing. Preserve unrelated edits.

With no arguments, handle all pending work. Respect a narrower request such as a post slug, photos only, or a read-only status check. For a single post include its missing tags. For photos include captions and places. If nothing is pending in scope, report that and stop unless asked to review existing translations or verify the build.

## Update the Spanish files

- Read each English `source` and its existing `dest`, if any. For updates, use `git diff HEAD -- <source>` when available to locate changes, then compare the full texts in case the English edits were already committed. Preserve reviewed Spanish and edit only affected passages, including additions, removals and moved figures.
- Write to the reported `dest`. Spanish frontmatter contains translated `title`, `description`, `location` when present, and the reported `sourceHash`. Astro inherits the date, draft status, tags and featured image. Copy the hash **only after** reconciling the full translation. Never update a hash just to clear the check.
- Translate headings, prose, link text, quotations, footnotes, figure captions, alt text, carousel labels and card descriptions. Keep Markdown structure, footnote identifiers, imports, JSX, asset paths, code, video IDs and external URLs intact. Prefix internal page destinations with `/es` once. Preserve query strings and fragments.
- In `src/i18n/es.json`, add each missing value as an exact English key under its reported group (`tags`, `places` or `captions`). Reuse established translations. Inspect photo context in read-only SQLite when a caption is ambiguous. Keep English sources, SQLite, CSV files and images unchanged.

## Voice and terminology

Use natural Latin American Spanish (`es-419`), with *tú* for one reader and *ustedes* for groups. Preserve Shane’s first-person voice, dry humor and level of formality. Keep letters formal and legal arguments precise. Preserve distinctions between obligations, possibilities and predictions. Retain numbers, units, citations and historical dates. Keep captions concise and alt text descriptive without adding details.

| English | Preferred Spanish |
| --- | --- |
| photography journal / portfolio | diario fotográfico / portafolio |
| photo caption / alt text | pie de foto / texto alternativo |
| hiking / landscape | senderismo / paisaje |
| intercountry adoption | adopción internacional |
| public charge | carga pública |
| ground of inadmissibility | causal de inadmisibilidad |
| data science / data cleaning | ciencia de datos / depuración de datos |
| large language models | grandes modelos de lenguaje (LLM), then LLM |

Use established Spanish place names and accents. Preserve band, venue and product names. Flag consequential ambiguities with the source passage and your recommended wording. Leave genuinely unresolved work pending.

## Verify

Reread the changed Spanish alongside the originals, including new untracked files. Check names, numbers, negations, links and image pairings. Run `npm run translate:check`, then `npm run build` and, after a successful build, `npm run test:i18n`. The build checks the whole site. If unrelated pending translations block a scoped request, report them and avoid testing stale output.

Summarize the posts and catalog entries updated, checks run, and remaining issues. Leave committing, pushing and deployment to a separate request.
