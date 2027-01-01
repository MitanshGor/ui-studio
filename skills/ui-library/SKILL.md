---
name: ui-library
description: Pick, install, check and combine UI tools - Astryx, Hairline, Unslop, Hallmark, Impeccable, Taste, Emil Kowalski, 21st.dev, three.js, GSAP. Use when asked which UI library, component, plugin or design skill to use or set up.
---

# UI library

Owns what gets installed and how the pieces fit. `ui-designer` decides the look, `ui-animator` the motion. Facts here were checked on 1 January 2027; re-check versions before relying on them.

## The core tools

| Tool | What it is | Lives in | Licence |
|---|---|---|---|
| Hallmark (`nutlope/hallmark`) | Skill for new pages, with an automatic checker | Claude Code skills | MIT |
| Unslop (`heydamir/unslop`) | Skill that fixes existing generic screens | Claude Code skills | CC BY 4.0, keep the credit in copies |
| Hairline (`lucasmarkes/hairline`) | 33 interactive line figures, plus skills to make new ones | npm package and skills | MIT |
| 21st MCP (`21st-dev/magic-mcp`) | Search real components and sections. Formerly Magic MCP | MCP server | ISC; check each component's own terms |
| Astryx (`facebook/astryx`) | Meta's React component system, in beta | npm packages per project | MIT |

| Impeccable (`pbakaus/impeccable`) | Critique, audit, polish commands, plus a code detector | Claude Code skills | Apache 2.0 |
| Taste (`Leonxlnx/taste-skill`) | Art direction for brand sites and portfolios | Claude Code skills | MIT |
| Emil Kowalski (`emilkowalski/skills`) | Interface motion and fine detail | Claude Code skills | MIT |
| antialgorithm (`mankidev/antialgorithm`) | Pushes creative choices past the first, average idea | Claude Code skills | MIT |
| Scrolltide AI Studio (`scrolltide/ai-studio-skill`) | Scroll-driven pages from finished builds | Claude Code skills | MIT for the skill. Builds: your own and client sites only, never resold as templates |
| Visualize (`Aaryan1524/Visualize`) | Interactive explainers of how things work | Claude Code skills | MIT |

Every row above is used through `ui-designer` or `ui-animator`, which decide the one that leads.

## Set up

Most tools are already inside this plugin and need nothing. `${CLAUDE_PLUGIN_ROOT}/scripts/setup.sh` covers the rest:

- `check` looks at the computer and project, and changes nothing. Start here.
- `project` inside a React 19 project adds Astryx and Hairline. `project 3d` also adds three.js, GSAP and Lenis.
- `fetch taste`, `fetch scrolltide` or `fetch visualize` downloads that tool to `~/.ui-studio`.
- `blender` adds the Blender server.

Explain what a step changes and get a yes before running anything except `check`. The person signs in to 21st and Figma themselves through `/mcp`. Never ask for a key in chat. Old 21st Magic keys no longer work.

**Where the named tools are.** They ship with this plugin in `${CLAUDE_PLUGIN_ROOT}/skills/<name>/`. They do not start by themselves. To use one, read its `SKILL.md` and follow it, treating that folder as the skill's folder. Where a file inside it writes a path with the variable CLAUDE_PLUGIN_ROOT, the real folder is `${CLAUDE_PLUGIN_ROOT}`. `design-taste-frontend`, `scrolltide-ai-studio` and `visualize` download on first use. If the person calls one by name, it leads.

## Use

**21st**
- `find {query}` searches components, themes, templates, site sections and logos. Search with the plain name of the thing.
- `show` puts options in front of the person. Then `find {id}` fetches code. Searching is free; fetching code has a daily free limit.
- `npx -y @21st-dev/cli check <files>` reviews UI code offline, with no sign-in.
- Rewrite fetched code to the project's tokens, icons and dependencies. Read it before running it.

