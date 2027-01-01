---
name: ui-animator
description: Add motion to websites. Covers small interactions (press, tabs, counters, drag and drop, undo), animation styles (clay, anime, pixel, comic, watercolor), page effects and real-time 3D.
---

# UI animator

Owns everything that moves. Needs a finished still layout first; if the layout is weak, use `ui-designer` before this.

## 1. Decide whether it should move

Motion must do one of these: confirm an action, show where something came from, explain how something works, or be the page's single memorable moment. If it does none, leave it still.

**Frequency of use decides first.** Count how often one person sees it, then multiply by its length: 400 ms at 200 uses a day is 80 seconds of waiting.

- Seen hundreds of times a day, or keyboard-driven: no animation
- Seen often: 100 to 250 ms, small
- Seen once: room for a larger moment
- One signature movement per page. One heavy 3D technique per scene.

## 2. Use the lightest tool that does it

| Need | Use |
|---|---|
| Hover, press, menus, toasts | CSS transitions |
| Page or state change | View Transitions API |
| Simple reveal or progress on scroll | CSS scroll-driven animation inside `@supports`, static fallback |
| React layout, gestures, interruptible springs | Motion |
| Long choreographed or pinned scroll story | `scrolltide-ai-studio` if installed, otherwise GSAP with ScrollTrigger |
| Technical line art that reacts | Hairline |
| A memorable page effect | `effects.js`, section 4 |
| A real object, light, physics | three.js, section 5 |

Add Lenis only when a scroll story needs it. Never slow or trap normal scrolling.

**Scrolltide** starts from the source of a finished build: a scroll film, layered parallax, a path that draws itself, a sideways reel. Pick one scroll moment and say it in one sentence first. Keep a single scroll loop on the page. Its builds download pictures and video from Scrolltide's server: get a yes first, and prefer the person's own pictures. Its licence allows the builds and media in websites for yourself and clients, but not in templates, themes or kits you give away or sell. Check the page at 0, 25, 50, 75 and 100% of the scroll on phone and desktop.

**Visualize** makes step-through explainers of how something works. Use it when the page must teach, not decorate. It needs Node.js 24.

**Where the named tools are.** They ship with this plugin in `${CLAUDE_PLUGIN_ROOT}/skills/<name>/`. They do not start by themselves. To use one, read its `SKILL.md` and follow it, treating that folder as the skill's folder. Where a file inside it writes a path with the variable CLAUDE_PLUGIN_ROOT, the real folder is `${CLAUDE_PLUGIN_ROOT}`. `design-taste-frontend`, `scrolltide-ai-studio` and `visualize` download on first use. If the person calls one by name, it leads.

**Budget before you build.** 3D and image sequences are where time and weight disappear.

- Use 3D when turning it, opening it or lighting it explains something. Otherwise a drawing in SVG is often more memorable, and weighs a few kilobytes.
- Time one test picture or frame first. Plan the whole job from that number, and aim for 10 minutes at most of rendering. If it will not fit, use fewer pictures, a smaller size, fewer samples or a drawing. Say which. Without a graphics card, prefer real-time three.js or one still picture.
- Three to five finished pictures with a crossfade usually tell the story. Use a long frame sequence only when the person asks for one.
- All pictures for the effect together: 600 KB on a computer, 300 KB on a phone. Load them when the section is near.
- Get the complete page working with a simple stand-in first. Then improve the picture. Stop when the budget is spent, even if it could be better.

## 3. Interface motion values

- Press 100 to 160 ms, with `scale(0.97)`. Tooltips 125 to 200. Menus 150 to 250. Dialogs and drawers 200 to 500.
- Enter with a strong ease-out such as `cubic-bezier(0.23, 1, 0.32, 1)`. Never ease-in on interface elements. Exit the same way, a little faster.
- Stagger 30 to 80 ms. Keep the whole entrance under about 600 ms.
- Animate `transform` and `opacity`. Name each property; never `transition: all`.
- Menus grow from their trigger. Movement can be interrupted and reversed.
- Content is visible without JavaScript. Do not hide the headline while waiting for an animation.

**Ready-made small interactions.** `references/micro.js` and `micro.css`, no dependencies, tested with mouse, touch sizes, keyboard and reduced motion:

| Ask | Use | Rule |
|---|---|---|
| Button press | `.press`, `.press-deep` | Down in about 70 ms, back in about 170 |
| Tab indicator | `tabs` | Text changes colour at the moving edge. Arrow keys |
| Number counting | `counter` | Roll only digits that change. Screen readers get the plain number |
| Expanding card | `expandCard` | Grows into a real `<dialog>`; Escape works mid-way; focus returns |
| Magnetic button | `magnetic` | Mouse only, one button per page |
| Mouse spotlight | `spotlight` | One light shared by a group of cards |
| Icon morphing | `morph`, `.burger`, `.swap` | Change the accessible label with the icon |
| Expanding button | `expandButton` | Neighbours never move |
| Slide direction | `steps` | Forward from the right, back from the left; mirror for right-to-left languages |
| Animated sorting | `sortList`, `flip` | Up to about 100 rows; above that, skip the movement |
| Drag and drop | `reorder` | Always ship the keyboard version with it |
| Interruptible motion | `spring` | `set()` at any moment keeps position and speed |
| Pulse to confirm | `pulse` | Once, after real success, with words beside it. Never on a loop |
| Expand the same element | `growFrom` | The button becomes the panel; one corner stays still; focus moves in and back |
| Crossfade icon with blur | `.swap` | Scale from half size, 2 to 4 px blur, under 200 ms. Change the label too |
| Rubber band past the edge | `rubberBand`, `rubber` | Only on surfaces you drag yourself, never on page scrolling |
| Reveal with a mask | `.wipe` then add `.in` | 500 to 800 ms, one direction, one or two large items. Content must show if scripts fail |
| Animated undo | `undoable` | Use instead of "Are you sure?" when the action can be reversed. Timer pauses on hover and focus |

Interruption matters most: anything a person can press twice must be able to turn around halfway. Use `spring` or CSS transitions, not fixed keyframes.

**Emil Kowalski's skills lead interface motion** when installed, and their numbers win over those above: `emil-design-eng` to build or polish, `choreograph` when several elements move together, `improve-animations` to review existing motion, `/ask-emil` when unsure which. Do not also run `/impeccable animate` or Taste's motion on the same elements; their timings differ.

## 4. Page effects

`references/effects.js` and `effects.css` hold nine tested effects with no dependencies. Each is `effect(element, options)` and returns `{ destroy }`. The host element needs a size and `position: relative`. Copy only the function you use plus the small helpers at the top of the file.

| Ask | Function | Needs | Watch for |
|---|---|---|---|
| Exploded view | `exploded` scene in `recipes.js` | A model with separate, named parts | Drive `setAmount(0..1)` from scroll or a slider. Hide labels on phones |
| Before and after hero | `beforeAfter` | Two images with the same camera and crop | Set `focus` so the subject stays in view on phones |
| Liquid distortion | `liquid` | One image | One per page. Never over text |
| Venom button (black goo) | `venomButton` | A real `<button>` | Main action only, with about 150 px of clear space around it. The name is a nickname: use no film characters or logos |
| Spiral gallery | `spiralGallery` | 8 to 20 images and titles | Never take over page scrolling |
| Particle portrait | `particlePortrait` | Well-lit face, dark or cut-out background | Ask whose photo it is and whether they agreed |
| Image accordion | `imageAccordion` | 4 to 6 images | Opens on hover, tap and focus. Stacks on phones |
| ASCII animation | `asciiStrip` | A strip of frames side by side | Give it a text description; the characters mean nothing to screen readers |
| 3D parallax | `parallax` | 5 to 7 layers of artwork | Small movement. Swap the generated hills for the project's own layers |
| Dither explosion | `ditherExplosion` | 2 or more high-contrast images | Starts on press. After the first burst it rests until pressed |

One of these per page is a signature; two compete. Pick the one whose meaning fits the product, such as an exploded view for hardware or ASCII for developer tools. Images must come from the same site, or the pixel effects cannot read them.

### Animation styles

`references/styles.js` draws one original character in ten styles, all from one `pose()` rig, so a style can change without redoing the movement. `STYLES[key].make(canvas)` returns `draw(time, action)`. Needs three.js for `clay`, `feature`, `poly` and `brick`.

