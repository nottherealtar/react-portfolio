#!/usr/bin/env python3
"""Build on-brand blog pages from blog/writing/*.md.

Source of truth for new posts is Markdown with YAML-ish front matter.
Drafts are rendered with a review banner and noindex, and are left out of
blog/writing/manifest.json entries that the sitemap/RSS builder publishes
(draft: true is set on those rows).

Usage:
    python scripts/build_writing.py
"""

from __future__ import annotations

import html
import json
import re
import subprocess
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WRITING = ROOT / "blog" / "writing"
MEDIA = ROOT / "media" / "blog"
OG_TOOL = ROOT / "scripts" / "og" / "og_template.py"
SITE = "https://www.tarsonlinecafe.work"


def write_og(post: dict) -> str:
    MEDIA.mkdir(parents=True, exist_ok=True)
    plate = ROOT / "media" / "blog" / f"cover-{post['cover']}-1600x900.webp"
    if not plate.is_file():
        raise SystemExit(f"Missing cover plate {plate}")
    out = MEDIA / post["slug"]
    subprocess.run(
        [
            sys.executable,
            str(OG_TOOL),
            "--title",
            post["title"],
            "--kicker",
            post["kicker"],
            "--date",
            post["date"],
            "--plate",
            str(plate),
            "--out",
            str(out),
        ],
        check=True,
    )
    for png in (Path(str(out) + "-og.png"), Path(str(out) + "-cover.png")):
        if png.exists():
            png.unlink()
    return f"/media/blog/{post['slug']}-og.jpg"


def parse_front_matter(raw: str) -> tuple[dict[str, str], str]:
    if not raw.startswith("---"):
        raise SystemExit("Post is missing front matter")
    end = raw.find("\n---", 3)
    if end == -1:
        raise SystemExit("Front matter is not closed")
    header = raw[3:end].strip()
    body = raw[end + 4 :].lstrip("\n")
    meta: dict[str, str] = {}
    for line in header.splitlines():
        if not line.strip() or ":" not in line:
            continue
        key, value = line.split(":", 1)
        meta[key.strip()] = value.strip().strip('"')
    return meta, body


def inline(text: str) -> str:
    escaped = html.escape(text)
    escaped = re.sub(r"`([^`]+)`", r"<code>\1</code>", escaped)
    escaped = re.sub(
        r"\[([^\]]+)\]\((https?://[^\s)]+|/[^)\s]+)\)",
        lambda match: f'<a href="{html.escape(match.group(2), quote=True)}">{match.group(1)}</a>',
        escaped,
    )
    return escaped


def markdown_to_html(body: str) -> str:
    lines = body.splitlines()
    out: list[str] = []
    list_open = False

    def close_list() -> None:
        nonlocal list_open
        if list_open:
            out.append("</ul>")
            list_open = False

    for line in lines:
        stripped = line.strip()
        if not stripped:
            close_list()
            continue
        if stripped.startswith("### "):
            close_list()
            out.append(f"<h3>{inline(stripped[4:])}</h3>")
        elif stripped.startswith("## "):
            close_list()
            out.append(f"<h2>{inline(stripped[3:])}</h2>")
        elif stripped.startswith("# "):
            close_list()
            out.append(f"<h2>{inline(stripped[2:])}</h2>")
        elif stripped.startswith("- "):
            if not list_open:
                out.append("<ul>")
                list_open = True
            out.append(f"<li>{inline(stripped[2:])}</li>")
        else:
            close_list()
            out.append(f"<p>{inline(stripped)}</p>")
    close_list()
    return "\n".join(out)


def reading_minutes(text: str) -> int:
    words = re.findall(r"[A-Za-z0-9']+", text)
    return max(1, round(len(words) / 220))


def truthy(value: str | None) -> bool:
    return str(value or "").strip().lower() in {"1", "true", "yes", "draft"}


def nav_markup(current: str | None) -> str:
    def item(href: str, label: str, key: str) -> str:
        current_attr = ' aria-current="page"' if current == key else ""
        return f'<a href="{href}"{current_attr}>{label}</a>'

    return f"""<nav aria-label="Site">
      {item("/", "Portfolio", "portfolio")}
      {item("/blog/blog.html", "Blog", "blog")}
      {item("/#contact", "Contact", "contact")}
    </nav>"""


