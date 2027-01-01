---
name: design-taste-frontend
description: "Taste by Leonxlnx: art direction for brand sites and portfolios. Downloads 122 MB on first use."
disable-model-invocation: true
---

# design-taste-frontend

This tool is fetched, not bundled. Its folder is `~/.ui-studio/taste/skills/taste-skill`.

1. Look for `~/.ui-studio/taste/.ready`. If it is missing, say what will be downloaded, from where and how large it is, and get a yes. Then run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/setup.sh" fetch taste`.
2. Read `~/.ui-studio/taste/skills/taste-skill/SKILL.md` and follow it. Paths in it are relative to that folder.
3. It carries its own end-of-reply check, which does not run from here. Before finishing, run `node <its folder>/scripts/gate.mjs` once by hand.

If the download fails, say so and carry on with the closest bundled skill: `hallmark` for pages, `ui-animator` for motion.