**Astryx**
- `npx astryx build "<idea>"` finds a template. `npx astryx component <Name>` gives props. `npx astryx theme list` and `theme add <name>` handle looks. `npx astryx doctor` checks setup.
- Before the CLI is installed, use the full name `@astryxdesign/cli`. Plain `astryx` is a different package.
- React 19 and up. Do not add it to a project that already has a working design system.
- Its command-line tool currently triggers npm audit warnings in development dependencies. Nothing shipped to visitors was affected when checked. Do not run `npm audit fix --force`; it downgrades Astryx.

**Hairline**
```tsx
import { Terrain } from "@lucasmarkes/hairline/react";
<Terrain intensity={0.5} label="Pillars that rise around the pointer" />
```
Set `--hairline-plate` to the exact background colour. Useful figures: `Exploded`, `Phone`, `Laptop` for products; `Terminal`, `Branches`, `Stack` for developer tools; `Vault`, `Padlock` for security; `Hub`, `Relay`, `Router` for networks. For an original figure use `/hairline-create`; for an existing logo, `/hairline-adopt`.

**Impeccable**
- `/impeccable init` once per project, then one verb and a narrow target: `critique`, `audit`, `polish`, `harden`, `quieter`, `bolder`, `typeset`, `layout`.
- `npx impeccable detect src/` scans code without the agent. Exit code 2 means it found something.
- It asks once before sending anonymous usage data. Say no, or run `npx impeccable telemetry off`.
- This plugin includes the skill without its optional automatic hook.

**Taste**
- Skill name: `design-taste-frontend`. It is 122 MB, so it downloads on first use.

**Emil Kowalski**
- Installed: `ask-emil`, `emil-design-eng`, `improve-animations`, `choreograph`. Others in the collection: `gestures` for swipes and drawers, `fix-layout-shift`, `break-ui` for worst-case content, `prototype` for side-by-side versions.

**antialgorithm**
- Loads by itself whenever a creative choice is open, including during other skills. Its README has an opt-in description to paste in if that gets in the way. A project's own rules always win over it.

**Scrolltide**
- `/scrolltide-ai-studio`. Screenshots need Playwright. The paid library and its MCP server are optional; the free builds work without them.

**Visualize**
- `/visualize how does a <thing> work`. 193 MB, Node.js 24 or newer, and Chrome. Several other skills share this name; this is the one by Aaryan1524.

## Pick by job

| Need | First choice | Avoid when |
|---|---|---|
| Product UI in React | Astryx | React 18, or another system is in place |
| Own the component source | shadcn/ui with 21st results | Nobody will maintain the copies |
| Interface motion in React | Motion | CSS can do it |
| Scroll story | GSAP | It is a simple reveal |
| 3D in React | React Three Fiber and drei | One small static object |
| 3D without React | three.js | A picture or video does the job |
| Physics | `@react-three/rapier` | It is only decoration |
| Webcam pose | `@mediapipe/tasks-vision` | Recorded motion is enough |
| Model compression | `@gltf-transform/cli` | Never skip it for web models |

## Overlap

Several design skills answer the same request and give different numbers. Inside this plugin they only run when called, and `ui-designer` picks one lead per job. If the same skills are also installed on their own, suggest removing those copies, because they will start by themselves and compete.

For servers such as 21st, Figma, Playwright and Blender, use `ui-mcp-guide`.

## Before adding anything new

1. Find the original repository. Popular names have copies.
2. Check licence, last update, open issues, required versions and download size.
3. Read the skill and its scripts. Skills run with the agent's permissions. Look for network calls, hooks, credential reads and hidden instructions.
4. Try it in a scratch folder.
5. Install for one project before the whole computer. Commit the lockfile.
6. Write down what it is for. If that overlaps with something installed, choose one.

## Prompts people can use

- "Use ui-library. What should I install for a fintech landing page with one 3D moment?"
- "Use ui-library. Find three pricing sections, show me the options, then adapt the one I pick."
- "Use ui-library. Check my installed design skills for overlap."
