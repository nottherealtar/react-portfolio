# Adding a blog post

New posts are Markdown files in `blog/writing/`. The homepage source is separate: `mockup/src/variants/ember/`.

## Write

Create `blog/writing/your-slug.md`:

```markdown
---
title: Sentence case title
description: One or two sentences for the meta description and the index card.
date: 2026-12-09
tags: portfolio, web
draft: true
slug: your-slug
---

First paragraph.

## A section

- A point that is already true
```

`draft: true` renders the page with a review banner and `noindex`. It is omitted from `sitemap.xml` and `blog/rss.xml`. Set `draft: false` only when the facts are ones you are happy to have indexed.

Do not add employer work, client names that are not already on the public site, or numbers you cannot point at.

Optional front matter for images: `cover` (one of `a-server`, `b-design-system`, `c-espresso`, `d-homelab`, `e-workbench`), `kicker`, and `imageAlt`. The text-free plate is `media/blog/cover-<id>-1600x900.webp`. The OG card is drawn by `scripts/og/og_template.py` onto that plate.

## Swapping the next asset pack

Drop replacements in place. Do not rename the public paths.

- Default share image: `media/og/og-default-1200x630.jpg` (plus the `.webp` and `.avif` siblings).
- Hero posters: `media/hero/hero-poster-mobile-1080x1920`, `hero-poster-square-1440x1440`, and `hero-poster-desktop-2560x1440`, each as `.avif` and `.webp`.
- Ambient loop: `media/video/ambient-loop-1280x720.webm` and `.mp4`, with `ambient-loop-poster-1280x720.webp`.
- Blog plates: `media/blog/cover-*-1600x900.avif` and `.webp`.
- OG template mark and fonts: `scripts/og/tars-mark-cream.png` and `scripts/og/fonts/`. The same fonts are also served from `/fonts/` for `scripts/og/og-template.tsx`.
- Motion: set `--motion-ease` and `--motion-duration` in `mockup/src/variants/ember/index.css` and `styles/paper-blog.css` when `MOTION.md` arrives. Homepage motion is transform and opacity, except the oat band, which crossfades background colour.

Reduced motion keeps the hero on a flat `#e7e1d4` field. The poster and the ambient loop stay off in that case.

## Build

From the repository root:

```bash
python scripts/build_writing.py
python scripts/build_blog_posts.py
```

`build_writing.py` writes:

- `blog/<slug>.html` with a canonical URL, Article JSON-LD, reading time, tags, related posts, and `blog/og/<slug>.png`
- `blog/blog.html`, the index
- `blog/writing/manifest.json`, which the sitemap and RSS step reads

`build_blog_posts.py` refreshes `sitemap.xml` and `blog/rss.xml`. Automated files in `blog/auto/` stay on disk and stay out of both.

## What stays unpublished

`blog/auto/*.html` are the old generated digests. They are `noindex` and absent from the sitemap and RSS. The scheduled workflow in `.github/workflows/auto-blog.yml` no longer runs on a timer. Dispatch it only by typing `PUBLISH` if you ever want it back, and the template now emits `noindex` for any new digest.

The Tailwind CDN remains in the site Content-Security-Policy because five older handwritten pages and `404.html` still load `https://cdn.tailwindcss.com`. The new blog and the homepage do not. Removing that host from the policy means restyling those legacy pages off utility classes first.