def chrome(
    title: str,
    description: str,
    canonical: str,
    robots: str,
    og_image: str,
    json_ld: str,
    body: str,
    *,
    nav_current: str | None = None,
) -> str:
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(description)}" />
  <link rel="canonical" href="{html.escape(canonical)}" />
  <meta name="robots" content="{robots}" />
  <meta name="author" content="Joshua Coetzer" />
  <meta name="theme-color" content="#fffef2" />
  <meta property="og:title" content="{html.escape(title)}" />
  <meta property="og:description" content="{html.escape(description)}" />
  <meta property="og:url" content="{html.escape(canonical)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="TarsOnlineCafe" />
  <meta property="og:locale" content="en_ZA" />
  <meta property="og:image" content="{SITE}{og_image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{html.escape(title)}" />
  <meta name="twitter:description" content="{html.escape(description)}" />
  <meta name="twitter:image" content="{SITE}{og_image}" />
  <link rel="alternate" type="application/rss+xml" title="TarsOnlineCafe Blog" href="{SITE}/blog/rss.xml" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <link rel="preload" as="font" type="font/woff2" href="/fonts/inter-latin-400.woff2" crossorigin />
  <link rel="stylesheet" href="/fonts/inter.css" />
  <link rel="stylesheet" href="/styles/paper-blog.css" />
  <script type="application/ld+json">{json_ld}</script>
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="top">
    <a class="brand" href="/">Tars<span>OnlineCafe</span></a>
    {nav_markup(nav_current)}
  </header>
  {body}
  <footer class="foot">
    <p>TarsOnlineCafe · Joshua Coetzer · Johannesburg</p>
    <p><a href="/">Portfolio</a> · <a href="/blog/rss.xml">RSS</a> · <a href="https://github.com/nottherealtar">GitHub</a></p>
  </footer>
</body>
</html>
"""


def article_ld(post: dict, canonical: str, og_path: str) -> str:
    payload = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": post["title"],
        "description": post["description"],
        "datePublished": post["date"],
        "dateModified": post["date"],
        "inLanguage": "en-ZA",
        "wordCount": post["words"],
        "timeRequired": f"PT{post['minutes']}M",
        "keywords": post["tags"],
        "image": f"{SITE}{og_path}",
        "author": {
            "@type": "Person",
            "@id": f"{SITE}/#joshua",
            "name": "Joshua Coetzer",
            "url": f"{SITE}/",
        },
        "publisher": {
            "@type": "Organization",
            "name": "TarsOnlineCafe",
            "url": SITE,
            "logo": {"@type": "ImageObject", "url": f"{SITE}/favicon-512.png"},
        },
        "mainEntityOfPage": canonical,
    }
    return json.dumps(payload, ensure_ascii=False)


def load_posts() -> list[dict]:
    posts = []
    for path in sorted(WRITING.glob("*.md")):
        meta, body = parse_front_matter(path.read_text(encoding="utf-8"))
        slug = meta.get("slug") or path.stem
        words = len(re.findall(r"[A-Za-z0-9']+", body))
        tags = [part.strip() for part in meta.get("tags", "").split(",") if part.strip()]
        posts.append(
            {
                "slug": slug,
                "title": meta["title"],
                "description": meta["description"],
                "date": meta.get("date") or date.today().isoformat(),
                "tags": tags,
                "draft": truthy(meta.get("draft")),
                "review": meta.get("review", ""),
                "cover": meta.get("cover") or "e-workbench",
                "kicker": meta.get("kicker") or "Notes",
                "image_alt": meta.get("imageAlt") or meta["title"],
                "body": body,
                "html": markdown_to_html(body),
                "words": words,
                "minutes": reading_minutes(body),
                "source": path.name,
            }
        )
    posts.sort(key=lambda post: post["date"], reverse=True)
    return posts


def related(post: dict, posts: list[dict]) -> list[dict]:
    others = [item for item in posts if item["slug"] != post["slug"] and not item["draft"]]
    tagged = [item for item in others if set(item["tags"]) & set(post["tags"])]
    pool = tagged or others
    return pool[:2]


def cover_picture(post: dict) -> str:
    base = f"/media/blog/cover-{html.escape(post['cover'])}-1600x900"
    alt = html.escape(post["image_alt"])
    return (
        f'<picture class="cover"><source srcset="{base}.avif" type="image/avif" />'
        f'<source srcset="{base}.webp" type="image/webp" />'
        f'<img src="{base}.webp" alt="{alt}" width="1600" height="900" decoding="async" /></picture>'
    )


def render_post(post: dict, posts: list[dict]) -> None:
    og_path = write_og(post)
    canonical = f"{SITE}/blog/{post['slug']}.html"
    robots = "noindex, follow" if post["draft"] else "index, follow, max-image-preview:large"
    banner = ""
    if post["draft"]:
        note = post["review"] or "Draft — not indexed until the facts are confirmed."
        banner = f'<p class="draft">Draft · {html.escape(note)}</p>'
    tags = "".join(f"<li>{html.escape(tag)}</li>" for tag in post["tags"])
    rel_items = []
    for item in related(post, posts):
        rel_items.append(
            f'<li><a href="/blog/{html.escape(item["slug"])}.html">{html.escape(item["title"])}</a></li>'
        )
    related_html = ""
    if rel_items:
        related_html = "<aside class=\"related\"><h2>Related</h2><ul>" + "".join(rel_items) + "</ul></aside>"
    main = f"""
  <main id="content" class="sheet">
    <p class="kicker"><a href="/blog/blog.html">Blog</a> · {html.escape(post["date"])} · {post["minutes"]} min read</p>
    {banner}
    <h1>{html.escape(post["title"])}</h1>
    {cover_picture(post)}
    <p class="dek">{html.escape(post["description"])}</p>
    <ul class="tags">{tags}</ul>
    <article>
      {post["html"]}
    </article>
    {related_html}
  </main>