| Style | Key | Timing | What makes it read |
|---|---|---|---|
| Soft clay | `clay` | 12 fps | Thumb marks, shape changes slightly every frame |
| Cel anime | `cel` | 12 fps | Two tones per colour, one hard shadow edge, big eyes |
| Pixel quest | `pixel` | 8 fps | 96 px tall, 16 fixed colours, no smoothing |
| Clean vector | `vector` | Full | No outlines, few shapes, smooth easing |
| Ink comic | `ink` | 8 fps | Lines shift, halftone dots, one spot colour |
| Feature 3D | `feature` | Full | Rim light, glossy eyes, haze, anticipation |
| Sunday toon | `sunday` | 12 fps | Colour printed off the lines, big squash |
| Polygon pop | `poly` | Full | Flat faces, scenery that pops up |
| Watercolor tale | `water` | 10 fps | Layered washes, dark dried edges, paper |
| Brick town | `brick` | 12 fps | Rigid parts, studs, no squash |

Timing sells a style as much as drawing: clay or anime at 60 fps looks wrong. Pick one style per product and keep it. Replace the sprout with the project's own character. Use original characters only: no studio, toy or game brands. Do not copy a named artist's or studio's look.

## 5. Real-time 3D

Read `references/recipes.js` and copy from it; do not write these APIs from memory. Every scene there was run on three.js r188 with WebGPU and with the WebGL 2 fallback. Pin the three version, because the WebGPU and TSL APIs still change between releases. If the project uses another version, check its installed `examples/jsm` files first.

| Ask | Scene in recipes.js | Key point | Starting limit |
|---|---|---|---|
| 3D model | `model` | GLB through `GLTFLoader` | Under 2 MB compressed, still image first |
| PBR materials | `pbr` | Metal, clear coat, sheen. The environment light does most of the work | Textures 2048 px or less |
| PBR textures | `textures` | `pbrMaps()` makes colour, normal, roughness and occlusion maps from one height function. Colour is sRGB, the rest is raw data | 512 px generated, 2048 px from files |
| Instancing | `instancing` | `InstancedMesh`; offsets in `positionNode` | About 12,000 simple items |
| Procedural instancing | `procedural` | One seed plus rules: jittered grid, noise mask, clearings, varied size. Same seed, same layout | About 5,000 trees or plants |
| Shadow mapping | `shadows` | Fit the shadow camera tightly; `normalBias` stops speckle | One shadow light, 2048 map, 1024 on phones |
| Planar reflections | `reflections` | `reflector()`, flat surfaces only. Distort it slightly and fade it by viewing angle | Draws the scene again. 0.6 scale, phones 0.35 |
| Motion capture | `mocap` | See below | One person |
| Motion blur | `motionblur` | `mrt({ output, velocity })`; only works inside the running loop | Off on phones |
| Particles | `particles` | Compute shader on the graphics chip | 80,000, phones 30,000 |
| Cloth | `cloth` | Fixed 1/120 s steps; pin points closer than the cloth is wide or it will not fold | About 1,500 points |
| Emissive bloom | `bloom` | Bloom only the `emissive` output so white objects stay clean. A real light nearby sells the glow | Strength under 1, one pass |
| Colour grading | `grading` | `cdl()` after `renderOutput()`, with `outputColorTransform = false`. Or a LUT through `lut3D` with a licence to use it | Cheap. Check brand colours after |
| Volumetric light beams | `beams` | Fading cones. Cheap, but objects do not cut them | 3 to 6 beams, fine on phones |
| Volumetric light shafts | `volumetric` | `godrays` needs a shadow-casting light and something that blocks it | 60 steps, phones 32, one per page |
| Ambient lights | `ambient` | One warm and one cool point light, low environment, one key. Ease between moods | 2 lights without shadows plus the key |
| Crowd | `crowd` | Instanced bodies plus a neighbour grid, never all-pairs | 1,200, phones 600 |

These limits are starting points. Measure on a real mid-range phone before promising a frame rate.

### What makes 3D look expensive
- Light it like a photograph: soft environment, one clear key light, real contact with the ground.
- `NeutralToneMapping` keeps brand colours true. AgX and ACES shift and soften them; choose those only for a film look.
- Lower the environment until shadows have shape. Flat grey shadows mean too much fill.
- Bevel every edge. Vary roughness. Match background, floor and fog colour so no horizon line shows.
- Long lens (25 to 40 degree field of view) for products. Small damped camera moves.

### Models
Use the person's own file, or one whose licence allows the use, and record the licence. Compress with `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp` and set `loader.setMeshoptDecoder(MeshoptDecoder)`. Check the result by eye.

