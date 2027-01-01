---
name: scrolltide-ai-studio
description: "Scrolltide AI Studio: pages built around one scroll scene. Downloads on first use."
disable-model-invocation: true
---

# scrolltide-ai-studio

This tool is fetched, not bundled. Its folder is `~/.ui-studio/scrolltide/skills/scrolltide-ai-studio`.

1. Look for `~/.ui-studio/scrolltide/.ready`. If it is missing, say what will be downloaded, from where and how large it is, and get a yes. Then run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/setup.sh" fetch scrolltide`.
2. Read `~/.ui-studio/scrolltide/skills/scrolltide-ai-studio/SKILL.md` and follow it. Paths in it are relative to that folder.
3. Its builds may be used in websites for the person and their clients, but never given away or sold as templates, themes or kits. That is why they are not inside this plugin.

If the download fails, say so and carry on with the closest bundled skill: `hallmark` for pages, `ui-animator` for motion.
