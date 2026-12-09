---
title: Building this portfolio on paper
description: How the TarsOnlineCafe homepage is built in this repository. Vite, a prerendered React page, and the paper palette already written down in DESIGN.md.
date: 2026-12-09
tags: portfolio, web
draft: false
slug: building-this-portfolio
cover: b-design-system
kicker: Notes
imageAlt: Flat lay of paper colour swatches, grid paper, ink bottle, pencil and steel ruler on oat paper.
---

This site is the thing I can point at without asking anyone else for permission. The homepage you are on is generated from the Ember variant in `mockup/`, prerendered to static HTML, and copied to the repository root. Vercel serves that tree. There is no separate hidden source.

The visual system is written down in `DESIGN.md`. The page sits on Apothecary Cream (`#fffef2`), with oat bands for proof, services, process, and contact. Graphite ink (`#21201c`) does the type and the hairlines. Amber glass (`#945c26`) is the only hue, used on small labels. Corners stay square. Inter is the only typeface.

The hero can show a Three.js field, `EmberField`. On a phone, on a device that reports 4 GB of memory or less, when data saver is on, or when reduced motion is requested, the page keeps the static packaging panel and the brand mark instead of downloading that scene up front. On a larger screen the scene waits until after first paint.

The sections are the ones already on the page: hero, proof, about, services, work, process, quotes, and contact. The numbers in proof are the ones already stated there: 5+ years, a 24-hour reply on a new brief, and 2020 as the year TarsOnlineCafe was established. I am not adding a client count beside them.

The blog you are reading is Markdown in `blog/writing/`. A script turns those files into HTML with a canonical URL, Article structured data, a reading time, tags, and a share image. Older auto-generated news digests are still in `blog/auto/` so the URLs do not disappear, and they are marked noindex.

If you want the longer note on how to add a post, it is in `blog/BLOG.md` in the repository.
