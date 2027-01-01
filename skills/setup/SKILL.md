---
name: setup
description: Get a computer or project ready for UI Studio. Use when someone asks to set up, install, check or fix UI Studio, its tools, packages or servers.
---

# Setup

1. Run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/setup.sh" check` in the project folder. It changes nothing.
2. Show a short list: ready, missing, and only-if-needed.
3. Offer only what their work needs, and say what each step changes. Get a yes before each.

| Need | Step |
|---|---|
| React product UI | `setup.sh project` |
| Real-time 3D in React | `setup.sh project 3d` |
| Brand site art direction | `setup.sh fetch taste` |
| One scroll-driven scene | `setup.sh fetch scrolltide` |
| Explainers | `setup.sh fetch visualize` |
| 3D modelling | `setup.sh blender` |
| Component search, Figma | The person signs in through `/mcp` |

4. Run `check` again and report.

Never install everything by default. Never ask for keys or passwords. If older separate copies of these skills exist in `~/.claude/skills`, name them and suggest removing them, because they start by themselves and compete with this plugin. Do not delete them without a yes.
