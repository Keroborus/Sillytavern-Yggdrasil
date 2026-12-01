# Checking a release in a real SillyTavern

Nothing here is loaded by the extension. It is the test set-up, kept with the code so it doesn't
have to be rebuilt.

1. `git clone --depth 1 -b release https://github.com/SillyTavern/SillyTavern.git st && cd st && npm install --omit=dev`
2. Link or copy this extension to `st/public/scripts/extensions/third-party/SillyTavern-Yggdrasil`.
3. `node server.js --port 8123 --listen false`, wait for "Go to", then stop and copy the
   `yggdrasil` block of a real `settings.json` into `st/data/default-user/settings.json` under
   `extension_settings` (optional: without it the defaults are tested). Start it again.
4. `pip install playwright`, with Chrome at `/usr/bin/google-chrome`.
5. `python3 test.py desktop` and `python3 test.py phone`.

`test.py` prints the classes on `<html>`, the sheets loaded, any file that failed to load and any
console error that names Yggdrasil, and saves `desktop.png` / `phone.png`. A second argument is
JavaScript run in the page before the report (open the panel, change a setting, measure something);
the third is how many sample messages to add (300 for scrolling and speed checks).

Checks worth repeating each release: both sizes load with no failed files or errors; the look's own
sheet is the only one under `css/looks/` on the page; a phone has `lrt-ph-lite-*`, `lrt-skip-off`
and `lrt-noblur` with the default settings; the panel opens and Find a setting filters it.

A 500 from SillyTavern's own version check ("Internal S... is not valid JSON") is the test machine
having no internet, not the extension.

## Keeping the CSS fast

`python3 dev/keyis.py dry css/*.css css/*/*.css` lists rules whose selector ends in an `:is()` group,
which the browser has to test against every element on the page; `write` instead of `dry` rewrites
them (same matches, same specificity). Run it after writing new rules. Avoid `:has()` on `body` or
`html`, and rules ending in a bare `*`, `::before` or `::selection`: those are tested against every
element too.
