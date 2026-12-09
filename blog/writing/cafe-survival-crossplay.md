---
title: What I learned running cafe survival for Java and Bedrock
description: Lessons from the TarsOnlineCafe survival server: Paper, a custom items plugin, Geyser and Floodgate crossplay, and the Bedrock 26.60 join break in December 2026.
date: 2026-12-03
tags: minecraft, servers
draft: false
slug: cafe-survival-crossplay
cover: a-server
kicker: Servers
imageAlt: Cafe-table diorama of cream, kraft, charcoal and caramel blocks with a game controller and keypad.
---

TarsOnlineCafe is my own survival server. The theme is a small cafe, not a public network. It runs Paper on a managed Pterodactyl host. I wrote a Paper plugin for it, LatteAdventureItems, so the custom items live in one place instead of being scattered through datapacks I would forget to update.

Java and Bedrock share the world through GeyserMC and Floodgate. Floodgate gives each Bedrock player a name that starts with a dot. I left `enforce-secure-profile` on. That means Bedrock chat does not come through. I kept it that way on purpose. Chat from Bedrock was not worth turning the secure profile check off.

In December 2026, Bedrock 26.60 and newer dropped RakNet, and Bedrock joins stopped working. The fix was a Geyser build that speaks the NetherNet transport, plus ViaVersion so older clients still had a path in. iOS still failed when the signaling was plain HTTP. Moving that signaling to HTTPS is what let those joins succeed.

Whitelisting a Bedrock player can fail before Geyser has ever seen that account. The XUID cache is empty, so the whitelist does not know who to match. My workaround is short: turn the whitelist off, let that player join once, add the dotted name, and turn the whitelist straight back on. I do not leave it off.

The day to day checks are dull, which is the point. Health checks run on their own. I get an alert when someone who is not whitelisted tries to join. Backups rotate on their own so I am not keeping one copy forever.

The build rules are there so the server stays light. No mob farms, and no redstone that sits there ticking. Kits stop at iron. Custom tools from LatteAdventureItems do not add an ore of their own. If a tool needs a material, it uses one the game already has.

None of this needs a public address. The useful part is the tradeoff: crossplay is real, Bedrock chat is not, and a protocol change in the Bedrock client can take the door off until Geyser catches up.
