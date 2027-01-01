---
name: start
description: Entry point for UI Studio. Use when someone asks to make a website or app look better, premium or more alive, asks what UI Studio can do, or names an effect, style, UX term or technique and it is unclear which skill fits.
---

# UI Studio

Route the request, then do the work. Do not stop at describing options unless asked.

| The person wants | Skill |
|---|---|
| To know what to build, for whom, or whether it works | `ui-researcher` |
| A page, screen, hero, or a better-looking version of one | `ui-designer` |
| A form, menu, table, chart, map, dark mode, right-to-left layout or phone screen | `ui-designer`, with its `references/product-ui.md` |
| A new look for an existing app | `ui-designer`, section 6 |
| Movement, page effects, animation styles, 3D, render passes | `ui-animator` |
| A component, package or tool | `ui-library` |
| A server connected or fixed | `ui-mcp-guide` |
| To see and pick effects | `labs` |
| To get a computer or project ready | `setup` |

Any term the person uses, including misspelled ones: look it up in `references/index.md`. It lists what each term means here, which skill and code file handles it, and its live demo.

## A full run

1. **Ask** at most three questions: who it is for, the one action, what can be shown. Skip any already answered.
2. **Research** only if the answers are guesses (`ui-researcher`).
3. **Design** the still page first (`ui-designer`): hierarchy, grid, type, picture, light.
4. **Choose one signature** from `references/index.md`: one page effect, one 3D technique, or none. Two compete. A strong idea carried through the layout can be enough on its own. Check the budget in `ui-animator` section 2 before choosing 3D.
5. **Move** small things well (`ui-animator`): press, tabs, menus, undo.
6. **Check**: screenshots at 390, 768, 1280 and 1920, keyboard, reduced motion, contrast, layout shift, a slow connection, and the three limits in `ui-designer` section 8: weight, pinned things on a phone, and a first screen that answers everything.

Keep an eye on time. A landing page should usually reach a complete, checked first version before any extra polish. Then improve the weakest part, once or twice, and stop.
7. **Report** what changed, what is still a guess, and what could not be tested.

## When everything is asked for at once

A request that lists many effects is a wish for quality, not a parts list. Say so kindly, choose the one or two that fit the product, put them in, and offer the rest as alternatives in the labs. Using them all makes a page slow and cheap-looking. If the person wants a showcase that really holds many, build it as a gallery where one runs at a time.
