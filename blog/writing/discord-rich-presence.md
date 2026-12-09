---
title: A small window for my Discord status
description: I didn't want to edit code every time I changed my Discord status, so I made a little Python window for it.
date: 2026-12-05
tags: tools, discord
draft: false
slug: discord-rich-presence
cover: c-espresso
kicker: Tools
imageAlt: Roasted coffee beans flowing in a stream into a charcoal espresso cup on cream paper.
---

Changing a Discord rich presence in code, every time I changed my mind, got old. So I made a window. [TarsActivity](https://github.com/nottherealtar/TarsActivity).

Python, because that was the quick path. The window is tkinter, which already comes with Python. Discord itself is `pypresence`. You need Python 3, that library, and `validators`.

You run `python RichPresence.py`, put in a client id, fill in the status, and hit update. Details, state, images, buttons, a timestamp, party size. Buttons get a URL check so I don't ship a broken link. Save and load if I don't want to retype it. Clear if I want the status gone.

That's the whole tool.
