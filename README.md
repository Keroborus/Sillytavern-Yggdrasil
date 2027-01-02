# Yggdrasil (SillyTavern extension)

A full UI and theme overhaul for SillyTavern (called Asgard Rail until 2.19): ten base
themes with interchangeable palettes and font sets, an icon rail or one-button menu, centred
and sectioned menus, fonts, layout options and a wide look for SillyTavern's own panels.

Release notes are in [CHANGELOG.md](CHANGELOG.md).

## Base theme
`theme/Yggdrasil.json` is a SillyTavern UI theme with the same name. It is added to User
Settings → UI Theme on first start (not switched to); Advanced → Base theme switches to it.
It has no custom CSS and only plain settings (timestamps on, blur allowed, flat chat), so it
never gets in the extension's way: while Yggdrasil is on, the look's colours take over; with it
off, SillyTavern stays in the same deep green and gold.

## Coming from Asgard Rail
On first start Yggdrasil copies Asgard Rail's settings (profiles, layout, editors) and the
editors' notes file, leaving the old ones untouched. Turn off or delete the old
`SillyTavern-AsgardRail` folder; Yggdrasil warns while both are on. `/ar-widrawer` and
`/ar-charbrowser` still work as aliases of `/ygg-widrawer` and `/ygg-charbrowser`.

## Install
Copy the `SillyTavern-Yggdrasil` folder (manifest.json directly inside it) to
`SillyTavern/public/scripts/extensions/third-party/` (or `data/<user>/extensions/`),
then hard-refresh. Turn other full themes (Moonlit Echoes, Yodayo Tavern Theme) off:
they restyle the same rail and chat, and the panel warns when one is on.

## Looks
Every profile has a **Style** (Look tab):
- **Parchment** (theme: Gilded) — torn parchment, wax seals, gilded rules and a regal rail.
- **Moonlit** — soft night glass, quiet greys, amber names, moonlight-blue dialogue.
  Inspired by Moonlit Echoes; original CSS.
- **Tavern** — charcoal surfaces, a rose accent, rounded bubbles with yours on the right.
  Inspired by Yodayo / Moescape Tavern; original CSS.
- **Holographic** (formerly Halcyon) — a holographic display: dark glass, a glowing accent
  edge, monospace readouts, angled panels and a live scan while the AI writes. Palettes Arc
  Blue, Ice Cyan and Graphite suit it; there's a "Glow and motion" switch. Pairs with the Terminal chat layout.
- **Glass** — frosted and roomy: translucent message cards, a frosted composer and rail,
  soft rounded panels (palettes Clear, Rose Quartz, Smoke suit it). Blur is kept to a few large layers so
  long chats stay smooth.

- **Ink** — ink on paper: flat sheets and hairline rules, light or dark.
- **Control Panel**, **Amber Terminal**, **Mystic** and **Fantasy Quest** (3.10) — see above.
- **Comic**, **Cyberdeck**, **Aphelion**, **Grimoire**, **Thornfield**, **Mosaic**, **Journal** and
  **Typewriter** (3.11), adapted from CharredButter's themes — see above.

Switching a profile's style keeps its colours for each style, so you can flip back.

