# Product UI

Rules for screens people work in: forms, navigation, tables, charts, maps, long text, right-to-left and phone apps. Read only the part the task needs. A project's own system and platform rules win over these.

Contents: [Forms](#forms) · [Dialogs and messages](#dialogs-and-messages) · [Navigation](#navigation) · [Text that survives](#text-that-survives) · [Chips and badges](#chips-and-badges) · [Tables](#tables) · [Charts](#charts) · [Maps](#maps) · [Right-to-left](#right-to-left) · [Dark mode](#dark-mode) · [Phone apps](#phone-apps) · [Accessibility that gets missed](#accessibility-that-gets-missed)

## Forms

- Every field has a visible label. A placeholder is an example, never the label.
- Check a field when the person leaves it, not while they first type. Once it shows an error, recheck on each keystroke and clear the error the moment it is fixed.
- Put the message under its field and link it with `aria-describedby` and `aria-invalid`. Say what is wrong and how to fix it.
- Leave the submit button enabled. On a failed submit with several errors, show a summary at the top that links to each field, and move focus to it. With one error, focus the field.
- Disable submit only while the request is running, and make a double press harmless on the server too.
- A failed submit keeps everything the person typed.
- Accept messy input: trim spaces, ignore spaces and dashes in numbers, allow accents and apostrophes in names.
- Never block paste or password managers. Set `autocomplete`, `type` and `inputmode`.
- Do not ask again for something given earlier in the same flow.
- Warn before leaving with unsaved changes, and only when something changed. Save long forms as drafts.
- When Enter submits a custom text box, ignore it while `event.isComposing` is true, or people typing Japanese, Chinese or Korean will send half a word.
- Read-only and disabled look different. Read-only text can still be selected and copied.

## Dialogs and messages

- Opening a dialog moves focus into it. Tab stays inside, Escape closes it, and focus returns to what opened it. The native `<dialog>` with `showModal()` does most of this.
- Undo beats "Are you sure?" for anything that can be reversed. Confirm only what cannot, and name the thing in the button: "Delete 3 invoices".
- Short confirmations may disappear by themselves. Errors, and anything with an action in it, stay until handled.
- Announce messages with `role="status"`. Use `role="alert"` only for problems. Neither moves focus.

## Navigation

- The current place is marked by more than colour, and with `aria-current="page"`.
- Back returns to the same scroll position, filters and input.
- Filters, tabs and open records live in the address, so links can be shared.
- Phone tab bar: five items at most, icon and word together, top-level places only. From about 1024 px use a sidebar or top bar.
- Use one pattern per level. A sidebar and a tab bar showing the same places confuse people.
- Breadcrumbs help from three levels down.
- After a page change inside an app, move focus to the new heading and update the title.
- Sign out and delete sit apart from ordinary links.

## Text that survives

Try real names, German labels, a 60-character link and 200% zoom. If it breaks, the layout is wrong, not the text.

```css
h1, h2, h3 { text-wrap: balance; }              /* a hint; must still look right without it */
.user-text { overflow-wrap: anywhere; }          /* links, IDs, emails. Never word-break: break-all */
.row > .text { min-width: 0; }                   /* lets a flex or grid child shrink */
```

- Wrap before cutting off. If text must be cut, the full value is reachable by keyboard and touch, not only on hover.
- No fixed heights on boxes that hold text.
- Use `tabular-nums` where figures line up or change.
- Format dates, numbers and money with `Intl`, in the person's locale.

## Chips and badges

- Wrap the row before shrinking a label. `+4` is a button that shows the rest.
- A label stays on one line when it can (`white-space: nowrap`) and never loses its meaning to an ellipsis.
- Colour alone never carries the meaning. Add a word or a shape.
- A chip that can be pressed is a button with `aria-pressed`. A chip that only labels is plain text.
- A live count is announced as a sentence, "3 unread messages", not "3".
- Pressing fast must leave the right final state. Set the state first and let the animation catch up. Never wait for `animationend` to be correct.

## Tables

- Use a real `<table>` with `<th scope>`. Sortable headings are buttons, with `aria-sort` on the current one.
- Text aligns to the start, numbers to the end. Units go in the heading.
- Keep the heading row and the naming column in view while scrolling.
- On phones, either let the table scroll inside its own box with a visible edge, or turn each row into a short record. Do not hide columns silently.
- Draw only visible rows past a few hundred.
- Design four states: loading, empty, no matches (with a way to clear filters) and failed (with retry).

## Charts

| Question | Use | Avoid |
|---|---|---|
| How does it change over time? | Line | Bars for more than about 12 points |
| Which is bigger? | Bars, sorted, starting at zero | Pie, 3D |
| What share of the whole? | One stacked bar. Pie up to five slices | Several pies side by side |
| How are values spread? | Histogram or dots | An average alone |
| Do two things move together? | Scatter | Two vertical scales |
| One number matters | The number, with its change and period | A gauge |

- Say the finding in the title: "Refunds doubled in March".
- Label lines directly when there are four or fewer. Otherwise keep the legend close.
- Tell series apart by shape, dash or label as well as colour. Lines and bars need 3:1 against the background.
- Exact values are reachable by keyboard and touch. Give a one-sentence summary and a table.
- No data, loading and failed each look different. Never show an empty axis.
- Past about 1,000 points, group the data and let people zoom in.

## Maps

- Keep the map provider's credit visible.
- Shade areas by rate, such as per 1,000 people, never by raw count. Show counts as sized circles.
- Use one light-to-dark ramp, not a rainbow, on a quiet base map.
- Offer a list of the same places, zoom buttons and a search box, so nobody has to drag.
- Put names from data into popups as text, not HTML.

## Right-to-left

For Arabic, Hebrew, Persian and Urdu. Set `dir="rtl"` and `lang` on the page, then:

- Use logical properties: `margin-inline-start`, `inset-inline-end`, `text-align: start`. In Tailwind, `ms-`, `me-`, `ps-`, `pe-`.
- Mirror arrows, back buttons, progress and slide directions. Do not mirror logos, clocks, play buttons, graphs of time or photos.
- Wrap mixed text such as names and phone numbers in `<bdi>`.
- Arabic script needs a font made for it and more line height. Never add letter spacing; it breaks the joins.
- Say early if a concept depends on reading direction, such as a before and after slider or a horizontal story.

## Dark mode

- It is a second palette, not an inversion. Backgrounds are dark grey rather than black, accents are lighter and less saturated.
- Higher surfaces are lighter. Shadows do little.
- Measure contrast again. Borders, dividers, focus rings and disabled states are the usual failures.
- Set `color-scheme: light dark` so form controls and scrollbars follow.

## Phone apps

- Keep controls out of the notch, home bar and screen edges. On the web: `viewport-fit=cover` and `env(safe-area-inset-*)`.
- Touch targets: 44 pt on iOS, 48 dp on Android. The picture can be smaller than the area.
- Never take over system gestures such as swipe back. Every swipe action also has a visible control.
- Use the platform's own controls and text styles, and test at the largest text size.
- Inputs use 16 px text or larger, or iOS Safari zooms in.
- Check a small phone, a large phone, a tablet and landscape.

## Accessibility that gets missed

From WCAG 2.2:

- A sticky header or cookie bar must not cover the focused control. Use `scroll-padding-top`.
- Anything done by dragging can also be done with single presses and by keyboard.
- Pointer targets are at least 24 x 24 px or spaced to match. 44 remains the better goal.
- Help sits in the same place on every page.
- Signing in does not depend on memory or puzzles. Paste and password managers work.

Also: one `h1` and no skipped heading levels, a skip link, icons beside words hidden with `aria-hidden`, icon-only buttons named, and a pause button on anything that moves by itself for more than five seconds.
