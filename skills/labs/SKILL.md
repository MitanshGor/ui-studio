---
name: labs
description: Open the UI Studio labs, a local board for previewing and comparing effects, animation styles, 3D techniques, render passes, UX terms and techniques. Use when someone wants to see, compare, browse or pick effects or styles.
---

# Labs

1. Start the board in the background: `node "${CLAUDE_PLUGIN_ROOT}/labs/serve.mjs"`. It prints an address on this computer only, usually http://localhost:4173.
2. Give the person that address. If a browser tool is connected, open it. To show one item, add its code from `${CLAUDE_PLUGIN_ROOT}/skills/start/references/index.md`, for example `http://localhost:4173/#fx-liquid`.
3. Tell them: choose a type, click a name to preview, tick favourites, press Copy brief, and paste it back.
4. When a brief comes back, say which picks clash before building. Keep one signature per page.
5. Stop the server when they are finished.

Needs Node.js. The 3D previews load three.js from the internet.

| Page | Holds |
|---|---|
| `/` | The whole board |
| `/hero.html` | Hierarchy, 8-point grid, type scale, glass and ambient light in one hero |
| `/techniques.html` | 16 3D techniques |
| `/effects.html` | 10 page effects |
| `/interface.html` | 13 small interactions |
| `/passes.html` | 10 render passes, and the person's own GLB |
| `/dictionary.html`, `/tips.html`, `/methods.html` | UX dictionary, design tips, 43 UX techniques |