"""
    page = chrome(
        f"{post['title']} | TarsOnlineCafe",
        post["description"],
        canonical,
        robots,
        og_path,
        article_ld(post, canonical, og_path),
        main,
        nav_current=None,
    )
    (ROOT / "blog" / f"{post['slug']}.html").write_text(page, encoding="utf-8")


def render_index(posts: list[dict]) -> None:
    def card(post: dict) -> str:
        flag = '<span class="flag">Draft</span>' if post["draft"] else ""
        return f"""
        <article class="card">
          {cover_picture(post)}
          <p class="meta">{html.escape(post["date"])} · {post["minutes"]} min · {", ".join(html.escape(tag) for tag in post["tags"])}</p>
          <h2><a href="/blog/{html.escape(post["slug"])}.html">{html.escape(post["title"])}</a> {flag}</h2>
          <p>{html.escape(post["description"])}</p>
        </article>
        """

    published = [post for post in posts if not post["draft"]]
    drafts = [post for post in posts if post["draft"]]
    earlier = """
        <article class="card">
          <p class="meta">2024-12-01 · Mathematics</p>
          <h2><a href="/blog/runge-kutta-4-method.html">Runge-Kutta 4 Method Explorer</a></h2>
          <p>An older note with an RK4 calculator. Kept for the archive.</p>
        </article>
        <article class="card">
          <p class="meta">2024-06-10 · Projects</p>
          <h2><a href="/blog/job-search-agent.html">Job Search Agent</a></h2>
          <p>An older note about an open-source job-search tool. Kept for the archive.</p>
        </article>
    """
    description = "Notes from Joshua Coetzer on the TarsOnlineCafe portfolio, public client work, and tools he publishes."
    graph = {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": f"{SITE}/blog/blog.html#blog",
        "name": "TarsOnlineCafe Blog",
        "url": f"{SITE}/blog/blog.html",
        "description": description,
        "inLanguage": "en-ZA",
        "author": {"@type": "Person", "@id": f"{SITE}/#joshua", "name": "Joshua Coetzer"},
        "blogPost": [
            {"@type": "BlogPosting", "headline": post["title"], "url": f"{SITE}/blog/{post['slug']}.html"}
            for post in published
        ],
    }
    main = f"""
  <main id="content" class="sheet">
    <p class="kicker">Blog</p>
    <h1>Notes from the cafe</h1>
    <p class="dek">{html.escape(description)} Older automated news digests are not listed here.</p>
    <div class="list">
      {''.join(card(post) for post in published)}
      {''.join(card(post) for post in drafts)}
    </div>
    <h2 class="earlier">Earlier notes</h2>
    <div class="list">{earlier}</div>
  </main>
"""
    page = chrome(
        "Blog | Joshua Coetzer, TarsOnlineCafe",
        description,
        f"{SITE}/blog/blog.html",
        "index, follow, max-image-preview:large",
        "/media/og/og-default-1200x630.jpg",
        json.dumps(graph, ensure_ascii=False),
        main,
        nav_current="blog",
    )
    # Index uses website type; the chrome helper sets og:type article. Patch it.
    page = page.replace('property="og:type" content="article"', 'property="og:type" content="website"', 1)
    (ROOT / "blog" / "blog.html").write_text(page, encoding="utf-8")
    (ROOT / "blog" / "index.html").write_text(
        '<!DOCTYPE html><meta http-equiv="refresh" content="0; url=/blog/blog.html"><link rel="canonical" href="https://www.tarsonlinecafe.work/blog/blog.html"><title>Blog</title>',
        encoding="utf-8",
    )


def write_manifest(posts: list[dict]) -> None:
    rows = []
    for post in posts:
        rows.append(
            {
                "title": post["title"],
                "date": post["date"],
                "category": ", ".join(post["tags"]) or "Notes",
                "summary": post["description"],
                "link": f"{post['slug']}.html",
                "draft": post["draft"],
                "automated": False,
            }
        )
    (WRITING / "manifest.json").write_text(json.dumps(rows, indent=2) + "\n", encoding="utf-8")


def main() -> int:
    posts = load_posts()
    if not posts:
        raise SystemExit("No markdown posts in blog/writing")
    for post in posts:
        render_post(post, posts)
    render_index(posts)
    write_manifest(posts)
    print(f"Wrote {len(posts)} posts, index, and manifest")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
