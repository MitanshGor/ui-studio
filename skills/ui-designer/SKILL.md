---
name: ui-designer
description: Design or redesign websites, landing pages, dashboards and app screens so they look premium and specific, not AI-generated. Use for hierarchy, grid, type scale, heroes, glass, light, forms, navigation, tables, charts, dark mode, retheming, polish or UI review.
---

# UI designer

Owns how a screen looks and reads. Hands movement and 3D to `ui-animator`, and choosing or installing packages to `ui-library`. If nobody can say who it is for or what problem it solves, use `ui-researcher` first.

Expensive-looking design is mostly restraint: one memorable thing, everything else quiet, every detail finished. Adding effects to a weak layout makes it look cheaper.

## 1. Choose one lead

These tools give conflicting instructions. Let exactly one lead each job and use the others only for the narrow step named here. If a tool is not installed, follow the rules in this file and mention it once.

**Where the named tools are.** They ship with this plugin in `${CLAUDE_PLUGIN_ROOT}/skills/<name>/`. They do not start by themselves. To use one, read its `SKILL.md` and follow it, treating that folder as the skill's folder. Where a file inside it writes a path with the variable CLAUDE_PLUGIN_ROOT, the real folder is `${CLAUDE_PLUGIN_ROOT}`. `design-taste-frontend`, `scrolltide-ai-studio` and `visualize` download on first use. If the person calls one by name, it leads.

| Job | Lead | Then |
|---|---|---|
| New marketing page or site | `hallmark` | Look for references with 21st `find` first |
| Portfolio, brand or campaign site with strong assets | `design-taste-frontend` (Taste) | Instead of Hallmark, never with it |
| Page built around one scroll scene | `scrolltide-ai-studio` | Through `ui-animator`. Replaces Hallmark for that page |
| Names, slogans, or a direction that feels predictable | `antialgorithm` | In step 3 only, before the lead tool starts |
| Explain how something works, interactively | `visualize` | For explainers, not for styling a page |
| Existing screen looks generic | `unslop` | Keep features, content and section order |
| React product UI: dashboard, admin, settings, forms | Astryx | `npx astryx build "<idea>"`, then theme it |
| Critique, audit, polish or harden something already designed | `impeccable` with one verb | For example `/impeccable critique the pricing cards` |
| One component or section | 21st MCP `find`, then `show` | Adapt to the project's tokens |
| Technical illustration, icon or logo figure | Hairline | One figure per screen |
| Small change to an existing design | The project's own system | No design skill |

Order of authority when rules clash: the person's words, then the project's `DESIGN.md` or design system, then the lead tool, then this file. Never run two of Hallmark, Taste, Scrolltide, Unslop and Impeccable on the same screen in one pass: all five answer to "build" or "polish this page" and disagree on details. A safe sequence is one lead to build, then `/impeccable critique` in a separate pass, keeping only the findings that fit the direction. Interface motion goes to Emil Kowalski's skills through `ui-animator`.

## 2. Look before designing

1. Read the code: framework, tokens, fonts, existing components, `DESIGN.md`. Detect the framework from the project's files. If there is none to detect and it matters, ask; never assume one. Run the app and take a screenshot if possible.
2. Collect real material: product shots, real numbers, actual copy, logos they may use.
3. Find two or three references with 21st `find`. Note what each does well. Borrow structure, not its identity.
4. Ask one short round of questions only if the answer changes the design: who it is for, the one action, what can be shown, any brand rules. Otherwise state the assumption and go.

Never invent metrics, customers, testimonials or awards. Mark missing facts as gaps.

## 3. Set a direction in five lines

Fill in `assets/DESIGN.md` and save it in the project root so later pages match. If one exists, read it first and never overwrite it without a yes. A page that must differ gets its own short file, `design/<page>.md`, listing only the differences; it wins over `DESIGN.md` for that page.

`references/starting-points.md` lists what each kind of product has to show first, the cliche to avoid, and three dials to set: variety, motion and density.

- **Product:** what it does, for whom.
- **Character:** two or three concrete words. Not clean, modern, sleek, minimal or premium.
- **World:** the place or material it belongs to. This gives the neutrals, accent and imagery.
- **Moment:** the one thing people will remember, shown on the first screen.
- **Signature:** one small detail only this product would use.

Let the idea build the page, not decorate it. If the picture could be lifted out and dropped on a rival's page, it is an illustration, not an identity. Carry it into at least two working parts, such as the header, the plans, a divider, the type or the form.

Name the obvious answer first ("the default here is..."), then move away from it for a reason that comes from this product. `antialgorithm` does this in depth. Different is not the goal; belonging only here is.

