#!/usr/bin/env python3
"""Re-wrap existing /blog/auto HTML in the paper template. Keeps URLs and noindex."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUTO = ROOT / "blog" / "auto"

CHROME_HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>{title}</title>
  <meta name="description" content="{description}" />
  <link rel="canonical" href="{canonical}" />
  <meta name="robots" content="noindex, follow" />
  <meta name="author" content="Joshua Coetzer" />
  <meta name="theme-color" content="#fffef2" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{description}" />
  <meta property="og:url" content="{canonical}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="TarsOnlineCafe" />
  <meta property="og:locale" content="en_ZA" />
  {ld}
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <link rel="preload" as="font" type="font/woff2" href="/fonts/inter-latin-400.woff2" crossorigin />
  <link rel="stylesheet" href="/fonts/inter.css" />
  <link rel="stylesheet" href="/styles/paper-blog.css" />
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="top">
    <a class="brand" href="/">Tars<span>OnlineCafe</span></a>
    <nav aria-label="Site">
      <a href="/">Portfolio</a>
      <a href="/blog/blog.html" aria-current="page">Blog</a>
      <a href="/#contact">Contact</a>
    </nav>
  </header>
  <main id="content" class="sheet">
    <article>
{body}
    </article>
  </main>
  <footer class="foot">
    <p>TarsOnlineCafe · Joshua Coetzer · Johannesburg</p>
    <p><a href="/">Portfolio</a> · <a href="/blog/rss.xml">RSS</a> · <a href="https://github.com/nottherealtar">GitHub</a></p>
  </footer>
</body>
</html>
"""


def attr(text: str, name: str) -> str:
    match = re.search(rf'<meta[^>]+name="{name}"[^>]+content="([^"]*)"', text)
    if not match:
        match = re.search(rf'<meta[^>]+content="([^"]*)"[^>]+name="{name}"', text)
    return match.group(1) if match else ""


def clean_body(inner: str) -> str:
    inner = re.sub(r"\sstyle=\"[^\"]*\"", "", inner)
    inner = inner.replace('class="eyebrow"', 'class="kicker"')
    inner = inner.replace('class="lede"', 'class="dek"')
    inner = inner.replace("← Back to journal", "Back to blog")
    inner = inner.replace("← Back to blog", "Back to blog")
    inner = inner.replace('<a class="back" href="/blog/blog.html">Back to blog</a>', '<p class="actions"><a href="/blog/blog.html">Back to blog</a></p>')
    return inner.strip()


def restyle(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    title_match = re.search(r"<title>(.*?)</title>", text, re.S)
    canon_match = re.search(r'rel="canonical" href="([^"]+)"', text)
    og_match = re.search(r'property="og:url" content="([^"]+)"', text)
    article_match = re.search(r"<article class=\"article-shell[^\"]*\">(.*)</article>", text, re.S)
    if not title_match or not article_match:
        raise SystemExit(f"Could not parse {path.name}")
    canonical = canon_match.group(1) if canon_match else (og_match.group(1) if og_match else f"https://www.tarsonlinecafe.work/blog/auto/{path.name}")
    ld_match = re.search(r"(<script type=\"application/ld\+json\">.*?</script>)", text, re.S)
    ld = ld_match.group(1) if ld_match else ""
    page = CHROME_HEAD.format(
        title=title_match.group(1).strip(),
        description=attr(text, "description"),
        canonical=canonical,
        ld=ld,
        body=clean_body(article_match.group(1)),
    )
    if "noindex" not in page:
        raise SystemExit(f"lost noindex {path.name}")
    path.write_text(page, encoding="utf-8")


def main() -> None:
    files = sorted(p for p in AUTO.glob("*.html") if not p.name.startswith("_"))
    for path in files:
        restyle(path)
    print(f"restyled {len(files)} auto posts")


if __name__ == "__main__":
    main()
