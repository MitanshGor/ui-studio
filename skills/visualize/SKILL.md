---
name: visualize
description: "Visualize by Aaryan1524: step-through explainers of how things work. Downloads 193 MB on first use, needs Node.js 24."
disable-model-invocation: true
---

# visualize

This tool is fetched, not bundled. Its folder is `~/.ui-studio/visualize`.

1. Look for `~/.ui-studio/visualize/.ready`. If it is missing, say what will be downloaded, from where and how large it is, and get a yes. Then run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/setup.sh" fetch visualize`.
2. Read `~/.ui-studio/visualize/SKILL.md` and follow it. Paths in it are relative to that folder.
3. Run `node <its folder>/scripts/setup.mjs` first, as its instructions say.

If the download fails, say so and carry on with the closest bundled skill: `hallmark` for pages, `ui-animator` for motion.