## Themes built from pieces (3.0)
A **theme** is put together from pieces, one tab each, and switched by hand from the Theme card
(the rail's tree icon and the one-button menu open these settings). The card's chips show its pieces
and jump to their tab.
- **Chat Layout** (3.4): **Styles** at the top (3.7: the finish was renamed; the material:
  Parchment, Moonlit, Tavern, Holographic, Glass or Ink, which also dresses the menus and panels;
  it never changes the avatar), then:
  - **Message**, the box the text sits in: **Card**, **Bubble** (as wide as the text), **Flat** (no
    box; on Parchment the pages run on as one), **Visual novel** (a dialogue box with the name on a
    plate), **Chat app** (a bubble per paragraph) or **Log** (names in a side column). Alternate
    sides puts yours on the other side in any look. **Corners** (3.5): square, slightly rounded,
    rounded, very rounded or angled, on whichever corners you pick (all, top, bottom, left,
    right, any one, two diagonals, or all but one), with another style on the rest, mirrored on
    your messages when they sit on the other side. Also shadow, **border** (including an accent
    edge on the avatar's side), torn paper edges and the paper texture (Parchment), opacity,
    spacing, message details and the context line. The message look never changes the avatar.
  - **Banner**, the speaker's picture inside the message: **Top banner**, **Fade**, **Wide** or
    **Watermark**, with size, strength, and none on yours or on phones.
  - **Wax seals** (Parchment), **scene breaks**. A line with
    only `---`, `***`, `___`, `* * *` or `⁂` is always a scene break (3.7), even with text right
    above it, where Markdown would otherwise turn that text into a heading.
- **Avatar**: **Portrait** (the tall column, with or without its stripe, square or rounded, and
  the stripe's opacity on Parchment), **Tall card**, **Picture** or **Letter** (the speaker's
  initial, or one you set per speaker) in a shape (circle, rounded or plain square, tall
  rectangle, angled corner, hexagon, diamond, shield), or none. An **outline** (3.7: none, thin
  accent line, line, ring with a gap, hairline, soft accent edge, soft shadow; it follows the cut
  shapes too). A **stripe** behind any of them (on, off, rounded, with its opacity, and its edge:
  none, a thin line or a thick gold bar), a **frame** inset into the picture (a thin line, a double
  line, or ornate with filigree corners), size, a glow behind it (works with every shape and
  style), and whether it travels down long messages.

  3.7: the style no longer touches the avatar. What each style used to give was written into
  every theme once (Parchment: portrait, square, gold frame, gold stripe bar; Holographic: angled
  corner and soft accent edge; Ink: hairline; Glass: rounded square), so nothing changed on update.

  The style is the material (paper, glass, solid, readout panels) for the messages, menus and
  panels. Its signature details are ordinary choices that work with any style, and "the
  style's own" picks the message ones for you: Moonlit's accent edge (Border), Holographic's angled corner (Corners) and dot grid
  (Background → Scene → Pattern), Tavern's small corner by the avatar (Corners).
  "The style's own" uses what each style was designed with: Card for Parchment,
  Bubble for Tavern and Holographic, Card for Moonlit and Glass. SillyTavern's own Visual Novel
  Mode is left to SillyTavern.
- **Colours**: a **palette** (built in, or save your own), the colours other than text, the chat
  area and rail tints, and speaker colours. Every palette works with every finish: keys a palette
  doesn't set are worked out (a light paper for the parchment, surfaces and bubbles for the rest).
- **Ink** (3.6): the first light finish. Ink on paper: flat sheets with crisp hairline rules,
  quiet type, no blur or glow. Three built-in themes: **Ink: Paper** (red-brown ink on warm
  white), **Ink: Sepia** and **Ink: Night** (the same finish on a dark palette). Light palettes
  work with every other finish too.
- **Fonts**: a **font set** (built in, or save your own; 3.6 adds Manuscript, Editorial,
  Typewriter, Storybook, Gothic, Starship, Grotesk, Journal and Rounded), families with size, weight, case,
  spacing and italic, every text colour, message text (size, line height, paragraphs), dialogue,
  actions and thoughts, and character names including yours.
- **Interface**: menu (3.7: **SillyTavern default** top bar, the **Rail** you can move to any
  edge, or **One button**, which can sit top or bottom left, centre or right, or in the middle of
  either side), the background (with a faint pattern: dot grid, square grid or diagonal
  lines), Parchment's ornaments (filigree, ornate chat bars, the
  rail crest), panels, chat width and position, smaller things. The
  background and ornaments are saved with the theme; the rest is the same for every theme.
- **Library page:** the character drawer as cards (3.27), Character Management and the edit screen
  restyled to match (3.28), and the favourite mark. The Library itself is Dossier's.
- **One picker per part** (3.31, 3.32): the messages, names, avatar, text, scene breaks, thinking, typing box, panels, and page, rail and menus each have one list where they're set: Theme default, Plain, or any style's version (Yggdrasil's ten, the eight brought-in ones, and Yggdrasil's own options), in one list by name.
- **Message details** (3.30, Characters → Details): number, time, reply time and tokens, placed and styled.
- **The Customize window** (3.34): the Extensions drawer keeps the theme, Style, Palette, Font set and phone theme; **Customize everything…** opens a window with a page per area (Messages, Characters, Fonts, General UI, Background, Colours, Icons, Speed and motion, Phone, Library, Advanced), each page's sections as tabs, a live preview whose parts open their settings, and a gold dot and reset arrow on every setting changed from the theme's start. Built the first time it opens.
- **Corners** (3.33): Theme default or four sizes in pixels, for messages, avatars and panels. **Avatar inside or outside** the message box (3.33, Characters → Avatar).
- **Mobile** (3.25): everything for phones and tablets (1000px wide or less): a theme of their own,
  colours (a palette for phones, 3.26), drawing speed, motion and glow, and layout (full-screen panels with a Back bar, the message box,
  quick replies).
- **Advanced**: named URL variables, custom CSS (per theme), the base theme, backup.

Picking a palette or font set gives the theme its own copy; changing a colour or font afterwards
changes only that theme (the picker shows "changed"). Per-character and per-chat themes were
removed in 3.0.

## Loading screen (3.67)
While SillyTavern starts, its loading screen shows the Yggdrasil seal (a knot border round the
World Tree) inside a ring of runes. The runes light up one by one as SillyTavern loads, the knot
border fills with them and the tree brightens; at 100% the seal glows for a moment. Settings are
in Customize → General UI → Loading screen (on/off, 24/33/48 runes, faint unlit runes, how long the
full circle stays, and Play it).

The first moment, before any extension has loaded, comes from `data/_css/user.css`, which draws the
seal still and dim using `assets/seal.svg` as a mask (colours written at the top of that block).
Yggdrasil then swaps in the live seal (`src/features/splash.js`).

## Moved to other extensions
| What | Where it is now |
|---|---|
| Library, card versions | **Dossier** |
| World band (mood, off-screen events) | **Archivist** |
| Tracker display styles | **Scribe** |
| Message actions organiser | **Message Actions** |

## What loads when (3.87)
SillyTavern loads `dist/bundle/ygg.js` at start: the theme and everything you see. The settings
(`panel.js`) load the first time you open Extensions or Customize, and the speed check (`speed.js`)
only while it's on. Icon sets, styles and scenes load as they're used.

## How it's organised
```
index.js                 start-up and SillyTavern event wiring
dist/bundle/             the built files: what the browser loads (3.34). Rebuild all three with
                         `node build/bundle.mjs <this folder>` (needs esbuild) after changing index.js or src/
  ygg.js                 index.js and everything it needs, read at every start
  panel.js               the settings (src/panel/entry.js), read on first use; shares ygg.js's modules
  speed.js               the speed check
src/settings/defaults.js themes, colour fields, seals, layout
src/settings/pieces.js   finishes, palettes (and filling in their missing colours), font sets
src/settings/store.js    stored settings, migrations, which profile shows
src/theme/vars.js        profile → CSS variables (shared --lrt-* tokens, parchment --vr-*)
src/theme/apply.js       stylesheets and <html> classes
src/features/            rail (side, hiding, theme menu), one-button menu, centred panels,
                         sections, phone Back bar, portrait, conflicts
src/features/panelload.js  loads panel.js; the rest of the code opens the settings through this
src/panel/               the Extensions drawer and the Customize window (template.js, panel.js,
                         customize.js: pages, tabs, preview, changed marks and resets)
src/features/splash.js   the loading screen (3.67): live seal, progress from start-up requests
assets/                  seal.svg (loading-screen artwork), NotoSansRunic.woff2 (+ OFL licence)
src/ornaments.js         generated crown, seals (incl. Font Awesome marks), filigree
src/util/                colour, DOM and sanitising helpers
css/panel.css            the extension's own UI (always loaded)
css/customize.css        the Customize window (loaded when it first opens)
css/icons/draw.css       draws the chosen icon set in place of Font Awesome (loaded while a set is on)
css/core.css             layout shared by every look
css/chatlayouts.css      chat layouts (Portrait, Cards, Bubbles, yours on the right): structure only
css/looks/*.css          the finishes: asgard (parchment, +extras), modern base, moonlit, tavern, halcyon, glass
css/ports/*.css          the brought-in styles (3.11, generated; one loaded at a time, -lite while still)
css/pieces.css           Yggdrasil's own piece options; motion and glow by section (3.12)
css/pieces/<piece>/*.css  the brought-in styles' pieces (3.12, generated; loaded while in use)
src/settings/registry.js the pieces: options, recipes (what each style uses), what an option needs
css/scenes/*.css         the backdrops behind the chat (3.11), each under html.lrt-sc-<id>; one loaded at a time
src/settings/ports.js    their palettes, font sets, themes and scenes (generated)
css/panels.css           SillyTavern's menus, tidied
css/integrations.css     Another Character Library
expanded/                what is left of the full-screen editors (removed in 3.25): the part that
                         draws character designs saved by the old character editor, adapted from
                         UI Bedazzler by Moki (MIT, see expanded/LICENSE-UIBedazzler); started by
                         src/features/chardesigns.js only when a character has a design
```
Every look writes the same `--lrt-*` tokens (surfaces, lines, text, accent, radii, fonts),
so the menus, the character library and other shared parts follow whichever look is on.
