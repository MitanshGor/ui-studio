# UI Studio

**See it. Pick it. Build it.**

Describing an animation in words is hard. UI Studio gives Claude a board of 125 live examples instead. Try them, tick the ones you want, copy the brief, and Claude builds from working code.

**[Open the live board](https://claude.ai/artifact/3TFUup1AefZJ7A5S4hGrJA)** · no install needed · free and open source

[![The labs board with the Foundations hero open](docs/board.jpg)](https://claude.ai/artifact/3TFUup1AefZJ7A5S4hGrJA)

```
/plugin marketplace add MitanshGor/ui-studio
/plugin install ui-studio@ui-studio
```

[Why UI Studio](#why-ui-studio) · [Benefits](#benefits) · [Benefits](#benefits) · [From pick to page](#from-pick-to-page) · [Install](#install) · [Try it](#try-it) · [What's inside](#whats-inside) · [Labs](#labs) · [Setup](#setup) · [What's coming](#whats-coming) · [Licence](#licence)

## Why UI Studio

**You choose by looking.** "Make it feel premium" means something different to everyone. A live example does not. Compare up to four effects side by side before any code is written.

**The same scene, ten ways.** One character, shown in 10 animation styles and 10 render passes. You compare the style, not the artwork.

**One lead per job.** Design skills often contradict each other when several are installed. UI Studio includes several popular ones, keeps them quiet, and picks one to lead each task.

**It knows when to stop.** One signature effect per page. Ask for ten and it suggests the one or two that fit, because using them all makes a page slower and cheaper-looking.

**It starts before the pixels.** 43 research and planning techniques help you find out what to build, and whether it worked.

**It is built for real visitors.** Page effects and small interactions follow reduced-motion settings and can be used by keyboard. 3D scenes fall back to WebGL in browsers without WebGPU.

![Six of the 3D techniques: cloth, procedural forest, emissive bloom, reflections, particles and a crowd](docs/techniques.jpg)

## Benefits

| You get | Because |
|---|---|
| **Less guessing** | You point at a live example instead of hunting for the right words |
| **One install instead of many** | Research, design, motion, 3D, components and testing tools come together |
| **Fewer clashing instructions** | One tool leads each job and the others stay quiet |
| **Code you can keep** | Effects are plain JavaScript and CSS you can read, change and ship |
| **Pages more people can use** | Accessibility, keyboard, phone sizes and reduced motion are part of the checks |
| **Honest pages** | Claude is told never to invent customers, reviews or numbers, and to list what is missing |
| **Cleaner teamwork** | Your look is saved in a `DESIGN.md` file and design tokens, so later pages match |
| **No lock-in** | Free, MIT licensed, and the labs run on your own computer |

Good for founders without a designer, developers who want better-looking work, designers who want to show motion instead of describing it, and freelancers who need a client to choose quickly.

## Benefits

| You get | Because |
|---|---|
| **Less guessing** | You see and try an effect before asking for it |
| **Clearer requests** | Copy brief turns your picks into instructions Claude can follow |
| **Code that starts from something working** | Effects, interactions and 3D scenes ship as real code, not descriptions |
| **One install instead of many** | Design, motion, 3D, research, components and five MCP servers come together |
| **Fewer clashes** | One tool leads each job, and the others wait until called |
| **Pages more people can use** | Its checklist covers contrast, keyboard use, reduced motion and phone layout before handover |
| **Honest pages** | It is told never to invent customers, reviews or numbers, and to mark what is missing |
| **No lock-in** | You keep plain code in your own project. UI Studio's own parts are MIT licensed |

**Good for** solo makers without a designer, developers who want better taste in their UI, designers who want working motion, and teams who want to agree on a look before building.

## From pick to page

1. **Open the board** and try things. Push the curtain, press the venom button, pull the speaker apart.
2. **Tick what you like** and press **Copy brief**. You get something like this:

   ```
   Use ui-designer, ui-animator and ui-researcher where they fit.
   I reviewed the motion board and want these:

   Page effects
   - Liquid distortion: Make the cover image behave like liquid under the
     pointer, then settle flat within two seconds.

   Tell me first which of these clash or should not share a page.
   ```

3. **Paste it to Claude** in your project. It warns you about clashes, then builds.

## Is it for you?

| You want to | Use |
|---|---|
| Choose a look and motion by seeing it, then build it | UI Studio |
| Go from "who is this for?" to a finished page in one place | UI Studio |
| Use several design skills without them fighting | UI Studio |
| Write advanced GSAP timelines | [GSAP's official skills](https://github.com/greensock/gsap-skills) |
| Build a 3D game world with terrain, water and vehicles | [wolffe/three.js-skills](https://github.com/wolffe/three.js-skills) |
| Only critique and polish a page you already have | [Impeccable](https://github.com/pbakaus/impeccable), also included here |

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

Restart Claude Code, then run `/ui-studio:setup`. It looks at your computer, lists what is missing and changes nothing without asking.

## Try it

Say what you want in plain words, or start with `/ui-studio:start`.

```
Build a landing page for a small-batch coffee roaster. Main action: subscribe. Photos are in /photos.

Make this dashboard look less AI-made. Keep every feature.

Design a full-bleed hero with layered glass and warm evening light.

Fix this sign-up form: errors, keyboard, autofill and phone layout.

Add one 3D moment to this page that explains what the product does.

Who should I interview before building this, and what should I ask?
```

## How it works

1. **Ask.** Who it is for, the one action, and what can be shown.
2. **Find out.** Research first, if the answers are guesses.
3. **Direct.** Name the obvious look, then choose one that belongs to this product.
4. **Build still.** Hierarchy, grid, type, colour and pictures before any movement.
5. **Move.** Small things well, plus one signature effect. Two compete.
6. **Check.** Accessibility first, then four screen widths, keyboard, reduced motion and slow connections.

## What's inside

| Skill | Use it for |
|---|---|
| `ui-designer` | Pages, screens, heroes, forms, navigation, tables, charts, dark mode, right-to-left, design tokens, reviews |
| `ui-animator` | 16 3D techniques, 10 page effects, 17 small interactions, 10 animation styles and 10 render passes, as working code |
| `ui-researcher` | 43 research and planning techniques, with templates |
| `ui-library` | Choosing components, packages and tools |
| `ui-mcp-guide` | Connecting and fixing MCP servers |
| `start`, `labs`, `setup` | Finding your way, seeing effects, getting ready |

| Also included | |
|---|---|
| Agents | `ui-builder`, `ui-motion`, `ui-reviewer` |
| MCP servers | 21st, Figma, Playwright, Chrome DevTools, shadcn |
| Tools by others | Hallmark, Unslop, Hairline, Impeccable, 15 skills by Emil Kowalski, antialgorithm, 4 skills by 21st, Astryx |
| Downloaded when first used | Taste, Scrolltide AI Studio, Visualize |

Tools by others run only when called, for example `/ui-studio:hallmark`. The full list of terms, with the skill, file and demo for each, is in the [index](skills/start/references/index.md).

## Labs

**[Open the Motion board online](https://claude.ai/artifact/3TFUup1AefZJ7A5S4hGrJA)** to test the features before you install. Use the **Type** menu at the top left to switch between them:

| Type | What to check |
|---|---|
| Page effects | The Foundations hero, then 10 website effects |
| 3D techniques | 16 live 3D scenes |
| Small interactions | 13 things to press, drag and undo |
| Animation styles | One character in 10 styles |
| Render passes | The 10 stages of a 3D image |
| UX dictionary, Design tips, UX techniques | The reference guides, with examples |

The same labs come with the plugin. Run `/ui-studio:labs`, or from this folder:

```
node labs/serve.mjs
```

Pick a type, click a name to preview it, tick what you like, press **Copy brief** and paste it to Claude. It runs only on your computer. The 3D previews load three.js from the internet.

| Lab | What you can try | Address |
|---|---|---|
| **Motion board** | All 125 items in one place. Start here | `http://localhost:4173/` |
| **Foundations hero** | Hierarchy, 8-point grid, type scale, layered glass and ambient light in one page | `/hero.html` |
| **3D technique lab** | 16 techniques, from PBR and shadows to cloth and crowds | `/techniques.html` |
| **Website effects lab** | 10 page effects, such as liquid distortion and the spiral gallery | `/effects.html` |
| Small interactions | 13, from button press to animated undo | `/interface.html` |
| Render passes | Rig, clay, normal, depth and more, also on your own GLB model | `/passes.html` |
| UX dictionary, design tips, UX techniques | 10 terms, 10 tips and 43 techniques | `/dictionary.html`, `/tips.html`, `/methods.html` |

If port 4173 is busy, the next free one is used and shown when it starts.

## Change the look of an existing app

Open your project and adapt this:

```
Use ui-designer to change the look of this app.
Direction: a printed field guide. Warm paper, ink, one red.
First list the hard-coded colours, sizes and fonts. Reuse the tokens that exist.
Keep the components, behaviour and logic as they are.
Work in small batches. After each, check contrast, focus, phone width and dark mode.
Finish with the files changed and anything still hard-coded.
```

For a new design system, copy [`tokens.json`](skills/ui-designer/assets/tokens.json), put in your values and run:

```
node skills/ui-designer/scripts/tokens.mjs tokens.json tokens.css
```

It writes light and dark CSS variables, and fails if text would be hard to read.

## Setup

You need **Node.js 22.13 or newer**. Everything else depends on the work.

| What | For | Who does it |
|---|---|---|
| Google Chrome | Browser checks | You |
| 21st and Figma sign-in, through `/mcp` | Component search, reading designs | You |
| Python 3 | One antialgorithm script | You, if it is missing |
| Astryx and Hairline | React 19 projects | Claude, per project |
| three.js, GSAP, Lenis | 3D and scroll scenes | Claude, per project |
| Taste, 122 MB | Brand sites | Claude, on first use |
| Scrolltide AI Studio | One scroll scene | Claude, on first use |
| Visualize, 193 MB, needs Node.js 24 | Explainers | Claude, on first use |
| uv and Blender | 3D modelling | You and Claude |

Claude asks before each download. Nothing asks for a key or password in chat.

**What connects to the internet:** the MCP servers when used, the downloads above, three.js and a font in the labs, and Impeccable, which downloads its checker from GitHub on first use and contacts impeccable.style.

## Update or remove

```
claude plugin marketplace update ui-studio
claude plugin update ui-studio@ui-studio
```

```
claude plugin uninstall ui-studio@ui-studio
```

Downloaded tools stay in `~/.ui-studio`. Delete that folder to remove them too.

## If something goes wrong

| You see | Do this |
|---|---|
| `command not found: claude` | Install [Claude Code](https://code.claude.com/docs/en/setup), then open a new terminal window |
| Repository not found, or permission denied | Check the spelling. If the repo is private, sign in to GitHub on that computer |
| Every skill appears twice | You have an earlier copy. Remove the separate skills or the older plugin |
| A server shows as failed in `/mcp` | Check `node -v`. For 21st and Figma, sign in there |
| A lab preview stays empty | Check the connection, and that the browser has graphics acceleration on |
| Visualize will not start | It needs Node.js 24 |

## What's coming

Plans, not promises. The order may change.

**Next**
- [ ] A clearer first screen every time: what it is, who it is for, the price and the action
- [ ] Lighter pages, with a size limit for pictures and 3D
- [ ] Faster 3D work, with a quick option when a full render is not worth the wait
- [ ] Safer pinned and scroll effects on phones, so nothing covers the text
- [ ] One tab per lab on the Motion board
- [ ] A short video tour of every lab

**Later**
- [ ] Side-by-side tests on different briefs, with every result published
- [ ] More page effects, animation styles and small interactions
- [ ] Starter pages for common products: app launch, shop, portfolio, dashboard
- [ ] Ready-made React, Vue and Svelte versions of the effects
- [ ] Live examples for forms, tables, charts and right-to-left layouts
- [ ] Support for other coding assistants, such as Codex and Cursor

Want something moved up, or missing? [Open an issue](https://github.com/MitanshGor/ui-studio/issues) and say what you would use it for.

## What's next

Plans, not promises. Order may change with your feedback.

**Working on now**
- A stronger first screen: what it is, who does what, the price and the main action, before any effect
- Lighter pages, with a size limit for pictures and 3D
- Faster builds when 3D is involved
- A check that pinned pictures never cover text on phones

**Planned**
- A demo video of every lab
- Tabs on the Motion board, one for each lab
- Links that save and share your picks with a team
- Your own colours, fonts and logo inside the labs
- More effects: text animation, page transitions, scroll stories and sound
- Starter pages for a product launch, portfolio, shop, app and dashboard
- React, Vue and Svelte versions of the small interactions

**Exploring**
- Support for Cursor, Codex and other coding agents
- Published side-by-side tests, with the brief, the pages and the scores
- Speed results from real phones

Want something sooner, or something else? [Open an issue](https://github.com/MitanshGor/ui-studio/issues).

## Help it grow

If UI Studio helps you, star the repo so others can find it. Built something with it, or found a bug? [Open an issue](https://github.com/MitanshGor/ui-studio/issues) with a link or a screenshot.

## Licence

UI Studio's own skills, labs, agents and scripts are MIT licensed. The bundled tools belong to their makers and keep their own licences. [`NOTICE.md`](NOTICE.md) lists which is which. Keep it and the `licenses` folder in any copy you share.
