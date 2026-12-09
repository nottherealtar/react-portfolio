---
title: Cafe survival, Java and Bedrock
description: My own survival server. Crossplay works. Bedrock chat stays off on purpose, and Bedrock 26.60 took the door off in December 2026.
date: 2026-12-03
tags: minecraft, servers
draft: false
slug: cafe-survival-crossplay
cover: a-server
kicker: Servers
imageAlt: Cafe-table diorama of cream, kraft, charcoal and caramel blocks with a game controller and keypad.
---

TarsOnlineCafe is my survival server. Small cafe. Not a public network I'm trying to grow.

It runs Paper. I put it on a managed Pterodactyl host because I didn't want to babysit the box.

Custom items were the annoying bit. They were scattered through datapacks, and I kept forgetting which one I'd touched. So I wrote a Paper plugin, LatteAdventureItems, and kept the items in one place.

Java and Bedrock share the world. GeyserMC and Floodgate. Floodgate puts a dot in front of Bedrock names, which is how I tell them apart.

I left `enforce-secure-profile` on. Bedrock chat doesn't come through. Honestly, I didn't love that. I still wasn't turning the check off just so Bedrock could talk. Chat wasn't worth it.

Then December 2026. Bedrock 26.60 and newer dropped RakNet, and joins just stopped. That one surprised me. The fix was a Geyser build that speaks NetherNet, plus ViaVersion so older clients still had a way in.

iOS was its own pain. Plain HTTP signaling failed. Moving that signaling to HTTPS is what let those joins work.

Whitelist is fiddly before Geyser has seen the account. The XUID cache is empty, so the whitelist doesn't know who you mean. What I do is short. Whitelist off, they join once, I add the dotted name, whitelist straight back on. I don't leave it off.

The daily stuff is dull, which is the point. Health checks run on their own. I get an alert if someone who isn't whitelisted tries to join. Backups rotate so I'm not keeping one ancient copy forever.

Rules, so the server stays light. No mob farms. No redstone that just sits there ticking. Kits stop at iron. The custom tools don't add an ore. If a tool needs a material, it uses one the game already has.

No address on this page. The tradeoff is the bit worth keeping. Crossplay is real. Bedrock chat is not. And a Bedrock client update can take the door off until Geyser catches up.
