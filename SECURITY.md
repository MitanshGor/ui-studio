# Security

## Report a problem

Please do not post details in a public issue. Use [Report a vulnerability](https://github.com/MitanshGor/ui-studio/security/advisories/new). If that page is not available, open an issue that says only "Security report, please contact me".

Say what you found, how to repeat it and what it could allow. Only the newest version gets fixes.

## What the plugin runs on your computer

| Part | What it does |
|---|---|
| `labs/serve.mjs` | Serves the `labs` folder at `127.0.0.1`, so other devices cannot reach it. Serves only web pages, scripts, styles and pictures, and only from that folder |
| `scripts/setup.sh` | `check` only looks. The other modes install packages in your project or download a named tool to `~/.ui-studio`, pinned to an exact version |
| `.mcp.json` | Starts three servers through `npx` at pinned versions: Playwright, Chrome DevTools and shadcn. 21st and Figma are online services that you sign in to yourself |
| Impeccable | Downloads its own checker program from GitHub on first use and contacts impeccable.style |

The browser servers can see and act on pages they open. Do not point them at accounts you would not want automated. Turn off any server you do not use in `/mcp`.

UI Studio never asks for a key or password in chat. Problems in a bundled tool belong to its maker, listed in [`NOTICE.md`](NOTICE.md), but tell us too so we can update or remove it.
