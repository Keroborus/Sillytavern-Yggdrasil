# Yggdrasil release notes

Newest first. The README describes the extension as it is now.

## 3.87.0: lighter to load

- **The settings load when you open them.** Everything in Extensions → Yggdrasil and the Customize window is now a file of its own (`dist/bundle/panel.js`), read the first time you open Extensions or Customize. The file read at every start went from 985 KB to about 570 KB. Nothing looks or works differently.
- **The speed check** loads only while it's on (`dist/bundle/speed.js`).
- **The world band is gone from Yggdrasil:** it moved to the Archivist extension.
- Removed files nothing used any more: the old Library and card versions (Dossier has them since 3.38), and a few leftovers.
- For developers: outside `src/panel/`, use `src/features/panelload.js` instead of importing the settings. `build/bundle.mjs` now writes three files.

## 3.86.5: Lorekeeper's smaller lists

- The lore chips read the packed lists that Lorekeeper 2.9.1 saves with each reply. Older lists still show.

## 3.86.4: a line between messages

- **Message box → Line between messages:** None, Solid, Dashed, Dotted or Double, with colour, strength, thickness, length (and where a shorter line sits) and a fade at the ends. It sits exactly halfway across Space between messages, so it's as far from the message above as from the one below.
- While it's on, the Flat look's own bottom border (which hugged the message above) steps aside.

## 3.86.3: space round the text, side by side

- **Box → Space → Space round the text:** All round (the Space inside the box slider, as before) or **Each side**: four boxes for top, right, bottom and left in pixels, laid out like the corners, with "All four the same". Switching to Each side starts from what the slider gave.
- Yours on the right swap left and right, so the space by the picture stays by the picture. With the picture inside the box, the side by the picture is still Avatar → Space between picture and text.
- 3.86.1's "Space above and below the text" row is folded into this: a theme that had set it gets the same space as four sides.

## 3.86.2
- **Box → Fill** has a row at last (Message box → Box, above Surface): the look's own colour and surface, or **None**, so the text sits straight on the chat's background. The setting existed since 3.81 but could only be reached through a style.

## 3.86.1: space where

- **Box → Space** can now differ by where it goes:
  - **Space above and below the text**, set apart from the sides (left at "same", it is three quarters of the space inside, as before).
  - With the picture inside the box: **Picture: space from the box's side** and **Picture: space from the top and bottom**. 0 puts the picture flush against the box's edge; "same" follows the text. So the picture can sit flush while the text keeps its room.
- A **Panel** flush against the box's side, top and bottom takes the box's corner rounding at that side, so it fits the corner instead of poking out of it.

## 3.86.0: Panel, a new avatar kind

