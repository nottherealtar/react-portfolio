---
title: A small Discord rich presence window
description: TarsActivity is a public Python window for setting a custom Discord rich presence, using pypresence and tkinter. The features below are the ones named in its README.
date: 2026-12-05
tags: tools, discord
draft: false
slug: discord-rich-presence
cover: c-espresso
kicker: Tools
imageAlt: Roasted coffee beans flowing in a stream into a charcoal espresso cup on cream paper.
---

[TarsActivity](https://github.com/nottherealtar/TarsActivity) is a public repository. It is not a fork. The repository description calls it a simple template for a Python rich presence application. The README title is "Discord Rich Presence GUI".

The README says the window is Python, the Discord connection is the `pypresence` library, and the interface is tkinter. It lists these controls:

- Details, state, images, buttons, timestamps, and party size.
- URL checks on the buttons.
- Save and load presets.
- A client ID field, an update action, and a clear action.

The run steps in the README are: `python RichPresence.py`, enter a client ID and the status fields, then choose Update Presence. Save Preset and Load Preset keep the current fields. Clear Presence removes the status.

The README lists three requirements: Python 3, `pypresence`, `validators`, and tkinter, which it says ships with Python. It also says pull requests are welcome, and that a large change should start with an issue.
