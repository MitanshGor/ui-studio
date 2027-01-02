# Notices

UI Studio's own parts use the MIT licence in `LICENSE`:

- Skills: `start`, `labs`, `setup`, `ui-designer`, `ui-animator`, `ui-library`, `ui-mcp-guide`, `ui-researcher`, and the three short download guides `design-taste-frontend`, `scrolltide-ai-studio` and `visualize` (the tools they download keep their own licences)
- Everything in `agents/`, `labs/` and `scripts/`

The MIT licence in `LICENSE` does not cover the parts below. They belong to others and keep their own licences, which are in `licenses/`.

## Included

| Work | Source | Version | Licence | Folders |
|---|---|---|---|---|
| Hallmark | github.com/nutlope/hallmark | `04977e15f3df` | MIT | `hallmark` |
| Unslop, by Damir Sokolovsky (@heydamir) | github.com/heydamir/unslop | `86c7e48a902b` | CC BY 4.0 | `unslop` |
| Hairline | github.com/lucasmarkes/hairline | `034f4bf9902c` | MIT | `hairline-create`, `hairline-adopt` |
| Impeccable | github.com/pbakaus/impeccable | `b6ac55db8e4d` | Apache 2.0 | `impeccable` |
| Emil Kowalski's skills | github.com/emilkowalski/skills | `68bb9f8d35d9` | MIT | `animation-vocabulary`, `apple-design`, `ask-emil`, `ask-sonner`, `break-ui`, `choreograph`, `emil-design-eng`, `find-me-a-prompt`, `fix-layout-shift`, `gestures`, `improve-animations`, `learn-taste`, `pick-ui-library`, `prototype`, `ui-research` |
| antialgorithm | github.com/mankidev/antialgorithm | `f01c0ae312d9` | MIT | `antialgorithm` |
| 21st | github.com/21st-dev/magic-mcp | `94ae77ce43bb` | ISC | `21st`, `21st-design-sync`, `21st-registry`, `21st-video` |
| Astryx | github.com/facebook/astryx | `d83c59ee1feb` | MIT | `astryx` |

**Changes made:** every included skill was set to run only when called. In Impeccable, folder paths were updated in 23 files and a short note about them was added to `SKILL.md`; each changed file says so. In antialgorithm, pictures and translations were left out. Nothing else was changed.

Unslop was created by Damir Sokolovsky (https://x.com/heydamir) and is licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Keep this credit in any copy.

Hallmark's theme screenshots show photographs from Wikimedia Commons. Each photograph keeps its own licence (CC0, public domain, CC BY or CC BY-SA). Sources are listed in `skills/hallmark/scripts/photos.json`.

## Pictures, models and fonts

The pictures in `labs/` and `docs/`, and the 3D scenes they show, were made in code for this plugin. No font, 3D model, motion capture file or texture by anyone else is included in UI Studio's own parts.

## Ideas adapted

UI UX Pro Max by Next Level Builder (github.com/nextlevelbuilder/ui-ux-pro-max-skill, `5e1febc24442`, MIT) informed the product UI rules, the three design dials, page overrides and the steps for changing an existing app's look in `ui-designer`. They were rewritten for this plugin. None of its code or data is included. Its licence is in `licenses/nextlevelbuilder-ui-ux-pro-max.txt`.

## Downloaded on request, not included

| Work | Source | Version | Why |
|---|---|---|---|
| Taste | github.com/Leonxlnx/taste-skill | `033b4aa63209` | 122 MB. MIT |
| Visualize | github.com/Aaryan1524/Visualize | `7acb74bc8aa8` | 193 MB. MIT |
| Scrolltide AI Studio | github.com/scrolltide/ai-studio-skill | `c8c10b236cb6` | Its builds may not be passed on inside another library |

## Loaded from the internet when used

Impeccable's checker program downloads from github.com/pbakaus/impeccable to `~/.impeccable` the first time it runs. three.js 0.188.0 (MIT) and the Archivo font (SIL OFL 1.1), by the labs. MCP servers run under their makers' own terms.

If you share this plugin, keep this file and the `licenses` folder with it.
