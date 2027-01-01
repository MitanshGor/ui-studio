# UI Studio

One plugin for websites and apps that look and feel expensive: research, design, motion, 3D, components, servers and live labs.

## Start

- `/ui-studio:start` and say what you want in plain words
- `/ui-studio:labs` to see and pick effects
- `/ui-studio:setup` to get a computer or project ready

## Inside

| Part | What it does |
|---|---|
| `ui-researcher` | 43 techniques for finding out what to build, with templates |
| `ui-designer` | Layout, hierarchy, grid, type, glass, light, UX dictionary, review |
| `ui-animator` | 16 3D techniques, 10 page effects, 17 small interactions, 10 styles, 10 render passes, all as working code |
| `ui-library` | Which component, package or tool to use |
| `ui-mcp-guide` | Connecting, using and fixing MCP servers |
| Labs | 125 live examples on a board that runs on your computer |
| Agents | `ui-builder`, `ui-motion`, `ui-reviewer` |
| MCP servers | 21st, Figma, Playwright, Chrome DevTools, shadcn |
| Bundled skills | Hallmark, Unslop, Hairline, Impeccable, 15 by Emil Kowalski, antialgorithm, 4 by 21st, Astryx |
| On request | Taste, Scrolltide AI Studio, Visualize |

Bundled skills run only when called, for example `/ui-studio:hallmark`, so they do not compete.

## Setup list

| What | Needed for | How | Who |
|---|---|---|---|
| This plugin | Everything | Install once | You |
| Node.js 22.13+ | Labs, servers, checks | nodejs.org | You |
| Google Chrome | Browser checks | google.com/chrome | You |
| 21st sign-in | Component search | `/mcp` | You, free daily limit |
| Figma sign-in | Reading designs | `/mcp` | You, only if you use Figma |
| Astryx, Hairline | React 19 projects | `setup.sh project` | Claude, per project |
| three.js, GSAP, Lenis | 3D and scroll scenes | `setup.sh project 3d` | Claude, per project |
| Taste, 122 MB | Brand sites | `setup.sh fetch taste` | Claude, on first use |
| Scrolltide | One scroll scene | `setup.sh fetch scrolltide` | Claude, on first use |
| Visualize, 193 MB | Explainers, needs Node.js 24 | `setup.sh fetch visualize` | Claude, on first use |
| Impeccable's checker | Its automatic design checks | Downloads from its GitHub page on first use, and contacts impeccable.style | Claude, on first use |
| uv and Blender | 3D modelling | `setup.sh blender` | You and Claude |
| Python 3 | antialgorithm's seed script | python.org | Usually there already |

Nothing asks for a key or password in chat.

## Install

In a terminal:

```
claude plugin marketplace add MitanshGor/ui-studio
claude plugin install ui-studio@ui-studio
```

If you're already inside Claude Code, use these instead:

```
/plugin marketplace add MitanshGor/ui-studio
/plugin install ui-studio@ui-studio
```

From a folder on your computer, use its path in place of `MitanshGor/ui-studio`. For a private repo, sign in to GitHub on that computer first.

If you installed these skills separately before, remove those copies so they do not start by themselves.

## Licence

UI Studio's own skills, labs, agents and scripts are MIT licensed. The bundled tools belong to their makers and keep their own licences. `NOTICE.md` lists which is which. Keep it and the `licenses` folder in any copy you share.