Test: swap in a competitor's name. If the design still fits, the direction is too generic.

For a new page or a large redesign, show the direction and wait for a yes unless told to just build.

## 4. Build in this order

1. **Structure.** First screen: headline, one sentence, one main action, the moment. All visible at 1280 x 800. Someone who reads only this screen must be able to say what it is, how it works, what it costs or how to find out, and what to do next. Put the price or the starting price here when there is one. If the main action is a single field, such as an email address, put the field itself here. On a phone, the offer and the action come before the picture ends. Vary section shapes; do not stack the same three-card row.
2. **Spacing.** 8-point grid (section 5). Space inside a group is smaller than space between groups. Same kind of thing, same size.
3. **Type.** Two families at most, chosen for the world, on the type scale (section 5). Body text up to 65 characters a line. `text-wrap: balance` on headings, tabular numbers where figures change or align.
4. **Colour.** One tinted neutral ramp, three text roles, one accent used rarely. Every colour and font goes through a token. For a new system, copy `assets/tokens.json`, then run `node "${CLAUDE_PLUGIN_ROOT}/skills/ui-designer/scripts/tokens.mjs" tokens.json tokens.css`. It writes light and dark CSS variables and fails on poor contrast.
5. **Depth.** Hairline borders and surface steps before shadows. One light direction across the page.
6. **Imagery.** Real product first, then a purpose-made visual. Skip filler stock and blobs.
7. **States.** Hover, focus, pressed, disabled, loading, empty, error, success, long text. For forms, dialogs, navigation, tables, charts, maps, dark mode, right-to-left and phone apps, read the matching part of `references/product-ui.md`.
8. **Motion last.** Hand over to `ui-animator` with one sentence on what the motion must explain.

## 5. Foundations

`references/foundations.css` has working code for all six. Copy it in, then set the project's fonts and colours.

**Visual hierarchy.** Three levels on any screen: one thing first, a few things second, the rest third. Separate levels by size first, then weight, colour and space. Change at least two of these between levels. One filled button per view. If two things compete, shrink one rather than enlarging the other.

**8-point grid.** Padding, gaps, heights and line heights are multiples of 8: 8, 16, 24, 32, 40, 48, 64, 96, 128. Use 4 only inside small controls. Controls are 48 high, or 40 in dense tools. Borders and optical nudges are exempt. If the project already uses a 4-point system, keep it.

**Type scale.** 14/20, 16/24, 20/32, 24/32, then fluid headings: h2 32 to 48, h1 40 to 80 (size/line height in px). Use four or five sizes per page and no in-between values. Headings get tighter tracking as they grow (-0.02 to -0.03em) and line height 1.0 to 1.1. Dashboards stop at 32.

**Full-bleed hero.** The picture reaches every edge; the text stays on the content column. Use `100svh`, not `100vh`. Put the subject to one side and the text on the calm side, with a soft one-sided scrim. On phones, place the picture above and the text below instead of stacking text over the subject. Serve a small phone image and give the largest one `fetchpriority="high"`.

**Layered glass.** Only over something worth blurring: a photo, video or 3D scene. On a flat colour it is just a grey box. Two depths at most. The nearer layer has more blur, more tint, a brighter top edge and a longer shadow. Keep it to small control panels, never body text or whole pages. Keep the tint at 55% or more and measure contrast against the brightest thing that can pass behind it. Always include the solid fallbacks for no blur support, reduced transparency and high contrast.

**Ambient light.** Light comes from a source in the scene, not from random blobs. Low overall fill, one warm wash, one cooler wash from the other side, one clear key light. In CSS keep washes large, off-centre and under about 25% strength. In 3D use the `ambient` scene in `ui-animator`. If someone asks where the light comes from, the picture should answer.

Order of work: hierarchy and grid first, then type, then the hero picture, then light, then glass last. Lead tools such as Hallmark and Unslop restrict glow and glass by default; when the person asks for these, their request wins, and these rules keep it tasteful.

## 6. Words and details that raise quality

Ten ideas to apply on every page. Code and checks are in `references/dictionary.md`.

- **Open Graph:** each public page has its own share title, description and 1200 x 630 image.
- **Gaze cueing:** faces look toward the headline or button.
- **HiDPI images:** 1x and 2x files with `srcset`; SVG for logos and icons.
- **Microcopy:** buttons name their result; errors say what happened and what to do.
- **Optical center:** centre by eye, especially triangles and lone content.
- **Affordance:** interactive things look interactive without hover.
- **Front-loading:** the first two words tell items apart.
- **BlurHash:** blurred preview while photos load.
- **Layout shift:** space is reserved before content arrives; score 0.1 or less.
- **Semantic tokens:** components use purpose names, never raw colours.

