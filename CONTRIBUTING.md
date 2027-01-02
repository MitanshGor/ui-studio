# Contributing

Fixes, new effects and clearer wording are all welcome. For anything large, [open an issue](https://github.com/MitanshGor/ui-studio/issues/new/choose) first so nobody builds the same thing twice.

## Set up

You need Node.js 22.13 or newer.

```
git clone https://github.com/MitanshGor/ui-studio
cd ui-studio
node labs/serve.mjs          # open the address it prints
claude --plugin-dir .        # try your changes in Claude Code
```

## Add an effect to the labs

1. Write the code in the matching file in `skills/ui-animator/references/`: `effects.js` for page effects, `micro.js` for small interactions, `recipes.js` for 3D, `styles.js` for animation styles, `passes.js` for render passes.
2. Make the same change in its copy in `labs/`. 3D recipes live in `labs/lab.js`.
3. Add a demo to the matching page in `labs/`, with a working `#id` link.
4. Add an entry to `labs/catalog.js` with `id`, `type`, `src`, `name`, `where`, `cost` and `ask`.
5. Add a row to `skills/start/references/index.md`.

An effect is ready when it:

- has a reason to exist on a real page, written in `where`
- respects reduced motion and works by keyboard if it can be operated
- can be interrupted, and stops when it is off screen
- works at 390 px wide and on a high-resolution screen
- loads no other library unless that was agreed in an issue

## Change or add a skill

- Each skill is a folder in `skills/` with a `SKILL.md`. Its `name` matches the folder, and its `description` says when to use it.
- Write instructions for Claude, in plain words. Put long material in `references/`.
- Do not edit skills that belong to other makers. Send those fixes to their own projects, which are listed in [`NOTICE.md`](NOTICE.md).

## Other people's work

Only add code, pictures, fonts or models whose licence allows sharing. Add the licence to `licenses/` and a line to `NOTICE.md`. No licence means it cannot be included.

## Before you open a pull request

```
node scripts/check.mjs
claude plugin validate .
```

Keep one change per pull request. Say what you tested and on which browser or device. Add a screenshot or short recording for anything visual.

By contributing, you agree that your work is shared under the [MIT licence](LICENSE).