- **Avatar → Kind → Panel:** the picture on top, fading at its foot into a band that holds the speaker's name, the message details and the message's buttons. It's the portrait card's picture side without the card: the panel has no box of its own, so Messages → Box, Avatar place (inside the message's box or beside it), swipes, Names and Details all work as they do for any picture.
- **Panel rows:** width, picture height, how far up the picture the band fades (0 for a clean edge), corner rounding, band colour (a dark shade of the page by default), the full-size art, where the buttons go (in the band, or SillyTavern's own row at the top of the message) and your own messages (the same panel, or a small round picture).
- **The avatar's Border, Inner border, Second ring and Glow** draw round the panel. **Crop and zoom** choose which part of the picture shows. **Travels down long messages** keeps the panel beside you through a long reply.
- **Details:** Under the picture, On the portrait card's picture and Theme default all put them in the panel's band, under the name. The other places work as before.
- Nothing changes on a theme that doesn't pick Panel. Picking Panel on a theme with the portrait card on draws the panel instead of the card (the card's own settings are kept for when you pick another kind).

## 3.85.4
- Swipes in a row layout no longer float over the box's bottom corner, where a long reply or the Lore used chips ran under them. The row is now the last thing in the message, under the text and lore, and sits at the foot of the box.
- **Space round the row** now measures its top from the text or lore above, its bottom from the box's bottom edge, and its sides from the text's edge. With none set, the row keeps 10px above it and sits level with the text's bottom space.
- Messages that show no swipes keep no empty room for them.

## 3.85.3
- A picture inside the message box now sits in from the box's edges by the box's own **Space inside the box** (it was a fixed 12px), so it lines up with the text.
- New row under Avatar place (when Inside the box): **Space between picture and text**.
- Every inside picture keeps the same room at the foot of the box, so a short message's box (a one-word reply) grows round the picture instead of hugging it.
- Swipes: the arrows and the number now sit on one centre line (the right arrow sat at the foot), and the new **Space round the row** gives room round all of them together.

## 3.85.2: message details without a picture

- **Message number, reply time and tokens came back** on themes with no avatar and no portrait card. They live in the picture's column (where "the theme's own" place and "Under the picture" put them), and that column is hidden when the avatar is off, so they vanished. Without a picture they now sit on the name line, in your details style.

## 3.85.1: Lore used on or off per theme

- **Lore used under each reply** is a theme setting again: on for one theme, off for another (your computer theme and your phone theme, say). Each theme starts with the switch as it was. How the chips look (how many, always-on entries, what brought it in, clicking, order, lorebooks left out) is still shared by every theme.

## 3.85.0: bug hunt: scene breaks placed, typing box, panels, rails, names

- **Scene breaks sit where you put them.** The drawn breaks (Circuit trace, Pen squiggle, Typed #, Quatrefoil and the rest) set no width and a zero side margin, so on Modern they sat at the left of the message. Every break is now placed: new **Length** (Own, Full, ¾, Half, ¼, or an exact %) and **Sits** (Left, Centre, Right) rows on the Scene breaks page, for any break. Pen squiggle's ruled-page version only applies on its own notebook page.
- **Help line moved:** the line about clicking a style and Edit rows now sits under the Edit rows button, and says what Edit rows is for.
- **No more "built in":** the galleries' second row is just **Styles**, the cards and In use say what a style is instead of "built in" or which theme it came from.
- **Text and fonts is everything but the names:** picking a font set no longer changes the speaker's name; a name that used the heading font keeps the font it had. Both pages say so.
- **Typing box:** Torn parchment is the parchment writing field in its gilded frame and turns it on by itself (any other style turns it off); it no longer needs the ornate details. Its buttons were drawn at the page's 28px (the size variables lived only on Parchment's rail): fixed. Console, CRT screen, Rune glass, Jewel panel and Paper sheet draw the send arrow in the accent with no fill (Modern's accent circle under it made a blank yellow circle). A glowing box is set in from the sides so the glow isn't cut off.
- **Panels** change the panels: the Wide and Workspace frames forced their own line and shadow, so every panel style looked alike; and the looks' rail buttons were drawn by the panels style, so picking a panel style changed the rail. Rail buttons now follow Rail and menu. Parchment's panels are called Engraved headings and Library's Rounded sheet; Night glass and Charcoal share Plain's card (they draw no panels of their own).
- **Rail and menu:** the brought-in rails (Inked panel, Cut-corner neon, Satin plate, Dark vellum, Papered column, Leaded glass, Ruled sheet, Typed page) drew only the top bar, so on the rail nothing changed. Each now draws its rail. The frosted layer behind the rail is on its own layer, so it can't drop out and leave the rail see-through. A saved style listed twice with the same name and rows shows once.
- **Names for what things are:** palettes are grouped by look (Gold leaf, Frosted, Neon, Gemstones…), font sets by feel (Gothic capitals, Techno, Spellbook…), icon sets by what they're drawn from (Heavy outlines (Lucide), Square glyphs (Carbon)…), Parchment's gilding is "Gilded trim on torn parchment", and the filigree corner is "Gilded filigree".

## 3.84.9: decorations split up and shown on the portrait card; wax seal room; stacked swipes; sidebar

- **Ornate details and Ornate chat bars are split up and moved:** Parchment's filigree corners are a Corner ornament ("Filigree (Parchment)", Message box → Decorations → Corner ornaments); its fleurons are **Names → Fleurons**; the gilded bars are **Typing box → Ornate chat bars**, on their own. "Ornate details" stays in Decorations only as **Parchment's gilding** (Parchment's own parts, rail and menus). Themes keep what they showed.
- **Decorations show on the portrait card:** the card rested filigree corners, corner ornaments and wax seals, so on a theme with the card on (Modern) they never appeared. They now sit on the card's text side.
- **Wax seals: Room above the seal**, extra space between the message and the seal so it doesn't sit over the text or buttons.
- **Swipes: two stacked arrangements**, the number over the arrows or the arrows over the number.
- **Sidebar:** Themes sits under Home, and the Chat, Around it and More headers stand out (larger, in the accent, with a rule).

## 3.84.8: settings shared by every theme say so

- Some settings aren't part of a theme: they're shared by every theme and save the moment you change them (the icon set, Panel looks, the world band, lore chips, the loading screen, phone and speed settings, Library cards). Changing one left Save greyed out with no word of why. Each such row now has an "all themes · saves itself" tag, and changing one shows "Saved for every theme" by Save for a moment. The Icons page's In use says the same.

## 3.84.7: every part's cards show what you'll get, and trying them works everywhere

- **Names** bring their font: Screen font, Pixel font, Handwritten and the rest were drawn in your theme's heading font. A brought-in name style also brings its design (Comic's caption box, Aphelion's foil, the gilt names), and glows that only their own theme defined get a stand-in. The Names page now also has **Where the name sits** (as the style has it, a tab on the box's top edge, or a folder tab above it).
- **Names vs Text and fonts** say what each covers: Names is only the speaker's name; Text and fonts is the theme's fonts everywhere and the message text.
- **Pointing at a card tries it** on Text and fonts, Scene breaks, Background, Icons and Colours too (it only worked on the six style parts).
- **Scene breaks:** the list is the breaks that exist (24, each named for what it is), each card drawn by the break's own rules. Breaks that used to come out empty (most of the looks have no break of their own) are gone from the list; the four looks' drawn breaks (Signal blocks, Firefly, Rune sigil, Hatched gauge) now work on any theme, and a brought-in break no longer picks up the look's break sizes.
- **Typing box, Panels and Rail and menu cards** are drawn in your theme's colours, in each look's material (corners, edge, finish). A style keeps your colours; the Colours page changes them.
- **Console and Jewel panels:** the open rail button's icon shows (it took the accent and vanished into the accent fill).
- **Rail and menu:** a brought-in rail (Papered column, Dark vellum, Typed page, Ruled sheet) no longer dresses the chat column on another theme.
- **Background cards are pictures of the scenes**, and **Paw prints** shows (its prints were near-black, invisible on dark themes and under a background picture).
- **Icon set cards show four of that set's own icons**; **Colours cards are a tiny message** in the palette (page, box, name, dialogue, text).
- **Interface → World band** says it needs Living World and a Tracker, and its preview shows the band (with made-up news) over a message, not the whole screen. **Scrollbars** previews the chat in a short scrolling box.

## 3.84.6: the brought-in avatar frames work on any theme; a tidier editor menu; clearer headings

- **The brought-in avatar frames now show on Yggdrasil's own themes.** With the avatar's Border off, Yggdrasil hid the picture's extra layers, which is where these frames are drawn: Ink burst's ink outline, Holo ring, Gilded seal's gold seal, Briar cameo's frame, Rose window, the taped photo and the clipped print all came out bare. They're kept now.
- **A frame brings its hover and print with it:** Ink burst's starburst, Briar cameo's climbing briar and rose, Holo ring's shimmer and so on, and the clipped print's greyscale. Taking the frame off takes them away.
- **Ink burst's starburst grows with the avatar** and is no longer cut off by the picture's box.
- **The taped photo, clipped print and scanline screen keep their square corners** (Yggdrasil rounded every small picture into a circle).
- **Gilded seal's ring is pinned to the picture**, so it's centred whatever sets the picture's size or position.
- **Holo ring's description** says what it is: a shimmering ring in your theme's colours (it's only a rainbow with Aphelion's own palettes).
- **The editor's menu has two levels:** the part's sections (Box, Portrait card, Decorations, Buttons and swipes, Thinking), and under them the headings of the section you're in. Click a section, or scroll into it, and its headings show.
- **Headings stand out in the editor:** a section is a large accent title with a rule under it; a heading inside it (The line you click, Arrows, Shape…) is bigger and bolder than the rows under it, with an accent bar.

## 3.84.5: finding things in the editor; the preview shows the pagination; no gold rings

- **Find in the editor.** Edit rows now has a "Find in Message box…" box (for whichever part you're on) that narrows the settings to the rows that match, and a menu of every heading in the part (BOX, Border, Space, Shape… PORTRAIT CARD, BUTTONS AND SWIPES…) to jump to; the heading you're in is lit as you scroll. Both stay in view above the settings.
- **Padding rows say what they pad:** Space inside the box (its description says padding, so "padding" finds it), Swipe arrow padding, Swipe counter padding, Details padding and Name tab padding.
- **The Message box preview shows the swipes and the swipe counter (pagination):** it now shows your message and the character's last one, which carries them.
- **No more gold rings in the preview** round the part being edited; pointing at a part still outlines it.
- **Gilded seal (Grimoire's avatar) sits straight:** its tick ring is centred on the picture at any avatar size.

## 3.84.4: built-in styles called what they are; avatar cards that look like the avatar

- **Every built-in style has a name and a description of what it looks like**, not the look it came from: for avatars, Plain circle, Lined circle, Clipped corner, Pointed arch, Neon hexagon, Deco octagon, Gilded seal, Taped photo and so on; for names, Engraved capitals, Readout, Screen font, Pixel font, Handwritten…; for the message box, typing box, panels and rail, what each is made of (Torn parchment, Night glass, Glow-edge glass, CRT screen, Leaded glass…). The look it came from is in the card's tooltip. The editor's "starts from" and Start from another style use the same names.
- **Avatar cards show the avatar as drawn:** its shape (the cut shapes too), border colour and thickness, the gap, the outer ring, the glow, and the brought-in frames (the comic burst, scanlines, holo ring, gold seal, briar, rose window, taped photo, clipped print).
- **Name cards use each style's own font and size.**

## 3.84.3: one shape for browsing and editing; the scene fills the preview

- **Browsing a part looks like editing it:** the part's card on the left (name, what it covers, + New style, In use) with the style cards scrolling under it, and the preview tall on the right. Edit rows swaps the style cards for the settings; **Back to styles** (top left of the settings) swaps them back.
- **"Yours" is now "Current".**
- **The scene fills the preview.** The preview tries the chat column at a few widths and keeps the one that shows the messages largest, centred, with your background edge to edge. It measures only what's drawn (a message row is the chat's full width even when its box is narrow), and fits again once pictures have loaded.
- Nothing overlaps the style cards any more.

## 3.84.2: a staged preview, and the part's card on the left

- **The preview shows a small scene for the part, not your whole screen.** Message box, Avatar, Names and Text and fonts show two messages (the character's and yours) with nothing cut off: no rail, bar or typing box. Scene breaks shows the message with the break, Typing box the typing box under the end of a message. The scene is drawn with your real styles and framed as large as the space allows. Panels, Rail and menu, Background, Icons and Colours still show the whole screen.
- **The left card holds the part:** its name, what it covers and + New style, then In use with Edit rows and Duplicate. The preview fills the rest of the width.
- In the editor, the left becomes the settings and the preview stays where it is.

## 3.84.1: part pages closer to the mockup, Edit rows beside the preview

- **The title row is above the preview:** the part's name and what it covers, with **+ New style** on the right. New style makes a style of your own from the one in use and opens its rows (for Text and fonts and Colours it saves the font set or palette).
- **In use sits beside the preview**, with Edit rows and Duplicate, as in the mockup.
- **A bigger preview.** On the chat parts (Message box, Avatar, Names, Text and fonts, Scene breaks, Typing box) it zooms onto the chat column at full size; the parts around the chat still show the whole screen. It's also taller.
- **Edit rows opens an editor beside the preview:** the preview fills the left, the part's rows are in a panel on the right with the style's name, Save as a style and Done. On phones the rows take the screen (Peek shows the chat).
- **The preview no longer jumps.** It scrolled the chat again on every change; now it only scrolls when you open a part.

## 3.84.0: the Customize window laid out as the mockup

- **A page per part.** The sidebar is Home; then Chat (Message box, Avatar, Names, Text and fonts, Scene breaks, Typing box); then Around it (Panels, Rail and menu, Background, Icons, Colours); then Themes; then More (Interface, Speed and motion, Phone, Library, Advanced). The Styles page and the old Messages, Characters, Fonts, Background, Colours and Icons pages are gone: their rows moved onto the part pages.
- **Each part page** has the live preview across the top (it stays pinned while you scroll), then the style in use with **Edit rows** and **Duplicate**, then **Yours** and **Built in**. Edit rows opens the part's detailed rows underneath, grouped under headings; the page remembers whether they were open.
- **Galleries for every part.** Text and fonts shows the font sets (in their own fonts), Colours the palettes as swatches, Scene breaks, Background and Icons their choices. Clicking one is the same as picking it in its list.
- **Home** has a card for each of the eleven parts.
- **Themes** as the mockup: your themes with their colours, and the starters in a grid, on the left; the theme's card on the right with In use, Lock, Duplicate, Export and a ⋯ menu (Save as new, Rename, Reset all, Delete), then each part's pick with Change. Import is by Your themes.
- Search finds rows on the part pages even while Edit rows is closed; Open takes you to the page with the rows open.
- Old links to a page and section (the preview's click-to-settings, search) go to the part page that holds that section now.

## 3.83.0: choices first, stage 4: try styles by pointing, and every look's page, panels and typing box

- **Try before you pick:** on a computer, pointing at a style card shows it in your chat and in the preview. Moving off puts your theme back; clicking keeps it. Nothing is saved while you're only pointing, and closing the window or changing page or theme puts things back too. On touch screens, a tap picks the style as before.
- **Typing box, Panels, and Rail and menu** now show every look as its own card, drawn in that look's colours: 17 typing boxes, 17 panels and 24 rails. Their settings are the same, but each look draws them with its own design, so picking Parchment's rail on a Moonlit theme brings Parchment's page, rail and menus. Edit rows changes them from there.
- **Phones:** the Styles page leaves out the preview, so the cards come first (Peek shows the chat).

## 3.82.1: a part that's resting says so

- With the **portrait card** on, the card draws the message box, avatar and name itself, so picking a style for those parts showed no change. Their Styles tabs now say so, with a **Turn the portrait card off** button. Home marks those cards "resting: the portrait card is on". Your pick is kept, and shows as soon as the card is off.
- The same applies to the message box under a **brought-in message design**, with a button to its Design setting.

## 3.82.0: choices first, stage 3: the new Customize window

The Customize window now opens on your theme's parts. The detailed settings are all still there, under **Fine-tune**.

- **Top bar:** back, Customize Yggdrasil and Peek on the left. On the right: the search, a **Theme** picker, the saved state, Revert and Save. Lock, Save as new, Reset all, Export and Import moved to the Themes page.
- **Home:** a card for each part (message box, avatar, names, typing box, panels, and rail and menu), showing the style it uses, where that style came from and how many rows you've changed. Cards for text and fonts, colours, scene breaks and the background go to their settings. The window now always opens on Home.
- **Styles:** one tab per part, with the preview beside it. Each tab shows:
  - the style in use, with **Edit rows** (its settings on the Fine-tune page) and **Save as a style**;
  - **Yours** (your saved styles, and this theme's own);
  - **Built in** (Plain, the four new message boxes, and each look's own; looks that share a style are shown once).
  - Click a card to use it. If the part had changes of your own, they're kept under Yours, so nothing is lost. Your own styles can be renamed or deleted from their card.
- **Themes:** your themes (click to switch), new themes from any starter look, and the picks of the theme you're on, each with Change. Below: Lock, Duplicate, Save as new, Rename, Export, Import, Reset all and Delete.
- **Search** finds styles as well as settings. Typing "bubbles", for example, shows the Chat bubbles card.
- Panels and the rail: most looks draw these with their own design, so they share one card for now.

## 3.81.0: choices first, stage 2: built-in styles per part

Your themes look exactly as before.

- **A message box style is now the whole box:** its look (card, bubble…), surface, paper edge, which side yours sit on, corners and outline shape, as well as the border, inner line and shadow. So the message box's "N changed" count can be higher than before; the box itself hasn't changed.
- **Four new built-in message box styles,** in Messages → Box → Start from another style:
  - **Frosted glass:** see-through glass, no border, big corners and a deep soft shadow.
  - **Chat bubbles:** bubbles as wide as their text, yours on the right, a small tail corner by the avatar.
  - **Moonlit line:** no box at all. The text sits on the background, with a line in the dialogue colour down the avatar's side.
  - **Open page:** square-ish corners, a thin accent edge and a second line inset.
- **New theme and Apply a style** now give Glass, Tavern, Moonlit and Library their new box: Frosted glass, Chat bubbles, Moonlit line and Open page.
- **New rows:**
  - **Fill** on the box: the look's own, or none (text on the background).
  - **Dialogue colour** as a colour for the box's lines.
- **Groundwork for the new Customize window:** a list of each part's built-in styles, taken from every look. Looks that share the same style are shown once.

## 3.80.0: choices first, stage 1: themes point to part styles

Nothing changes on screen. This is the groundwork for the new Customize window, where a theme is one pick per part.

- **Every theme now names the style it uses for each part:** message box, avatar, names, typing box, panels, and rail and menu.
  - If a part is unchanged from the style it started from, the theme points to that style (for example Amber Terminal's typing box).
  - If you changed it, your values are kept as a style of the theme's own (for example "Modern: Message box"), and the theme points to that.
  - These theme-owned styles stay out of the "starts from" lists for now. They are tidied away when nothing uses them any more.
- **Exporting a theme takes its styles with it,** and importing gives the new theme its own copies, so it opens the same elsewhere.
- Locks, saved copies and the unsaved mark ignore this bookkeeping, so they behave exactly as before.

## 3.79.2: extension buttons on Parchment's rail

- **Your extension buttons were too big on Parchment's rail.** This happened on a side rail and on a top or bottom rail whenever the button used an icon from an icon set (Phosphor and the others). Parchment's rule that makes each rail icon fill its whole cell was stretching those icons to the full cell. They are now the same size as the rail's own icons again.

## 3.79.1: the box's border rows on your own themes

- **Border colour and Thickness** didn't work on your own themes that use a brought-in layout (for example Modern with Comic's layout). Your theme's own edge drawing (Moonlit's line down one side) was winning over them. They now take effect. They change only the sides the design draws, so Moonlit's edge stays on one side; pick **The rows below** for a line all round.
- The rows also show for these themes now, whichever brought-in layout they use.
- The version number inside the code is now bumped along with the manifest, so the "cached scripts" reload notice doesn't show after an update.

## 3.79.0: brought-in styles, part 2: your rows over their designs

Comic, Cyberdeck, Aphelion, Grimoire, Thornfield, Mosaic, Journal and Typewriter keep their own drawing, and now more of your rows change it. Each row starts as the design's own, so a theme you haven't touched looks exactly as before.

- **Panels:** the Panels rows (fill, texture, blur behind, border, shadow, and the heading font, size, case, spacing, colour and rule) are no longer greyed under a brought-in style's panels. They draw on top of its design.
- **Message box:** for the designs whose border is a plain line (Comic, Cyberdeck, Aphelion), new **Border colour** and **Thickness** rows change that line and keep the rest of the design. Grimoire, Thornfield, Journal and Typewriter draw no line, and Mosaic's border is a tile drawing; for those, a note says to pick **The rows below** to give the box a line. Corners and Space inside already worked.
- **Avatar:** with Kind on the design's own picture, **Border**, **Second ring** and **Glow** now draw over the style's frame, on the picture itself. Inner border stays greyed, because the frame draws inside the picture.
- **Line height** (Message text) now reaches the brought-in styles, scaled from each design's own spacing. Journal keeps its ruled lines. Text size and paragraph spacing already reached them.

## 3.78.2: the world sheet, as the mockup drew it

- **World mood:** a bar under each meter again (they weren't showing). The meter that has moved furthest is in gold and the others in the second accent. Each meter's low ↔ high words come from Living World's `meters()`. The five meters that have moved most are shown and the rest are counted ("+4 more, holding steady").
- **Happening off-screen:** each event sits on its own tinted card. The kicker is gold for world and news events and violet for rumours and cast, followed by the title and that stage's text.
- **The scene:** your persona's chip says "(you)". Tracker's NPCs who aren't already listed show as a dashed "+2 others" chip; hover it for their names.
- **Finds the scene further back:** the band and sheet now use the newest Tracker data anywhere in the chat, not just the last 12 messages. This was the cause of "No scene from Tracker yet."

## 3.78.1: the world band, full width

- **Full width:** on its own row, the band now runs across the whole screen, from the rail to the edge, with its words centred over the chat, as in the mockup. **Width → Chat** keeps it as wide as the chat.
- **Band only**, a third layout with the Top Info Bar. The band is on top and the Top Info Bar is hidden. The chat button at the band's start shows it under the band, and pressing it again hides it.
- **The clock** is picked out of Tracker's Time wherever it sits ("Sunday, March 17, 2024, 12:50 AM" shows **12:50 AM** with the date after it), so it no longer gets cut off.
- **The event title** keeps its room. When the line is short, the date, mood, weather and place drop out first.
- **Living World's new hooks** are used when present:
  - `meters()`: the real meter names and their low ↔ high words in the sheet.
  - `livingworld:changed`: the band updates straight away.
  - `generating()` and `progress()`: a "Writing an event…" chip (or "Couldn't write it") in the band, while the ticker is hidden.
  - Older Living World still works as before.

## 3.78.0: the world band

**General UI → World band.** It's off until you turn it on.

- **One line at the top of the chat:**
  - Tracker's time (sun or moon by the hour), place and weather (its icon follows the words).
  - Living World's world mood: the meter furthest from the middle.
  - Living World's newest off-screen event, with its stage and how many more there are.
  - Parts with nothing to show stay hidden. When the line is short of room, the date, the mood, the weather and then the place drop out, in that order.
- **Click it for the world sheet:**
  - **The scene:** place, time, weather, time since the last reply, and who's here.
  - **World mood:** every meter.
  - **Happening off-screen:** each event with its stage and text, and Open Living World.
  - Escape or a click outside closes it.
- **With the Top Info Bar** there are two layouts:
  - **One bar:** the band sits inside the Top Info Bar after the chat name. Its connection profiles, chat files, new, rename, delete and close buttons fold into a **⋯** menu, which presses the real ones.
  - **Two rows:** the Top Info Bar stays as it is, with the band as a row under it.
  - Without the Top Info Bar, the band is its own row above the chat.
- **Phones:** the band is a row you swipe sideways, and the sheet comes up from the bottom. In One bar, the Top Info Bar keeps the chat name, search and **⋯**.
- **Show:** turn time, place, weather, world mood and off-screen events on or off one by one. While the band shows the events, Living World's own ticker is hidden, unless you choose to keep it.
- Meters are named from Living World's meter ids (for example "public-trust-in-heroes" becomes "Public trust in heroes"). The band only reads Tracker and Living World and changes nothing in either.

## 3.77.1: panel looks, after a first look

- **Full** width now covers the whole screen, rail and top bar included, like the lorebook library. Space around the panel applies to Wide and Drawer. Escape closes a framed panel.
- **Extensions (Workspace):**
  - Installed and Built in now go by SillyTavern's own extension boxes, so installed extensions that borrow its box style (Tracker Enhanced) list as Installed.
  - Extension Order's Two columns and A–Z, and its grip and pin, are hidden here; the side list is the order. They still work in the Wide and SillyTavern's looks.
  - Extensions moving between the columns, or loading late, no longer leave a blank page.
  - The deprecated Extras API rows are their own entry under Built in, rather than showing under every extension.
- **Connections (Workspace):** the connection profiles are the side list.
  - New and Save sit at the top, with Rename, Reload, Details and Delete below them. They press the connection manager's own buttons.
  - Each profile is listed below; picking one switches to it.
  - The profile in use shows next to the title.

## 3.77.0: panel looks (Wide and Workspace)

SillyTavern's own panels can sit in a wider frame, like Character Dossier, Lorekeeper and the landing page. **General UI → Panel looks.** Everything starts as SillyTavern's, so nothing changes until you pick a look.

- **Three looks:**
  - **SillyTavern's:** as before.
  - **Wide:** SillyTavern's own drawers and columns, kept as they are, in a wide frame with a title bar and a close button. Long menus still split into sections if "Split long menus into sections" is on.
  - **Workspace:** the wide frame, a list down the side to move between sections (with a search box that finds settings too), and each section's settings on cards. Extensions shows one extension at a time, listed as Installed and Built in.
- **Title bar:** the panel's icon and name, which section you're on, and the panel's own buttons:
  - Manage and Install extension on Extensions.
  - Import and Export on AI Response Formatting.
  - The preset in use on Presets, which takes you to the preset list.
  - The connection status on Connections.
- **Settings:**
  - Panel look.
  - Title bar Slim, Normal or Tall, in the heading or interface font.
  - Width: Drawer (the width you dragged), Wide or Full.
  - Side list for long panels (four sections or more), always, or never (a row along the top instead).
  - Space inside the edges, between cards, and around the panel.
- **Each panel** can have its own look, or follow Panel look. The panels are Extensions, User Settings, Presets, Connections, AI Response Formatting, Persona, World Info, Characters and Backgrounds. Characters, World Info and Backgrounds start as SillyTavern's.
- Phones keep their full-page panels with the Back bar. The Workspace look there puts the sections in a row along the top, on cards.
- Pinned panels keep SillyTavern's look.
- SillyTavern's elements stay where they are. The title bar's buttons press SillyTavern's own buttons, and the cards are only styling.

## 3.76.0: the brought-in styles' parts, broken up (names, scene breaks, thinking, typing box)

The brought-in styles (Comic, Cyberdeck, Aphelion, Grimoire, Thornfield, Mosaic, Journal, Typewriter) keep their designs, and now the rows work over them instead of being greyed out. Untouched themes look exactly as before.

- **Names:** every row works over a brought-in name design, and the rows show its real values (Thornfield's 1.6 size, Cyberdeck's capitals and glow…). What isn't a row stays the design's: Comic's name plate, the foil and gilt lettering, Journal's ruled line.
- **Scene breaks:** over a brought-in drawing, Width, Space around it and Colour. Each starts as the drawing's own. Colour is offered where the drawing takes one colour (Comic, Cyberdeck, Aphelion, Typewriter, Journal); Journal's width and space stay on its ruled lines.
- **Thinking:** over a brought-in design, the thoughts' Size, Font, Slant and Colour.
- **Typing box:** over a brought-in design, Font, Corners, Fill colour (a textured box keeps its texture) and Border colour.
- A theme already using a brought-in name design has its name rows set to that design's values once, so nothing changes on screen.

## 3.75.0: which theme shows, keep a copy, more colours

- **Which theme shows** (Overview → a new box):
  - **Pin a theme to this chat**, or to its **character** (or **group**). Opening that chat shows it; other chats keep theirs.
  - **Light and dark**: off, follow the device's setting, or by the clock (light from / dark from). Pick a light theme and a dark theme; it switches by itself.
  - In order: a chat pin, then a character or group pin, then the phone's own theme, then light and dark, then the theme you chose.
  - A line says which theme is showing and why. While a pin or light and dark decides, picking a theme in the list changes that pin (or the light or dark theme) instead.
  - Customize always edits the theme that is showing.
- **Keep a copy** (Overview, and … in the drawer): saves a copy of the theme as it is now and keeps you on this one, so you can try things and still have the copy. Duplicate still switches to the copy.
- **Your messages' border** colour (Colours → All colours → Message backgrounds; empty is the style's own).
- **All colours** now lists the wax seal colours and the stripe's strength too.
- **Portrait card:** the reasoning block's Edit, Copy and Fold-all buttons are in the card's "…" list (Edit opens the block), instead of in the block's header.

## 3.74.0: Lore used for every theme, and the version in Customize

- **Lore used is one setting for every theme** (Messages → Portrait card → Lore used). It was saved with each theme, so the chips only showed in the themes where it had been switched on (the Library style has it on by default). Switching themes now keeps the chips as they are. It starts from the theme you're on, or from any theme that had the chips on.
- A chip's card no longer closes by itself in themes without the portrait card.
- **The version** is shown in the Customize window too, under Import, as it is in the drawer.

## 3.73.0: a button that opens Living World

- **Extension buttons → Opens → Open directly → Living World for this chat** opens Living World's window for the chat you're in, straight away. It's listed when Living World is on. (Its settings entry and its wand menu entry are still there too.)
- The button shows in the one-button menu as well.

## 3.72.0: every theme is your own

- **The starter themes are gone from the theme list.** They were copies of the styles under the styles' names, so it was easy to edit "Fantasy Quest" and lose track of whether you'd changed the theme or the style. The styles are still all there (Apply a style, and New theme); they are built in and never change.
- **New theme** (the + on the Overview, and … → New theme in the drawer): pick a style and a name, and you get a theme of your own with every choice of that style. It is saved straight away, so Revert works from the start. Your avatar size goes with it.
- **Restore built-ins is gone**: the styles can't be lost, so there is nothing to put back.
- **Reset all** (Customize window) goes back to the last save if there are unsaved changes; otherwise it puts the theme back to how its style has it, keeping the name.
- **On updating:** each starter theme is removed, along with its saved copy in the saved-themes file, so the file can't bring it back. A starter that is showing (on the computer or on phones) or locked stays, as your own theme, with "(mine)" added if it still had the style's name. Your own themes are not touched.
- A new install starts with one theme, **My theme**, made from Parchment.

## 3.71.0: the phone bars float over the chat

- **Hiding the bars no longer makes the chat jump** (Phone → Layout → Hide the bars while typing / when scrolling back). The top menu, chat bar and tracker banner now float over the chat: the chat runs the full height of the screen behind them, with room left at its top, and hiding them only slides them up. Before, hiding took them out of the page, the chat grew by 60–100px at once, and that jump counted as a scroll, so the bars came back and went away again over and over.
- Two safety catches: scrolling is ignored for a third of a second after the bars move, and it takes 40px of your own scrolling (was 14) to move them.
- A nearly solid top menu (90–96%, as most styles draw it) is made fully solid while the bars float, so messages don't show through it. See-through menus (Glass) stay as they are.
- Styles that shrink the chat bar with zoom (Parchment draws it at 80%) are lined up correctly.
- Editing a message on a phone keeps that message where it was when the message box goes away.
- With both switches off, nothing changes.

## 3.70.0: the Yggdrasil button is one of your rail buttons

- **No Yggdrasil button on the rail by default.** Add it where you want it as an extension button: Icons and rail buttons → Extension buttons → Opens → **Yggdrasil: Customize Yggdrasil** (tree icon unless you pick another). It opens and closes the Customize window, as the old button did, and can be moved, edited and given any icon like the others. The wand menu's Yggdrasil entry and the one-button menu's are unchanged.
- **Extension buttons with an icon from a set sat high in their cell** on the side rail: the rail stretches its icons to the full cell, which left a 1em picture at the top. They are centred now.
- On a top or bottom rail, the last of your buttons no longer leaves 52px for the old Yggdrasil button.

## 3.69.2: a wider sidebar in Customize

- The Customize window's left sidebar is 250px wide (was 208px), so "Icons and rail buttons" fits on one line with its badge.

## 3.69.1: Icons and rail buttons

- The Icons page is now **Icons and rail buttons**, and **Extension buttons** moved there from General UI → Top bar and rail. It sits after Rail button icons: Icon set, Rail button icons, Extension buttons, Swap single icons. Everything in it works as before, the pencil included.

## 3.69.0: rail icons on the Icons page, following the icon set, and editable extension buttons

- **Button icons moved to the Icons page**, as **Rail button icons** (under Icon set). It works as before: one row per rail button and the emblem, each with a set, a name, Browse and ×.
- **Follow the icon set** (Rail button icons, shown while an icon set is on; on by default): rail buttons without an icon of yours are drawn from the icon set, the buttons other extensions add too. The set's own stand-ins come first, then the icon of the same name in the set's library (also without hyphens, so eye-dropper finds Phosphor's eyedropper). Where the set has nothing to match, the Font Awesome icon is drawn at the set's size. An icon you chose always wins. Off keeps the old behaviour: only the icons the set's sheet covers change.
- Your **Extension buttons** follow it too when they have no icon of their own, and a new button's icon set starts on the one the rail follows.
- **Edit an extension button** (Extension buttons; on the Icons and rail buttons page since 3.69.1): the pencil on a button puts what it opens and its icon into the form below, and Add becomes **Save changes** (Cancel, or the pencil again, stops editing). A button whose extension is off now keeps its target while you edit it.
- The library is read only when a rail button needs it, so with every button covered by the set's sheet nothing more is loaded.

## 3.68.1: extension buttons the same size as the rest of the rail

- **A Font Awesome icon on an extension button is no longer bigger than its neighbours.** With an icon set on, the set swaps the Font Awesome icons it knows. One it has no picture for (the eye-dropper, say) stayed a Font Awesome glyph, which fills its whole square while the sets' pictures leave a margin. Those are now drawn at 0.8em, the size of the set's pictures. Icons the set does swap are unchanged.
- **An extension button with an icon from a set shows again on the rail.** SillyTavern's rule stretching rail icons to 100% of their toggle won over the 1em size, and the toggle has no size of its own, so the picture shrank to a 6×2px dot. It is drawn 1em square, like the set's icons.
- For a perfect match in style as well as size, give the button an icon from the same set as the page (Extension buttons → Icon).

## 3.68.0: a card for each lore chip

- **Clicking a Lore used chip opens a small card about its entry**: the lorebook, the entry's title, what brought it in, its keywords (the one that matched is marked; secondary keys with their logic), its text, and **Open in Lorekeeper**. Next to the chip on computers, a sheet along the bottom on phones. Esc, clicking elsewhere, scrolling the chat or clicking the chip again closes it.
- The entry is read from the lorebook when the card opens, so it shows the text as it is now (or says the entry is gone).
- Messages → Portrait card → **Clicking a chip opens**: the card (new default) or Lorekeeper straight away (as before).

## 3.67.0: a loading screen

- **The Yggdrasil seal on SillyTavern's loading screen** (General UI → Loading screen), in place of the logo and spinner:
  - a ring of runes lights up round the circle as SillyTavern loads, each new rune flaring in;
  - the knot border fills clockwise with them, and the World Tree brightens;
  - underneath: YGGDRASIL, a line that moves from "The roots stir" to "The World Tree wakes", and what is loading now with a percentage;
  - at 100% the whole seal glows for a moment before SillyTavern fades the screen out.
- **How it knows:** SillyTavern reports no progress, so it follows the requests start-up makes after the extensions (personas, characters, backgrounds), creeping between them, and completes when SillyTavern says it's ready.
- **Settings:** on or off; 24, 33 or 48 runes; the unlit runes shown faintly; how long the full circle stays (no pause, 0.4 s, 0.8 s or 1.5 s); and **Play it** to watch it any time.
- **The first moment,** before any extension has loaded, is drawn by your own data/_css/user.css: the seal, still and dim, in colours written there. Yggdrasil then takes over in the theme's colours.
- **Cost:** drawing the seal takes about 2 ms. With "No pause" start-up takes as long as without it; the 0.4 s pause adds about half a second.
- The artwork is in assets/seal.svg (single-colour, two layers: knot and tree, coloured by the theme). The runes use Noto Sans Runic (assets/NotoSansRunic.woff2, SIL Open Font License, assets/LICENSE-NotoSansRunic.txt), so they show on phones without runic fonts too.

## 3.66.0: an icon picker

- **Browse icons:** every icon box (rail buttons and the emblem, extension buttons, icon swaps, custom swipe arrows) has a Browse button beside it. It opens a picker like the font picker:
  - a search box that finds icons by name or by the words they're known by (Phosphor's tags, Tabler's, Lucide's, Font Awesome's search terms), so "memory" or "journal" finds notebooks;
  - a tab for each set, opening on the set already chosen beside the box;
  - every icon of the set drawn in a grid, with its name. Click one to fill the box; "None" puts the usual icon back. Typing a name still works.
- **A picked icon is drawn from its own set's library.** A name that is also one of SillyTavern's Font Awesome names (book, gear…) used to show the set's stand-in for that Font Awesome icon, which could be a different picture.
- **Pasted names work:** `ph-fill ph-notebook`, `<i class="ti ti-home">`, `<Notebook weight="fill" />`, `NotebookIcon`, `notebook-fill` all find the icon.
- The keyword lists ship with the extension (icons/full/*.tags.json); Font Awesome's licence is in icons/full/LICENSE-fontawesome.txt.

## 3.65.0: lore chips that explain themselves, a truer preview, one-line phone bar

- **Lore used chips** (Messages → Portrait card → Lore used):
  - **What brought it in:** each chip can show the keyword that matched, or "via" the entry whose text pulled it in. Lorekeeper 2.5.0 records it for replies written from now on. Show it on the chip, on hover only, or not at all.
  - **Order:** in prompt order, or grouped under each lorebook's name, one lorebook per line.
  - **Lorebooks left out:** click a lorebook to hide its chips (those this chat's replies used come first).
- **Customize preview:** the sample messages draw their own card parts from the sample (their own swipes, sample lore chips) with the settings as they are now, instead of copies of your chat's. On the Portrait card page the preview shows the character's card.
- **Phones (flat card):** the swipe bar is one line: ‹ 7/12 › + on the left, the buttons on the right. Tap the count for every swipe.
- **Removed: Skip messages out of view** (computers and phones). It made the chat jump while reading and editing; long chats are better limited in SillyTavern's own settings.

## 3.64.7: a smaller settings file

- **Saved themes live in their own file only** (user/files/yggdrasil-saved-themes.json, which already had a copy). SillyTavern writes the whole settings file on every save; this takes about 185 KB out of it. The settings keep only when each theme was saved, so a settings file written by an old browser tab is still noticed and your saved versions are put back. The first start moves them, after checking the file holds every one.
- **Settings left by removed extensions** (about 190 KB from two dozen extensions that are no longer installed) are moved once to user/files/settings-archive-removed-extensions.json.
- The settings export includes the saved themes as before.

## 3.64.6: speed

- **Streaming replies:** a check that keeps SillyTavern's menu bar above moved or maximised panels searched the whole page once per frame while a reply streamed (about 3 ms a frame on a long chat). It now only looks when a panel opens or closes; Yggdrasil's script time while streaming dropped from about 0.9 s to under 0.1 s per 300 tokens, close to SillyTavern on its own.
- **Customize, dragging a slider or colour:** each step used to re-check the saved state of every theme in both theme lists (about 40 full copies of a theme), measure the rail twice and run the other-theme check. Those now wait until you pause; the live look still changes on every step. Extension work per 60-step drag dropped from about 4.5 s to 0.5 s.

## 3.64.5: All colours

- **Colours → All colours:** every colour of the theme in one list (page and surfaces, accents, message backgrounds, message text, dialogue, italics, interface text, decoration), each editable right there. It is the same colour as the row beside what it colours, so a change in either place shows in both. Each group links to where its colours are used (Messages → Box, Fonts → Message text, and so on).

## 3.64.4: your own messages' colours

- **Colours → Your text, Your dialogue, Your italics** (also beside Chat text, Dialogue and Italics on the Messages pages): colours for your own messages only, so they can differ from the character's (for example dark purple on a light tinted bubble). Empty: the same as the character's, and the swatch shows that colour. They stay when you switch palettes.

## 3.64.3: picture shape

- **Messages → Portrait card → Picture shape:** 3:4 (shorter), 2:3 (as before) or 9:16 (taller). The width stays Picture width.

## 3.64.2: the card's picture keeps its shape and travels

- **The picture no longer stretches with long replies.** It keeps a 2:3 portrait shape at the top of the card (its width is Picture width), with the name and details in its fade; below it the column carries on in the band's dark colour, divider and all.
- **Travels down long messages** (Messages → Portrait card, on by default): the picture, name and details follow you as you scroll a long reply and stop at its end. The Avatar page's own travel switch doesn't apply to the card.

## 3.64.1: the card's name follows Fonts → Name

- The name on the portrait card's picture now takes Fonts → Name (font, size, weight, italic, letter case, spacing, glow, underline), the name colours, the heading font and the style's own name look, like the name above a message. It stays a little larger than a message's name; a name tab (Name → Where the name sits) doesn't move it off the picture.

## 3.64.0: the Library style, palette and font set

- **Library palette** (Colours, in its own Library group): the Library and Lorekeeper colours. Deep indigo `#141127` with surfaces `#1a1638` and `#1f1b4d` (your messages), gold accent `#f3c46b`, lilac dialogue `#c9b8ff`, violet second accent `#a594ff`.
- **Library font set** (Fonts): Cormorant Garamond for names and headings, Inter for the messages and the interface.
- **Library style and theme**: both of the above, with the portrait card on (picture column, buttons and numbered swipes in a column on the right, a ring on the newest message, flat on phones), the details in the picture's band as a labelled list, Lore used chips (six, then "+N more"), a thin lilac-white line round each card, soft 16px corners on panels and the typing box, a tapered gold scene break with ◆, and a gold book mark on the rail. A new built-in "Library" theme appears in your theme list; Apply a style → Library sets it on any theme.
- Nothing else changes: checked on six of your themes against 3.63.2.

## 3.63.2: editing from the card's column

- **While you edit a message, its edit buttons (Confirm, Copy, Add reasoning, Delete, Move up, Move down, Cancel) take the place of the buttons and swipes** in the card's column, the bar under it, or the bar between messages, instead of sitting in the corner over the text. Confirm is highlighted. With SillyTavern's own row, they stay where they were.

## 3.63.1: fewer lore chips

- **Lore used** shows the first 6 chips; the rest wait behind **+N more** (hover to see their names), which opens them all, and **Show fewer** closes them again. Set how many in Messages → Portrait card → Lore used → Chips shown (0 shows every one). The always-on chip stays at the end.
- With the number swipes, SillyTavern's own swipe counter ("2 of 6") no longer shows through under your swipe-row settings.

## 3.63.0: the portrait card, details on the picture, Lore used

- **Messages → Portrait card.** Each message becomes one card: a large picture on the left that fades into a dark band at its foot (the name sits there), the message in the middle, and its buttons and swipes beside it. Rows: picture width, where the fade starts, the full-size picture instead of the thumbnail, and a ring round the newest message.
- **Where the buttons and swipes sit:** a column on the right, a bar joined to the bottom of the card, a bar in the gap between messages, or SillyTavern's own row. The card's buttons are Edit, Branch and Copy, and "…" lists every other button the message has, other extensions' ones too. They press SillyTavern's own buttons, so everything behaves as before.
- **Numbered swipes:** every swipe up to five, then paged (1 … 6 7 8 … 12), with arrows, + for a new reply, and a count that opens all of them as a grid.
- **On phones** the card can go flat (the default): a small round picture, the name, a line, then the details, with the buttons and swipes in a bar under the text. Or keep the card, narrower, with the buttons underneath.
- **Characters → Details → Where they sit → On the portrait card's picture:** the details move into the band under the name. Every arrangement and shape works there. On a flat phone card they sit on the name line, after the line. Without the card they sit under the picture.
- **Details → Arrangement → Labelled list:** each detail with its name, in two columns (Message #38, Reply took 14.2s, Tokens 212t). Fill and border go round the whole list.
- **Lore used** (in the Portrait card section, but with any layout): chips under each reply naming the lorebook entries that went into it; a chip opens the entry in Lorekeeper. Always-on entries fold into one "+N always on" chip (or show, or are left out). Needs Lorekeeper 2.4.0, which records the entries for replies written from now on.
- With the card off nothing changes: checked on ten of your themes, and Details under the picture and along the bottom, against 3.62.4.

## 3.48.0: thinking and scene breaks are rows; space inside the box

- **Messages → Thinking** has rows instead of a list of designs: where it shows (above the reply, or behind the lightbulb), the line you click (one faint line or a box), its mark (arrow, a turning ring, [+] and [-], or nothing), font (as the message, or typewriter), capitals, colour (faint, accent, carbon blue or your own), and for the thoughts: size, italic, pressed in, shaded behind, and the line beside them (solid, dashed, fading or none, 1 or 2px). Quiet, Box, Hidden, Carbon copy, Orbit and Terminal became these rows; a theme that used one keeps its look.
- **Plain** thinking is now really SillyTavern's own (it used to be Quiet).
- **Messages → Lines** works the same way: the scene break's line (none, solid, double, dashed, dotted), fade at the ends, an ornament (none, one in the middle, three in a row) and its character, then colour, thickness, width and space. Single line, Double line, Faded, With an ornament, Three ornaments and Blank space became these rows. The drawings (circuit trace, moon phases, a gilded ornament…) are still there to pick whole.
- **Messages → Box → Space inside**: the room between the edge of the box and the text, on any style (0 keeps the style's own). Parchment's wax seals keep their room at the foot.
- Message text was already rows (Fonts → Message text, Dialogue, Actions and thoughts); its list now only holds the drawings.
- Checked on all 18 of your themes: identical. The old designs drawn from the new rows match them.

## 3.47.0: options named by what they are

- **No option is named after a style any more.** "Neon line (Cyberdeck)" is now "Neon line", "Aphelion: Satin plates" is "Satin plates", "Frosted glass (as Glass)" is "Frosted glass", and so on, in every list: box design, surface, paper edge, border and depth drawings, thinking, scene breaks, names, message text, typing box, panels, icons, avatar frames, hovers and picture treatments, pictures in messages, scenes, ambient effects and wallpaper. The lists of styles themselves (Apply a style, Start from another style, Page, rail and menus) still name the styles, since that is what they choose.
- **Each thing is listed once.** A style's version of a part that draws nothing of its own (the same as Plain) is no longer listed: nine of the ten entries in Thinking, four in Scene breaks, every one in Names (the Name rows on Fonts do that now), and most in Message text and Box design. Where a brought-in style's version and Yggdrasil's own one are the same idea (Carbon copy, Orbit and Terminal thinking; Index card and Typing sheet typing boxes), only Yggdrasil's, which works with every style, is listed. The brought-in styles still use their own as their Theme default.
- The style versions that do draw something are named for it: Parchment page with gold trim and seals, Angled holographic card, Ink on parchment, Ruled quotes and inked code, and for scene breaks a gilded ornament, three slashes, three fading stripes, a sigil, or a round gem, each between lines.
- A theme that already uses an entry that is no longer listed keeps it; the list shows it as "An earlier choice, from a style".
- Nothing looks different: checked on all 18 of your themes.

## 3.46.0: styles are built in and never change; torn edges on any style

- **Styles never change.** A style (Parchment, Moonlit, Fantasy Quest…) is a built-in set of choices. Picking one under **Apply a style** (Overview and the Extensions drawer) now asks first:
  - **Keep my changes:** every part starts from the style; the rows you changed stay, and so do your palette and fonts.
  - **Replace everything:** the theme takes all of the style's choices, palette and fonts included, as the style was made.
- **Save as new theme** (Overview, the window's top bar, and the copy button beside Save in the drawer): the choices you have now become a new theme, and the theme you were on goes back to how it was saved. So you can try a style on a theme without losing it.
- **The Overview** shows the theme you're on, with Save as new theme, and Apply a style. Palette, Font set and Theme on phones are no longer repeated there: they're on Colours, Fonts and Phone.
- **Torn top and bottom (as Parchment)** is now a Box → Paper edge choice, on any style. On Parchment it is the Theme default; Clean (or any other edge) replaces it. The separate "Torn paper edges" switch is gone (a theme that had it off now has Clean). Custom corners no longer smooth the torn edge away.
- **A box design no longer changes the avatar.** The brought-in designs used to switch the avatar to Picture; portraits fit them too, so the avatar keeps your Avatar settings.
- Importing a theme file brings it up to date straight away.
- Checked on all 18 of your themes: identical.

## 3.45.0: the preview is a small SillyTavern

- **The preview is now a real, scaled-down SillyTavern page:** the background, the top bar or rail, the chat and the typing box, drawn with exactly the same style sheets as your chat. Everything you change shows, in its real place: the thinking inside the message, the scene break inside the text, the swipes and buttons on the last message, and the typing box under the chat. Decorations, Buttons and swipes, Thinking and Lines now show too.
- The messages are copies of your own chat's messages (with your character's name and picture), refilled with a short sample that has every piece in it.
- **The part you're editing is ringed** (the typing box on Typing box, the avatars on Avatar, the scene break on Lines, and so on). The Panels, Controls and Scrollbars tabs open a panel in the preview to show it. Click any part of the preview to go to its settings.
- **Settings and preview side by side:** the settings sit in a column of a comfortable width, with the preview beside it. Below 1400px wide, the preview goes back on top.
- The preview now shows on General UI, Background, Icons and Speed and motion too.
- **A back arrow by the title** replaces the ✕, as in the character workshop. Esc still closes the window.

## 3.44.0: the page, rail and menus are plain choices too

- **General UI → Top bar and rail** works like the other parts: a strip says which style the page, rail and menus start from and how many rows you changed, with **Save as a style…**, **Start from another style…** and **Reset**.
- **Page, rail and menus** (which style draws them) moved here from Panels, as the first row.
- New rail rows, each able to stay on **Style's own**:
  - **Fill:** surface, raised, page, deep, see-through or your own colour, with strength. Only the fill changes; the style's edges and ornaments stay.
  - **Edge line:** none, or a line with thickness and colour, on whichever side faces the chat.
  - **Shadow or glow**, with **Custom…**.
- **Icons** and **Open menu** colours, for the rail or top bar.
- The rail rows grey out unless the menu is the rail.
- The old See-through rail, Rail colour and Rail icon colour settings become these rows once per theme (Fantasy Quest's see-through rail stays see-through).
- Checked on all 18 of your themes, with the top bar and with the rail: identical.

## 3.43.0: the panels are plain choices too

- **General UI → Panels** works like the other parts: a strip says which style the panels start from and how many rows you changed, with **Save as a style…**, **Start from another style…** and **Reset**.
- **Drawn from:** the rows, or a brought-in style's whole panels.
- Every row can be **Style's own**, which leaves that part to the style exactly as before. Otherwise:
  - **Fill** (surface, raised, page, deep or your own colour, with strength), **Texture** (none, paper grain, glass sheen, scan lines) and **Blur behind** (none, the theme's, or a size you set).
  - **Border:** none, or a line (with **Custom…**), thickness, colour and strength.
  - **Shadow or glow** (with **Custom…**), size and colour.
  - **Headings:** font, size, letter case, spacing, colour, a line under them, and a mark before them (like `// `).
- Corners, see-through, blur and the rest stay where they were, under the same tab.
- Dialogs, notices and menus get the same rows when they follow the panels (Controls).
- The old Panels list (Solid, Frosted glass, Paper, Terminal screen, Inked) and Panel headings list (Plain, With a rule, Small capitals, Heading font, Terminal) become these rows once per theme.
- Checked on all 18 of your themes: identical, panels included. Themes using the old lists were checked too and look the same.

## 3.42.0: the typing box is plain choices too

- **Messages → Typing box** works like the avatar, the box and the names: a strip says which style it starts from and how many rows you changed, with **Save as a style…**, **Start from another style…** and **Reset**.
- **Drawn from:** the rows, or a whole drawing kept as it is: a brought-in style's own design (its buttons too), Journal's index card or Typewriter's typing sheet.
- **Fill:** the style's own, SillyTavern's blur tint, surface, raised, page, deep, see-through or your own colour, with strength; **Blur behind:** none, the theme's, SillyTavern's, or a size you set.
- **Border:** on or off, line (with **Custom…**), thickness, colour and strength, and which sides (all round, top only, top and bottom).
- **Corners:** the style's own rounding or one you set (type 999 for round ends), on all corners or only the top or bottom ones.
- **Shadow or glow** (with **Custom…**), **While typing** (nothing, SillyTavern's faint outline, an accent border or an accent glow), the **font** you type in, and an optional **prompt mark** such as `>`.
- Plain bar, Card, Rounded pill, Floating glass, Terminal line and Inked box are now just starting values for these rows.
- With Parchment's **Ornate chat bars** on, the bars draw the box, so only the font and prompt mark apply.
- On phones, the modern styles keep their full-width bar.
- Only what you change is written out. Checked on all 18 of your themes: identical. Each style's values were also checked by drawing every row out in full: they match the style's own box (Holographic's stronger glow while typing is the one thing that isn't kept once you change its border or shadow).
- **Unsaved changes** now means "reverting would change something": a saved copy is brought up to date the same way the theme was, and settings that were retired no longer count, so updates don't mark your themes as changed.

## 3.41.0: the names are plain choices too

- **Fonts → Name** works like the avatar and the box: a strip says which style the names start from and how many rows you changed, with **Save as a style…**, **Start from another style…** (keep my changes, or replace everything) and **Reset**.
- The **Custom name style** switch is gone. The rows always show what the names really look like: font, size, weight, letter case, letter spacing and italic start at the style's own (Parchment: 1.35em, bold, capitals, wide spacing; and so on).
- New **Glow**: none, soft glow, strong glow, drop shadow, or a typed **Custom…** text-shadow, with size and colour. TVA and Amber keep their own glow, which follows their glow setting as before.
- New **Underline**: none, line, double, dotted, dashed or wavy, with thickness and colour.
- The name colours and your name's size stay where they were.
- A theme with the switch off takes its style's values once; one with it on keeps yours. Only the properties you change are written out, so untouched names look exactly as before. Checked on all 18 of your themes: identical.

## 3.40.1: Decorations on any style; one preview per page

- **Messages → Decorations work with every style**, not just Parchment: **Ornate details** (filigree in the corners of each message box, fleurons either side of the names), **Ornate chat bars** (the gilded Chat Top Bar and parchment writing field) and **Wax seals** (position, size, marks and colours as before), in the theme's accent and wax colours. Parchment keeps drawing its own into the paper.
- They start off on every theme that isn't Parchment (they never showed there before), so nothing changes until you turn them on.
- Corners need the box's spare layer, so they rest on Holographic and with the speaker edge mark; seals rest on Holographic and on the boxless looks (Flat, Chat app, Log).
- The chat bars' rules moved from Parchment's sheet to `css/decor.css` (with the corners, fleurons and seals for other styles); Parchment looks the same.
- **One preview per page:** every Messages tab shares the messages preview (thinking line, both messages with avatars, typing box), Characters has its own (the two messages with avatars), Fonts shows the messages. The **scene break sits inside the character's message**, between two paragraphs, as it does in a chat.

## 3.40.0: the message box is plain choices too; the Customize window goes full screen

- **Messages → Box** works like the avatar: a strip says which style the box starts from and how many rows you changed, with **Save as a style…**, **Start from another style…** (keep my changes, or replace everything; just the box or the whole theme) and **Reset**.
- **Border:** drawn from the rows, or from a whole drawing from one of the styles (Parchment's double gold rule, Mosaic's lead came, Cyberdeck's neon line and corner brackets, Journal's taped corners, Grimoire's gold vine, Thornfield's briar). The rows: on or off, line (solid, double, dashed, dotted, groove, ridge, Custom…), thickness, colour (the style's own edge colour, accent, warm, second accent, text, line, each speaker's, or your own) with strength, and **which sides** (all round, the avatar's side, top and bottom, bottom only).
- **Inner line:** a line inset into the box, with its own line, thickness, colour and inset.
- **Shadow or glow:** drawn from the rows or a style's depth drawing (neon, candle, satin sheen, lifted paper, poured glass). The rows: none, soft shadow, strong shadow, glow, hard offset, or a typed **Custom…** shadow; size, colour and strength.
- Each style's own box is a set of these values (Fantasy Quest: a 1 px edge-coloured border and a 26 px drop shadow, and so on). The old Border and Depth lists move into the rows once per theme. A group is only written out when you change it, so an untouched box looks exactly as before, including touches such as the last message's highlight. Checked on all 18 of your themes: identical.
- Phones with lighter drawing still get no box shadow.
- **The Customize window is full screen:** the bar across the top, the pages down the side.
- **Each tab's preview shows only what that tab changes:** the Avatar and Box tabs show the two messages (both with their avatars), Lines adds the scene break, Thinking adds the thinking line, and Typing box shows only the typing box. Peek stays in the bar.
- The bar says **Not saved yet** for a theme that has never been saved, instead of "Unsaved changes".
- The avatar's page code became shared (`src/panel/partpanel.js`) so the remaining parts can follow; `src/panel/avpanel.js` is no longer used.

## 3.39.0: the avatar is plain choices; a style only fills them in

- **Characters → Avatar** is rebuilt as rows of plain values: kind, shape, corner rounding, size, a frame from a style, then **Border** (on or off, line, thickness, colour, strength, gap), **Inner border** (inset into the picture), **Second ring** (further out) and **Glow or shadow** (soft, strong, drop shadow, hard shadow). Picture colour and hover sit under them.
- **A style is a set of those values.** The strip at the top says which style the avatar starts from and how many rows you changed. Changed rows get the gold dot and the reset arrow, measured against that style.
- **Start from another style…** opens a dialog: pick a style, use it for just the avatar or the whole theme's style, and either **keep my changes** (the default) or **replace everything**. A table shows each row now and after, with your kept rows marked.
- **Save as a style…** keeps the avatar's values under a name. Your styles show in Start from another style on any theme.
- The drawer's **Style** picker now brings the avatar along too, keeping the rows you changed.
- **Custom…** options: the border, inner border and second ring take a typed line such as `3px solid #000000` (any order; what you leave out comes from the rows, which grey out with "Set by your custom border"); Glow or shadow takes a typed box-shadow. A typo shows a plain reason, e.g. `#00000` needs 3, 4, 6 or 8 digits.
- Rows that can't apply now are **greyed with the reason** ("Border is off", "A circle has no corners", "The Thornfield frame draws this itself"…). Picking something that needs another value changes it and says so (a cut shape sets the border to Solid; a gradient border turns off the second ring).
- Colours are palette roles (accent, warm accent, second accent, text, line, each speaker's colour) or your own, with a strength.
- **Fantasy Quest's gold ring and Mystic's dashed rune ring** were drawn by the styles themselves, whatever you chose. They're now ordinary values (Quest: solid 2.5 px accent, 1 px gap; Mystic: a second ring, dashed), so you can change or turn them off.
- The old Outline, Frame (thin and double inner line) and Glow settings move into the new rows once per theme, drawn the same as before. Parchment's ornate frame is a frame from a style; the brought-in styles' avatar designs are too.
- The border and rings are written out as a few rules for the values in use (`src/theme/avcss.js`) instead of a class per choice, so changing a thickness or colour doesn't restyle the whole page.
- The window's preview avatar follows these values.
- **Every slider has a number box** to type the value into. Bound to a theme setting, it can go past the slider's range.
- **Save and Revert** in the Customize window's header, with "Unsaved changes" / "All saved".
- The **Corners** boxes (four sizes) had lost their styling; they're a tidy two-by-two grid again.

## 3.38.0: the Library and card versions move to Character Workspace

- The **Library** (the landing page when no chat is open) and **card versions** are now part of the Character Workspace extension, with the character editor and its picture gallery. Yggdrasil is the theme again; this takes about 80 KB of script and styles out of it.
- Their settings moved across once (Library on/off, details layout, filter sidebar, sort, view, folder, cards per page, card versions, chats follow their version). Versions stay in each card under `yggdrasil_versions`, so nothing on the cards changes.
- Yggdrasil keeps what styles SillyTavern's own character screens: **Character drawer as cards**, **Character panels restyled** and the **favourite mark** (Customize → Library, now headed "Character screens"). The Library still uses the favourite mark.
- A theme change still refreshes the Library and the version bar, through `window.CharacterWorkspace` when that extension is on.
- `css/library.css`, `css/versions.css` and `src/features/{library,libdata,libactions,versions}.js` are no longer loaded or bundled; they stay on disk for reference.

## 3.37.7: the search times class changes on the whole page

- The speed check records which classes on `<html>` and `<body>` change during the visit. Those make the browser restyle the whole page, including closed panels.
- **Find the slow stylesheet** times switching each of them, plus one whole-page restyle (Yggdrasil's own `lrt-on` off and on), so the report shows what a full restyle costs on the device.

## 3.37.6: the search measures scrolling

- **Find the slow stylesheet** also measures how much the page freezes while it scrolls the open panel (or the chat) up and down by itself. It uses that when the page is fine standing still but slow to draw, which is what the phone showed: stalls came with taps, scrolling and sliding sections, not with changes to the page.
- It checks **drawing-heavy rules** (filters, blur, shadows, masks, blend modes, fixed backgrounds, layer hints) before animated ones.
- The report lists **what on screen is expensive to draw**: visible elements and their `::before`/`::after` with those effects, biggest first. This helps when taking rules out can't narrow it down; removing drawing rules changes how the browser layers the page, so it can make things slower rather than faster.
- Putting rules back no longer fails with "The index is not in the allowed range". The final "all rules" pass is gone; it changed everything at once and couldn't be narrowed.

## 3.37.5: the speed check stops setting off its own stalls

- **Badge:** it rewrote its text after every stall, and on the phone any change at the top level of the page cost a whole-page restyle, so it kept setting off the next stall. It now draws inside its own shadow root and changes at most every 3 seconds.
- **What changed just before each stall** is recorded (which element, and whether its children, text or an attribute changed), so a stall says what set it off.
- **Find the slow stylesheet** tries its test change in several places: the top level of the page, the chat, the open panel, Memory Books' block, and the elements that changed just before stalls. It searches with the most expensive one, or with the freezing measure when the page freezes on its own.

## 3.37.4: the search measures freezing too

- **Find the slow stylesheet** also measures how much the page freezes on its own (stall time per second over 4 seconds). It uses that to narrow down the rule when one small change is cheap but the page still freezes, for example from other extensions' timers.
- It keeps the panel and section you have open, and makes its test change inside the expanded section. If the page isn't slow when it starts, it says what to open first.
- Besides `:has()` and structural rules, it checks **animated and transitioning rules**, and finally all rules. Each step tries both halves and follows the one whose removal helps more. It waits for the page to settle after taking rules out, so the restyle that causes isn't counted as freezing.

## 3.37.3: the slow-stylesheet search finds the rule

- **Find the slow stylesheet** now opens the Extensions panel itself when no panel is open, because small changes were only slow on the phone while a panel was open. It makes its test change inside that panel, where Memory Books updates every second.
- It narrows down to the **exact CSS rule** and its stylesheet, up to three of them. It takes out only the rules that can make a small change restyle the whole page (`:has()` first, then structural and sibling selectors) and leaves everything else on. Switching whole stylesheets off blurred the result.

## 3.37.2: the speed check saves its report on the computer

- **Report saved on the SillyTavern computer** as it goes, one file per page load: `data/default-user/user/files/yggdrasil-speedcheck-<date-time>.txt`. A page too frozen to open the report can still be diagnosed from there.
- The report has a **timeline** of the latest stalls in order, and each stall says which panel or window was open.
- **Find the slow stylesheet** (in the report, and in Customize → Advanced → Speed check): times how long the page takes to settle after one tiny change, then switches stylesheets off half at a time to find the one that makes small changes expensive. Takes about a minute; the result goes into the report and the saved file.
- The report lists **where the elements are**: the biggest parts of the page by element count.

## 3.37.1: the speed check's badge shows up

- **Badge:** it sat just above the top of the screen, out of sight. SillyTavern gives the page itself a 3D transform and no height, so anything pinned to the bottom of the screen ends up above it. It's placed from the top now, so it shows in the bottom-left corner.
- **Show report** button beside Stop in Customize → Advanced → Speed check, so the report can be opened without the badge.

## 3.37.0: Speed check

- **Speed check** (Customize → Advanced → Speed check): for a page that freezes or slows down on a phone, where there are no developer tools. Start it on the slow device (it reloads the page), do what freezes, then tap the ⏱ badge in the bottom-left corner. The report lists the worst stalls (how long the page stopped drawing, what you tapped just before, and how much of it was each extension's scripts or SillyTavern's), script time per extension, and the longest single callbacks. **Copy** puts it on the clipboard; it also survives a reload, so a freeze that ends in a reload still shows up. **Test: Yggdrasil styles off** turns Yggdrasil's stylesheets off until the next reload (its scripts stay on), to tell its look apart from its code. It slows things a little itself, so stop it afterwards.

## 3.36.2: dialogue colour and the Chat Top Bar with Cyberdeck's page

- **Dialogue colour is back** inside messages when a brought-in style's page, rail and menus are used with another message design (e.g. Cyberdeck page with Halcyon messages). Those styles turn SillyTavern's quote colour into plain text everywhere and only their own message design turned it back on.
- **Chat Top Bar** (the Top Info Bar extension) with Cyberdeck's page: it floats at the top of the chat, but had no fill of its own, so messages showed straight through and it all but vanished. It's solid now, and the chat starts below it instead of under it.

## 3.36.1: page sizes, the favourite button, scrollbars

- **Cards per page:** Auto, 10, 20, 50 or 100 (Auto: 50 on computers, 20 on phones). An old choice of 12, 24, 48 or 96 becomes the nearest.
- **Favourite button in the details:** the mark now shows the state (filled when the character is a favourite; it was the other way round, so it looked as if it hadn't worked). A custom favourite mark (Favourite mark, e.g. ♥) no longer disappears from the side column's round buttons.
- **Scrollbars:** with Scrollbars on Theme default, the Library, the Customize window and SillyTavern's panels get thin scrollbars in the theme's own colours; a brought-in style's page, rail and menus keep their own (Comic and the rest draw theirs). A Scrollbars choice or Scrollbar colour still overrides both.

## 3.36.0: the Library's details keep their own space

- **Side column details on computers** now have their own column on the right, always there, instead of sliding over the cards. Picking a card changes only the column; the cards never move. With nothing picked it shows the character you chatted with most recently (no Close button then). Phones are as before: details fill the screen when you pick a card.
- **Bigger cards:** at most five across (at least 170px each, so fewer in narrow windows). The search, order and Select bar runs the width of the cards.
- Wide details still open over the cards.

## 3.35.1: Peek; a tidier Overview

- **Peek** (Customize window header): the window and its dimming step aside so you see your real chat, or the Library, with your changes. **Back to Customize** at the top (or Esc) brings it back where you were.
- **Overview:** no preview; Style, Palette, Font set and Theme on phones sit in one row (two on phones); no cards for Library and Advanced (they stay in the sidebar).

## 3.35.0: Library details as a side column; filter sidebar

Both are choices under Customize → Library → Library.
- **Character details** (default: Side column):
  - **Side column:** the picture across the top, with the name, favourite mark and tags over its fade; Edit, Favourite and Close as round buttons on the picture. Below: the card versions bar, Last chat, Chats and Tokens, then First message and Description. **Open chat** stays at the bottom.
  - **Wide:** the previous layout (picture beside the first message and description).
  - Both now sit over the cards instead of pushing them aside, so opening a card no longer re-lays the whole grid.
- **Pick which chat to open:** a list under Open chat holds the character's chats, newest first ("Most recent: …"). Open chat opens the one picked.
- **Long text is shortened:** First message and Description show about 500 characters, with **Show all** to read the rest.
- **Creator and card date** are no longer in the details.
- **Filter sidebar** (off by default): a column on the left with the library's views (All characters, Favourites, **Recently chatted**, Duplicates) with counts, SillyTavern's folder tags, and tags with counts (the ten biggest, then "All … tags"). With it on, the top bar keeps only search, order and Select. On phones the sidebar opens from a **Filters** button.
- **Recently chatted** is a new view: characters with a chat in the last 30 days.

## 3.34.0: the Customize window; faster start-up

- **The Extensions drawer is short now:** Theme on, the theme picker with Save and a "…" menu (Import, Export, Share recipe, Duplicate, Rename, Restore built-ins, Delete), Saved / Revert, Style, Palette, Font set, On phones, and a gold **Customize everything…** button.
- **The Customize window** holds every other setting (the rail's Yggdrasil button opens it too; the old pop-out window is gone):
  - A sidebar of pages: Overview, Messages, Characters, Fonts, General UI, Background, Colours, Icons, Speed and motion, Phone, Library, and Advanced at the bottom.
  - Each page's sections are tabs (pills under the preview), one showing at a time.
  - Every setting is a row: name and description on the left, the control on the right.
  - A **gold dot** marks a setting changed from the theme's starting point (a built-in theme's original, or the built-in its style comes from). The **arrow** beside it puts that one setting back; **Reset tab** does the whole tab; **Reset all** (header) puts a built-in theme back as it came, or your own theme back to its last saved version. The sidebar and the pills show where changes are.
  - **Overview:** the four big choices (Style, Palette, Font set, Theme on phones) and a card per page with how many settings are changed on it.
  - **Live preview** on Overview, Messages, Characters, Fonts and Colours, in the theme's colours and fonts with the open chat's avatar and names. Click a part (avatar, name, details, text, dialogue, actions, the box, thinking, scene break, typing box) to go to its settings. It replaces the Message parts map.
  - **Find a setting** (header) shows matches from every page together; click a section's heading to open that tab.
  - Esc, the close button or a click outside closes it. On phones it fills the screen, with the pages in a row across the top.
- **Settings regrouped by what you're looking at:**
  - Messages: Box (look, surface, border, paper edge, depth, corners, torn edges, paper texture, opacity, spacing, sides, speaker marks, message colours), Decorations (ornate details and bars, wax seals), Buttons and swipes, Thinking, Lines (scene breaks, context limit line), Typing box.
  - Characters: Avatar (with inside or outside the box), Avatar extras, Details, Art (banner, portrait beside the chat), Speakers, One character.
  - Fonts: Families, Name, Message text, Dialogue, Actions and thoughts, SillyTavern UI. Each text colour now sits with its text (chat text and ink colours on Message text, dialogue colours on Dialogue, italics on Actions, headings and interface text on SillyTavern UI; names' colours on Name).
  - General UI: Top bar and rail (with See-through rail, rail and icon colours and the rail crest), Panels (with Tidy SillyTavern's menus), Where panels open, Controls, Scrollbars, Chat area.
  - Background: Picture, Scene, Wallpaper, Chat tint. Colours: Palette, Main colours (page and accents).
  - Speed and motion: Computer and Phone are two tabs (the Computer | Phone switch is gone).
  - Phone: Theme, Layout, and Sizes (every "on phones" setting in one place).
- **Removed:** "Square corners everywhere" (use the corner settings), and the second "Extra space under the message box" (one under General UI → Chat area for computers, one under Phone → Layout).
- **Start-up:**
  - The window is built the first time you open it, not at start-up (the old panel was 144 KB of HTML, inserted and filled every load).
  - The scripts are one bundled file (`dist/bundle/ygg.js`) instead of about 60 separate requests. The sources in `src/` are unchanged; `build/bundle.mjs` rebuilds the bundle.
  - The icon-drawing rules (250 KB, one rule per icon) moved from `iface.css` to `css/icons/draw.css`, loaded only while an icon set is on.
  - `panel.css` was loaded twice (once by SillyTavern from the manifest without a version, once by Yggdrasil); now only Yggdrasil loads it.
  - The window's own styles (`css/customize.css`) load when it first opens.
- `src/panel/float.js` and `src/panel/essentials.js` are no longer used and can be deleted.

## 3.33.2: see-through rail; Side Thread flicker

- **See-through rail** (Colours → Rail and scrollbars): no fill behind the rail, so the page's background shows through it. Saved with the theme; Rail colour hides while it is on.
- **Rail flicker with Side Thread open:** Side Thread blurs what is behind its floating window, and with it open Chrome (on the graphics card) sometimes skipped drawing the rail's fill, so the rail flickered between its colour and the page behind. While Yggdrasil is on, that window's blur is off (it is 92% solid already).

## 3.33.1: no more whole-page restyles while pointing at things

- **Flicker and lag with a panel open (e.g. Worlds/Lorebooks):** two rules made Chrome re-check every element on the page whenever almost anything changed, which pointing around an open panel does constantly.
  - Yggdrasil's own "Find a setting" rule used `:has()` on any element; the search now marks what it finds itself (`lrt-hit-in`).
  - SillyTavern's `style.css` lifts the menu bar over moving or maximised panels with a rule anchored on `<body>` (`body:has(.drawer-content.maximized) #top-settings-holder:has(…)`). Yggdrasil swaps it for the same rule keyed on a class it sets only when a moving panel, a maximised panel or the character pop-up opens or closes (`src/features/stzfix.js`). The layers are as before.
  - Measured on Fantasy Quest with Worlds/Lorebooks open: restyling while moving the pointer went from about 160 ms to 44 ms, drawing from about 270 ms to 38 ms, and the largest single restyle from 542 elements (20 ms) to about 145 (3 ms). The blur behind panels was not the cause (turning every blur off changed nothing).

## 3.33.0: corners in pixels, avatar inside or outside, a map of the message

- **Corners are Theme default or Custom.** Custom gives four fields in pixels (top left, top right, bottom left, bottom right), with "All four the same" to type one size for all. For the message box (Chat Layout → Message box → Corners, with "Cut at an angle instead of rounded" and "Mirror on your messages"), the avatar (Avatar → Picture or Portrait corners, which can also be "As the messages"), and panels (Interface → Page, panels and menus → Panel corners). The old choices (Slightly rounded, Rounded, Very rounded, a shape on some corners and another on the rest, Angled) carry over as the same sizes.
- **Avatar inside or outside the box** (Chat Layout → Message box → Avatar): Theme default, Inside the box, or Outside, beside the box. Yggdrasil's own styles draw the box round the text, so Inside stretches it round the picture (small pictures and portraits); the brought-in styles draw it round the whole message, so Outside moves the picture out beside it. Your messages' pictures follow them to the right where they sit there. Cyberdeck keeps its cut corners.
- **Message parts** (Chat Layout, at the top): a drawing of a message. Click any part (avatar, name, details, buttons, message box, its corner, text, swipes, thinking, scene break, typing box, banner, context line) to go to its settings, on whichever tab they are; the setting lights up briefly.

## 3.32.0: one picker per part

- **Mix and match is folded into the parts' own pickers.** 3.31 gave each part a second choice; now each part has one list, where it always was: Message box → Design, Message box → Text, Names and details → Design, Avatar → Design, Scene breaks → Style, Buttons, swipes and extras → Thinking, Typing box → Design, and Interface → Page, panels and menus. Each list is Theme default, then Plain, then every choice by name: Yggdrasil's ten styles, the eight brought-in styles' versions and Yggdrasil's own options together. Your settings carry over (3.31's choices move into the part's own setting).
  - Where 3.31 let one part take two choices at once (a brought-in style's design and one of Yggdrasil's styles under it), it now takes one.
  - Brought-in designs are labelled by style first ("Comic: Inked box") so they sort with their style.
  - One character's own pieces (Advanced) still offer only the brought-in designs: a Yggdrasil style's part is for the whole theme.
- **Show everything is gone.** Every setting always shows; Find a setting covers the rest.
- **Panel tidied:**
  - **Typing box** is its own section on Chat Layout (its design and the "is typing" line), out of Interface.
  - **Interface → Page, panels and menus** holds the page, rail and menus, the panels, corners, headings, dialogs, fields, lists, and glass see-through, blur and roomy lists, all in one place. The old Panels section is now **Where panels open**.
  - **Speed and motion** is one section with one Computer | Phone switch: the speed level, its switches, then Motion and glow. The two settings both called "Level" are now **Speed** and **Motion and glow**.
  - Scrollbars, selected text and keyboard focus moved to **Smaller things**.

## 3.31.0: every part of every style is its own choice

- **Mix and match** (Chat Layout, under Styles): take each part from any of Yggdrasil's styles. Messages, Names, Avatar, Text colours, Scene breaks, Thinking, Typing box, Panels, and Page, rail and menus each choose "The style's own", "None: plain", or any style (Fantasy Quest's gold rings on Glass, Mystic's rune breaks on Ink, Parchment's torn cards and wax seals on anything). Page, rail and menus can also come from any brought-in style (Grimoire's gilt frame round a Glass chat). Every style still looks exactly as before until you change one.
  - Behind it: each style sheet's rules are gated by area (`html.lrt-fin-<area>-<style>`) instead of by the style, and a style's private variables sit on `html.lrt-own-<style>`. Every style in use has its sheet loaded. Parchment parts borrowed onto another style bring Parchment's colours, worked out from the theme's palette.
- **Settings that were fixed per style:** Glass see-through, Glass blur and Roomy lists (Interface → Panels) work with any style. Parchment's own options (torn edges, paper texture, wax seals, ornaments) show whenever any Parchment part is in use.
- **No more blocked choices:**
  - A brought-in style's avatar hover works with any avatar design: with its own design it does what it did; with any other it does a stand-alone version (Comic pops out, Cyberdeck glitches, Aphelion's ring glows, Grimoire and Thornfield glow gold, Mosaic lights up, Journal lifts, Typewriter comes into colour).
  - Cyberdeck's and Mosaic's message hovers no longer need their whole style: with their own message layout they do what they did, with any other a stand-alone glow.
  - Tape, pin and paper clip (Around the avatar) work with the Grimoire and Thornfield avatar designs: they're drawn on their own element (`src/features/around.js`).

## 3.30.0: a tidier panel, message details, travelling pictures

- **Settings panel, tidied:**
  - **Names and details** (Chat Layout) gathers everything about the name above a message and the small details: the design, the name style (moved from Fonts), the name colours (moved from Colours), your name's size, the new details settings, Only on hover, and the phones' one-line option (moved from Mobile).
  - **Message** is split into **Message box** (layout, look, corners, surface, border, edge, depth, opacity, spacing) and **Buttons, swipes and extras** (swipes, buttons, hover, thinking, context line).
  - **Drawing speed** and **Motion and glow** are one section each (Interface) with a **Computer | Phone** switch; the Mobile tab has buttons that jump to their Phone side.
  - **Background** now holds the chat area colour too; Colours → Chat area and rail is now **Rail and scrollbars**.
  - **Library** has its own tab, with the **Favourite mark** (moved from Smaller things).
  - Leftover per-theme copies of the favourite mark, the icon set, the phone settings and three interface switches (which the panel no longer showed or read) are removed when settings load.
- **Essentials and Show everything:** the panel shows the main settings; the **Show everything** switch (under Find a setting) adds the fine-tuning. A fine-tuning setting you've changed always shows, marked "changed", and Find a setting searches everything.
- **Message details** (Chat Layout → Names and details): put the message number, time sent, reply time and tokens under the picture, on the name line, or along the bottom of the message (right, left or the speaker's side). Each can be switched off. Looks: plain, chips, a divided strip, or icons with numbers; size, colour and font; number as #12 / 12 / No. 12 / Message 12, time as SillyTavern shows it / time only / date and time / how long ago, tokens as 312t / 312 tk / 312 tokens. SillyTavern's own switches still decide which details exist. Code: `src/features/meta.js`, `css/meta.css`.
- **Travels down long messages** is now offered for small pictures and letters too (Avatar tab), not just the tall portrait.

## 3.29.1: portrait rings no longer cut off

- **Fantasy Quest and Mystic with tall portraits:** the gold ring (Quest) and dashed ring (Mystic) were drawn outside the picture, and tall portraits sit right against the edge of the chat column, which cuts off anything beyond it, so the outer side of the ring disappeared. In portrait layout the ring is now drawn just inside the picture's edge.

## 3.29.0: card versions

Save a character's card as named versions ("with daughter", "with Vicky", "after the divorce") and switch between them.

- **What a version holds:** description, first message and alternate greetings, personality, scenario, example dialogue, creator's notes, main and post-history prompts, the character's note and the linked lorebook. The name, picture and tags stay the card's own.
- **Switching writes the version into the card**, so the edit screen always shows exactly what the AI gets, and there's never a question of which one is active.
- **Where:** a version bar (pick list + Versions) on the library's open card and on the edit screen under the picture; library cards show their version as a small badge; search finds version names.
- **The Versions window:** save the card as a new version, update a version from the card, use, rename, delete, and compare a version with the card (changed words highlighted).
- **Nothing is lost by accident:** switching a card that was changed since its version was saved asks whether to update that version, save the changes as a new one, or throw them away. Edits still waiting to save in the edit screen are saved first.
- **Chats follow their version** (Interface → Library): a new chat takes the card's version, switching while in a chat makes it that chat's version, and reopening the chat switches the card back. A card with unsaved changes is never switched silently; you get a note instead.
- **From Alternate Fields:** the Versions window offers to turn a card's alternate descriptions into versions.
- Stored inside the card (`data.extensions.yggdrasil_versions`), so versions travel with exports and backups. Code: `src/features/versions.js`, `css/versions.css`.

## 3.28.1: no Delete in the library's details

- The open card in the library no longer has a Delete button, so a stray tap can't remove a character. Delete a character from its edit screen in Character Management (Edit takes you there).

## 3.28.0: the Library, tidied; Character Management restyled

- **Library toolbar:** more room. The search has its own line, with order, folder, views and Select under it.
- **Cards:** a little space between the name and the tags.
- **Details:** laid out like Another Character Library. The picture, a big Chat button and the tags are on the left; First message and Description are on the right as accordions with an accent edge. Edit, Favourite, Delete and the close X sit at the top right; the bottom button row is gone. Personality, scenario and creator's notes are no longer shown there. Card text is easier to read: `{{char}}` and `{{user}}` are filled in, *actions* are in italics and "speech" is in the accent colour. On phones and narrow windows it's one column, and the tools show icons only.
- **Favourite mark:** the library (cards, details, Favourites view, Select bar) and the drawer cards use Interface → Favourite mark (e.g. ♥) and its pulse, falling back to a star. Drawer cards now show the badge at all; SillyTavern always hides its own star.
- **Character panels restyled** (Interface → Library, on by default): Character Management's top bar sits in a framed card; the edit screen gets a header card with a portrait-shaped picture beside the buttons, a clearer name, and framed sections (creator's notes, description, first message) with an accent edge.

## 3.27.0: the Library

Yggdrasil's own landing page, in place of Another Character Library (switch that off; while it is on, it keeps the page).

- **Cards for every character** when no chat is open, in the theme's colours and fonts (and the phone's colours on phones). Search covers names, tags, creator, creator's notes, description, first message, personality and scenario.
- **Sorts:** recently chatted, name A–Z and Z–A, recently and least recently changed, newest and oldest card, most and fewest tokens (SillyTavern's own count, cached per card until it changes), random.
- **Folders:** any tag, or "No tags", from the folder list; All, Favourites and Duplicates views.
- **Details on the right** (covering the cards on phones): the full picture, tags, creator's notes, description, first message, personality, scenario, card date, last chat and tokens. Buttons: Chat, Edit (opens the character and Character Management), Favourite, Delete, Close.
- **Select** picks several cards (or the whole page) to add or remove a tag (or a new one), favourite, unfavourite or delete them.
- **Duplicates** groups cards whose description and first message are at least 85% the same, oldest first, with each card's date and last chat.
- **Favourites are SillyTavern's own** (the star in the character list). Another Character Library's separate favourites are copied over once.
- **Fast:** the page exists only while it shows, holds one page of cards (24 on phones, 48 on computers, or your choice), loads thumbnails as they scroll into view, and skips drawing cards out of view.
- **Character Management as cards** (Interface → Library): SillyTavern's own character list is drawn with the same picture cards.
- Settings: Interface → Library (on/off, drawer cards). Code: `src/features/library.js`, `libdata.js` and `libactions.js` and `css/library.css`, loaded when the library first opens.

## 3.26.0: colours for phones

- **Mobile → Theme on phones → Colours.** Pick a palette for phones, or keep "The theme's own colours". It is saved with the theme phones show (the phone's own theme if it has one, otherwise the computer's), so one theme can be, say, Fantasy Quest's gold and indigo on the computer and Glass on the phone. Your own saved palettes are in the list: mix a scheme on the Colours tab, save it as a palette, and pick it here. Paper, Headings and Chat text stay the theme's unless the palette sets them, as when picking a palette. The swap happens when the page is drawn (`phoneColours()` in `apply.js`), so the theme's own colours are never changed.
- On a phone showing a phone palette, a note at the top of the Colours tab says so: the colours there are the theme's own, which computers show.

## 3.25.1: faster panels on phones

Opening a menu (AI Response, World Info, Characters, Personas) froze phones with large character libraries. Measured with 190 characters, 53 personas and the same extensions as the user's, at four times slowed:

| Opening | 3.25.0 | 3.25.1 | Yggdrasil off |
|---|---|---|---|
| Presets | 1.6 s | 0.9 s | 0.05 s |
| World Info | 2.4 s | 1.4 s | 0.4 s |
| Characters | 2.9 s | 1.6 s | 0.35 s |
| Personas | 2.3 s | 1.4 s | 0.4 s |

- **Rules the browser can file.** A browser files each rule under the class, id or tag at the right end of its selector and only tests it against elements that have it. About 160 of Yggdrasil's rules ended in a group, `:is(a, b, c)`, which it can't file, so each was tested against every element on the page at every change: the icon-set rules alone listed 366 icons. In a 15,000-element test that form took 155 ms per restyle against 11 ms for the rewrite. Each such rule is now written out as separate selectors, or as `:where(a):is(a, b, c)` when the choices differ in specificity, which matches exactly the same elements with exactly the same specificity. Every look was compared pixel by pixel before and after, at computer and phone size: identical. `dev/keyis.py` does the rewrite; run it on any changed sheet (`python3 dev/keyis.py write css/...`).
- The `body:has()` rule that hid the menu button while a full-screen editor was open is gone with the editors.
- What is left is mostly not Yggdrasil's: see the user's notes on Another Character Library and Character Library, each of which costs about as much again.

## 3.25.0: a Mobile tab, and the full-screen editors removed

- **Mobile tab.** Everything for phones and tablets (1000px wide or less) in one place: **Theme on phones** (moved from under the Theme list) with the phone's chat area blur, **Drawing speed**, **Motion and glow**, and **Layout** (what was the Phones section). The Interface tab's Drawing speed and Motion and glow are now the computer's alone. On a phone showing its own theme, a note under the Theme list says the list changes that theme.
- **The full-screen editors are gone** (the preset editor, the lorebook workspace, the character editor and the Character Browser, about 1.1 MB). On phones SillyTavern's own AI Response, World Info and Character Management panels open as a whole page with the Back bar, tested at phone size.
- **Character designs stay.** Name, dialogue and message colours, gradients and banners saved by the old character editor's Design tab are on the character cards; if the editor was on and any character has one, the part that draws them is loaded at start-up (`src/features/chardesigns.js`). Otherwise nothing from `expanded/` is loaded.
- "Extra space under the message box" on the computer moved to Interface → Chat.

## 3.24.0: Drawing speed, a theme for phones, and Find a setting

- **Drawing speed** (Interface, first section). One level per device, **Full**, **Balanced** or **Light**, sets the switches under it: Frosted messages, the phone's Flat messages, Plain message-button glyphs and Plain backdrop, the new Skip messages out of view, and Level and No blur under Motion and glow. The switches are still there; the level reads "Your own mix" when they match none. Computers start on Balanced and phones on Light, which is what 3.23 set.
- **Skip messages out of view** (on for phones, off for computers). Messages scrolled off screen aren't laid out or drawn until they come back. In a 300-message test chat a re-layout of the chat took 34 ms with it and 337 ms without. The newest message and the one under the pointer are left alone so their menus can reach outside; a jump to the bottom is held there while the messages coming into view are measured.
- **A theme for phones.** Under the Theme list, **On phones** picks a different theme for screens 1000px wide or less ("Same as the computer" to begin with). On a phone the Theme list and every setting then work on the phone's theme. Turning a tablet or resizing the window across that width switches at once.
- **Find a setting.** A search box above the tabs shows the matching settings from every tab together, each under its tab's name.
- The settings panel's own stylesheet is loaded with the version on its address as well.
- `dev/` holds the browser check used for this release (a real SillyTavern, a headless Chrome, a computer and a phone size), so it no longer has to be rebuilt.

## 3.23.1: stale caches, palettes and leftovers

- **No more half-updated pages.** Every stylesheet's address now carries the version, so a new release is never drawn with an old cached sheet. At start-up Yggdrasil also reads the installed version fresh and compares it with the scripts the browser is running; if they differ it re-fetches its files past the cache and offers a reload.
- **Picking a palette keeps Paper, Headings and Chat text** (unless the palette sets them itself). They were wiped before.
- **Another theme switched on** (Yodayo Tavern, Moonlit Echoes) is now a pop-up at start-up, once per browser session, as well as the note in the panel.
- The old Asgard Rail settings are removed from the settings file once Yggdrasil has its own and the old copy is off.
- The release notes moved from the README to `CHANGELOG.md`.

## 3.23.0: lighter drawing, for phones most of all

Long chats lagged on phones. The causes were in the CSS, not the scripts:

- **No blur behind messages.** Every look but Parchment put a `backdrop-filter` on each message, which gives every bubble its own layer to composite on each scroll and each streamed word (a `blur(0)` costs the layer too). It is off now; **Interface → Frosted messages** brings it back on computers (Moonlit, Glass and Fantasy Quest are the looks it shows on).
- **Only the look in use is loaded.** The 13 look sheets (165 KB, some 1,500 selectors) were all on the page, and tested on every style change for looks that weren't showing. The one in use goes where it always sat, before `layouts.css`, and swaps without a flash.
- **Lighter drawing on phones (Interface → Phones)**, each on by default and each its own switch: *Flat messages* (no shadows, glows or drop-shadow filters on messages and avatars), *Plain message-button glyphs* (the icon set's masked pictures stay off the message buttons; the top bar, message box and panels keep them) and *Plain backdrop* (no scene decorations, moving effect or wallpaper treatment; the colours stay, and the backdrop scrolls with the page instead of staying fixed). *No blur* under Motion and glow → On phones is now on by default too (set once at upgrade).
- Two `body:has()` rules that were re-checked on every node added to the page now use the classes the menu bar and editors already set, or look only at `body`'s own children.
- The settings panel is refreshed on a chat switch only while it is showing (it was rebuilt twice per switch, open or not), and brought up to date when it opens.

## 3.22.1: Tall card merged into Portrait

- **Tall card** and **Portrait** are one avatar style now, **Portrait**. What Tall card added is a Portrait option: **Use the full-size art** (the character's full picture, cropped from the top), **None beside your messages**, and its rounding as **Portrait corners**. **Travels down long messages** works as before.
- **Portrait width** is now set per theme. Every theme starts with the width it had; themes that used Tall card keep their card's width, full-size art and rounding.

## 3.22.0: avatar style on the ported looks

- On Typewriter and the other ported looks, the avatar **Style** (Portrait, Tall card, Letter) did nothing: the look's own avatar design draws only its own picture. Picking one of those now switches **Design** to Yggdrasil's own, with a note, so the style and its Shape and corner settings take effect.
- **Portrait corners**: the portrait column can now be rounded (slightly, rounded, very rounded, or to match the message corners). Theme default keeps it as before.

## 3.21.1: switched-off prompts

- In the Chat Completion prompt list, switched-off prompts use **Muted text**. SillyTavern drew them in white at 30%, which nearly vanished on light looks like Typewriter.

## 3.21.0: every colour on the Colours tab

- The Colours tab now holds every colour, in groups: **Page** (Background, Paper, Panels and bars), **Accents**, **Chat area and rail**, then **Fonts** (Messages, Text, In messages, Names). The Fonts tab keeps fonts, sizes and spacing.
- New colours, empty until you set one: **Headings** (character names and the headings in menus and popups) and **Chat text** (the plain message text, not dialogue or italics).
- **Narration (*italics*)** is now **Italics (*asterisks*)**. On Typewriter the plain text used to be drawn in that colour, so changing italics repainted all the prose; the first time you change Italics there, Chat text keeps the old prose colour.
- The dialogue and actions colours under "Dialogue, actions and thoughts" were duplicates of Dialogue and Italics; any you had set were moved into those. The name colours now work without "Custom name style".

## 3.20.0: Paper

- Typewriter, Grimoire and Thornfield have a new **Paper** colour (Look → Colours, under Background). Paper is the page the chat is written on; **Background** is now only the area behind the chat column. Before, both were the same colour, so a dark Background turned the whole page dark.
- Empty Paper means "same as Background", so nothing changes until you split them. The first time you change Background on one of these looks, Paper keeps the old colour so the page stays as it was.

## 3.19.3: Persona Library on light looks

- Persona Library's persona window (Details / Edit / Preview / Gallery) painted itself a fixed near-black but took its text colour from the theme, so on light looks like Typewriter the text and button icons were dark on dark. Its window, fields and accents now follow the active look, on dark looks too. The photo column and image viewer stay dark.

## 3.19.2: rail flicker

- The rail no longer flickers to grey when you hover the send button or message buttons. Looks with no blur (Typewriter, the other ported looks and Mystic) had an invisible frosted-glass layer behind the rail; Chrome kept redrawing it and sometimes showed the page through the rail. It's now switched off for those looks, and for the floating menu button on every look without blur.

## 3.19.1: port sheets and text size

- Typewriter, Grimoire, Journal and Thornfield show their own page/sheet backgrounds again (a core rule was making them transparent).
- Text in the ported looks now follows Messages → Text size and the custom chat size, instead of being fixed to SillyTavern's font scale.

## 3.19: one avatar size in pixels

**Avatar tab → Size in pixels** (new): one size for every avatar, whatever the kind (portrait, tall card, picture, letter) and whatever the design, Yggdrasil's own or any brought-in style's. A style's design is scaled as a whole: Thornfield's cameo and gilt frame, Grimoire's seal, Mosaic's rose window, Journal's taped photo, Typewriter's clipped print, with their margins, so the text moves over to make room.
- **Size on phones**: its own size below 1000 px wide; left at 0 it uses the size above, up to 96 px.
- 0 keeps each kind's and design's own size, and the old sliders (which now also go further: picture and letter up to 400 px, portrait 60 to 400 px).

## 3.18: one character, shared recipes, and any style's panels and icons

**One character** (Avatar tab, new)
- Give one character or persona their own avatar design, frame around it, picture colour, avatar hover, name tag or message hover, in every theme. Loki can always have Thornfield's cameo frame and Comic's caption name while everyone else keeps the theme's.
- Pick the name from the chat (or type it as it shows on their messages). "Back to the theme for this name" clears it.
- Works with every style's designs and Yggdrasil's own options. On Yggdrasil's own styles, a few name designs mix with the style's own name look (as they would for everyone).

**Share a recipe** (the share button next to Export, new)
- Saves a theme's choices as a small file: style, palette colours, fonts, every piece. It leaves out your custom CSS, named URL variables and pictures (background, crest, seals). Your own palette and font set travel inside it.
- Import reads recipes as well as full themes; a recipe arrives as a new theme.

**Any style's panels and icons**
- Interface look → Panels: the list now also holds every style's panels and settings screens (Grimoire's vellum and gold, Cyberdeck's terminal, Comic's inked panels…). Yggdrasil's own panel options still dress whichever panels you have.
- Icons → Icon set: now also every style's own icon set (Grimoire's, Typewriter's…), on any style. "The theme's own" keeps Font Awesome on Yggdrasil's styles and each style's icons on its own.
- Each CharredButter style's own stylesheet is now 40–70% smaller (Cyberdeck 173 KB → 68 KB, Journal 205 KB → 58 KB): its panels and icons load as pieces.

Everything starts as before: no theme looks different until you choose something.

## 3.17: every style's chat, for any style (step six)

The parts of the chat that came whole with each CharredButter style are now pieces of their own, so any style can use them. Everything starts on "Theme default", and every style looks exactly as it did.

**Chat layout → Message**
- **Layout** (new): the whole message in any style's design: Comic panels, Cyberdeck's deck cards, Aphelion's satin plates, Grimoire's vellum page, Thornfield's old novel page, Mosaic's leaded panes, Journal's ruled notebook or Typewriter's manuscript sheet. Or Yggdrasil's own, which brings back the Look setting (card, bubble, visual novel…).
  - On one of Yggdrasil's own styles, a style's layout replaces the Look, and Yggdrasil's own box steps aside so only one design is drawn.
  - A style's layout has no room for a portrait column, so picking one switches the avatar to Picture (it says so).
- **Text** (new): dialogue, emphasis, quotes and code in any style's manner, or Yggdrasil's own.
- **Thinking**: the list now also holds every style's thinking design (Typewriter's carbon copy, Cyberdeck's [+] terminal, Aphelion's orbit and the rest).

**Interface → Interface look**
- **Message box**: the list now also holds every style's design (Journal's index card, Typewriter's typing sheet, Cyberdeck's terminal with its scanning sweep…).

**Still mode**: where a style has a Lite version, each of its pieces now has one too, so Still mode (and phones) get the Lite version of the avatar hover, names, message box and so on, not only of the page.

What stays with each style is its foundation (its colour variables, icons, pictures and fonts) and its panels and settings screens.

## 3.16: the background in three layers (step five)

The background is now three separate choices, all under Interface → Background and saved with the theme:

- **Scene:** the backdrop itself, as before.
- **Wallpaper treatment** (new): what happens to SillyTavern's wallpaper, or the scene, behind the chat. None, Tint in the accent, Dim, Fade into the page colour, Darker at the edges, Blur, Greyscale, Sepia, Duotone in the accent, Halftone screen (Comic) or Stained glass (Mosaic), with a **Strength** slider.
- **Moving effect** (new): over any scene or wallpaper. Fireflies (Fantasy Quest), Gold dust (Grimoire), Twinkling stars (Aphelion), Turning rune circle (Mystic), Sparkles, Glitch bursts (Cyberdeck), Snow, Rising embers or Rain, with an **Amount** slider. "The scene's own" keeps what the scene already does; "None" stills it. Choosing another effect replaces the scene's own (the star chart's dust, the forest's fireflies, the rune circle, the nebula's twinkle).
- Moving effects follow Motion and glow: they stop when the Scene section (or the whole page) is set to Still, and on phones by default. Only the chosen effect's file loads.

## 3.15: interface pieces and icons (step four)

Everything new starts on "Theme default" (or Font Awesome for icons), so nothing changes until you choose.

**Interface tab → Interface look** (saved with the theme)
- **Message box:** Plain bar, Card, Rounded pill, Floating glass, Index card (Journal), Typing sheet (Typewriter), Terminal line (Cyberdeck and Amber) or Inked box (Comic).
- **Panels and drawers:** Solid, Frosted glass, Paper, Terminal screen or Inked. **Panel corners** and **Panel headings** can be set separately.
- **Dialogs, notices and menus:** follow the panel and corner choices, or keep the theme's own.
- **Fields and buttons** in panels and dialogs: Plain outlines, Matched to the palette, Terminal or Inked.
- **Lists** (characters, group members, lorebook entries): Cards, Rows or Compact.
- **Small details:** scrollbars, selected text, the keyboard focus outline and the "is typing" line.

**Interface tab → Icons** (the same for every theme)
- One icon set in place of Font Awesome: Lucide, Tabler, or Phosphor (Regular, Bold, Duotone or Fill). All 256 icons SillyTavern and Yggdrasil use have a match.
- Switch it off for the top bar, message buttons, message box or panels separately; those keep Font Awesome. Where a style draws its own top-bar icons (Cyberdeck), switching that area off keeps the style's.
- A size slider for the whole set.
- Advanced → Custom CSS has a list of every class you can target, including how to swap a single icon.

Icons: Lucide (ISC licence), Tabler Icons and Phosphor Icons (MIT licence).

## 3.14: the rest of the message pieces (step three)

Every new setting starts on "Theme default", so nothing changes until you pick something.

**Message box** (Chat layout → Message)
- **Corners** now work on the brought-in styles too. Angled is the cut corner from Cyberdeck.
- **Paper edge** (new): Torn along the foot, Torn off a pad (top and foot), or Punched holes down the side. The edge would cut off the box's shadow, so the shadow is turned off with it.
- **Border**, new options: Gold vine margins (Grimoire) and Briar stems (Thornfield).
- **Depth**, new option: Poured glass (Mosaic's cabochon light).
- **Telling speakers apart** (new): a rail on the speaker's side (Cyberdeck), your messages tinted, or your messages a little quieter.
- **Swipes** (new): Compact, Faint until you point at the message, Only when you point at the message, or Arrows only.
- **Message buttons** (new): Always shown, Faint until you point, or Only when you point. A **Button size** slider too. The message's own hover still never touches them.
- **Thinking**, new styles: Carbon copy (Typewriter), Orbit (Aphelion) and Terminal (Cyberdeck).

**Avatar tab**
- **Picture corners** (new, for square, rounded and tall pictures): Slightly rounded, Rounded, Very rounded, or the same as the message corners.

**Message text** (Fonts tab)
- **Large first letter**: a drop cap on the story's first letter (Grimoire, Thornfield) or on every reply.
- **Paragraph indent**: book-style indents (Typewriter), on every paragraph, or none.
- **Line width**: limits how long a line of text can be.
- **Ink**: uneven ribbon ink (Typewriter), gold-leaf bold and headings (Grimoire), or a soft bleed.
- **Joined letters**: switch ligatures off.
- **Pictures in messages**: Candlelit (Thornfield), Greyscale print (Typewriter), Taped photo (Journal), Inked panel (Comic), Leaded frame (Mosaic) or Polaroid.

## 3.13: avatar and message pieces (steps two and three, first part)

**Avatar tab**
- **Around it**: Mat, Halo, Ring, Tape strip, Pin or Paper clip. Works with any avatar design. Mat, Halo and Ring need a round or rounded picture, and choosing one switches the shape to Circle. Tape, Pin and Clip are greyed out with the Grimoire and Thornfield designs, which already have their own frame.
- **Picture colour**: None, Greyscale, Sepia, Duotone in the accent colour, Faded, High contrast, Candlelit warmth or Cool night. Typewriter's greyscale print is now its own option here, so you can use it on any style, or turn it off on Typewriter.

**Message box** (Chat layout → Message)
- **Surface** (new): Plain colour, Glass (frosted), Parchment, Vellum, Ruled notebook, Typed page, Satin, Damask, Halftone dots or Scanlines.
- **Border**, new options: Inked, Neon, Double rule, Leaded gold, Dashed, Corner brackets and Taped corners.
- **Depth**, new options: Hard offset (comic), Neon glow, Candlelight, Satin sheen and Lifted card.
- Surface, Border and Depth now also work on the brought-in styles (Grimoire, Cyberdeck, Comic and the rest), on top of their own box.
- Neon and Candlelight count as glow, so turning glow off for Messages on the Interface tab removes them.

Nothing changes until you pick something: every new option defaults to the theme's own look.

## 3.12.1
- Fixed: with the rail or the one-button menu, the brought-in styles (and their scenes under any
  style) left a band of space above the chat and below the message box. Their top-bar height now
  applies only with SillyTavern's own top bar, and scenes no longer carry any of SillyTavern's
  layout settings (top bar, chat width, font size) to other styles.

## 3.12: pieces (step one)
Parts of a theme are becoming their own choices, each offering every theme's version, so
Thornfield's cameo frame can go on a Grimoire theme. The plan is in the project notes
(yggdrasil-pieces-map). In this step:
- **Avatar → Design**: Yggdrasil's own (shape, outline and frame), or any brought-in style's:
  Comic's inked panel, Cyberdeck's brackets, Aphelion's foil ring, Grimoire's gold seal,
  Thornfield's cameo, Mosaic's rose window, Journal's taped photo, Typewriter's clipped print.
- **Avatar → Hover**: none, grow, lift, tilt, glow, or a style's own (the briar and rose, the
  turning seal…). Only the avatar moves. A style's hover needs that style's design; choosing it
  sets the design too.
- **Chat Layout → Message → Hover**: none, lift, glow, edge, or Aphelion's, Cyberdeck's or
  Mosaic's. It never moves or hides the message's buttons.
- **Chat Layout → Message → Name and details**: Yggdrasil's own (the Fonts tab settings), or any
  brought-in style's name design (caption box, foil, gold leaf, typed label…).
- **Scene breaks**: the eight brought-in styles' breaks are in the list for any theme.
- **"Theme default"** on each piece names what the style uses; an option that needs something
  else says what choosing it will change, and changes it.
- **Interface → Motion and glow** (replaces the Styles section's "Glow and motion"): Full,
  Reduced or Still, then motion and glow on or off for each part (background, avatars,
  messages, names, text, thinking, menus), and No blur. Phones have their own set (Still by
  default) and switch over by themselves. A theme that had Glow and motion off starts as Still.
- Under the hood: the brought-in styles' avatar, hover, name and break rules were cut out of
  their stylesheets into `css/pieces/<piece>/<style>.css`, loaded only while used; each style
  looks exactly as before.

## 3.11
- **Eight brought-in styles, each with its own built-in theme, palettes and font set**, adapted
  for personal use from CharredButter's SillyTavern themes (ko-fi.com/charredbutter; credit kept
  at the top of each file): **Comic** (Halftone), **Cyberdeck**, **Aphelion**, **Grimoire**,
  **Thornfield**, **Mosaic**, **Journal** and **Typewriter**. They follow your palette, work
  with the rail and the one-button menu, and only the one in use is loaded. With "Glow and
  motion" off, Cyberdeck, Aphelion, Grimoire, Thornfield and Mosaic switch to their lighter
  ("Lite") versions.
- **48 more palettes and 12 more font sets** from those themes, including Reverie, Catppuccin,
  Literary, Arcane and Lumen, which come in as palettes and fonts only (they are close to
  styles you already have). Palettes and font sets are now grouped by where they come from.
- **Palettes renamed to match:** every palette is "Family: Colourway" in a group of its own family,
  starting with Gilded: Emerald, Gilded: Crimson (was Gilded) and Gilded: Azure (was Frost and
  Silver). The 3.10 extras are under Extras (Grimoire (dark leather) is now Extras: Dark Leather)
  and Fantasy Woods is Fantasy Quest: Woods. Themes keep the palette they had; only names changed.
- **Scenes (Background → Scene).** The backdrop behind the chat is its own choice now, and any
  style can use any scene: Rune circle, Night forest and fireflies, Beige desk, Dim amber room,
  Halftone dots, Neon lattice, Nebula sky, Turning star chart, Candlelit room, Stained-glass
  window, Notebook desk, Typing desk, Soft glow, Paw prints and Faded wallpaper. "Theme
  default" keeps each style's own (and gives way to a background picture you set);
  "None" shows SillyTavern's background. Mystic, Fantasy Quest and the two TVA styles' backdrops
  moved into scenes, so they look the same as before.
- **Avatar → "The style's own"**: the brought-in styles draw their avatars their own way (Mosaic's
  framed medallions, Typewriter's taped photos). Pick another avatar style to use Yggdrasil's.
- "Glow and motion" is shown for every style and also stops the scenes' motion.
- **Thinking (Chat Layout → Thinking).** How the AI's thinking shows above a reply:
  **Quiet** (the default): one faint "› Thought for…" line in the style's own colours that opens to
  quiet text under a thin accent rule; **Box**: a box matched to the style; **Hidden**: out of sight
  until you press the lightbulb in that message's buttons (beside the pencil), which opens it in
  the quiet style and hides it again. "Theme default" is Quiet, except that the brought-in styles
  keep their own designs.
- New built-in themes are added to existing settings once; your own themes are unchanged.

## 3.10
- **Four new styles, each with its own built-in theme, palette and font set:**
  - **Control Panel** (theme: TVA Control Panel). A 70s time-office console. The chat is one
    black grid screen in a bronze frame on a beige desk, with a glowing inner frame line and
    four status dots. Names are letter-spaced capitals ending in "///", and the newest message
    is outlined in light. SillyTavern's own background is set aside for the desk; a background
    picked in Interface → Background still shows. Fonts: Space Mono and IBM Plex Sans.
  - **Amber Terminal** (theme: TVA Amber Terminal). Each message is its own rounded amber CRT
    screen with scanlines, names are in the VT323 screen font, three 70s stripes run under the
    top bar (or beside the rail), and a block cursor blinks while the AI writes.
  - **Mystic**. A faint rune circle turns slowly behind the chat, with dashed gold rings round
    the avatars and a small rune circle as the scene break. Fonts: Cinzel and EB Garamond.
  - **Fantasy Quest**. A night forest with twinkling fireflies, rounded purple and teal cards,
    gold avatar rings, Spectral names and a gold quest-line scene break with a gem.
  - "Glow and motion" (Chat Layout → Styles) now covers all four. It stops with the system's
    reduced-motion setting.
- **New palettes for any style:** Photon (navy, red and gold), Nebula (deep space), Space
  Time (cute space), Fantasy Woods, Grimoire (dark leather) and Asgard Library. The last three
  also carry parchment colours, so they suit Parchment.
- The themes are added to existing settings once, like earlier built-ins. Nothing else changes.

## 3.9
- **Save and Revert themes.** The Theme card shows whether the theme is saved. **Save** keeps
  the theme as it is now, and **Revert** goes back to the last save. A • in the theme list marks
  themes with unsaved changes. Every theme was saved once when 3.9 first ran.
- **Saved themes can't be lost to an update or an old tab.** They are also written to
  `data/<user>/user/files/yggdrasil-saved-themes.json`. If the settings are ever overwritten by
  an older copy (an old browser tab saving, a restore), Yggdrasil puts the newer saved themes
  back when SillyTavern next loads, and says so.
- **Old-tab warning.** A tab warns you when SillyTavern is opened in a newer tab.
- Picking a palette asks first when it would replace colours you changed that aren't in a
  palette. Restore built-in themes keeps saved versions, so Revert brings them back.

## 3.8
- **Six themes, colours from palettes.** The built-in themes are Gilded, Moonlit, Tavern,
  Holographic, Glass and Ink, one per style. The colour variations that used to be separate
  themes are palettes (Colours → Palette): Emerald, Gilded, Frost and Silver, Moonlit, Tavern
  Rose, Arc Blue, Ice Cyan, Graphite, Clear, Rose Quartz, Smoke, Ink: Paper, Ink: Sepia and
  Ink: Night. Every palette works with every theme.
  On update, in each family the theme in use (or else the first: Emerald Scroll for the
  parchment) stays, with its settings, under the new name. The other built-in variations are
  removed. Any colours or fonts they had that no palette or font set holds are saved as your
  own palette or font set first. Your own themes are untouched.
- **The rail's button and the one-button menu's Yggdrasil entry open the Yggdrasil settings**
  (in their pop-out window) instead of the theme list. Switch themes from the Theme card.
- "The style's own" now reads **Theme default** everywhere.
- **Message actions moved** to the separate Message Actions extension, which brings your
  choices over on its first run.