### Motion capture
- **Recorded (default):** play a mocap clip from a rigged GLB with `AnimationMixer`. Clone rigged models with `SkeletonUtils.clone`, not `.clone()`.
- **Webcam:** `@mediapipe/tasks-vision` `PoseLandmarker` in `VIDEO` mode. Flatten `result.worldLandmarks[0]` to `[x, y, z, ...]`, pass it through `oneEuro(99)` to remove jitter, then `landmarkFigure().pose()`. Host the WASM and model files with the site.
- Ask before opening the camera, say whether video leaves the device, show when it is on, stop its tracks when done, and offer the recorded version if refused. This path needs testing with a real camera; say so if you could not.

### React Three Fiber 9
```jsx
import { Canvas, extend } from '@react-three/fiber';
import * as THREE from 'three/webgpu';
extend(THREE);
const gl = async (props) => { const r = new THREE.WebGPURenderer(props); await r.init(); return r; };
<Canvas gl={gl} shadows dpr={[1, 2]} camera={{ position: [2, 2, 3], fov: 35 }}>...</Canvas>
```
Change refs inside `useFrame`, never React state. `@react-three/postprocessing` is WebGL only; with WebGPU use `THREE.RenderPipeline`.

### Render passes
`references/passes.js` (with `styles.js` beside it) shows one shot in ten layers from one camera: `createPasses(canvas)`, then `show('all')`, `show('clay')`, `compare('final')`, or `load(buffer)` for the person's own GLB.

Work through them in this order and stop to fix each before the next. Problems are cheapest to fix early.

| Pass | Question it answers |
|---|---|
| Rig | Do the joints bend where a body would? |
| Animation | Are the motion paths smooth, with clear key poses? |
| Wireframe | Is detail only where it bends or shows? |
| Environment | Does the place set the mood without the character? |
| Clay | Do shape and light work with no colour? |
| Normal | Any flipped faces or harsh bevels? |
| Depth | Do near, middle and far separate? |
| Diffuse | Does the subject stand out by colour alone? |
| Texture | Any seams, stretching or wrong scale? |
| Final | Does shine and haze add to it, or hide it? |

Technical rules: turn tone mapping off for normal, depth and texture, or the values are wrong. Fit depth to the scene's near and far, not the camera's. Give each pass its own materials and swap them; do not edit one material per frame. Keep the original materials so they can be restored. As a page feature, use a clay-to-final wipe or the ten-up sheet for case studies, and pause it off screen because ten passes cost ten draws.

### Combining effects
One heavy effect per scene: light shafts, planar reflections, motion blur or a large simulation. Cheap ones can join it: instancing, bloom, grading, beams. Order in the pipeline: scene, reflections, light shafts, motion blur, bloom, tone mapping, grading. Grade last and gently; product colours must still match the real product.

## 6. Always include

- **Reduced motion:** a good still frame, not a blank space. CSS, JavaScript and 3D all check `prefers-reduced-motion`.
- **A pause button** for anything that moves on its own for more than 5 seconds.
- **Loading:** sized container, still image first, 3D code loaded only when near the screen.
- **Pausing:** stop the loop off screen and in hidden tabs. `createLab` shows how.
- **Cleanup:** dispose geometry, materials, textures, shadow maps and render pipelines on unmount.
- **Time:** multiply by delta time and cap it. Damping uses `1 - Math.exp(-k * dt)`.
- **Resolution:** cap pixel ratio at 2, or 1.5 on phones. Aim for under 100 draw calls on phones.
- **Real text** stays in HTML, never only inside the canvas.
- **Fallback:** if the renderer fails, keep the still image and every control working.

## 7. Check

1. Play it and look: start, middle, end, interrupted, reversed.
2. Screenshot at 390 and 1280 wide, with reduced motion, and with JavaScript blocked.
3. Record frame times on a phone. No layout shift, no console errors.
4. Remove the effect. If the page is just as good without it, leave it out.

Report which device you measured on. Do not claim 60 fps from a desktop or a headless browser.

## Prompts people can use

- "Use ui-animator. Take model.glb through the ten passes and tell me what to fix in each."
- "Use ui-animator. Turn product.glb into a studio-lit hero that rotates with scroll."
- "Use ui-animator. Make delete undoable instead of asking for confirmation."
- "Use ui-animator. Draw our mascot in the ink comic style and make it wave."
- "Use ui-animator. Add a before and after hero with these two photos."
- "Use ui-animator. Which one page effect suits this site? Explain why, then build it."
- "Use ui-animator. Form our logo from particles once, then stay still."
- "Use ui-animator. Review every animation in this app and remove what does not help."
