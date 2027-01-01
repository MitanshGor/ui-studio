#!/usr/bin/env bash
# UI Studio setup. Everything small is already inside the plugin; this covers the rest.
#   bash setup.sh check                          look only, change nothing
#   bash setup.sh project [3d]                   in a React 19 project: Astryx and Hairline, plus three.js, GSAP and Lenis
#   bash setup.sh fetch taste|scrolltide|visualize|all   download a large or licence-limited tool to ~/.ui-studio
#   bash setup.sh blender                        add the Blender MCP server to Claude Code
set -euo pipefail
HOME_DIR="${UI_STUDIO_HOME:-$HOME/.ui-studio}"
has() { command -v "$1" >/dev/null 2>&1; }
row() { printf '  %-22s %s\n' "$1" "$2"; }
node_ok() { has node && node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>+process.argv[1]||(a===+process.argv[1]&&b>=+process.argv[2])?0:1)' "$1" "$2"; }

check() {
  echo "On this computer"
  if node_ok 22 13; then row "Node.js" "ready ($(node -v))"; elif has node; then row "Node.js" "too old ($(node -v)), needs 22.13 or newer"; else row "Node.js" "missing: https://nodejs.org"; fi
  if node_ok 24 0; then row "Node.js 24" "ready, Visualize can run"; else row "Node.js 24" "not found, only Visualize needs it"; fi
  has git && row "git" "ready" || row "git" "missing, needed for fetch"
  has python3 && row "Python 3" "ready" || row "Python 3" "missing, used by antialgorithm"
  if [ -d "/Applications/Google Chrome.app" ] || has google-chrome || has chromium; then row "Chrome" "ready"; else row "Chrome" "not found, browser checks need it"; fi
  has uvx && row "uv" "ready" || row "uv" "missing, only Blender needs it"
  echo "Fetched on request"
  for t in taste scrolltide visualize; do [ -f "$HOME_DIR/$t/.ready" ] && row "$t" "ready" || row "$t" "not fetched"; done
  if [ -f package.json ]; then echo "This project"; for p in react @astryxdesign/core @lucasmarkes/hairline three gsap lenis motion; do v=$(node -e 'const p=require(process.cwd()+"/package.json");console.log(({...p.devDependencies,...p.dependencies})[process.argv[1]]||"not installed")' "$p" 2>/dev/null || echo unknown); row "$p" "$v"; done; fi
}

grab() { # name, repository, exact version that was reviewed
  local dir="$HOME_DIR/$1"; if [ -f "$dir/.ready" ] && [ "$(cat "$dir/.ready")" = "$3" ]; then echo "$1 is ready."; return; fi
  has git || { echo "git is needed first."; exit 1; }
  echo "Downloading $1 from github.com/$2"; rm -rf "$dir.part"; mkdir -p "$dir.part"
  git -C "$dir.part" init -q; git -C "$dir.part" fetch -q --depth 1 "https://github.com/$2" "$3"; git -C "$dir.part" checkout -q FETCH_HEAD
  [ "$(git -C "$dir.part" rev-parse HEAD)" = "$3" ] || { echo "The download did not match the expected version."; exit 1; }
  rm -rf "$dir.part/.git" "$dir"; mv "$dir.part" "$dir"; echo "$3" > "$dir/.ready"; echo "$1 is ready."
}

project() {
  [ -f package.json ] || { echo "Run this inside your project folder (no package.json here)."; exit 1; }
  node_ok 22 13 || { echo "Node.js 22.13 or newer is needed."; exit 1; }
  node -e 'const p=require(process.cwd()+"/package.json"),v=({...p.devDependencies,...p.dependencies}).react||"";const m=v.match(/\d+/);if(!m||+m[0]<19){console.error("Astryx needs React 19 or newer. This project has: "+(v||"no React"));process.exit(1)}'
  local add dev; if [ -f pnpm-lock.yaml ]; then add="pnpm add"; dev="pnpm add -D"; elif [ -f yarn.lock ]; then add="yarn add"; dev="yarn add -D"; elif [ -f bun.lock ] || [ -f bun.lockb ]; then add="bun add"; dev="bun add -d"; else add="npm install"; dev="npm install -D"; fi
  $add @astryxdesign/core @astryxdesign/theme-neutral @stylexjs/stylex @lucasmarkes/hairline; $dev @astryxdesign/cli; npx @astryxdesign/cli init --agent claude
  if [ "${1:-}" = 3d ]; then $add three@0.188.0 gsap lenis; fi; echo "Done. Follow the style and theme steps printed above."
}

case "${1:-check}" in
  check) check ;;
  project) project "${2:-}" ;;
  fetch)
    w="${2:-}"; case "$w" in taste|scrolltide|visualize|all) ;; *) echo "Use: bash setup.sh fetch taste|scrolltide|visualize|all"; exit 1 ;; esac
    if [ "$w" = taste ] || [ "$w" = all ]; then grab taste Leonxlnx/taste-skill 033b4aa63209158a6a8dd90c8a20bc2e782efbca; fi
    if [ "$w" = scrolltide ] || [ "$w" = all ]; then grab scrolltide scrolltide/ai-studio-skill c8c10b236cb6be5ad3bb30e31b51bfe521ad23a8; fi
    if [ "$w" = visualize ] || [ "$w" = all ]; then if node_ok 24 0; then grab visualize Aaryan1524/Visualize 7acb74bc8aa800a1290f4f4fcf1f7b352c13e29b; else echo "Visualize skipped: it needs Node.js 24 or newer."; [ "$w" = all ] || exit 1; fi; fi ;;
  blender) has uvx || { echo "Install uv first: https://docs.astral.sh/uv"; exit 1; }; has claude || { echo "Claude Code was not found."; exit 1; }; claude mcp add --scope user blender -- uvx mcp-for-blender; echo "Now add the Blender add-on: https://github.com/ahujasid/blender-mcp" ;;
  *) echo "Use: bash setup.sh check | project [3d] | fetch <name> | blender"; exit 1 ;;
esac
