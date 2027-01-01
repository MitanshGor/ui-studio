# UX dictionary

Ten terms with the rule, the code and the check.

## Open Graph
Tags in the page head that decide how a shared link looks.
```html
<meta property="og:title" content="Alder bookshelf speaker">
<meta property="og:description" content="Lacquered to suit the room it lives in.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://example.com/alder">
<meta property="og:image" content="https://example.com/share/alder.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A red speaker in a warm room">
<meta name="twitter:card" content="summary_large_image">
```
Addresses must be complete. Keep words in the image large and away from the edges, because apps crop. Previews are cached, so use a new image file name when it changes. Check by pasting the link into the apps your audience uses.

## Gaze cueing
People tend to look where a face looks. Point faces at the headline or the action. If the photo only works the other way, move the text. Mirroring a photo flips writing, logos and hair partings, and changes how a real person looks, so ask first. Treat it as a good default to test, not a guaranteed gain.

## HiDPI images
```html
<img src="hero-800.jpg" srcset="hero-800.jpg 800w, hero-1600.jpg 1600w" sizes="(max-width: 800px) 100vw, 800px" width="800" height="500" alt="">
```
`sizes` must match the real layout, or the browser picks the wrong file. Offer AVIF or WebP through `<picture>`. Cap canvas resolution at 2x. Check on a real phone.

## Microcopy
| Instead of | Write |
|---|---|
| Submit | Send invite |
| Error: invalid input | This address is missing its ending, such as .com |
| No data | No orders yet. They appear here after your first sale |
| Are you sure? | Delete 3 photos? This cannot be undone |

One term for one thing everywhere. No blame, no jokes in errors. Check by reading only the small text from top to bottom.

## Optical center
Measured centre is not always where something looks centred. Nudge play triangles toward their point by about 8 to 12% of their width. Sit lone content a little above the middle. Round shapes need to be slightly larger than square ones to look equal. Check by squinting or flipping the screen.

## Affordance
The look that tells people what they can do. Underline links in running text. Give fields a border and buttons a solid shape. Never rely on colour or hover alone. Use real `<button>`, `<a>` and `<input>`. Check by printing the screen in grey: can you still tell what is pressable?

## Front-loading
Put the distinguishing words first in headings, links, menu items, list rows, page titles and notifications. "Refund rules", not "Everything you need to know about our refund rules". Check by covering everything except the first two words.

## BlurHash
About 20 to 30 characters that unpack into a blurred preview. `blurhash.js` has `encode(data, w, h, 4, 3)` and `decode(hash, w, h)`. Encode from a 64 px wide copy when the image is uploaded; decode to about 32 px wide and let CSS enlarge it. Skip it for small icons and for images with transparency. For a few images on a static page, a solid background colour is enough.

## Layout shift
```css
img, video { height: auto; max-width: 100%; }
.ad-slot { min-height: 250px; }
```
Put `width` and `height` on every image and video. Reserve space for ads, banners, embeds and late content. Insert new content below what people are reading, or behind a "Show 3 new" button. Match the fallback font with `size-adjust`. Animate `transform`, never `height` or `top`. Google treats a Cumulative Layout Shift of 0.1 or less, for at least 75% of visits, as good.

## Semantic tokens
```css
:root { --rust-600: #c03f22; --ink-900: #1d2321; --paper-50: #f4f1ea;
  --surface: var(--paper-50); --text: var(--ink-900); --action: var(--rust-600); --on-action: #fff; }
[data-theme="dark"] { --surface: var(--ink-900); --text: var(--paper-50); }
.button { background: var(--action); color: var(--on-action); }
```
Three layers: raw values, purposes, components. Components never use raw values. Name by purpose (`--action`), not by look (`--red-button`). Every surface has a matching text colour tested for contrast. Check by searching components for `#` and raw names.