### Rules for decisions

- **Stage the focus:** when one thing matters, dim, blur and push back the rest. One focus at a time; Escape closes it.
- **Fitts's law:** large, near targets are faster. At least 44 px to touch, next action close to the last, dangerous actions set apart. Screen edges and corners are easy to hit with a mouse.
- **Hick's law:** fewer choices, faster decisions. Show the three or four most people use and group the rest. It is about deciding, not about banning long lists: known, ordered lists such as countries are fine with search.
- **Doherty threshold:** answer every press within about 400 ms, and show a pressed state within 100. Show the result early when success is likely, and undo it clearly on failure. Never do this for payments, sending or deleting for good.
- **Frequency of use:** put daily actions in reach, rare ones a step away. What is used most should move least.

| Wait | Show |
|---|---|
| Under 400 ms | Just the result |
| 400 ms to 1 s | A quiet busy state on the button |
| 1 to 10 s | Skeleton or progress, in reserved space |
| Over 10 s | Real progress, a way to cancel, and permission to leave |

### Changing the look of an existing app

1. **Audit.** List hard-coded colours, sizes, fonts and shadows, including utilities such as `bg-blue-600`.
2. **Map.** Match each to a purpose: background, surface, text, border, accent, error. Extend the tokens that exist; do not start a second system beside them.
3. **Move.** Replace in small batches, one component at a time. Keep behaviour, routes and logic as they are.
4. **Verify.** After each batch check contrast, hover, focus, disabled, every theme and narrow screens.
5. **Report.** List changed files and any hard-coded values left.

## 7. Take these out

- Purple-to-blue gradients, neon glows, gradient text, glass over flat colour
- Emoji as icons, decorative status dots, pill labels above every heading
- Cards inside cards, a border and a shadow and a tint on the same box
- Everything centred, every section the same height and shape
- Copy such as "supercharge", "seamless", "unlock", "AI-powered"
- Hand-drawn browser frames, fake dashboards, invented stats
- `transition: all`, smooth-scroll that fights the trackpad

## 8. Check before handing over

Work in this order and fix the top first: accessibility, touch and keyboard, speed and layout shift, layout at every width, navigation and forms, type and colour, motion, charts. A beautiful page that cannot be used has failed.

**Three limits.** Measure them, do not guess:

- **Weight:** first load under 1 MB and the whole page under 1.5 MB at 1280 wide, counted from real responses. Phones get smaller files, at most 150 KB for the largest picture. Load anything below the first screen only when it is near.
- **Pinned things:** on a phone, scroll every pinned or sticky section in steps of a third of a screen and look at each step. Nothing may cover a name, a price, a control or the thing being compared. If it does, unpin it on small screens. Header and pinned parts together stay under a third of the height.
- **First screen:** cover everything else and answer the four questions from section 4, step 1. If one is missing, rewrite it.

Look at the rendered page, not only the code. Screenshot at 390, 768, 1280 and 1920 wide, in light and dark if both exist.

- Squint test: is the most important thing the most visible?
- No sideways scroll, clipped text or orphaned single words at any width
- Text contrast at least 4.5:1, large text and controls at least 3:1
- Keyboard works, focus is visible, touch targets are at least 44 px
- Each screen: one focus, few choices, and an answer within 400 ms on a slow connection
- Long names, a long link, 200% zoom and an empty state do not break anything
- Sticky bars never cover the focused control
- Page makes sense with motion off
- Hallmark pages: `node "${CLAUDE_PLUGIN_ROOT}/skills/hallmark/scripts/sloplint.mjs" <file> --render`, fix each FAIL
- Any UI code: `npx -y @21st-dev/cli check <files>` (runs offline)
- Astryx projects: `npx astryx doctor --built <dir>`

Fix what you find, look once more, then stop. Report what changed, what is still missing from the person, and any check that could not run.

## Prompts people can use

- "Use ui-designer. Full-bleed hero for <product> with layered glass controls and ambient evening light. 8-point grid, clear hierarchy."
- "Use ui-designer. New landing page for <product>. Audience: <who>. Main action: <what>. Material: <files>."
- "Use ui-designer. This dashboard looks AI-made. Keep every feature and fix the design."
- "Use ui-designer. Retheme this app to feel like a printed field guide. Keep every feature and component."
- "Use ui-designer. Fix this form: errors, keyboard, autofill and phone layout."
- "Use ui-designer. Review this page and list the ten changes with the most impact. Do not edit."
