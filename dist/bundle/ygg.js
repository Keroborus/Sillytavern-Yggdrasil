// Yggdrasil: built from index.js and src/. Edit the sources, not this file (node build/bundle.mjs <this folder>).

// src/settings/ports.js
var PORT_FINISHES = [["comic", "Comic", "A comic book: every message an inked panel lifted off newsprint, names in tilted caption boxes, speech lettered bold, a starburst behind a hovered portrait."], ["cyberdeck", "Cyberdeck", "Cyberpunk: cut-corner bubbles, a signal rail marking who speaks, neon edges that strike on hover and short glitch bursts."], ["aphelion", "Aphelion", "Deep space: satin message plates, holographic foil names that shift as they scroll, a thin lit ring round each portrait."], ["grimoire", "Grimoire", "A spellbook: a page of dark vellum with a gold vine in the margins, seal portraits whose scale turns on hover, a gold versal to open the story."], ["thornfield", "Thornfield", "Gothic romance: a dark papered column hung with gilt, cameo portraits where a briar and a rose climb the frame on hover, a rose for the scene break."], ["mosaic", "Mosaic", "Stained glass: messages in ribboned panes of coloured glass, the background seen through a leaded window, portraits in small rose windows."], ["journal", "Journal", "A handwritten notebook: every line on a ruled sheet, photos taped in the margin, your entries pasted on as notes."], ["typewriter", "Typewriter", "A typed manuscript: uneven ribbon ink, 66 characters to a line, clipped greyscale prints in the margin, a carbon copy for the thinking."]];
var PORT_LOOKS = PORT_FINISHES.map(([id]) => id);
var PORT_LITE = ["cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic"];
var PORT_PALETTES = {
  comicPow: { label: "Comic: Pow", family: "Comic", colors: { "bg": "#f5f0e3", "surface": "#f7f2e5", "gold": "#ffd400", "accent2": "#cb0115", "text": "#0f0f11", "bubbleChar": "#ffffff", "bubbleUser": "#fff6cc", "quote": "#cb0115", "em": "#47494e", "warm": "#ffd400", "muted": "#686a71" } },
  comicBam: { label: "Comic: Bam", family: "Comic", colors: { "bg": "#f5f0e3", "surface": "#f7f2e5", "gold": "#96de28", "accent2": "#823ad3", "text": "#0f0f11", "bubbleChar": "#ffffff", "bubbleUser": "#eaf8d4", "quote": "#823ad3", "em": "#47494e", "warm": "#96de28", "muted": "#686a71" } },
  comicZap: { label: "Comic: Zap", family: "Comic", colors: { "bg": "#f5f0e3", "surface": "#f7f2e5", "gold": "#20c8f0", "accent2": "#bb026e", "text": "#0f0f11", "bubbleChar": "#ffffff", "bubbleUser": "#d2f4fc", "quote": "#bb026e", "em": "#47494e", "warm": "#20c8f0", "muted": "#686a71" } },
  cyberdeckIce: { label: "Cyberdeck: Ice", family: "Cyberdeck", colors: { "bg": "#06101b", "surface": "#0c1926", "gold": "#5fc2ff", "accent2": "#ffba7d", "text": "#eff6fd", "bubbleChar": "#040e1a", "bubbleUser": "#012031", "quote": "#ffba7d", "em": "#829ab2", "warm": "#5fc2ff", "muted": "#73889d" } },
  cyberdeckUltraviolet: { label: "Cyberdeck: Ultraviolet", family: "Cyberdeck", colors: { "bg": "#110d1a", "surface": "#1a1525", "gold": "#ad74ff", "accent2": "#61edcc", "text": "#f6f4fc", "bubbleChar": "#0f0a18", "bubbleUser": "#211631", "quote": "#61edcc", "em": "#9a91af", "warm": "#ad74ff", "muted": "#87809a" } },
  cyberdeckHotwire: { label: "Cyberdeck: Hotwire", family: "Cyberdeck", colors: { "bg": "#0e0e1b", "surface": "#171626", "gold": "#ff3da2", "accent2": "#2cecf5", "text": "#f4f4fd", "bubbleChar": "#0c0b1a", "bubbleUser": "#2b1326", "quote": "#2cecf5", "em": "#9293b1", "warm": "#ff3da2", "muted": "#81819b" } },
  cyberdeckToxin: { label: "Cyberdeck: Toxin", family: "Cyberdeck", colors: { "bg": "#03130c", "surface": "#081d15", "gold": "#4df83f", "accent2": "#d1a9ff", "text": "#eef8f3", "bubbleChar": "#01110a", "bubbleUser": "#0d230b", "quote": "#d1a9ff", "em": "#7da08f", "warm": "#4df83f", "muted": "#6e8d7f" } },
  aphelionVeil: { label: "Aphelion: Veil", family: "Aphelion", colors: { "bg": "#1b101e", "surface": "#261a2a", "gold": "#eea0dc", "accent2": "#c2c2ff", "text": "#f2f5f9", "bubbleChar": "#201523", "bubbleUser": "#331c2e", "quote": "#8ac9de", "em": "#bac5d2", "warm": "#f9b1e8", "muted": "#a8b0ba" } },
  aphelionCarina: { label: "Aphelion: Carina", family: "Aphelion", colors: { "bg": "#0b1522", "surface": "#14202f", "gold": "#f2b95a", "accent2": "#ffb5ae", "text": "#f2f5f9", "bubbleChar": "#0f1a28", "bubbleUser": "#25213b", "quote": "#c1b8f9", "em": "#bac5d2", "warm": "#f0c073", "muted": "#a8b0ba" } },
  aphelionLagoon: { label: "Aphelion: Lagoon", family: "Aphelion", colors: { "bg": "#04181f", "surface": "#0a232b", "gold": "#70dbc4", "accent2": "#ddc770", "text": "#f2f5f9", "bubbleChar": "#061d24", "bubbleUser": "#0e2a2c", "quote": "#f9ae94", "em": "#bac5d2", "warm": "#6fdac3", "muted": "#a8b0ba" } },
  aphelionOrion: { label: "Aphelion: Orion", family: "Aphelion", colors: { "bg": "#101422", "surface": "#1a1e30", "gold": "#68cbfb", "accent2": "#d3bdff", "text": "#f2f5f9", "bubbleChar": "#141828", "bubbleUser": "#062938", "quote": "#f9aabb", "em": "#bac5d2", "warm": "#78d2ff", "muted": "#a8b0ba" } },
  grimoireMurex: { label: "Grimoire: Murex", family: "Grimoire", colors: { "bg": "#180b23", "surface": "#251730", "gold": "#dcb765", "accent2": "#e3a4e5", "text": "#f8f5ec", "bubbleChar": "#180b23", "bubbleUser": "#261534", "quote": "#e3a4e5", "em": "#c3b9ce", "warm": "#4f3565", "muted": "#a39aad" } },
  grimoireCinnabar: { label: "Grimoire: Cinnabar", family: "Grimoire", colors: { "bg": "#25060a", "surface": "#331216", "gold": "#dcb765", "accent2": "#f7a791", "text": "#f8f5ec", "bubbleChar": "#25060a", "bubbleUser": "#370e13", "quote": "#f7a791", "em": "#d2b6b7", "warm": "#692c32", "muted": "#b09798" } },
  grimoireLapis: { label: "Grimoire: Lapis", family: "Grimoire", colors: { "bg": "#071029", "surface": "#121d37", "gold": "#dcb765", "accent2": "#8ec3f9", "text": "#f8f5ec", "bubbleChar": "#071029", "bubbleUser": "#0f1c3c", "quote": "#8ec3f9", "em": "#b4bed3", "warm": "#2c4071", "muted": "#969eb2" } },
  grimoireMalachite: { label: "Grimoire: Malachite", family: "Grimoire", colors: { "bg": "#01170f", "surface": "#0a231b", "gold": "#dcb765", "accent2": "#80d1af", "text": "#f8f5ec", "bubbleChar": "#01170f", "bubbleUser": "#02251a", "quote": "#80d1af", "em": "#abc5ba", "warm": "#0f4e3b", "muted": "#8da59b" } },
  thornfield: { label: "Thornfield", family: "Thornfield", colors: { "bg": "#180d19", "surface": "#251626", "gold": "#d9b26a", "accent2": "#f0a7b1", "text": "#faf1e4", "bubbleChar": "#180d19", "bubbleUser": "#2a1527", "quote": "#f0a7b1", "em": "#c6b3c9", "warm": "#a01c38", "muted": "#b39fb0" } },
  mosaicSapphire: { label: "Mosaic: Sapphire", family: "Mosaic", colors: { "bg": "#091121", "surface": "#101a2d", "gold": "#b7162d", "accent2": "#ec8e8b", "text": "#f1f5fe", "bubbleChar": "#060f21", "bubbleUser": "#2e0d0d", "quote": "#ec8e8b", "em": "#93a3bf", "warm": "#43629c", "muted": "#8390a5" } },
  mosaicEmerald: { label: "Mosaic: Emerald", family: "Mosaic", colors: { "bg": "#04160b", "surface": "#092012", "gold": "#d04f99", "accent2": "#e090b9", "text": "#eff8f2", "bubbleChar": "#011408", "bubbleUser": "#2b0d1e", "quote": "#e090b9", "em": "#8caa95", "warm": "#2a7449", "muted": "#7f9585" } },
  mosaicTanzanite: { label: "Mosaic: Tanzanite", family: "Mosaic", colors: { "bg": "#150d1e", "surface": "#1f1629", "gold": "#51cec7", "accent2": "#53b9b2", "text": "#f7f3fc", "bubbleChar": "#130a1d", "bubbleUser": "#13133b", "quote": "#53b9b2", "em": "#ac9fbc", "warm": "#715391", "muted": "#968da3" } },
  mosaicTurquoise: { label: "Mosaic: Turquoise", family: "Mosaic", colors: { "bg": "#001518", "surface": "#001f23", "gold": "#e8a628", "accent2": "#d8a347", "text": "#ecf8f9", "bubbleChar": "#001315", "bubbleUser": "#001c2c", "quote": "#d8a347", "em": "#84aeb2", "warm": "#02717a", "muted": "#79999c" } },
  journalIndigo: { label: "Journal: Indigo", family: "Journal", colors: { "bg": "#d5d1c7", "surface": "#fffefb", "gold": "#2c3f9e", "accent2": "#f1bc54", "text": "#1f1f25", "bubbleChar": "#faf8f3", "bubbleUser": "#fcf0d7", "quote": "#2c3f9e", "em": "#54524e", "warm": "#b98508", "muted": "#625f56" } },
  journalJuniper: { label: "Journal: Juniper", family: "Journal", colors: { "bg": "#d5d1c7", "surface": "#fffefb", "gold": "#1a5a37", "accent2": "#c1ade8", "text": "#1f1f25", "bubbleChar": "#faf8f3", "bubbleUser": "#f1ecfa", "quote": "#1a5a37", "em": "#54524e", "warm": "#b98508", "muted": "#625f56" } },
  journalPlum: { label: "Journal: Plum", family: "Journal", colors: { "bg": "#d5d1c7", "surface": "#fffefb", "gold": "#7b2a82", "accent2": "#f3a48e", "text": "#1f1f25", "bubbleChar": "#faf8f3", "bubbleUser": "#fceae5", "quote": "#7b2a82", "em": "#54524e", "warm": "#b98508", "muted": "#625f56" } },
  journalOxblood: { label: "Journal: Oxblood", family: "Journal", colors: { "bg": "#d5d1c7", "surface": "#fffefb", "gold": "#8f1f30", "accent2": "#8ccebd", "text": "#1f1f25", "bubbleChar": "#faf8f3", "bubbleUser": "#e4f4f0", "quote": "#8f1f30", "em": "#54524e", "warm": "#b98508", "muted": "#625f56" } },
  typewriter: { label: "Typewriter", family: "Typewriter", colors: { "bg": "#f8f7f3", "surface": "#fbfaf7", "gold": "#191816", "accent2": "#191816", "text": "#191816", "bubbleChar": "#f8f7f3", "bubbleUser": "#fbfaf7", "quote": "#191816", "em": "#2a2926", "warm": "#191816", "muted": "#5e5d58" } },
  reverieFern: { label: "Reverie: Fern", family: "Reverie", colors: { "bg": "#0d1912", "surface": "#17251d", "gold": "#79c68a", "accent2": "#bfb159", "text": "#f0f7f2", "bubbleChar": "#0d1912", "bubbleUser": "#18351f", "quote": "#bfb159", "em": "#98b5a3", "warm": "#79c68a", "muted": "#8ba093" } },
  reverieIris: { label: "Reverie: Iris", family: "Reverie", colors: { "bg": "#171321", "surface": "#231e2f", "gold": "#c09fed", "accent2": "#cba950", "text": "#f6f4fb", "bubbleChar": "#181321", "bubbleUser": "#352549", "quote": "#cba950", "em": "#afa7c2", "warm": "#c09fed", "muted": "#9b96aa" } },
  reverieDusk: { label: "Reverie: Dusk", family: "Reverie", colors: { "bg": "#1b121d", "surface": "#281d2a", "gold": "#e892bb", "accent2": "#e89a4f", "text": "#f8f3f9", "bubbleChar": "#1b121d", "bubbleUser": "#442032", "quote": "#e89a4f", "em": "#b6a3ba", "warm": "#e892bb", "muted": "#a092a3" } },
  reverieMidnight: { label: "Reverie: Midnight", family: "Reverie", colors: { "bg": "#121522", "surface": "#1c2131", "gold": "#a0aaf9", "accent2": "#66b9cc", "text": "#f3f5fc", "bubbleChar": "#111523", "bubbleUser": "#262a4e", "quote": "#66b9cc", "em": "#a2abc5", "warm": "#a0aaf9", "muted": "#9299ac" } },
  catppuccinMocha: { label: "Catppuccin: Mocha", family: "Catppuccin", colors: { "bg": "#181825", "surface": "#313244", "gold": "#cba6f7", "accent2": "#fab387", "text": "#cdd6f4", "bubbleChar": "#1e1e2e", "bubbleUser": "#302a35", "quote": "#cba6f7", "em": "#bac2de", "warm": "#fab387", "muted": "#a6adc8" } },
  catppuccinMacchiato: { label: "Catppuccin: Macchiato", family: "Catppuccin", colors: { "bg": "#1e2030", "surface": "#363a4f", "gold": "#8bd5ca", "accent2": "#b7bdf8", "text": "#cad3f5", "bubbleChar": "#24273a", "bubbleUser": "#303349", "quote": "#8bd5ca", "em": "#b8c0e0", "warm": "#f5a97f", "muted": "#a5adcb" } },
  catppuccinLatte: { label: "Catppuccin: Latte", family: "Catppuccin", colors: { "bg": "#e6e9ef", "surface": "#dce0e8", "gold": "#a9398e", "accent2": "#037385", "text": "#4c4f69", "bubbleChar": "#eff1f5", "bubbleUser": "#deeaf0", "quote": "#a9398e", "em": "#5c5f77", "warm": "#b44300", "muted": "#5c5f77" } },
  literaryDark: { label: "Literary: Dark", family: "Literary", colors: { "bg": "#18191b", "surface": "#232427", "gold": "#e0988a", "accent2": "#eeede8", "text": "#eeede8", "bubbleChar": "#18191b", "bubbleUser": "#232427", "quote": "#eeede8", "em": "#d6d5d0", "warm": "#e0988a", "muted": "#98999d" } },
  literaryLight: { label: "Literary: Light", family: "Literary", colors: { "bg": "#f4f3ef", "surface": "#e8e7e2", "gold": "#a43e2c", "accent2": "#212224", "text": "#212224", "bubbleChar": "#f4f3ef", "bubbleUser": "#e8e7e2", "quote": "#212224", "em": "#2e2f32", "warm": "#a43e2c", "muted": "#5f6064" } },
  arcaneQuartz: { label: "Arcane: Quartz", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#dee0e8", "accent2": "#dee0e8", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#dee0e8", "em": "#b4b4b6", "warm": "#dee0e8", "muted": "#8e8e91" } },
  arcaneAmethyst: { label: "Arcane: Amethyst", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#bc9fdf", "accent2": "#bc9fdf", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#bc9fdf", "em": "#b4b4b6", "warm": "#bc9fdf", "muted": "#8e8e91" } },
  arcaneBlush: { label: "Arcane: Blush", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#d1a4ac", "accent2": "#d1a4ac", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#d1a4ac", "em": "#b4b4b6", "warm": "#d1a4ac", "muted": "#8e8e91" } },
  arcaneSage: { label: "Arcane: Sage", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#9bc09b", "accent2": "#9bc09b", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#9bc09b", "em": "#b4b4b6", "warm": "#9bc09b", "muted": "#8e8e91" } },
  arcaneTide: { label: "Arcane: Tide", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#78c1d0", "accent2": "#78c1d0", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#78c1d0", "em": "#b4b4b6", "warm": "#78c1d0", "muted": "#8e8e91" } },
  arcaneDaffodil: { label: "Arcane: Daffodil", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#e5cd72", "accent2": "#e5cd72", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#e5cd72", "em": "#b4b4b6", "warm": "#e5cd72", "muted": "#8e8e91" } },
  arcaneEmber: { label: "Arcane: Ember", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#e69a64", "accent2": "#e69a64", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#e69a64", "em": "#b4b4b6", "warm": "#e69a64", "muted": "#8e8e91" } },
  arcaneCrimson: { label: "Arcane: Crimson", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#e66d71", "accent2": "#e66d71", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#e66d71", "em": "#b4b4b6", "warm": "#e66d71", "muted": "#8e8e91" } },
  lumenGraphite: { label: "Lumen: Graphite", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#262629", "accent2": "#262629", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#262629", "em": "#5c5c5d", "warm": "#262629", "muted": "#6a6b6b" } },
  lumenCobalt: { label: "Lumen: Cobalt", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#2561d5", "accent2": "#2561d5", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#2561d5", "em": "#5c5c5d", "warm": "#2561d5", "muted": "#6a6b6b" } },
  lumenViridian: { label: "Lumen: Viridian", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#037655", "accent2": "#037655", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#037655", "em": "#5c5c5d", "warm": "#037655", "muted": "#6a6b6b" } },
  lumenViolet: { label: "Lumen: Violet", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#7e4ebf", "accent2": "#7e4ebf", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#7e4ebf", "em": "#5c5c5d", "warm": "#7e4ebf", "muted": "#6a6b6b" } },
  lumenFuchsia: { label: "Lumen: Fuchsia", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#b92d7e", "accent2": "#b92d7e", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#b92d7e", "em": "#5c5c5d", "warm": "#b92d7e", "muted": "#6a6b6b" } },
  lumenVermilion: { label: "Lumen: Vermilion", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#c42c26", "accent2": "#c42c26", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#c42c26", "em": "#5c5c5d", "warm": "#c42c26", "muted": "#6a6b6b" } }
};
var PORT_FONT_SETS = {
  comic: ["Comic: Bangers and Comic Neue", "https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:ital,wght@0,400;0,700;1,400;1,700&display=swap", '"Bangers", Impact, sans-serif', '"Comic Neue", "Comic Sans MS", sans-serif', '"Comic Neue", "Comic Sans MS", sans-serif'],
  cyberdeck: ["Cyberdeck: Chakra Petch and IBM Plex", "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono&display=swap", '"Chakra Petch", "Arial Narrow", sans-serif', '"IBM Plex Sans", sans-serif', '"IBM Plex Sans", sans-serif'],
  aphelion: ["Aphelion: Michroma and Barlow", "https://fonts.googleapis.com/css2?family=Michroma&family=Barlow:ital,wght@0,400;0,500;0,600;1,400&family=JetBrains+Mono&display=swap", '"Michroma", "Eurostile", sans-serif', '"Barlow", sans-serif', '"Barlow", sans-serif'],
  grimoire: ["Grimoire: Eagle Lake and Alegreya", "https://fonts.googleapis.com/css2?family=Eagle+Lake&family=Alegreya:ital,wght@0,400;0,500;0,700;1,400&family=Source+Sans+3:wght@400;600&family=Source+Code+Pro&display=swap", '"Eagle Lake", Georgia, serif', '"Alegreya", Georgia, serif', '"Source Sans 3", sans-serif'],
  thornfield: ["Thornfield: Elsie Swash Caps and EB Garamond", "https://fonts.googleapis.com/css2?family=Elsie+Swash+Caps&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Courier+Prime&display=swap", '"Elsie Swash Caps", Georgia, serif', '"EB Garamond", Georgia, serif', '"EB Garamond", Georgia, serif'],
  mosaic: ["Mosaic: Almendra and Spectral", "https://fonts.googleapis.com/css2?family=Almendra:ital,wght@0,400;0,700;1,400&family=Spectral:ital,wght@0,400;0,500;1,400&family=Alegreya+Sans:wght@400;500;700&display=swap", '"Almendra", Georgia, serif', '"Spectral", Georgia, serif', '"Alegreya Sans", sans-serif'],
  journal: ["Journal: Caveat and Kalam", "https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=Kalam:wght@300;400;700&family=Figtree:ital,wght@0,400;0,500;0,600;1,400&display=swap", '"Caveat", cursive', '"Kalam", cursive', '"Figtree", sans-serif'],
  typewriter: ["Typewriter: Special Elite and Courier Prime", "https://fonts.googleapis.com/css2?family=Special+Elite&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Cutive+Mono&display=swap", '"Special Elite", "Courier Prime", monospace', '"Courier Prime", "Courier New", monospace', '"Courier Prime", "Courier New", monospace'],
  reverie: ["Reverie: Source Serif 4 and Nunito", "https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Nunito:ital,wght@0,400;0,600;0,700;1,400&display=swap", '"Source Serif 4", Georgia, serif', '"Nunito", sans-serif', '"Nunito", sans-serif'],
  catppuccin: ["Catppuccin: Fredoka and Nunito", "https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:ital,wght@0,400;0,600;0,700;1,400&display=swap", '"Fredoka", sans-serif', '"Nunito", sans-serif', '"Nunito", sans-serif'],
  literary: ["Literary: Bespoke Serif and Geist", "https://api.fontshare.com/v2/css?f[]=bespoke-serif@400,500,700,401&display=swap", '"Bespoke Serif", Georgia, serif', '"Bespoke Serif", Georgia, serif', '"Geist", sans-serif'],
  minimal: ["Minimal: Hanken Grotesk", "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,400;0,500;0,600;1,400&display=swap", '"Hanken Grotesk", sans-serif', '"Hanken Grotesk", sans-serif', '"Hanken Grotesk", sans-serif']
};
var PORT_THEMES = { "comic": { "name": "Comic", "palette": "comicPow", "fontSet": "comic" }, "cyberdeck": { "name": "Cyberdeck", "palette": "cyberdeckIce", "fontSet": "cyberdeck" }, "aphelion": { "name": "Aphelion", "palette": "aphelionVeil", "fontSet": "aphelion" }, "grimoire": { "name": "Grimoire", "palette": "grimoireMurex", "fontSet": "grimoire" }, "thornfield": { "name": "Thornfield", "palette": "thornfield", "fontSet": "thornfield" }, "mosaic": { "name": "Mosaic", "palette": "mosaicSapphire", "fontSet": "mosaic" }, "journal": { "name": "Journal", "palette": "journalIndigo", "fontSet": "journal" }, "typewriter": { "name": "Typewriter", "palette": "typewriter", "fontSet": "typewriter" } };
var PORT_SCENES = [["halftone", "Halftone dots", "comic"], ["feed", "Neon lattice and scanlines", "cyberdeck"], ["nebula", "Nebula sky", "aphelion"], ["starchart", "Turning star chart and gold dust", "grimoire"], ["candlelit", "Candlelit room", "thornfield"], ["stainedglass", "Stained-glass window", "mosaic"], ["journaldesk", "Notebook desk", "journal"], ["typewriterdesk", "Typing desk", "typewriter"], ["aurora", "Soft glow", "reverie"], ["paws", "Paw prints", "catppuccin"], ["veil", "Faded wallpaper", "arcane"]];
var PORT_PIECES = { "panels": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", true]], "icons": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", true]], "layout": [["comic", false], ["cyberdeck", true], ["aphelion", false], ["grimoire", true], ["thornfield", true], ["mosaic", false], ["journal", true], ["typewriter", false]], "text": [["comic", false], ["cyberdeck", false], ["aphelion", false], ["grimoire", false], ["thornfield", false], ["mosaic", false], ["journal", false], ["typewriter", false]], "thinking": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", false], ["typewriter", false]], "composer": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", true]], "avatar": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", true]], "avhover": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", false]], "names": [["comic", false], ["cyberdeck", false], ["aphelion", false], ["grimoire", false], ["thornfield", false], ["mosaic", false], ["journal", false], ["typewriter", false]], "hr": [["comic", false], ["cyberdeck", false], ["aphelion", false], ["grimoire", false], ["thornfield", false], ["mosaic", false], ["journal", true], ["typewriter", true]], "mshover": [["cyberdeck", true], ["aphelion", false], ["mosaic", false]], "avtreat": [["typewriter", false]] };
var PORT_PIECES_LITE = { "panels": ["cyberdeck", "aphelion"], "layout": ["cyberdeck"], "thinking": ["cyberdeck", "aphelion", "grimoire"], "composer": ["cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic"], "avhover": ["cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic"], "names": ["cyberdeck", "aphelion", "grimoire"], "mshover": ["cyberdeck"], "avatar": ["grimoire", "thornfield"] };

// src/util/color.js
function clamp01(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}
function parseHex(h) {
  h = String(h || "").trim().replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return [128, 128, 128];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function shade(hex3, t) {
  const [r, g, b] = parseHex(hex3);
  const f = t >= 0 ? ((c) => c + (255 - c) * t) : ((c) => c * (1 + t));
  return "#" + [r, g, b].map((c) => clamp01(f(c)).toString(16).padStart(2, "0")).join("");
}
function mix(a, b, t) {
  const A2 = parseHex(a), B = parseHex(b);
  return "#" + A2.map((c, i) => clamp01(c + (B[i] - c) * t).toString(16).padStart(2, "0")).join("");
}
function luminance(hex3) {
  const [r, g, b] = parseHex(hex3).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function readable(c, backgrounds, min = 4.5) {
  const bgs = [].concat(backgrounds);
  const ok = (x) => bgs.every((b) => contrast(x, b) >= min);
  if (ok(c)) return c;
  const dark = bgs.reduce((s, b) => s + luminance(b), 0) / bgs.length < 0.4;
  const to = dark ? "#ffffff" : "#000000";
  for (let t = 0.05; t < 1; t += 0.05) {
    const x = mix(c, to, t);
    if (ok(x)) return x;
  }
  return to;
}
function rgba(hex3, a) {
  const [r, g, b] = parseHex(hex3);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
function hslHex(h, s, l) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return "#" + [f(0), f(8), f(4)].map((v) => clamp01(v * 255).toString(16).padStart(2, "0")).join("");
}
function saturation(hex3) {
  const [r, g, b] = parseHex(hex3).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return 0;
  return (max - min) / (1 - Math.abs(2 * l - 1));
}

// src/util/sanitize.js
var okColor = (v) => /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\))$/i.test(String(v).trim()) ? String(v).trim() : null;
var okFont = (v) => /^[\w\s,"'.-]+$/.test(String(v).trim()) ? String(v).trim() : "";
function okUrl(v) {
  v = String(v || "").trim();
  if (!v) return "";
  if (/^(https?:\/\/|\/|data:image\/|\.\.?\/)/i.test(v) && !/[\n\r"<>\\]/.test(v)) return v.replace(/[()'\s]/g, encodeURIComponent);
  return "";
}
var absolute = (u) => {
  try {
    return /^\.\.?\//.test(u) && typeof document !== "undefined" ? new URL(u, document.baseURI).href.replace(/[()'\s"]/g, encodeURIComponent) : u;
  } catch {
    return u;
  }
};
var cssUrl = (v) => {
  const u = okUrl(v);
  return u ? `url("${absolute(u)}")` : "";
};
var num = (v, lo, hi, d) => {
  const n = Number(v);
  return Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : d));
};

// src/settings/pieces.js
var FINISHES = [
  ["asgard", "Parchment", "Aged paper with torn edges and gilded rules, on a dark field."],
  ["moonlit", "Moonlit", "Soft night glass: gentle blur, quiet surfaces, rounded corners."],
  ["tavern", "Tavern", "Solid charcoal surfaces and rounded bubbles, yours on the right."],
  ["halcyon", "Holographic", "Dark glass with a glowing accent edge, readouts and a live scan while the AI writes."],
  ["glass", "Glass", "Frosted and roomy: soft glass over a blurred backdrop, plenty of space."],
  ["ink", "Ink", "Ink on paper: flat sheets, crisp hairline rules, no blur or glow. Light or dark."],
  // 3.10
  ["tva", "Control Panel", "A 70s time-office console: the chat is a black grid screen in a bronze frame on a beige desk, with glowing letter-spaced labels and the newest message lit."],
  ["amber", "Amber Terminal", "Old amber monitors: each message on its own rounded CRT screen with scanlines, a screen font for names and a blinking cursor while the AI writes."],
  ["mystic", "Mystic", "Sorcerer's night: a faint rune circle turning slowly behind the chat, gold rings round the avatars, rune scene breaks."],
  ["quest", "Fantasy Quest", "A storybook game screen: night forest with fireflies, rounded jewel-tone panels, gold avatar rings and a quest-log feel."],
  // 3.59: four more, from the inspiration boards
  ["cathedral", "Gilded Gothic", "A midnight cathedral: fine gold linework on deep navy, pointed-arch avatars in gilded rings, name plaques and Gothic corner tips."],
  ["stream", "Neon Stream", "A streamer overlay: black glass, cut-corner boxes with a glowing neon line, HUD brackets and a turning ring round the avatars."],
  ["arcade", "Pixel", "An 8-bit game: chunky stepped boxes, pixel buttons, a night sky with pixel stars and a blocky font for names."],
  ["artdeco", "Art Deco", "Onyx and gold: stepped Deco corners, a gold sunburst behind the chat, octagon avatars in a Deco diamond and tall capitals."],
  // 3.64: the Library's own look, for the chat
  ["tome", "Library", "The Library and Lorekeeper's look in the chat: deep indigo, gold and lilac, Cormorant Garamond names, and portrait cards with numbered swipes and Lore used."],
  // 3.11: CharredButter's themes brought in whole (css/ports)
  ...PORT_FINISHES
];
var FINISH_RIGHT = { tavern: true, halcyon: true };
var FINISH_MESSAGE = { asgard: "card", moonlit: "card", tavern: "bubble", halcyon: "bubble", glass: "card", ink: "card", tva: "card", amber: "card", mystic: "card", quest: "card", cathedral: "card", stream: "card", arcade: "card", artdeco: "card", tome: "card" };
var FINISH_AVATAR = { asgard: "portrait", moonlit: "picture", tavern: "picture", halcyon: "picture", glass: "picture", ink: "picture", tva: "picture", amber: "picture", mystic: "picture", quest: "picture", cathedral: "picture", stream: "picture", arcade: "picture", artdeco: "picture", tome: "picture" };
var FINISH_BORDER = { moonlit: "edge" };
var FINISH_PATTERN = { halcyon: "dots" };
var MESSAGES = ["card", "bubble", "flat", "vn", "chatapp", "log"];
var AVATARS = ["portrait", "panel", "picture", "letter", "own", "none"];
var messageLook = (p) => MESSAGES.includes(p?.chat?.style) ? p.chat.style : FINISH_MESSAGE[p?.look] || "card";
var avatarLook = (p) => p?.chat?.avatar === "tall" ? "portrait" : AVATARS.includes(p?.chat?.avatar) ? p.chat.avatar : "picture";
var FINISH_SHAPE = { asgard: "square", halcyon: "angled", glass: "rounded", tva: "rounded", amber: "rounded", cathedral: "gothic", stream: "hex", arcade: "square", artdeco: "octagon" };
var FINISH_RING = { asgard: "line", halcyon: "edge", ink: "hair", tva: "line", amber: "line", mystic: "ring", quest: "strong", cathedral: "line", stream: "edge", arcade: "none", artdeco: "line", tome: "hair" };
function finishAvatar(c, look, ornate) {
  const out = {};
  const av = AVATARS.includes(c.avatar) ? c.avatar : FINISH_AVATAR[look] || "picture";
  out.avatar = av;
  if (!c.shape || c.shape === "look") out.shape = FINISH_SHAPE[look] || "circle";
  if (look === "glass" && (!c.shape || c.shape === "look")) out.avRadius = 16;
  if (["tva", "amber"].includes(look) && (!c.shape || c.shape === "look")) out.avRadius = look === "tva" ? 6 : 12;
  if (!c.avRing) out.avRing = c.noAvatarBorder ? "none" : FINISH_RING[look] || "strong";
  if (!c.avFrame || c.avFrame === "look") out.avFrame = look === "asgard" && av === "portrait" ? ornate !== false ? "ornate" : "line" : "none";
  if (!c.stripe || c.stripe === "look" || c.stripe === true) out.stripe = av === "portrait" ? "on" : "off";
  if (!c.stripeEdge) out.stripeEdge = look === "asgard" && ornate !== false ? "bar" : "line";
  return out;
}
var FINISH_ALPHA = { asgard: 100, moonlit: 78, tavern: 92, halcyon: 96, glass: 70, ink: 100, tva: 100, amber: 100, mystic: 84, quest: 88, cathedral: 92, stream: 86, arcade: 100, artdeco: 96, tome: 100 };
for (const id of PORT_LOOKS) {
  FINISH_MESSAGE[id] = "flat";
  FINISH_AVATAR[id] = "own";
  FINISH_ALPHA[id] = 100;
  FINISH_RING[id] = "none";
}
var FINISH_SCENE = {
  tva: "desk",
  amber: "amberroom",
  mystic: "runes",
  quest: "forest",
  cathedral: "nave",
  stream: "neongrid",
  arcade: "pixelsky",
  artdeco: "sunburst",
  ...Object.fromEntries(PORT_SCENES.filter(([, , look]) => PORT_LOOKS.includes(look)).map(([id, , look]) => [look, id]))
};
var SCENES = [
  ["look", "Theme default"],
  ["none", "None"],
  ["runes", "Rune circle"],
  ["forest", "Night forest and fireflies"],
  ["desk", "Beige desk"],
  ["amberroom", "Dim amber room"],
  ["nave", "Midnight vault and blue glow"],
  ["neongrid", "Neon grid horizon"],
  ["pixelsky", "Pixel night sky"],
  ["sunburst", "Gold sunburst"],
  ...PORT_SCENES.map(([id, label]) => [id, label])
];
var SCENE_IDS = SCENES.slice(2).map(([id]) => id);
var FX_LOOKS = ["halcyon", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", ...PORT_LITE];
var PALETTE_KEYS = [
  "bg",
  "surface",
  "stripe",
  "gold",
  "accent2",
  "text",
  "muted",
  "hint",
  "bubbleChar",
  "bubbleUser",
  "quote",
  "em",
  "warm",
  "parch",
  "ink",
  "inkQuote",
  "inkEm",
  "rule",
  "waxChar",
  "waxUser"
];
var hex = (c, k) => {
  const v = okColor(c[k]);
  return v && v.startsWith("#") ? v : null;
};
function completePalette(colors) {
  const c = { ...colors || {} };
  const has2 = (k) => !!hex(c, k);
  const bg = hex(c, "bg") || "#0d0f12";
  const gold = hex(c, "gold") || "#e09a2b";
  const text3 = hex(c, "text") || "#e6e6e6";
  c.bg = bg;
  c.gold = gold;
  c.text = text3;
  if (!has2("surface")) c.surface = has2("stripe") ? mix(bg, c.stripe, 0.55) : mix(bg, "#ffffff", 0.06);
  if (!has2("stripe")) c.stripe = c.surface;
  if (!has2("muted")) c.muted = readable(mix(text3, bg, 0.38), [bg, c.surface], 3.2);
  if (!has2("bubbleChar")) c.bubbleChar = mix(bg, c.stripe, 0.5);
  if (!has2("bubbleUser")) c.bubbleUser = mix(c.bubbleChar, gold, 0.08);
  if (!has2("accent2")) c.accent2 = has2("quote") ? c.quote : gold;
  if (!has2("quote")) c.quote = readable(c.accent2, [c.bubbleChar, c.surface]);
  if (!has2("em")) c.em = readable(mix(text3, bg, 0.28), [c.bubbleChar]);
  if (!has2("warm")) c.warm = gold;
  if (!has2("parch")) c.parch = mix("#eee5d1", gold, 0.1);
  if (!has2("ink")) c.ink = readable(mix(bg, "#000000", 0.2), [c.parch], 9);
  if (!has2("inkQuote")) c.inkQuote = readable(mix(gold, "#000000", 0.45), [c.parch], 5);
  if (!has2("inkEm")) c.inkEm = readable(mix(c.em, "#000000", 0.55), [c.parch], 5);
  if (!has2("rule")) c.rule = readable(mix(gold, "#000000", 0.3), [c.parch], 2.5);
  if (!has2("waxChar")) c.waxChar = mix(gold, "#000000", 0.45);
  if (!has2("waxUser")) c.waxUser = mix(c.quote, "#000000", 0.5);
  c.stripeA ??= 0.7;
  delete c.alpha;
  return c;
}
var P = (name, colors, group = "Yggdrasil") => ({ name, builtin: true, group, colors });
var BUILTIN_PALETTES = {
  emerald: P("Emerald", {
    bg: "#050a07",
    stripe: "#032415",
    stripeA: 0.72,
    gold: "#e09a2b",
    accent2: "#35c98f",
    text: "#d6e4da",
    parch: "#ecdfc3",
    ink: "#2a2016",
    inkQuote: "#074a2f",
    inkEm: "#5e3d08",
    rule: "#a86f1c",
    waxChar: "#0f6b45",
    waxUser: "#8c1c28"
  }),
  gilded: P("Gilded", {
    bg: "#0a0706",
    stripe: "#2a0f12",
    stripeA: 0.7,
    gold: "#e39a2a",
    accent2: "#de586a",
    text: "#ece0d4",
    parch: "#efdcae",
    ink: "#2a1c14",
    inkQuote: "#741929",
    inkEm: "#5e3d08",
    rule: "#a86f1c",
    waxChar: "#8c1c28",
    waxUser: "#7a5a12"
  }),
  frost: P("Frost and Silver", {
    bg: "#050812",
    stripe: "#0a1736",
    stripeA: 0.7,
    gold: "#c9d3e1",
    accent2: "#6fb8ff",
    text: "#dde6f2",
    parch: "#e5e8ed",
    ink: "#1b2232",
    inkQuote: "#173f75",
    inkEm: "#3d5070",
    rule: "#7f8a9c",
    waxChar: "#1f4f8f",
    waxUser: "#5d6a80"
  }),
  moonlit: P("Moonlit", {
    bg: "#0f1013",
    surface: "#1b1c20",
    gold: "#f4c27a",
    text: "#d6d6d6",
    muted: "#9a9a9e",
    bubbleChar: "#1f2024",
    bubbleUser: "#26272c",
    quote: "#79b4e6",
    em: "#a2a2a6"
  }),
  tavern: P("Tavern Rose", {
    bg: "#1a1c1e",
    surface: "#232527",
    gold: "#f597e8",
    text: "#f0f0f0",
    muted: "#a8a8a8",
    bubbleChar: "#2c2e30",
    bubbleUser: "#40343f",
    quote: "#f597e8",
    em: "#a8a8a8"
  }),
  halcyon: P("Arc Blue", {
    bg: "#070b11",
    surface: "#0b1119",
    gold: "#3fa9ff",
    text: "#d6e2f0",
    muted: "#8399b4",
    bubbleChar: "#0d131c",
    bubbleUser: "#111925",
    quote: "#f2f8ff",
    em: "#93abc6",
    warm: "#ffb547"
  }),
  halcyonIce: P("Ice Cyan", {
    bg: "#050a0d",
    surface: "#0a1216",
    gold: "#4dd0ff",
    text: "#d8eef5",
    muted: "#84a7b4",
    bubbleChar: "#0b1418",
    bubbleUser: "#101a1f",
    quote: "#f2fcff",
    em: "#8fb8c6",
    warm: "#ff9f6b"
  }),
  halcyonGraphite: P("Graphite", {
    bg: "#0a0b0d",
    surface: "#111316",
    gold: "#8aa4c2",
    text: "#dde2e8",
    muted: "#9199a4",
    bubbleChar: "#141619",
    bubbleUser: "#1a1d21",
    quote: "#f6f7f9",
    em: "#a0a8b2",
    warm: "#e8c06a"
  }),
  glass: P("Clear", {
    bg: "#0c0e13",
    surface: "#161a22",
    gold: "#a9c7ff",
    text: "#e6e9ef",
    muted: "#9aa3b2",
    bubbleChar: "#1a1e27",
    bubbleUser: "#20242e",
    quote: "#cfe0ff",
    em: "#a7b0bf"
  }),
  glassRose: P("Rose Quartz", {
    bg: "#110d10",
    surface: "#1d171b",
    gold: "#f2a9c4",
    text: "#efe6ea",
    muted: "#ab9ca4",
    bubbleChar: "#221b20",
    bubbleUser: "#2a2127",
    quote: "#ffd3e2",
    em: "#b8a7b0"
  }),
  glassSmoke: P("Smoke", {
    bg: "#0d0d0e",
    surface: "#18181a",
    gold: "#e8e8e8",
    text: "#e4e4e4",
    muted: "#9c9c9f",
    bubbleChar: "#1b1b1d",
    bubbleUser: "#222225",
    quote: "#ffffff",
    em: "#a5a5a8"
  }),
  // 3.6: Ink — ink on paper (light), on sepia, and a dark "night ink"
  ink: P("Ink: Paper", {
    bg: "#efebe3",
    surface: "#f8f6f1",
    gold: "#9b2c1f",
    accent2: "#24456e",
    text: "#1f1d1a",
    muted: "#6b665d",
    bubbleChar: "#fdfcf9",
    bubbleUser: "#f1ece2",
    quote: "#24456e",
    em: "#5c574e",
    warm: "#9b2c1f",
    stripe: "#e4ded2"
  }),
  inkSepia: P("Ink: Sepia", {
    bg: "#e7dcc6",
    surface: "#f2e9d6",
    gold: "#6e3b12",
    accent2: "#3f5a2a",
    text: "#2a1f14",
    muted: "#6f5e48",
    bubbleChar: "#f7f0e1",
    bubbleUser: "#ebe0c9",
    quote: "#3f5a2a",
    em: "#5e4c36",
    warm: "#8a4a15",
    stripe: "#dccfb4"
  }),
  inkNight: P("Ink: Night", {
    bg: "#141414",
    surface: "#1b1b1a",
    gold: "#e2cf9f",
    accent2: "#9fb7d6",
    text: "#e9e5dc",
    muted: "#9c978d",
    bubbleChar: "#1e1e1d",
    bubbleUser: "#252523",
    quote: "#9fb7d6",
    em: "#b3ada2",
    warm: "#e2cf9f",
    stripe: "#232322"
  }),
  // 3.10: the new styles' own palettes
  tva: P("Control Panel: Orange", {
    bg: "#0d0907",
    surface: "#17100b",
    gold: "#ff8a5c",
    text: "#ead2c4",
    muted: "#c08670",
    bubbleChar: "#110b08",
    bubbleUser: "#150e0a",
    quote: "#ff9a66",
    em: "#d9b3a0",
    warm: "#ffb547",
    accent2: "#ffb547"
  }),
  amber: P("Amber Terminal", {
    bg: "#140d07",
    surface: "#22170d",
    gold: "#ffb547",
    text: "#ecd9b4",
    muted: "#b89a72",
    bubbleChar: "#22170d",
    bubbleUser: "#1a1c10",
    quote: "#ffc35e",
    em: "#c9b28a",
    warm: "#c4561c",
    accent2: "#c9e39a"
  }),
  mystic: P("Mystic: Sorcerer Gold", {
    bg: "#0c0a14",
    surface: "#16121f",
    gold: "#f2a33a",
    text: "#ddd6ec",
    muted: "#a59cbb",
    bubbleChar: "#141020",
    bubbleUser: "#12162a",
    quote: "#ffc67a",
    em: "#bcb3d6",
    warm: "#ffcf8a",
    accent2: "#a9c1ff"
  }),
  quest: P("Fantasy Quest: Night Forest", {
    bg: "#0b0d24",
    surface: "#1e1a50",
    gold: "#f3c46b",
    text: "#ece9f8",
    muted: "#b9b1e0",
    bubbleChar: "#342478",
    bubbleUser: "#165268",
    quote: "#ffd27a",
    em: "#cbc4ec",
    warm: "#9b74f0",
    accent2: "#9b74f0"
  }),
  // 3.64: the Library's colours (Character Workspace's Library, Lorekeeper and the portrait card mockups)
  tome: P("Library: Indigo and Gold", {
    bg: "#141127",
    surface: "#1a1638",
    gold: "#f3c46b",
    text: "#ece8ff",
    muted: "#b9b2d9",
    bubbleChar: "#1a1638",
    bubbleUser: "#1f1b4d",
    quote: "#c9b8ff",
    em: "#b9b2d9",
    warm: "#f3c46b",
    accent2: "#a594ff",
    stripe: "#2a2560"
  }),
  // 3.59: the four new styles' palettes
  cathedral: P("Gilded Gothic: Midnight", {
    bg: "#060918",
    surface: "#0d1230",
    gold: "#d9b45a",
    accent2: "#6f8fff",
    text: "#e8e5f3",
    muted: "#a49fc4",
    bubbleChar: "#0b1029",
    bubbleUser: "#121433",
    quote: "#f2d184",
    em: "#bab5d8",
    warm: "#7da0ff",
    stripe: "#131a3e"
  }),
  cathedralCrimson: P("Gilded Gothic: Crimson", {
    bg: "#0b0507",
    surface: "#190b0f",
    gold: "#d9ae5c",
    accent2: "#cf3d48",
    text: "#efe3e1",
    muted: "#b59a9c",
    bubbleChar: "#150a0d",
    bubbleUser: "#1c0d11",
    quote: "#f2cc7e",
    em: "#c9b2b0",
    warm: "#e05a4e",
    stripe: "#2a0f15"
  }),
  stream: P("Neon Stream: Cyan", {
    bg: "#04060c",
    surface: "#0a101b",
    gold: "#22e3ff",
    accent2: "#ff3db8",
    text: "#e0f6ff",
    muted: "#8ba6ba",
    bubbleChar: "#07101d",
    bubbleUser: "#12091b",
    quote: "#7ff6ff",
    em: "#c9a8ff",
    warm: "#ff3db8",
    stripe: "#0b1a2a"
  }),
  streamToxic: P("Neon Stream: Toxic", {
    bg: "#040805",
    surface: "#09130c",
    gold: "#3dff8a",
    accent2: "#ffe14d",
    text: "#e2ffe9",
    muted: "#8fb39a",
    bubbleChar: "#07140b",
    bubbleUser: "#13140a",
    quote: "#a6ffc6",
    em: "#e8f59a",
    warm: "#ffe14d",
    stripe: "#0c2414"
  }),
  streamCrimson: P("Neon Stream: Crimson", {
    bg: "#0a0406",
    surface: "#16090d",
    gold: "#ff3b5c",
    accent2: "#ff9a3d",
    text: "#ffe6ea",
    muted: "#c0949c",
    bubbleChar: "#16070b",
    bubbleUser: "#170c07",
    quote: "#ff8fa3",
    em: "#ffc08a",
    warm: "#ff9a3d",
    stripe: "#2a0b12"
  }),
  arcade: P("Pixel: Night Sky", {
    bg: "#13133a",
    surface: "#22225c",
    gold: "#ffd23f",
    accent2: "#ff5c7a",
    text: "#f4f1ff",
    muted: "#b6b2e8",
    bubbleChar: "#262668",
    bubbleUser: "#1c4668",
    quote: "#8ee6ff",
    em: "#ffd8a8",
    warm: "#ff8a3d",
    stripe: "#2e2e7a"
  }),
  arcadeDungeon: P("Pixel: Dungeon", {
    bg: "#141210",
    surface: "#24201c",
    gold: "#f2a541",
    accent2: "#6fcf5a",
    text: "#f2ebdf",
    muted: "#b3a998",
    bubbleChar: "#2a2520",
    bubbleUser: "#1f2a1e",
    quote: "#ffd27d",
    em: "#cfe0a8",
    warm: "#e8553a",
    stripe: "#332d27"
  }),
  artdeco: P("Art Deco: Onyx and Gold", {
    bg: "#090908",
    surface: "#131210",
    gold: "#d6b04c",
    accent2: "#3a9c8e",
    text: "#efe8d4",
    muted: "#aaa28b",
    bubbleChar: "#11100e",
    bubbleUser: "#0e1615",
    quote: "#f2d47e",
    em: "#cbc1a6",
    warm: "#e8c56a",
    stripe: "#1c1a15"
  }),
  artdecoNavy: P("Art Deco: Midnight Navy", {
    bg: "#08101f",
    surface: "#0f1a30",
    gold: "#d8b562",
    accent2: "#c9d3e6",
    text: "#eee9dc",
    muted: "#a3a9b8",
    bubbleChar: "#0d172b",
    bubbleUser: "#111a2a",
    quote: "#f0d389",
    em: "#c4cad8",
    warm: "#e6c06a",
    stripe: "#16223a"
  }),
  // 3.10: palettes for any style
  photon: P("Photon (navy, red and gold)", {
    bg: "#0a0f24",
    surface: "#121a3a",
    gold: "#f5c542",
    accent2: "#e2465c",
    text: "#e8ecf7",
    muted: "#9ca8ca",
    bubbleChar: "#111936",
    bubbleUser: "#24152e",
    quote: "#ffd76a",
    em: "#b5bfdb",
    warm: "#ff6b4a",
    stripe: "#3a1424"
  }),
  nebula: P("Nebula (deep space)", {
    bg: "#070818",
    surface: "#12122c",
    gold: "#ff7ab6",
    accent2: "#ff9a4a",
    text: "#ece8f6",
    muted: "#a6a1c4",
    bubbleChar: "#111230",
    bubbleUser: "#1d1236",
    quote: "#ffb36b",
    em: "#bcb6da",
    warm: "#ff9a4a",
    stripe: "#2a1240"
  }),
  spaceTime: P("Space Time (cute space)", {
    bg: "#24225a",
    surface: "#2e2b6e",
    gold: "#ffcf3f",
    accent2: "#5bc6f2",
    text: "#f2f1ff",
    muted: "#b6b3e2",
    bubbleChar: "#2b2867",
    bubbleUser: "#353283",
    quote: "#86d9ff",
    em: "#c8c5ee",
    warm: "#f07a52",
    stripe: "#3b3790"
  }),
  woods: P("Fantasy Woods", {
    bg: "#0b120d",
    surface: "#142019",
    gold: "#c9a85a",
    accent2: "#7fc28a",
    text: "#dfe8dc",
    muted: "#94a894",
    bubbleChar: "#122019",
    bubbleUser: "#1b2618",
    quote: "#b8e08f",
    em: "#aabaa7",
    warm: "#e0a050",
    stripe: "#1d3322",
    parch: "#e4dcc4",
    ink: "#1f2a1c",
    inkQuote: "#2f5a24",
    inkEm: "#5a4a24",
    rule: "#8a7a3a",
    waxChar: "#2f5a24",
    waxUser: "#6b3a1c"
  }),
  grimoire: P("Grimoire (dark leather)", {
    bg: "#0b0807",
    stripe: "#2b1710",
    stripeA: 0.72,
    gold: "#c8923a",
    accent2: "#c56a48",
    text: "#e8dcc8",
    parch: "#e6d3ad",
    ink: "#2a1b12",
    inkQuote: "#6e1f14",
    inkEm: "#4a3a1a",
    rule: "#8a5a24",
    waxChar: "#5a1a12",
    waxUser: "#2e3a5a"
  }),
  library: P("Asgard Library", {
    bg: "#0d0a07",
    stripe: "#2a1d0e",
    stripeA: 0.7,
    gold: "#e0b252",
    accent2: "#8db2de",
    text: "#ece2cf",
    parch: "#efe2c2",
    ink: "#2a2014",
    inkQuote: "#24456e",
    inkEm: "#5e4520",
    rule: "#a88334",
    waxChar: "#6b4a12",
    waxUser: "#24456e"
  })
};
for (const [id, group, name] of [
  ["emerald", "Gilded", "Gilded: Emerald"],
  ["gilded", "Gilded", "Gilded: Crimson"],
  ["frost", "Gilded", "Gilded: Azure"],
  ["moonlit", "Moonlit", "Moonlit"],
  ["tavern", "Tavern", "Tavern: Rose"],
  ["halcyon", "Holographic", "Holographic: Arc Blue"],
  ["halcyonIce", "Holographic", "Holographic: Ice Cyan"],
  ["halcyonGraphite", "Holographic", "Holographic: Graphite"],
  ["glass", "Glass", "Glass: Clear"],
  ["glassRose", "Glass", "Glass: Rose Quartz"],
  ["glassSmoke", "Glass", "Glass: Smoke"],
  ["ink", "Ink", "Ink: Paper"],
  ["inkSepia", "Ink", "Ink: Sepia"],
  ["inkNight", "Ink", "Ink: Night"],
  ["tva", "Control Panel", "Control Panel: Orange"],
  ["amber", "Amber Terminal", "Amber Terminal"],
  ["mystic", "Mystic", "Mystic: Sorcerer Gold"],
  ["quest", "Fantasy Quest", "Fantasy Quest: Night Forest"],
  ["woods", "Fantasy Quest", "Fantasy Quest: Woods"],
  ["cathedral", "Gilded Gothic", "Gilded Gothic: Midnight"],
  ["cathedralCrimson", "Gilded Gothic", "Gilded Gothic: Crimson"],
  ["stream", "Neon Stream", "Neon Stream: Cyan"],
  ["streamToxic", "Neon Stream", "Neon Stream: Toxic"],
  ["streamCrimson", "Neon Stream", "Neon Stream: Crimson"],
  ["arcade", "Pixel", "Pixel: Night Sky"],
  ["arcadeDungeon", "Pixel", "Pixel: Dungeon"],
  ["artdeco", "Art Deco", "Art Deco: Onyx and Gold"],
  ["artdecoNavy", "Art Deco", "Art Deco: Midnight Navy"],
  ["tome", "Library", "Library: Indigo and Gold"],
  ["photon", "Extras", "Extras: Photon"],
  ["nebula", "Extras", "Extras: Nebula"],
  ["spaceTime", "Extras", "Extras: Space Time"],
  ["grimoire", "Extras", "Extras: Dark Leather"],
  ["library", "Extras", "Extras: Asgard Library"]
]) Object.assign(BUILTIN_PALETTES[id], { group, name });
for (const [id, v] of Object.entries(PORT_PALETTES)) BUILTIN_PALETTES[id] ??= P(v.label, v.colors, v.family);
var PAL_GROUPS = {
  Gilded: "Gold leaf",
  Moonlit: "Soft night",
  Tavern: "Charcoal",
  Holographic: "Cool tech",
  Glass: "Frosted",
  Ink: "Ink and paper",
  "Control Panel": "Console",
  "Amber Terminal": "Screen glow",
  Mystic: "Deep jewel",
  "Fantasy Quest": "Storybook",
  Library: "Bookish",
  "Gilded Gothic": "Gothic",
  "Neon Stream": "Neon",
  "Art Deco": "Deco",
  Comic: "Bright print",
  Cyberdeck: "Neon terminal",
  Aphelion: "Deep space",
  Grimoire: "Pigments",
  Thornfield: "Wine and gilt",
  Mosaic: "Gemstones",
  Journal: "Notebook ink",
  Typewriter: "Typed page"
};
var PAL_NAMES = { moonlit: "Grey and gold", thornfield: "Wine and gilt", typewriter: "Typed page", amber: "Amber", library: "Old Library" };
for (const [id, v] of Object.entries(BUILTIN_PALETTES)) {
  const g = PAL_GROUPS[v.group];
  if (!g && !PAL_NAMES[id]) continue;
  const tail = PAL_NAMES[id] || String(v.name).replace(/^[^:]*:\s*/, "");
  v.group = g || v.group;
  v.name = tail === v.group ? tail : `${v.group}: ${tail}`;
}
var FONT_CSS = {
  book: "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Lora:ital,wght@0,400;0,500;1,400;1,500&display=swap",
  noto: "https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Serif:ital,wght@0,400;1,400&display=swap",
  inter: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
  readout: "https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:ital,wght@0,400;0,500;0,600;1,400;1,500&family=JetBrains+Mono:wght@400;500&display=swap",
  manuscript: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  editorial: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Source+Sans+3:wght@400;500;600&display=swap",
  typewriter: "https://fonts.googleapis.com/css2?family=Special+Elite&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap",
  storybook: "https://fonts.googleapis.com/css2?family=Alegreya+SC:wght@500;700&family=Alegreya:ital,wght@0,400;0,500;1,400&family=Alegreya+Sans:wght@400;500&display=swap",
  gothic: "https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&family=Crimson+Pro:ital,wght@0,400;0,500;1,400&display=swap",
  starship: "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;600;700&family=Exo+2:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  grotesk: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  journal: "https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Kalam:wght@400;700&family=Nunito:wght@400;600&display=swap",
  rounded: "https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,600;0,700;1,400&display=swap",
  soft: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Figtree:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  // 3.10
  bureau: "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  terminal: "https://fonts.googleapis.com/css2?family=VT323&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap",
  arcane: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  // 3.59
  cathedral: "https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Cinzel:wght@500;600&family=Crimson+Pro:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  stream: "https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@0,500;0,600;0,700;1,500&family=Exo+2:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  arcade: "https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Pixelify+Sans:wght@400;500;600;700&display=swap",
  artdeco: "https://fonts.googleapis.com/css2?family=Limelight&family=Josefin+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap",
  tome: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap",
  quest: "https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,500;0,600;0,700;1,500&family=Nunito:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
};
var F = (name, fontCss2, headingFont, chatFont, uiFont) => ({ name, builtin: true, fontCss: fontCss2, headingFont, chatFont, uiFont });
var BUILTIN_FONT_SETS = {
  book: F("Book: Cinzel and Lora", FONT_CSS.book, '"Cinzel", "Trajan Pro", Georgia, serif', '"Lora", Georgia, serif', ""),
  noto: F("Noto", FONT_CSS.noto, '"Noto Sans", system-ui, sans-serif', '"Noto Sans", system-ui, sans-serif', '"Noto Sans", system-ui, sans-serif'),
  inter: F("Inter", FONT_CSS.inter, '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif'),
  readout: F("Readout: Rajdhani and Inter", FONT_CSS.readout, '"Rajdhani", "Segoe UI", system-ui, sans-serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif'),
  soft: F("Soft: Outfit and Figtree", FONT_CSS.soft, '"Outfit", system-ui, sans-serif', '"Figtree", system-ui, sans-serif', '"Figtree", system-ui, sans-serif'),
  // 3.6: more sets, for any finish
  manuscript: F("Manuscript: Cormorant Garamond and EB Garamond", FONT_CSS.manuscript, '"Cormorant Garamond", Garamond, Georgia, serif', '"EB Garamond", Garamond, Georgia, serif', ""),
  editorial: F("Editorial: Playfair Display and Source Serif", FONT_CSS.editorial, '"Playfair Display", Georgia, serif', '"Source Serif 4", Georgia, serif', '"Source Sans 3", system-ui, sans-serif'),
  typewriter: F("Typewriter: Special Elite and Courier Prime", FONT_CSS.typewriter, '"Special Elite", "Courier New", monospace', '"Courier Prime", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif'),
  storybook: F("Storybook: Alegreya SC and Alegreya", FONT_CSS.storybook, '"Alegreya SC", Georgia, serif', '"Alegreya", Georgia, serif', '"Alegreya Sans", system-ui, sans-serif'),
  gothic: F("Gothic: UnifrakturMaguntia and Crimson Pro", FONT_CSS.gothic, '"UnifrakturMaguntia", "Old English Text MT", serif', '"Crimson Pro", Georgia, serif', ""),
  starship: F("Starship: Orbitron and Exo 2", FONT_CSS.starship, '"Orbitron", "Segoe UI", sans-serif', '"Exo 2", system-ui, sans-serif', '"Exo 2", system-ui, sans-serif'),
  grotesk: F("Grotesk: Space Grotesk and IBM Plex Sans", FONT_CSS.grotesk, '"Space Grotesk", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
  journal: F("Journal: Caveat and Kalam", FONT_CSS.journal, '"Caveat", "Segoe Print", cursive', '"Kalam", "Segoe Print", cursive', '"Nunito", system-ui, sans-serif'),
  rounded: F("Rounded: Nunito", FONT_CSS.rounded, '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif'),
  // 3.10: the new styles' own sets
  bureau: F("Bureau: Space Mono and IBM Plex Sans", FONT_CSS.bureau, '"Space Mono", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
  terminal: F("Terminal: VT323 and IBM Plex Sans", FONT_CSS.terminal, '"VT323", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
  arcane: F("Arcane: Cinzel and EB Garamond", FONT_CSS.arcane, '"Cinzel", "Trajan Pro", Georgia, serif', '"EB Garamond", Garamond, Georgia, serif', ""),
  quest: F("Quest: Spectral and Nunito", FONT_CSS.quest, '"Spectral", Georgia, serif', '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif'),
  // 3.59
  cathedral: F("Cathedral: Cinzel Decorative and Crimson Pro", FONT_CSS.cathedral, '"Cinzel Decorative", "Cinzel", Georgia, serif', '"Crimson Pro", Georgia, serif', '"Cinzel", Georgia, serif'),
  stream: F("Stream: Chakra Petch and Exo 2", FONT_CSS.stream, '"Chakra Petch", "Segoe UI", sans-serif', '"Exo 2", system-ui, sans-serif', '"Chakra Petch", system-ui, sans-serif'),
  arcade: F("Arcade: Press Start 2P and Pixelify Sans", FONT_CSS.arcade, '"Press Start 2P", "Courier New", monospace', '"Pixelify Sans", system-ui, sans-serif', '"Pixelify Sans", system-ui, sans-serif'),
  artdeco: F("Deco: Limelight and Josefin Sans", FONT_CSS.artdeco, '"Limelight", Georgia, serif', '"Josefin Sans", system-ui, sans-serif', '"Josefin Sans", system-ui, sans-serif'),
  tome: F("Library: Cormorant Garamond and Inter", FONT_CSS.tome, '"Cormorant Garamond", Garamond, Georgia, serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif')
};
for (const [id, [name, css2, head, chat, ui2]] of Object.entries(PORT_FONT_SETS)) BUILTIN_FONT_SETS[id] ??= F(name, css2, head, chat, ui2);
var FONT_NAMES = {
  arcane: "Engraved",
  quest: "Fantasy",
  cathedral: "Gothic capitals",
  stream: "Techno",
  arcade: "Pixel",
  tome: "Elegant serif",
  comic: "Comic lettering",
  cyberdeck: "Techno mono",
  aphelion: "Wide sci-fi",
  grimoire: "Spellbook",
  thornfield: "Swash capitals",
  mosaic: "Medieval",
  reverie: "Gentle serif",
  catppuccin: "Friendly rounded"
};
for (const [id, word] of Object.entries(FONT_NAMES)) if (BUILTIN_FONT_SETS[id]) BUILTIN_FONT_SETS[id].name = String(BUILTIN_FONT_SETS[id].name).replace(/^[^:]*:/, word + ":");
var FONT_SET_KEYS = ["fontCss", "headingFont", "chatFont", "uiFont"];
var LOOK_FONT_SET = { asgard: "book", moonlit: "noto", tavern: "inter", halcyon: "readout", glass: "soft", ink: "editorial", tva: "bureau", amber: "terminal", mystic: "arcane", quest: "quest", cathedral: "cathedral", stream: "stream", arcade: "arcade", artdeco: "artdeco", tome: "tome", ...Object.fromEntries(PORT_LOOKS.map((id) => [id, id])) };

// src/settings/defaults.js
var MODULE = "yggdrasil";
var VERSION = "3.87.0";
var FONTS = {
  asgard: "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Lora:ital,wght@0,400;0,500;1,400;1,500&display=swap",
  moonlit: "https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Serif:ital,wght@0,400;1,400&display=swap",
  tavern: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
  halcyon: "https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:ital,wght@0,400;0,500;0,600;1,400;1,500&family=JetBrains+Mono:wght@400;500&display=swap",
  glass: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Figtree:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  ink: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Source+Sans+3:wght@400;500;600&display=swap",
  tva: FONT_CSS.bureau,
  amber: FONT_CSS.terminal,
  mystic: FONT_CSS.arcane,
  quest: FONT_CSS.quest,
  cathedral: FONT_CSS.cathedral,
  stream: FONT_CSS.stream,
  arcade: FONT_CSS.arcade,
  artdeco: FONT_CSS.artdeco,
  tome: FONT_CSS.tome
};
var LOOKS = [
  ["asgard", "Parchment", "Torn parchment, wax seals, gilded rules and a regal rail."],
  ["moonlit", "Moonlit", "Soft night glass, quiet greys, amber names and moonlight-blue dialogue."],
  ["tavern", "Tavern", "Charcoal surfaces, a rose accent and rounded bubbles with yours on the right."],
  ["halcyon", "Holographic", "A holographic display: dark glass, a glowing accent edge, readouts, and a live scan while the AI writes."],
  ["glass", "Glass", "Frosted, quiet and roomy: soft glass over a blurred backdrop, clean type and plenty of space. Pairs well with Layout → Panels → Centred."],
  ["ink", "Ink", "Ink on paper: flat sheets, crisp hairline rules and quiet type, no blur or glow. Light or dark."],
  ["tva", "Control Panel", "A 70s time-office console: a black grid screen in a bronze frame on a beige desk, glowing letter-spaced labels."],
  ["amber", "Amber Terminal", "Old amber monitors: each message on its own CRT screen with scanlines, and a blinking cursor while the AI writes."],
  ["mystic", "Mystic", "A faint rune circle turning behind the chat, gold rings round the avatars and rune scene breaks."],
  ["quest", "Fantasy Quest", "Night forest and fireflies, rounded jewel-tone panels and gold avatar rings."],
  // 3.59
  ["cathedral", "Gilded Gothic", "A midnight cathedral: fine gold linework on deep navy, pointed-arch avatars in gilded rings and name plaques."],
  ["stream", "Neon Stream", "A streamer overlay: black glass, cut-corner boxes with a glowing neon line and HUD brackets."],
  ["arcade", "Pixel", "An 8-bit game: chunky stepped boxes, pixel buttons and a night sky with pixel stars."],
  ["artdeco", "Art Deco", "Onyx and gold: stepped Deco corners, a gold sunburst and octagon avatars in a Deco diamond."],
  ["tome", "Library", "The Library and Lorekeeper in the chat: deep indigo, gold and lilac, Cormorant names and portrait cards."],
  // 3.64
  // 3.11: CharredButter's themes, brought in whole
  ...PORT_FINISHES
];
var OWN_LOOKS = ["asgard", "moonlit", "tavern", "halcyon", "glass", "ink", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome"];
var ROW_LOOKS = ["cathedral", "stream", "arcade", "artdeco", "tome"];
var FINISH_AREAS = [
  ["messages", "Messages", "The message cards: their surface, border and glow"],
  ["names", "Names", "The name above a message and its timestamp"],
  ["avatar", "Avatar", "Rings and frames round the pictures, and the side portrait"],
  ["text", "Text colours", "Dialogue, actions and headings inside messages"],
  ["hr", "Scene breaks", "The rule between scenes"],
  ["thinking", "Thinking", "The thinking block"],
  ["composer", "Typing box", "Where you type, and its buttons"],
  ["panels", "Panels", "Settings panels, lists and pop-ups"],
  ["chrome", "Page, rail and menus", "The top bar or rail, menus, selection colour and the page itself"]
];
var GLASS_SEES = [["look", "Theme default"], ["solid", "Solid"], ["light", "A little see-through"], ["glassy", "Glassy"], ["clear", "Very glassy"]];
var GLASS_BLURS = [["look", "Theme default"], ["none", "None (fastest)"], ["light", "Light"], ["medium", "Medium"], ["strong", "Strong"], ["heavy", "Heavy"]];
var ROOMY = [["look", "Theme default (on for Glass)"], ["on", "On"], ["off", "Off"]];
var MODERN_LOOKS = ["moonlit", "tavern", "halcyon", "glass", "ink", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome", ...PORT_LOOKS];
var isModern = (look) => MODERN_LOOKS.includes(look);
var COLOR_FIELDS = [
  ["bg", "Fallback behind everything"],
  ["stripe", "Avatar stripe"],
  ["gold", "Gold / main accent"],
  ["accent2", "Second accent"],
  ["text", "Text on dark areas"],
  ["hint", "Helper text"],
  ["parch", "Parchment"],
  ["ink", "Ink"],
  ["inkQuote", "Ink: quotes and names"],
  ["inkEm", "Ink: italics"],
  ["rule", "Gilded rules"],
  ["waxChar", "Character seal colour"],
  ["waxUser", "Your seal colour"]
];
var MODERN_COLOR_FIELDS = [
  ["bg", "Background"],
  ["surface", "Panels and bars"],
  ["gold", "Accent"],
  ["text", "Interface text"],
  ["muted", "Muted text"],
  ["bubbleChar", "Character messages"],
  ["bubbleUser", "Your messages"],
  ["quote", 'Dialogue ("quotes")'],
  ["em", "Italics (*asterisks*)"]
];
var HALCYON_COLOR_FIELDS = [...MODERN_COLOR_FIELDS, ["warm", "Warm accent"]];
var WARM_LOOKS = ["halcyon", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome", ...PORT_LOOKS];
var PAPER_LOOKS = ["typewriter", "grimoire", "thornfield"];
var withPaper = (list2) => [list2[0], ["paper", "Paper"], ...list2.slice(1)];
var OPTIONAL_COLOR_FIELDS = [["head", "Headings"], ["chatText", "Chat text"], ["userText", "Your text"], ["userQuote", "Your dialogue"], ["userEm", "Your italics"], ["userEdge", "Your messages' border"]];
var baseFieldsFor = (look) => PAPER_LOOKS.includes(look) ? withPaper(HALCYON_COLOR_FIELDS) : WARM_LOOKS.includes(look) ? HALCYON_COLOR_FIELDS : isModern(look) ? MODERN_COLOR_FIELDS : COLOR_FIELDS;
var colorFieldsFor = (look) => [...baseFieldsFor(look), ...OPTIONAL_COLOR_FIELDS];
var AUTO_COLOR_KEYS = ["hint", "paper", "head", "chatText", "userText", "userQuote", "userEm", "userEdge"];
var COLOR_GROUPS = {
  page: ["bg", "paper", "surface", "stripe"],
  accents: ["gold", "accent2", "warm"],
  messages: ["bubbleChar", "bubbleUser", "userEdge", "parch"],
  seals: ["waxChar", "waxUser"],
  // 3.75: All colours lists them too
  text: ["head", "chatText", "userText", "text", "muted", "hint", "ink"],
  inmsg: ["quote", "em", "inkQuote", "inkEm", "rule", "userQuote", "userEm"],
  // 3.34: the Customize window puts each text colour beside its other settings
  msgtext: ["chatText", "userText", "ink"],
  uitext: ["head", "text", "muted", "hint"],
  dialogue: ["quote", "userQuote", "inkQuote"],
  actions: ["em", "userEm", "inkEm"],
  deco: ["rule"]
};
var PROSE_EM_LOOKS = ["typewriter"];
var SEAL_COLOR_KEYS = ["waxChar", "waxUser"];
var SEAL_POSITIONS = [
  ["left", "Bottom left"],
  ["right", "Bottom right"],
  ["center", "Bottom centre"],
  ["split", "Split: character left, you right"],
  ["splitR", "Split: character right, you left"]
];
var NAME_DEFAULTS = { on: false, font: "", size: 1.2, weight: "700", italic: false, case: "none", spacing: 0.05, charColor: "", userColor: "" };
var NAME_WEIGHTS = [["400", "Regular"], ["500", "Medium"], ["600", "Semibold"], ["700", "Bold"], ["800", "Extra bold"]];
var FONT_DEFAULTS = {
  headSize: "",
  headWeight: "",
  headCase: "",
  headSpacing: 0,
  headStyle: "",
  chatSize: "",
  chatWeight: "",
  chatCase: "",
  chatSpacing: 0,
  chatStyle: "",
  uiSize: "",
  uiWeight: "",
  uiCase: "",
  uiSpacing: 0,
  uiStyle: ""
};
var FONT_WEIGHTS = [["", "Theme default"], ["300", "Light"], ["400", "Regular"], ["500", "Medium"], ["600", "Semibold"], ["700", "Bold"], ["800", "Extra bold"], ["900", "Black"]];
var FONT_CASES = [["", "Theme default"], ["none", "As written"], ["uppercase", "UPPERCASE"], ["small-caps", "Small caps"], ["capitalize", "Capitalised"]];
var FONT_STYLES = [["", "Theme default"], ["normal", "Upright"], ["italic", "Italic"]];
var NAME_CASES = [["none", "As written"], ["uppercase", "UPPERCASE"], ["small-caps", "Small caps"], ["capitalize", "Capitalised"]];
var BREAK_DEFAULTS = { style: "look", line: "solid", fade: false, orn: "none", glyph: "✦", color: "", width: 60, space: 1.4, thick: 1, size: 1, dWidth: 0, dSpace: 0, dColor: "", align: "center" };
var BREAK_LINES = [["none", "None"], ["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["steps", "Deco steps"], ["ticks", "HUD ticks"], ["taper", "Tapered"]];
var BREAK_LENGTHS = [["0", "Own"], ["100", "Full"], ["75", "¾"], ["50", "Half"], ["25", "¼"]];
var BREAK_ORNS = [["none", "None"], ["one", "One in the middle"], ["three", "Three in a row"], ["dots", "With dots either side"]];
var BREAK_STYLES = [
  ["look", "Theme default"],
  ["line", "Single line"],
  ["double", "Double line"],
  ["fade", "Line that fades at the ends"],
  ["ornament", "Line with an ornament"],
  ["glyphs", "Three ornaments, no line"],
  ["space", "Blank space only"],
  // 3.12: the brought-in styles' own breaks, for any theme (css/pieces/hr/<id>.css)
  ["comic", "Dotted rule"],
  ["cyberdeck", "Circuit trace"],
  ["aphelion", "Orbit"],
  ["grimoire", "Moon phases"],
  ["thornfield", "Rose on a stem"],
  ["mosaic", "Quatrefoil"],
  ["journal", "Pen squiggle"],
  ["typewriter", "Typed #"]
];
var BREAK_GLYPHS = ["✦", "◆", "❖", "❦", "❧", "⚜", "✠", "☽", "★", "⁂", "•", "~"];
var SPEECH_DEFAULTS = {
  on: false,
  qColor: "",
  qBold: false,
  qItalic: false,
  qMark: "none",
  aColor: "",
  aItalic: true,
  aDim: false,
  tSource: "none",
  tColor: "",
  tItalic: true,
  tMark: "none"
};
var SPEECH_MARKS = [["none", "Plain"], ["tint", "Soft highlight"], ["underline", "Underline"]];
var THOUGHT_SOURCES = [
  ["none", "Not used"],
  ["code", "`Backticks`"],
  ["strong", "**Bold**"],
  ["del", "~~Strikethrough~~"]
];
var THOUGHT_MARKS = [["none", "Plain"], ["tint", "Soft highlight"], ["pill", "Rounded pill"]];
var IF_COMPOSERS = [["look", "Theme default"], ["plain", "Plain bar"], ["card", "Card"], ["pill", "Rounded pill"], ["float", "Floating glass over the chat"], ["index", "Index card"], ["sheet", "Typing sheet"], ["terminal", "Terminal line"], ["inked", "Inked box"]];
var IF_PANELS = [["look", "Theme default"], ["solid", "Solid"], ["glass", "Frosted glass"], ["paper", "Paper"], ["terminal", "Terminal screen"], ["inked", "Inked, with a hard shadow"]];
var IF_CORNERS = [["look", "Theme default"], ["square", "Square"], ["soft", "Slightly rounded"], ["round", "Rounded"]];
var IF_HEADERS = [["look", "Theme default"], ["plain", "Plain"], ["rule", "With a rule under them"], ["caps", "Small capitals"], ["display", "In the heading font and warm colour"], ["terminal", "Terminal: // CAPS"]];
var IF_POPUPS = [["follow", "Like the panels"], ["look", "Theme default"]];
var IF_LISTS = [["look", "Theme default"], ["cards", "Cards"], ["lines", "Rows with a line between"], ["compact", "Compact: small pictures, no descriptions"]];
var IF_SELECT = [["look", "Theme default"], ["accent", "Accent"], ["ink", "Inverted ink"], ["highlighter", "Highlighter yellow"]];
var IF_FOCUS = [["look", "Theme default"], ["ring", "Accent ring"], ["glow", "Soft glow"], ["dashed", "Dashed outline"]];
var ICON_SETS = [["fa", "Font Awesome (or a brought-in style's own icons)"], ["lucide", "Lucide: clean outlines"], ["tabler", "Tabler: rounder outlines"], ["phosphor", "Phosphor: light and even"], ["phosphor-bold", "Phosphor Bold: heavier outlines"], ["phosphor-duotone", "Phosphor Duotone: two tones"], ["phosphor-fill", "Phosphor Fill: solid shapes"]];
var ICON_AREAS = [["top", "Top bar and menu"], ["mes", "Message buttons"], ["comp", "Message box"], ["pan", "Panels, dialogs and notices"]];
var ICON_DEFAULTS = { set: "fa", size: 1, top: true, mes: true, comp: true, pan: true, swaps: [], rail: {}, railFollow: true };
var CORNER_DEFAULT = { mode: "look", tl: 12, tr: 12, br: 12, bl: 12, link: true, cut: false };
var IFACE_DEFAULTS = { composer: "look", panels: "look", corners: "look", headers: "look", popups: "follow", lists: "look", select: "look", focus: "look", icons: "look" };
var CHAT_DEFAULTS = {
  // the message
  style: "look",
  // card, bubble, flat, vn, chatapp, log
  avPlace: "look",
  // 3.33: the avatar inside the message box, outside it, or as the style has it
  avInGap: 14,
  // 3.85.3: inside the box: the space between the picture and the text (px)
  avFocusY: "own",
  avFocusX: "center",
  avZoom: 100,
  // 3.53: which part of the picture shows, and how close
  avTilt: 0,
  avTiltAlt: "none",
  // 3.53: the picture at an angle, and which way each message leans
  ptTop: "own",
  // 3.57: a portrait's top: its own, a round arch or a pointed Gothic arch
  userSide: "look",
  // alternate sides: the style's own, 'left' (off) or 'right' (on)
  cornerStyle: "look",
  cornerWhich: "all",
  cornerOther: "square",
  cornerMirror: true,
  // corners: a style, the corners it goes on, the rest
  mesShadow: "look",
  mesBorder: "look",
  mesSurface: "look",
  mesEdge: "look",
  avCorners: "look",
  dropCap: "look",
  indent: "look",
  measure: 0,
  ink: "none",
  ligatures: true,
  mesImg: "look",
  avPx: 0,
  avPxPhone: 0,
  swipes: "look",
  mesButtons: "look",
  mesButtonSize: 1,
  speakers: "look",
  thinking: "auto",
  // 3.11: the thinking block: auto, quiet, box, hidden
  // the avatar
  // 3.7: the avatar no longer follows the style (finish); every part is its own setting
  avatar: "picture",
  // portrait, panel, picture, letter, own, none (3.22.1: Tall card merged into Portrait)
  shape: "circle",
  // picture and letter: circle, rounded, square, tall, angled, hex, diamond, shield
  avRing: "strong",
  // the outline: none, line, strong, ring, hair, edge, shadow
  avRadius: 12,
  // rounded square and tall rectangle
  avGlow: false,
  avGlowColor: "",
  letterColor: "",
  letterBg: "",
  stripe: "off",
  stripeRound: false,
  sticky: true,
  // the stripe behind the avatar; portrait and tall: whether it travels
  stripeEdge: "line",
  // the stripe's edge on the message side: none, line, bar (a thick gold bar)
  avFrame: "none",
  // a frame inset into the picture: none, line, double, ornate
  // 3.86: Panel (Avatar → Kind): the picture on top, fading at its foot into a band with the name, details and buttons
  // 3.86.4: a line between messages, halfway across the gap: none, solid, dashed, dotted, double
  divLine: "none",
  divColor: "line",
  divHex: "",
  divAlpha: 100,
  divThick: 1,
  divLen: 100,
  divAlign: "center",
  divFade: false,
  pnW: 210,
  pnH: 320,
  pnFade: 30,
  pnRadius: 14,
  pnBand: "",
  pnArt: true,
  pnBtns: "panel",
  pnUser: "panel",
  rippleW: 160,
  rippleMW: 90,
  rippleHideUser: false,
  portraitArt: false,
  portraitW: 175,
  // 3.22.1: the full-size art in the portrait, and its width (per theme)
  noAvatarBorder: false,
  // the banner (a picture inside the message)
  art: "none",
  // top, echo (fade), whisper (wide), watermark
  artHideUser: false,
  artHideMobile: false,
  bannerH: 120,
  bannerAlign: "top",
  markOpacity: 14,
  echoW: 30,
  echoH: 300,
  echoMW: 35,
  echoMH: 220,
  whisperW: 50,
  whisperAlign: "center",
  fullArt: false,
  // full-size pictures instead of thumbnails
  vnHeight: 40,
  vnFade: true,
  // SillyTavern's own Visual Novel Mode (no longer in the panel)
  // text and details
  letter: 0,
  paraTop: 0,
  paraBottom: 0.7,
  justify: false,
  userNameSize: 0,
  details: false,
  detailsDur: 0.4,
  ctxStyle: "look",
  ctxColor: "",
  ctxThick: 2,
  stickyPic: false
  // 3.30: picture and letter avatars travel down long messages too
  // (3.30: the favourite mark and the icon set are interface settings, ui.favSymbol / ui.icons; the
  // per-theme copies that were left over from 3.0 and 3.15 are deleted when settings load)
};
var META_DEFAULTS = {
  place: "look",
  num: true,
  time: false,
  gen: true,
  tok: true,
  arrange: "inline",
  shape: "plain",
  sep: "dot",
  icons: false,
  fill: "none",
  fillHex: "",
  border: "none",
  borderHex: "",
  pad: 0,
  size: 0.8,
  color: "",
  font: "ui",
  align: "right",
  numFmt: "hash",
  timeFmt: "st",
  tokFmt: "t"
};
var META_PLACES = [["look", "Theme default"], ["avatar", "Under the picture"], ["name", "On the name line"], ["under", "Under the name"], ["footer", "Along the bottom of the message"], ["fade", "On the portrait card's picture"]];
var AV_FOCUS_Y = [["own", "Style's own"], ["top", "Top"], ["upper", "Upper"], ["center", "Centre"], ["lower", "Lower"], ["bottom", "Bottom"]];
var AV_FOCUS_X = [["left", "Left"], ["center", "Centre"], ["right", "Right"]];
var PT_TOPS = [["own", "Style's own"], ["arch", "Round arch"], ["gothic", "Gothic arch"]];
var AV_TILT_ALTS = [["none", "Same"], ["speaker", "Yours"], ["alternate", "Alternating"]];
var META_ARRANGES = [["inline", "In a row"], ["stack", "Stacked"], ["list", "Labelled list"]];
var META_SHAPES = [["plain", "Plain"], ["pill", "Pills"], ["box", "Boxes"], ["bar", "Bar"], ["group", "One pill"]];
var META_SEPS = [["dot", "·"], ["bar", "|"], ["slash", "/"], ["none", "None"]];
var META_FILLS = [["none", "None"], ["tint", "Tint"], ["surface", "Surface"], ["custom", "Your own"]];
var META_BORDERS = [["none", "None"], ["line", "Line"], ["accent", "Accent"], ["custom", "Your own"]];
var OLD_META_LOOKS = { plain: {}, chips: { shape: "pill", fill: "tint", border: "line" }, strip: { shape: "bar", border: "line" }, icons: { icons: true, sep: "none" } };
function migrateMeta(p) {
  const m = p.meta ??= {};
  if (m.v !== 2) {
    Object.assign(m, OLD_META_LOOKS[m.look] || {});
    delete m.look;
    if (!m.place || m.place === "look") m.time = false;
    m.v = 2;
  }
  if (!m.arrange || m.arrange === "auto") m.arrange = m.place === "avatar" ? "stack" : "inline";
  p.meta = { ...META_DEFAULTS, ...m };
  return p;
}
var META_FONTS = [["ui", "Interface font"], ["chat", "Chat font"], ["head", "Heading font"], ["mono", "Monospace"]];
var META_ALIGNS = [["right", "Right"], ["left", "Left"], ["speaker", "The speaker's side"]];
var META_NUM_FMTS = [["hash", "#12"], ["plain", "12"], ["no", "No. 12"], ["word", "Message 12"]];
var META_TIME_FMTS = [["st", "As SillyTavern shows it"], ["time", "Time only (9:41 PM)"], ["short", "Date and time (Nov 14, 9:41 PM)"], ["relative", "How long ago (2 hours ago)"]];
var META_TOK_FMTS = [["t", "312t"], ["tk", "312 tk"], ["word", "312 tokens"]];
var USER_SIDES = [["look", "Theme default"], ["left", "Off: everyone on the left"], ["right", "On: yours on the right"]];
var CHAT_STYLES = [
  ["look", "Theme default"],
  ["card", "Card: a full-width box"],
  ["bubble", "Bubble: only as wide as the text"],
  ["flat", "Flat: no box, a line between messages"],
  ["vn", "Visual novel: a dialogue box with a name plate"],
  ["chatapp", "Chat app: one bubble per paragraph"],
  ["log", "Log: full-width rows, names in a side column"]
];
var CORNER_SHAPES = [["square", "Square"], ["soft", "Slightly rounded"], ["round", "Rounded"], ["pill", "Very rounded"], ["angled", "Angled, cut"]];
var DROP_CAPS = [["look", "Theme default"], ["none", "None"], ["opening", "The story's first letter"], ["every", "Every reply from the character"]];
var INDENTS = [["look", "Theme default"], ["none", "None: space between paragraphs"], ["first", "Indent every paragraph after the first"], ["all", "Indent every paragraph"]];
var INKS = [["none", "Plain"], ["ribbon", "Uneven ribbon ink"], ["gilt", "Gold-leaf bold and headings"], ["soft", "Soft bleed into the paper"]];
var MES_IMAGES = [["look", "Theme default"], ["plain", "Plain"], ["candle", "Candlelit"], ["print", "Greyscale print"], ["taped", "Taped photo"], ["inked", "Inked panel"], ["leaded", "Leaded frame"], ["polaroid", "Polaroid"]];
var SWIPE_STYLES = [["look", "Theme default"], ["compact", "Compact: small arrows and count"], ["faint", "Faint until you point at the message"], ["hover", "Only when you point at the message (always shown on touch screens)"], ["nocount", "Arrows only, no count"]];
var MES_BUTTONS = [["look", "Theme default"], ["always", "Always shown"], ["faint", "Faint until you point at the message"], ["hover", "Only when you point at the message (always shown on touch screens)"]];
var SPEAKER_MARKS = [["look", "Theme default"], ["none", "Nothing extra"], ["rail", "A rail on the speaker's side: accent for characters, warm for you"], ["tint", "Your messages tinted with the accent"], ["quiet", "Your messages a little quieter"]];
var MES_EDGES = [["look", "Theme default"], ["none", "Clean"], ["parch", "Torn top and bottom"], ["torn", "Torn along the foot"], ["ragged", "Torn off a pad, top and foot"], ["punched", "Punched holes down the side"]];
var MES_CORNERS = [["look", "Theme default"], ...CORNER_SHAPES];
var STRIPES = [["on", "On"], ["off", "Off"]];
var THINK_DEFAULTS = { show: "shown", header: "line", marker: "arrow", font: "message", caps: false, italic: false, soft: false, color: "faint", hex: "", line: "solid", lw: 1, tint: false, size: 0.9, dSize: 0, dFont: "own", dItalic: "own", dHex: "" };
var THINK_PRESETS = {
  quiet: {},
  box: { header: "box", size: 0.92 },
  hidden: { show: "hidden" },
  carbon: { font: "mono", caps: true, color: "carbon", line: "dashed", soft: true },
  orbit: { marker: "ring", italic: true, line: "fade" },
  terminal: { marker: "brackets", font: "mono", caps: true, color: "accent", lw: 2, tint: true, size: 0.82 }
};
var THINK_SHOWS = [["shown", "Above the reply"], ["hidden", "Behind the lightbulb"]];
var THINK_HEADERS = [["line", "One faint line"], ["box", "A box"]];
var THINK_MARKERS = [["arrow", "Arrow"], ["ring", "Turning ring"], ["brackets", "[+] and [-]"], ["none", "Nothing"]];
var THINK_FONTS = [["message", "As the message"], ["mono", "Typewriter (mono)"]];
var THINK_COLORS = [["faint", "Faint"], ["accent", "Accent"], ["carbon", "Carbon blue"], ["custom", "Your own"]];
var THINK_LINES = [["solid", "Solid"], ["dashed", "Dashed"], ["fade", "Fading"], ["none", "None"]];
var THINKING_STYLES = [
  ["auto", "Theme default: Quiet (the brought-in styles keep their own)"],
  ["quiet", "Quiet: one faint line that opens to quiet text"],
  ["box", "Box: a box matched to the style"],
  ["hidden", "Hidden: shown with the lightbulb in the message's buttons"],
  ["carbon", "Carbon copy: typed in faint blue, as on a carbon"],
  ["orbit", "Orbit: a small turning ring, the thoughts set in italic"],
  ["terminal", "Terminal: [+] THINKING, opening to a monospace log"]
];
var STRIPE_EDGES = [["none", "None"], ["line", "A thin line"], ["bar", "A thick gold bar"]];
var BG_SCENES = SCENES;
var WALL_FX = [["none", "None"], ["tint", "Tint in the accent"], ["dim", "Dim"], ["fade", "Fade into the page colour"], ["vignette", "Darker at the edges"], ["blur", "Blur"], ["grey", "Greyscale"], ["sepia", "Sepia"], ["duotone", "Duotone in the accent"], ["halftone", "Halftone screen"], ["glass", "Stained glass"]];
var AMBIENTS = [["look", "The scene's own"], ["none", "None"], ["fireflies", "Fireflies"], ["dust", "Gold dust"], ["stars", "Twinkling stars"], ["runes", "Turning rune circle"], ["sparkles", "Sparkles"], ["glitch", "Glitch bursts"], ["snow", "Snow"], ["embers", "Rising embers"], ["rain", "Rain"]];
var BG_PATTERNS = [["look", "Theme default"], ["none", "None"], ["dots", "Dot grid"], ["grid", "Square grid"], ["lines", "Diagonal lines"]];
var MES_SHADOWS = [
  ["look", "Theme default"],
  ["none", "None"],
  ["soft", "Soft"],
  ["strong", "Strong"],
  ["glow", "Accent glow"],
  // 3.13: the brought-in styles' kinds of depth, for any style
  ["hard", "Hard offset, inked"],
  ["neon", "Neon glow"],
  ["candle", "Warm candle glow"],
  ["sheen", "Satin sheen"],
  ["lifted", "Lifted paper"],
  ["cabochon", "Poured glass"]
];
var MES_BORDERS = [
  ["look", "Theme default"],
  ["none", "None"],
  ["thin", "Thin line"],
  ["accent", "Accent line"],
  ["edge", "Accent edge on the avatar's side"],
  // 3.13
  ["inked", "Inked line"],
  ["neon", "Neon line"],
  ["double", "Double gold rule"],
  ["lead", "Lead came"],
  ["brackets", "Corner brackets"],
  ["dashed", "Dashed line"],
  ["tape", "Taped corners"],
  ["vine", "Gold vine margins"],
  ["briar", "Briar stems"]
];
var MES_SURFACES = [
  ["look", "Theme default"],
  ["solid", "Plain: just the colour"],
  ["glass", "Frosted glass"],
  ["parchment", "Parchment grain"],
  ["vellum", "Vellum with a soft edge"],
  ["ruled", "Ruled paper"],
  ["typed", "Typing paper"],
  ["satin", "Satin"],
  ["damask", "Flocked damask"],
  ["halftone", "Halftone dots"],
  ["scanlines", "Scanlines"]
];
var AVATAR_SHAPES = [
  ["own", "The frame's own (with a style's frame)"],
  ["circle", "Circle"],
  ["rounded", "Rounded square"],
  ["square", "Square"],
  ["tall", "Tall rectangle"],
  ["arch", "Arch"],
  ["blob", "Blob"],
  ["angled", "Angled corner"],
  ["hex", "Hexagon"],
  ["octagon", "Octagon"],
  ["pentagon", "Pentagon"],
  ["diamond", "Diamond"],
  ["tilted", "Tilted square"],
  ["shield", "Shield"],
  ["star", "Star"],
  ["gothic", "Gothic arch"]
];
var ART_STYLES = [
  ["none", "None"],
  ["top", "Top banner: a strip across the top of the message"],
  ["echo", "Fade: the portrait fades in from the side"],
  ["whisper", "Wide: a wide picture across the message"],
  ["watermark", "Watermark: a faint picture behind the text"]
];
var ALIGNS = [["top", "Top"], ["center", "Centre"], ["bottom", "Bottom"]];
var CTX_STYLES = [["look", "SillyTavern's own"], ["solid", "Solid line"], ["dashed", "Dashed line"], ["dotted", "Dotted line"], ["double", "Double line"], ["none", "Hidden"]];
var GLASS_DEFAULTS = {
  bgBlur: 0,
  bgOpacity: 100,
  chatBg: "",
  chatBlur: 0,
  chatBlurMobile: 0,
  pattern: "look",
  scene: "look",
  wall: "none",
  wallStrength: 60,
  ambient: "look",
  ambientStrength: 100,
  // 3.16: step 5
  railColor: "",
  railClear: false,
  iconColor: "",
  square: false,
  chatFade: false,
  see: "look",
  blur: "look",
  roomy: "look"
  // 3.31: glass and roomy lists for any style
};
var PHONE_DEFAULTS = {
  hideScroll: true,
  inputRow: false,
  inlineMeta: false,
  fullPanels: true,
  slimBars: false,
  kbHide: false,
  scrollHide: false,
  dockMenu: true,
  // 3.62: room for the chat
  padMobile: false,
  padDesktop: false,
  qrRows: 2,
  qrBelow: false,
  hotswapScroll: false,
  // 3.23: lighter drawing on phones: flat messages (no shadows or glows), plain message-button glyphs
  // (no icon-set masks), and a plain backdrop (no scene decorations or moving effects). Blur: phoneMotion.noBlur.
  liteShadow: true,
  liteIcons: true,
  liteScene: true
};
var QR_ROWS = [["1", "One row"], ["2", "Two rows"], ["3", "Three rows"]];
var TRACKER_COLOURS = {
  top: [["Accent", "Labels, icons and edges"], ["Ink", "Text"], ["Fill", "Background"], ["Line", "Borders and rules"], ["Label", "The Time, Location… labels"]],
  fold: [["Accent", "Arrows and edges"], ["Ink", "Text"], ["Fill", "Background"], ["Line", "Borders and rules"], ["Label", "The button's words"]],
  cards: [["Accent", "Edges and rules"], ["Ink", "Text"], ["Fill", "Card background"], ["Line", "Borders and rules"], ["Label", "Grooming, Outfit… labels"], ["Name", "Character names"]]
};
var colourKeys = Object.fromEntries(Object.entries(TRACKER_COLOURS).flatMap(([part, list2]) => list2.map(([k]) => [part + k, ""])));
var TRACKER_DEFAULTS = {
  v: 2,
  style: "chips",
  top: "chips",
  fold: "chips",
  cards: "chips",
  size: 86,
  accent: "",
  labels: false,
  icons: true,
  present: true,
  npcs: true,
  foldWords: "",
  foldOpen: false,
  cardMin: 230,
  ...colourKeys,
  // the <hr> after the tracker
  hr: "hide",
  hrGlyph: "✦",
  hrColor: "",
  hrWidth: 100,
  hrSpace: 0.6,
  hrThick: 1,
  hrSize: 1
};
var SPEAKER_DEFAULTS = { on: false, name: true, edge: true, user: false, groupOnly: false };
var SEAL_DEFAULTS = { show: true, position: "left", size: 48, charIcon: "crown", userIcon: "star", charLetter: "", userLetter: "", charFa: "dragon", userFa: "feather-pointed" };
var OLD_GOLDS = { "#e3a93c": "#e09a2b", "#e8ae3e": "#e39a2a", "#e6b247": "#e0a031" };
var URL_FIELDS = [
  ["bg", "Background image URL", "https://… (shown behind the whole chat)"],
  ["fontCss", "Font stylesheet URL", "e.g. a Google Fonts css2?family=… link"],
  ["headingFont", "Heading font family", 'e.g. "Cinzel", serif'],
  ["chatFont", "Chat font family", 'e.g. "Lora", serif'],
  ["uiFont", "Interface font family", 'e.g. "Inter", sans-serif'],
  ["crest", "Rail crest image URL", "replaces the horned crown"],
  ["sealChar", "Character wax-seal image URL", "replaces the generated seal"],
  ["sealUser", "Your wax-seal image URL", "replaces the generated seal"],
  ["paper", "Paper texture image URL", "replaces the generated grain"]
];
var LOOK_FONTS = {
  asgard: { fontCss: FONTS.asgard, headingFont: '"Cinzel", "Trajan Pro", Georgia, serif', chatFont: '"Lora", Georgia, serif', uiFont: "" },
  moonlit: { fontCss: FONTS.moonlit, headingFont: '"Noto Sans", system-ui, sans-serif', chatFont: '"Noto Sans", system-ui, sans-serif', uiFont: '"Noto Sans", system-ui, sans-serif' },
  tavern: { fontCss: FONTS.tavern, headingFont: '"Inter", system-ui, sans-serif', chatFont: '"Inter", system-ui, sans-serif', uiFont: '"Inter", system-ui, sans-serif' },
  halcyon: { fontCss: FONTS.halcyon, headingFont: '"Rajdhani", "Segoe UI", system-ui, sans-serif', chatFont: '"Inter", system-ui, sans-serif', uiFont: '"Inter", system-ui, sans-serif' },
  glass: { fontCss: FONTS.glass, headingFont: '"Outfit", system-ui, sans-serif', chatFont: '"Figtree", system-ui, sans-serif', uiFont: '"Figtree", system-ui, sans-serif' },
  ink: { fontCss: FONTS.ink, headingFont: '"Playfair Display", Georgia, serif', chatFont: '"Source Serif 4", Georgia, serif', uiFont: '"Source Sans 3", system-ui, sans-serif' },
  tva: { fontCss: FONTS.tva, headingFont: '"Space Mono", "Courier New", monospace', chatFont: '"IBM Plex Sans", system-ui, sans-serif', uiFont: '"IBM Plex Sans", system-ui, sans-serif' },
  amber: { fontCss: FONTS.amber, headingFont: '"VT323", "Courier New", monospace', chatFont: '"IBM Plex Sans", system-ui, sans-serif', uiFont: '"IBM Plex Sans", system-ui, sans-serif' },
  mystic: { fontCss: FONTS.mystic, headingFont: '"Cinzel", "Trajan Pro", Georgia, serif', chatFont: '"EB Garamond", Garamond, Georgia, serif', uiFont: "" },
  quest: { fontCss: FONTS.quest, headingFont: '"Spectral", Georgia, serif', chatFont: '"Nunito", system-ui, sans-serif', uiFont: '"Nunito", system-ui, sans-serif' }
};
for (const id of ["cathedral", "stream", "arcade", "artdeco", "tome"]) {
  const f = BUILTIN_FONT_SETS[id];
  LOOK_FONTS[id] = { fontCss: f.fontCss, headingFont: f.headingFont, chatFont: f.chatFont, uiFont: f.uiFont };
}
for (const id of PORT_LOOKS) {
  const f = BUILTIN_FONT_SETS[id];
  if (f) LOOK_FONTS[id] = { fontCss: f.fontCss, headingFont: f.headingFont, chatFont: f.chatFont, uiFont: f.uiFont };
}
function profile(name, colors, extra = {}) {
  const look = extra.look || "asgard";
  return {
    name,
    builtin: true,
    look,
    palette: extra.palette || "",
    fontSet: LOOK_FONT_SET[look] || "book",
    colors: completePalette(colors),
    urls: { bg: "", hideStBg: true, ...LOOK_FONTS[look], crest: "", sealChar: "", sealUser: "", paper: "" },
    ornate: true,
    bars: true,
    decor: { v: 2, fleurons: true },
    torn: true,
    seals: { ...SEAL_DEFAULTS },
    fonts: { ...FONT_DEFAULTS },
    vars: "",
    css: "",
    ...extra
  };
}
var pal = (id) => BUILTIN_PALETTES[id].colors;
var BUILTIN_THEMES = {
  gilded: profile("Gilded", pal("gilded")),
  moonlit: profile("Moonlit", pal("moonlit"), { look: "moonlit", ornate: false, bars: false }),
  tavern: profile("Tavern", pal("tavern"), { look: "tavern", ornate: false, bars: false }),
  halcyon: profile("Holographic", pal("halcyon"), { look: "halcyon", ornate: false, bars: false, fx: true }),
  glass: profile("Glass", pal("glass"), { look: "glass", ornate: false, bars: false }),
  ink: profile("Ink", pal("ink"), { look: "ink", ornate: false, bars: false }),
  // 3.10
  tva: profile("TVA Control Panel", pal("tva"), { look: "tva", ornate: false, bars: false, fx: true }),
  amber: profile("TVA Amber Terminal", pal("amber"), { look: "amber", ornate: false, bars: false, fx: true }),
  mystic: profile("Mystic", pal("mystic"), { look: "mystic", ornate: false, bars: false, fx: true }),
  quest: profile("Fantasy Quest", pal("quest"), { look: "quest", ornate: false, bars: false, fx: true }),
  // 3.59: built from rows (name tabs, corner ornaments, box shapes, frames, button shapes, scene breaks)
  cathedral: profile("Gilded Gothic", pal("cathedral"), {
    look: "cathedral",
    ornate: false,
    bars: false,
    fx: true,
    pieces: { around: "goldring" },
    onbox: { tab: "edge", tabShape: "plaque", tabFill: "surface", tabBorder: "accent", tabInk: "accent", tabSide: "speaker", tabPad: 14, orn: "gothic", ornSize: 24, ornColor: "accent", ornInset: 5, ornAlpha: 85 },
    breaks: { style: "values", line: "taper", fade: false, orn: "dots", glyph: "✠", color: "", width: 70, space: 1.5, thick: 1, size: 1 },
    swc: { aShape: "plaque", aBorder: "accent", aInk: "accent", shape: "plain", ink: "accent", font: "head" },
    ctl: { bShape: "plaque" }
  }),
  stream: profile("Neon Stream", pal("stream"), {
    look: "stream",
    ornate: false,
    bars: false,
    fx: true,
    pieces: { around: "hudring" },
    onbox: {
      tab: "above",
      tabShape: "slant",
      tabFill: "accent",
      tabBorder: "none",
      tabInk: "dark",
      tabSide: "start",
      tabPad: 14,
      orn: "hud",
      ornSize: 20,
      ornColor: "accent",
      ornInset: 6,
      ornAlpha: 90,
      shape: "chamfer",
      shapeDepth: 16,
      shapeLine: "single",
      shapeColor: "accent",
      shapeWidth: 1.5,
      shapeGlow: true
    },
    breaks: { style: "values", line: "ticks", fade: false, orn: "none", glyph: "◆", color: "", width: 80, space: 1.4, thick: 1, size: 1 },
    swc: { layout: "around", side: "right", aShape: "slant", aFill: "tint", aBorder: "accent", aInk: "accent", shape: "slant", fill: "accent", ink: "custom", inkHex: "#04060c", font: "mono", bold: "bold" },
    ctl: { bShape: "slant" }
  }),
  arcade: profile("Pixel", pal("arcade"), {
    look: "arcade",
    ornate: false,
    bars: false,
    fx: true,
    onbox: {
      tab: "above",
      tabShape: "box",
      tabFill: "accent",
      tabBorder: "custom",
      tabBorderHex: "#0a0a1e",
      tabInk: "dark",
      tabSide: "speaker",
      tabPad: 10,
      shape: "pixel",
      shapeDepth: 12,
      shapeLine: "single",
      shapeColor: "text",
      shapeWidth: 3,
      shapeGlow: false
    },
    breaks: { style: "values", line: "dotted", fade: false, orn: "three", glyph: "♥", color: "", width: 60, space: 1.4, thick: 3, size: 1 },
    swc: { aShape: "pixel", aFill: "surface", aInk: "accent", shape: "pixel", fill: "accent", ink: "custom", inkHex: "#13133a", font: "head", size: 9 },
    ctl: { bShape: "pixel" }
  }),
  artdeco: profile("Art Deco", pal("artdeco"), {
    look: "artdeco",
    ornate: false,
    bars: false,
    fx: true,
    onbox: { tab: "edge", tabShape: "box", tabFill: "accent", tabBorder: "none", tabInk: "dark", tabSide: "center", tabPad: 16, orn: "deco", ornSize: 30, ornColor: "accent", ornInset: 8, ornAlpha: 95 },
    breaks: { style: "values", line: "steps", fade: false, orn: "one", glyph: "◆", color: "", width: 50, space: 1.6, thick: 1, size: 1 },
    swc: { aShape: "square", aBorder: "accent", aInk: "accent", shape: "plain", ink: "accent", font: "head" }
  }),
  // 3.64: the Library's look, built on the portrait card (Messages → Portrait card) and Details on its picture
  tome: profile("Library", pal("tome"), {
    look: "tome",
    ornate: false,
    bars: false,
    fx: false,
    pcard: { on: true, width: 230, fade: 42, art: true, actions: "side", swipes: "numbers", latest: true, phone: "flat", lore: true, loreAlways: "fold", loreMax: 6 },
    meta: { place: "fade", num: true, time: false, gen: true, tok: true, arrange: "list", shape: "plain", sep: "dot", icons: false, fill: "none", border: "none", pad: 0, size: 0.8, color: "", font: "ui", align: "right", numFmt: "hash", timeFmt: "st", tokFmt: "t", v: 2 },
    breaks: { style: "values", line: "taper", fade: false, orn: "one", glyph: "◆", color: "", width: 60, space: 1.5, thick: 1, size: 1 }
  })
};
for (const [id, t] of Object.entries(PORT_THEMES)) {
  BUILTIN_THEMES[id] = profile(t.name, pal(t.palette), { look: id, palette: t.palette, ornate: false, bars: false, fx: true });
}
for (const [id, t] of Object.entries(BUILTIN_THEMES)) if (BUILTIN_PALETTES[id]) t.palette = id;
var DEFAULT_PROFILES = BUILTIN_THEMES;
var BUILTIN_IDS = Object.keys(DEFAULT_PROFILES);
var FIRST_THEME = "mine";
var DEFAULTS = {
  enabled: true,
  tidyMenus: true,
  active: FIRST_THEME,
  profiles: { [FIRST_THEME]: { ...structuredClone(DEFAULT_PROFILES.gilded), name: "My theme", builtin: false } },
  v372: true,
  // nothing to retire on a new install
  palettes: {},
  // your own saved palettes
  fontSets: {}
  // your own saved font sets
};
var MOTION_SECTIONS = [
  ["scene", "Background and scene", "The scene's turning, drifting and twinkling"],
  ["avatar", "Avatars", "Avatar frames and their hover"],
  ["messages", "Messages", "The message box and its hover"],
  ["names", "Names", "Foil, shimmer and other name effects"],
  ["text", "Message text", "Effects inside the text and the scene breaks"],
  ["thinking", "Thinking", "The thinking line while the AI thinks"],
  ["interface", "Menus and panels", "The top bar, rail, drawers, panels and popups"]
];
var MOTION_LEVELS = [
  ["full", "Full: everything as the theme draws it"],
  ["reduced", "Reduced: the background, text, names and menus keep still; hovers still move"],
  ["still", "Still: nothing moves, and the brought-in styles use their lighter versions"]
];
var MOTION_DEFAULTS = { level: "full", move: {}, glow: {}, noBlur: false };
var PHONE_MOTION_DEFAULTS = { level: "still", move: {}, glow: {}, noBlur: true };
var UI_DEFAULTS = {
  motion: structuredClone(MOTION_DEFAULTS),
  phoneMotion: structuredClone(PHONE_MOTION_DEFAULTS),
  phone: { ...PHONE_DEFAULTS },
  noAnim: false,
  noSpinners: true,
  compactWI: false,
  favSymbol: "",
  favPulse: true,
  // 3.27: the Library (landing page) and the character drawer's cards
  library: { on: true, drawerCards: true, panelCards: true, versions: true, followChat: true, sort: "chatted", view: "all", tag: "", perPage: "auto", details: "side", sidebar: false },
  // 3.35: details side|wide, filter sidebar
  frostMes: false,
  // 3.23: frosted glass behind each message (computers; Moonlit, Glass and Quest show it)
  splash: { on: true, runes: "48", hold: "400", ghost: false },
  // 3.67: the loading screen (features/splash.js)
  auto: { mode: "off", light: "", dark: "", lightAt: "07:00", darkAt: "19:00" },
  // 3.75: automatic light and dark
  // 3.77: SillyTavern's own panels in the Wide or Workspace look (features/wsp.js). look: st|wide|ws;
  // per: one panel's own look ('' follows look). Characters, World Info and Backgrounds start as SillyTavern's.
  wsp: { look: "st", bar: "normal", title: "heading", width: "wide", side: "long", pad: 22, gap: 18, around: 18, per: { chars: "st", wi: "st", bg: "st" } }
};
var LAYOUT_DEFAULTS = {
  widthMode: "st",
  pct: 85,
  px: 1e3,
  fullUpTo: 750,
  railSide: "left",
  railShow: "always",
  railKey: "Alt+M",
  sheetW: {},
  pin: "",
  pinPush: true,
  btnPos: "tr",
  // the one-button menu: tr, tl, tc (top), br, bl, bc (bottom), mr, ml (middle of the side)
  panelStyle: "side",
  scrimDim: 55,
  scrimBlur: 6,
  panelAlpha: 92,
  sections: true,
  // centred panels over a dimmed background
  chatPos: "middle",
  portrait: true,
  avatarW: 175,
  avatarSize: 48,
  textSize: 100,
  lineH: 1.6,
  paperA: 100,
  gap: 10
};
var DRAW_PRESETS = {
  pc: {
    full: { frostMes: true, "motion.noBlur": false, "motion.level": "full" },
    balanced: { frostMes: false, "motion.noBlur": false, "motion.level": "full" },
    light: { frostMes: false, "motion.noBlur": true, "motion.level": "still" }
  },
  phone: {
    full: { "phone.liteShadow": false, "phone.liteIcons": false, "phone.liteScene": false, "phoneMotion.noBlur": false, "phoneMotion.level": "full" },
    balanced: { "phone.liteShadow": true, "phone.liteIcons": false, "phone.liteScene": false, "phoneMotion.noBlur": true, "phoneMotion.level": "reduced" },
    light: { "phone.liteShadow": true, "phone.liteIcons": true, "phone.liteScene": true, "phoneMotion.noBlur": true, "phoneMotion.level": "still" }
  }
};
var DRAW_LEVELS = [["full", "Full: everything the theme draws"], ["balanced", "Balanced"], ["light", "Light: fastest"]];
var THINK_DFONTS = [["own", "The design's own"], ["message", "Message font"], ["mono", "Typewriter"]];
var THINK_DITALICS = [["own", "The design's own"], ["on", "Italic"], ["off", "Upright"]];

// src/features/speedgate.js
var speedCheckOn = () => {
  try {
    return localStorage.getItem("lrt-speedcheck") === "1";
  } catch {
    return false;
  }
};
var SPEED = "./speed.js?v=" + VERSION;
var loadSpeed = () => import(SPEED);
if (speedCheckOn()) {
  try {
    await loadSpeed();
  } catch (e) {
    console.warn("[Yggdrasil] speed check could not load", e);
  }
}

// src/settings/device.js
var MENU_KEY = "lrt-menu";
var MENU_MODES = ["top", "rail", "button"];
var OLD_MODES = { auto: "rail" };
var PHONE_MAX = 1e3;
var isPhone = () => innerWidth <= PHONE_MAX;
function menuMode() {
  try {
    let v = localStorage.getItem(MENU_KEY);
    if (OLD_MODES[v]) {
      v = OLD_MODES[v];
      localStorage.setItem(MENU_KEY, v);
    }
    return MENU_MODES.includes(v) ? v : "top";
  } catch {
    return "top";
  }
}
function setMenuMode(v) {
  try {
    localStorage.setItem(MENU_KEY, MENU_MODES.includes(v) ? v : "top");
  } catch {
  }
}
var railOn = () => document.documentElement.classList.contains("lrt-menu-rail") && !isPhone();
var BTN_POSITIONS = ["tr", "tl", "tc", "br", "bl", "bc", "mr", "ml"];

// src/st.js
var ctx = () => SillyTavern.getContext();
var save = () => ctx().saveSettingsDebounced();

// src/settings/onbox.js
var ONBOX_DEFAULTS = {
  tab: "own",
  tabShape: "pill",
  tabFill: "box",
  tabFillHex: "",
  tabBorder: "line",
  tabBorderHex: "",
  tabInk: "own",
  tabInkHex: "",
  tabSide: "start",
  tabPad: 10,
  orn: "none",
  ornSize: 26,
  ornColor: "accent",
  ornHex: "",
  ornInset: 6,
  ornAlpha: 90,
  // 3.56: the box's outline shape
  shape: "none",
  shapeDepth: 18,
  shapeLine: "single",
  shapeColor: "accent",
  shapeHex: "",
  shapeWidth: 1.5,
  shapeGlow: false
};
var TAB_PLACES = [["own", "Style's own"], ["edge", "On the top edge"], ["above", "A tab above the box"]];
var TAB_SHAPES = [["pill", "Pill"], ["box", "Box"], ["rounded", "Rounded"], ["plaque", "Plaque"], ["slant", "Slanted"]];
var TAB_FILLS = [["box", "As the box"], ["surface", "Surface"], ["tint", "Tint"], ["accent", "Accent"], ["custom", "Your own"]];
var TAB_BORDERS = [["none", "None"], ["line", "Line"], ["accent", "Accent"], ["custom", "Your own"]];
var TAB_INKS = [["own", "Name's own"], ["text", "Text"], ["accent", "Accent"], ["dark", "Dark"], ["custom", "Your own"]];
var TAB_SIDES = [["start", "Left"], ["center", "Centre"], ["end", "Right"], ["speaker", "Speaker's side"]];
var ORN_KINDS = [["none", "None"], ["filigree", "Gilded filigree"], ["deco", "Art Deco steps"], ["gothic", "Gothic tips"], ["hud", "HUD brackets"], ["vine", "Curl"], ["dot", "Diamond and dots"]];
var BOX_SHAPES = [["none", "Style's own"], ["banner", "Banner"], ["chamfer", "Cut corners"], ["notch", "HUD notch"], ["ticket", "Ticket"], ["pixel", "Pixel steps"], ["deco", "Deco notches"]];
var SHAPE_LINES = [["none", "None"], ["single", "Single"], ["double", "Double"]];
var ORN_COLORS = [["accent", "Accent"], ["text", "Text"], ["line", "Line"], ["speaker", "Speaker"], ["custom", "Your own"]];
function migrateOnbox(p) {
  p.onbox = { ...ONBOX_DEFAULTS, ...p.onbox || {} };
  return p;
}

// src/settings/registry.js
var FAM = { comic: "Comic", cyberdeck: "Cyberdeck", aphelion: "Aphelion", grimoire: "Grimoire", thornfield: "Thornfield", mosaic: "Mosaic", journal: "Journal", typewriter: "Typewriter" };
var NAMES = {
  // 3.18: a style's panels and settings screens, and its icon set
  panels: {
    comic: "Inked comic panels",
    cyberdeck: "Terminal panels",
    aphelion: "Satin panels",
    grimoire: "Vellum panels with gold",
    thornfield: "Gilt and damask panels",
    mosaic: "Leaded-glass panels",
    journal: "Notebook panels",
    typewriter: "Typed paper panels"
  },
  icons: {
    // 3.85: what each set is drawn from (each is a fixed list of about 130 of SillyTavern's icons)
    comic: "Heavy outlines (Lucide, thick stroke)",
    cyberdeck: "Square glyphs (Carbon)",
    aphelion: "Medium outlines (Tabler)",
    grimoire: "Fine outlines, with moon, candle and quill (Lucide)",
    thornfield: "Fine outlines, with rose, mask and candle (Lucide)",
    mosaic: "Two-tone glyphs (Phosphor Duotone)",
    journal: "Wobbly hand-drawn outlines",
    typewriter: "Fine outlines, inked and worn (Lucide)"
  },
  // 3.17 (step 6): the message itself, its text, the message box and the thinking block
  layout: {
    comic: "Comic panels",
    cyberdeck: "Deck cards with a signal rail",
    aphelion: "Satin plates",
    grimoire: "Vellum page with gold vines",
    thornfield: "Old novel page, your lines on wine",
    mosaic: "Leaded glass panes",
    journal: "Ruled notebook page",
    typewriter: "Manuscript sheet"
  },
  text: {
    comic: "Bold lettering",
    cyberdeck: "Readout text",
    aphelion: "Satin text",
    grimoire: "Illuminated text",
    thornfield: "Old novel text",
    mosaic: "Stained-glass text",
    journal: "Handwritten notes",
    typewriter: "Typed, with ribbon ink"
  },
  composer: {
    comic: "Inked box",
    cyberdeck: "Terminal with a scanning sweep",
    aphelion: "Satin bar",
    grimoire: "Vellum bar",
    thornfield: "Gilt bar",
    mosaic: "Leaded bar",
    journal: "Index card",
    typewriter: "Typing sheet"
  },
  thinking: {
    comic: "Thought bubble",
    cyberdeck: "[+] terminal",
    aphelion: "Orbit",
    grimoire: "Margin note",
    thornfield: "Aside",
    mosaic: "Glass panel",
    journal: "Pencilled note",
    typewriter: "Carbon copy"
  },
  avatar: {
    comic: "Inked panel with a hard shadow",
    cyberdeck: "Chamfered, with targeting brackets",
    aphelion: "Satin disc with a foil ring",
    grimoire: "Gold seal with turning rings",
    thornfield: "Cameo oval in a gilt frame",
    mosaic: "Rose window in leaded glass",
    journal: "Taped photo, slightly tilted",
    typewriter: "Clipped greyscale print"
  },
  avhover: {
    comic: "Pops out with a starburst",
    cyberdeck: "Glitch tear",
    aphelion: "Foil ring sweeps round",
    grimoire: "Seal rings turn, gold glow",
    thornfield: "Briar and rose climb the frame",
    mosaic: "Rose window turns a step",
    journal: "Photo lifts and straightens",
    typewriter: "Print comes into colour"
  },
  names: {
    comic: "Tilted caption box",
    cyberdeck: "Readout plate",
    aphelion: "Holographic foil",
    grimoire: "Gold-leaf shimmer",
    thornfield: "Swash capitals",
    mosaic: "Lettered ribbon",
    journal: "Handwritten",
    typewriter: "Typed label"
  },
  mshover: { aphelion: "Soft glow round the plate", cyberdeck: "Neon edge strikes", mosaic: "Light comes through the lead" },
  avtreat: { typewriter: "Greyscale print, clipped" },
  hr: {
    comic: "Dotted rule",
    cyberdeck: "Circuit trace",
    aphelion: "Orbit",
    grimoire: "Moon phases",
    thornfield: "Rose on a stem",
    mosaic: "Quatrefoil",
    journal: "Pen squiggle",
    typewriter: "Typed #"
  }
};
var OWN = {
  layout: [["ygg", "Yggdrasil's own (the Look setting below)"]],
  text: [["ygg", "Yggdrasil's own (Dialogue, actions and thoughts on the Fonts tab)"]],
  avatar: [["ygg", "Yggdrasil's own (the shape, outline and frame below)"]],
  avhover: [["none", "None"], ["grow", "Grows a little"], ["lift", "Lifts with a shadow"], ["tilt", "Tilts and grows"], ["glow", "Glows in the accent colour"]],
  mshover: [["none", "None"], ["lift", "Lifts a little"], ["glow", "Glows in the accent colour"], ["edge", "Edge brightens"]],
  names: [["ygg", "Yggdrasil's own (set on the Fonts tab)"]],
  // 3.13: the picture's colour, and what sits round the avatar
  avtreat: [
    ["none", "None: the picture as it is"],
    ["greyscale", "Greyscale"],
    ["sepia", "Sepia"],
    ["duotone", "Duotone in the accent colour"],
    ["faded", "Faded"],
    ["contrast", "High contrast"],
    ["candle", "Candlelit warmth"],
    ["night", "Cool night"]
  ],
  around: [
    ["none", "None"],
    ["mat", "Mat: a plate round the picture"],
    ["halo", "Halo: a soft glow behind it"],
    ["ring", "Ring: a gap, then an accent ring"],
    ["tape", "Tape strip across the top"],
    ["pin", "Pin at the top"],
    ["clip", "Paper clip at the corner"],
    ["goldring", "Gilded ring with four diamonds"],
    ["hudring", "Turning HUD ring"],
    ["decoframe", "Art Deco diamond"],
    ["runering", "Rune circle"]
  ]
  // 3.57
};
var SHADOW_AROUND = ["mat", "halo", "ring"];
var OWN_DEFAULT = { layout: "ygg", text: "ygg", avatar: "ygg", avhover: "none", mshover: "none", names: "ygg", hr: "", avtreat: "none", around: "none" };
var PIECES = {
  panels: "Panels design",
  icons: "Icon set design",
  layout: "Message layout",
  text: "Message text",
  thinking: "Thinking design",
  composer: "Message box design",
  avatar: "Avatar design",
  avhover: "Avatar hover",
  mshover: "Message hover",
  names: "Names and details",
  hr: "Scene breaks",
  avtreat: "Picture treatment",
  around: "Around the avatar"
};
var famList = (pc) => PORT_PIECES[pc] || [];
var isFamily = (pc, id) => famList(pc).some(([f]) => f === id);
function recipe(look, pc) {
  if (PORT_LOOKS.includes(look)) {
    if (isFamily(pc, look)) return look;
    return pc === "avatar" || pc === "names" ? "ygg" : OWN_DEFAULT[pc] || "none";
  }
  return OWN_DEFAULT[pc];
}
function pieceOf(p, pc) {
  if (pc === "hr") {
    const st = p.breaks?.style;
    if (st && st !== "look") return isFamily("hr", st) ? st : "";
    return recipe(p.look, "hr");
  }
  if (pc === "panels" || pc === "icons") {
    const w = pc === "panels" ? p.iface?.panels : p.icons?.set;
    if (pc === "panels" && (isPart(w) || w === "values")) return "none";
    return isFamily(pc, w) ? w : recipe(p.look, pc);
  }
  if (pc === "composer" || pc === "thinking") {
    const w = pc === "composer" ? p.iface?.composer : p.chat?.thinking;
    if (isFamily(pc, w)) return w;
    return !w || w === "look" || w === "auto" ? recipe(p.look, pc) : "none";
  }
  const v = p.pieces?.[pc];
  if (!v || v === "look") return recipe(p.look, pc);
  if (isPart(v)) return OWN_DEFAULT[pc];
  if (OWN[pc]?.some(([id]) => id === v) || isFamily(pc, v)) return v;
  return recipe(p.look, pc);
}
function optionLabel(pc, id) {
  if (isFamily(pc, id)) return NAMES[pc]?.[id] || FAM[id];
  if (OWN_LOOKS.includes(id)) return OWN_PART_LABELS[pc]?.[id] || lookName(id);
  if (id === "none") return PLAIN[pc] || "Plain";
  return OWN[pc]?.find(([k]) => k === id)?.[1] || (pc === "hr" && !id ? "The style's own" : id);
}
function needsOf(pc, id) {
  if (isPart(id) && OWN_DEFAULT[pc]) id = OWN_DEFAULT[pc];
  if (pc === "avatar" && (isFamily(pc, id) || id === "ygg")) return { avKind: true };
  if (pc === "around" && SHADOW_AROUND.includes(id)) return { roundish: true };
  return null;
}
function pieceOptions(pc, p, { parts = true } = {}) {
  const out = [["look", PART_PCS.includes(pc) ? "Theme default" : "Theme default: " + optionLabel(pc, recipe(p.look, pc))]];
  const more = PART_PCS.includes(pc) && parts ? partChoices("Plain", pc) : [];
  const own = (OWN[pc] || []).filter(([id]) => id !== "ygg");
  out.push(...sortChoices([...more, ...own, ...famList(pc).filter(([id]) => !SAME_AS_OWN[pc]?.[id]).map(([id]) => [id, optionLabel(pc, id)])], pc));
  const cur = p.pieces?.[pc];
  if (unlisted(pc, cur)) out.push([cur, EARLIER]);
  return out.map(([id, label]) => {
    const need = id === "look" ? "" : unmet(pc, id, p);
    return [id, label, need, /^not with/.test(need)];
  });
}
var STYLE_NAME = (id) => FAM[id] || id;
var isPart = (v) => v === "none" || OWN_LOOKS.includes(v);
var PART_PCS = ["layout", "names", "avatar", "text"];
var PLAIN = {
  layout: "Plain (shape, surface and border set below)",
  names: "Plain (set below)",
  avatar: "Plain (shape, outline and frame set below)",
  text: "Plain (the Fonts tab's colours)"
};
var lookName = (id) => LOOKS.find(([k]) => k === id)?.[1] || FAM[id] || id;
var OWN_PART_LABELS = {
  layout: { asgard: "Parchment page, gold trim and seals", halcyon: "Angled holographic card" },
  names: {},
  text: { asgard: "Ruled quotes and inked code" },
  thinking: { asgard: "Ink on parchment" },
  hr: { asgard: "Gilded ornament between two lines", tva: "Three slashes between two lines", amber: "Three fading stripes", mystic: "A sigil between fading lines", quest: "A round gem between fading lines" }
};
var partChoices = (plain = "Plain", pc = "") => [["none", plain], ...OWN_LOOKS.filter((id) => !pc || !OWN_PART_LABELS[pc] || OWN_PART_LABELS[pc][id]).map((id) => [id, OWN_PART_LABELS[pc]?.[id] || lookName(id)])];
var EARLIER = "An earlier choice, from a style";
var unlisted = (pc, id) => OWN_LOOKS.includes(id) && !!OWN_PART_LABELS[pc] && !OWN_PART_LABELS[pc][id];
var SAME_AS_OWN = { thinking: { aphelion: "orbit", cyberdeck: "terminal", typewriter: "carbon" }, composer: { journal: "index", typewriter: "sheet" } };
var PART_FIELD = {
  messages: (p) => p.pieces?.layout,
  names: (p) => p.pieces?.names,
  avatar: (p) => p.pieces?.avatar,
  text: (p) => p.pieces?.text,
  // 3.84.7: a brought-in drawing replaces the break; the look's own break under it leaked its sizes into it
  hr: (p) => p.breaks?.style === "values" || PORT_LOOKS.includes(p.breaks?.style) ? "none" : p.breaks?.style,
  thinking: (p) => p.chat?.thinking === "values" ? "none" : p.chat?.thinking,
  composer: (p) => p.iface?.composer === "values" ? p.comp?.from === "none" || OWN_LOOKS.includes(p.comp?.from) ? p.comp.from : p.look : p.iface?.composer,
  panels: (p) => p.iface?.panels === "values" ? p.pan?.from === "none" || OWN_LOOKS.includes(p.pan?.from) ? p.pan.from : p.look : p.iface?.panels,
  chrome: (p) => p.finish?.chrome
};
function partsOf(p, look = p.look) {
  const out = {};
  for (const [a, get] of Object.entries(PART_FIELD)) {
    const v = get(p);
    const ok = (id) => OWN_LOOKS.includes(id) || a === "chrome" && PORT_LOOKS.includes(id);
    out[a] = v === "none" ? "none" : ok(v) ? v : ok(look) ? look : "none";
  }
  return out;
}
function sortChoices(list2, pc = "") {
  const plain = list2.filter(([id]) => id === "none").map(([id, l]) => [id, pc && PLAIN[pc] ? PLAIN[pc] : l]);
  const rest = list2.filter(([id]) => id !== "none").sort((a, b) => a[1].localeCompare(b[1]));
  return [...plain, ...rest];
}
function unmet(pc, id, p) {
  if (isPart(id) && OWN_DEFAULT[pc]) id = OWN_DEFAULT[pc];
  const n = needsOf(pc, id);
  if (!n) return "";
  if (n.avatar && pieceOf(p, "avatar") !== n.avatar) return `needs the ${STYLE_NAME(n.avatar)} avatar design`;
  if (n.look && p.look !== n.look) return `needs the ${STYLE_NAME(n.look)} style`;
  if (n.roundish && pieceOf(p, "avatar") === "ygg" && ["angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"].includes(p.chat?.shape)) return "switches the shape to Circle";
  if (n.notDesign?.includes(pieceOf(p, "avatar"))) return `not with the ${STYLE_NAME(pieceOf(p, "avatar"))} avatar design`;
  if (n.avKind) {
    const k = avatarLook(p);
    if (id === "ygg" && k === "own") return "switches the avatar to Picture";
    if (id === "ygg" && PORT_LOOKS.includes(p.look) && k === "portrait") return "switches the avatar to Picture (no portrait column in this style)";
    if (id !== "ygg" && !["picture", "own"].includes(k)) return "switches the avatar to Picture";
  }
  return "";
}
function meetNeeds(pc, id, p) {
  const n = needsOf(pc, id);
  if (!n || !unmet(pc, id, p)) return "";
  p.pieces ??= {};
  if (n.avatar) {
    p.pieces.avatar = n.avatar;
    return `Avatar design set to ${optionLabel("avatar", n.avatar)}, which this hover needs.`;
  }
  if (n.roundish && pieceOf(p, "avatar") === "ygg" && ["angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"].includes(p.chat?.shape)) return "switches the shape to Circle";
  if (n.notDesign?.includes(pieceOf(p, "avatar"))) return `not with the ${STYLE_NAME(pieceOf(p, "avatar"))} avatar design`;
  if (n.avKind) {
    p.chat.avatar = "picture";
    return "Avatar style set to Picture, which this design needs.";
  }
  if (n.roundish) {
    p.chat.shape = "circle";
    return "Avatar shape set to Circle: a cut shape would cut this off.";
  }
  return "";
}
function pieceSheet(pc, id, still = false) {
  if (!isFamily(pc, id)) return null;
  return `css/pieces/${pc}/${id}${still && PORT_PIECES_LITE[pc]?.includes(id) ? "-lite" : ""}.css`;
}
var familyOptions = (pc) => famList(pc).map(([id]) => [id, optionLabel(pc, id)]);
var PIECE_CLASSES = Object.keys(PIECES).flatMap((pc) => [
  ...(OWN[pc] || []).map(([id]) => `lrt-pc-${pc}-${id}`),
  ...famList(pc).map(([id]) => `lrt-pc-${pc}-${id}`)
]);

// src/settings/box.js
var BOX_DEFAULTS = {
  from: "",
  // the border round the box
  border: true,
  line: "solid",
  thick: 1,
  color: "edge",
  hex: "",
  alpha: 100,
  sides: "all",
  css: "1px solid #000000",
  // a line inset into the box
  inner: false,
  innerLine: "solid",
  innerThick: 1,
  innerColor: "accent",
  innerHex: "",
  innerAlpha: 35,
  innerIn: 5,
  innerCss: "1px solid #ffffff",
  // shadow or glow round it
  shadow: "none",
  shadowColor: "accent",
  shadowHex: "",
  shadowAlpha: 40,
  shadowSize: 18,
  shadowCss: "0 10px 26px rgb(0 0 0 / .3)",
  // 3.48: space inside the box (0: the style's own)
  pad: 0,
  // 3.86.1: space where: above and below the text (-1: three quarters of the space inside), and a picture
  // inside the box from the box's side and from its top and bottom (-1: the same as the text; 0: flush)
  padY: -1,
  avPadX: -1,
  avPadY: -1,
  // 3.86.3: p.box.padSides { mode: 'own' | 'set', t, r, b, l, link }: the text's space side by side. Kept out of
  // these defaults (an object here would be shared by every theme that copies them)
  // 3.81: the box's fill: 'own' (the look's colour and surface) or 'none' (no fill: text on the background)
  fill: "own",
  // 3.79: over a brought-in design's own border (its line kept): colour ('' its own) and thickness (-1 its own)
  dEdge: "",
  dThick: -1
};
var BOX_LINES = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["groove", "Groove"], ["ridge", "Ridge"], ["custom", "Custom…"]];
var BOX_COLORS = [["edge", "The style's edge"], ["accent", "Accent"], ["warm", "Warm accent"], ["accent2", "Second accent"], ["text", "Text"], ["line", "Line"], ["speaker", "Speaker"], ["quote", "Dialogue colour"], ["custom", "Your own"]];
var BOX_SIDES = [["all", "All round"], ["avatar", "The avatar's side"], ["tb", "Top and bottom"], ["bottom", "Bottom only"]];
var BOX_SHADOWS = [["none", "None"], ["soft", "Soft shadow"], ["strong", "Strong shadow"], ["glow", "Glow"], ["hard", "Hard offset"], ["custom", "Custom…"]];
var BOX_BORDER_ART = [["double", "Double gold rule"], ["lead", "Lead came"], ["neon", "Neon line"], ["brackets", "Corner brackets"], ["tape", "Taped corners"], ["vine", "Gold vine margins"], ["briar", "Briar stems"]];
var BOX_SHADOW_ART = [["neon", "Neon glow"], ["candle", "Warm candle glow"], ["sheen", "Satin sheen"], ["lifted", "Lifted paper"], ["cabochon", "Poured glass"]];
var BORDER_ART = BOX_BORDER_ART.map(([id]) => id);
var SHADOW_ART = BOX_SHADOW_ART.map(([id]) => id);
var MSG_DEFAULTS = { style: "look", surface: "look", edge: "look", side: "look", corner: "", mirror: true };
var SHAPE_KEYS = ["shape", "shapeDepth", "shapeLine", "shapeColor", "shapeHex", "shapeWidth", "shapeGlow"];
var SHAPE_DEFAULTS = Object.fromEntries(SHAPE_KEYS.map((k) => [k, ONBOX_DEFAULTS[k]]));
var cornerKey = (o) => {
  const c = { ...CORNER_DEFAULT, ...o || {} };
  return JSON.stringify({ mode: c.mode, tl: Number(c.tl), tr: Number(c.tr), br: Number(c.br), bl: Number(c.bl), link: !!c.link, cut: !!c.cut });
};
MSG_DEFAULTS.corner = cornerKey(CORNER_DEFAULT);
var corner = (tl, tr, br, bl, cut = false) => cornerKey({ mode: "custom", tl, tr, br, bl, link: (/* @__PURE__ */ new Set([tl, tr, br, bl])).size === 1, cut });
var BOX_STYLES = [
  ["frosted", "Frosted glass", "See-through glass over the background: no border, big corners, room to breathe"],
  ["bubbles", "Chat bubbles", "Bubbles as wide as their text, yours on the right, a tail corner by the avatar"],
  ["moonline", "Moonlit line", "No box: the text on the background, with a line of light down the avatar's side"],
  ["page", "Open page", "A page with a thin gilt edge and a second line inset, square-ish corners"]
];
var STYLE_PRESETS = {
  frosted: {
    msg: { style: "card", surface: "glass", corner: corner(22, 22, 22, 22) },
    box: { border: false, shadow: "custom", shadowCss: "0 20px 50px rgb(0 0 0 / .35)" }
  },
  bubbles: {
    msg: { style: "bubble", side: "right", corner: corner(20, 20, 20, 6), mirror: true },
    box: { border: false, shadow: "none" }
  },
  moonline: {
    msg: { style: "card", surface: "solid", corner: corner(0, 0, 0, 0) },
    box: { fill: "none", border: true, line: "solid", thick: 2, color: "quote", alpha: 75, sides: "avatar", shadow: "none" }
  },
  page: {
    msg: { style: "card", surface: "solid", corner: corner(4, 4, 4, 4) },
    box: { border: true, line: "solid", thick: 1, color: "accent", alpha: 35, inner: true, innerLine: "solid", innerThick: 1, innerColor: "accent2", innerAlpha: 25, innerIn: 5, shadow: "none" }
  }
};
var STARTER_BOX = { glass: "frosted", tavern: "bubbles", moonlit: "moonline", tome: "page" };
var starterBox = (look) => STARTER_BOX[look] || look;
var sm = "var(--lrt-shadow-sm)";
var OWN2 = {
  none: { border: { border: true, thick: 1, color: "line" }, shadow: { shadow: "none" } },
  asgard: { border: { border: false }, shadow: { shadow: "custom", shadowCss: "inset 0 0 46px color-mix(in srgb, var(--vr-age-deep, #5f370e) 46%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--vr-age-deep, #6e4816) 40%, transparent)" } },
  moonlit: { border: { border: true, thick: 3, color: "speaker", sides: "avatar" }, shadow: { shadow: "custom", shadowCss: sm } },
  tavern: { border: { border: false }, shadow: { shadow: "custom", shadowCss: sm } },
  halcyon: { border: { border: false }, shadow: { shadow: "none" } },
  glass: { border: { border: true, thick: 1, color: "custom", hex: "#ffffff0f" }, shadow: { shadow: "custom", shadowCss: "0 10px 30px rgb(0 0 0 / .22), inset 0 1px 0 rgb(255 255 255 / .05)" } },
  ink: { border: { border: true, thick: 1, color: "edge" }, shadow: { shadow: "none" } },
  tva: { border: { border: false }, shadow: { shadow: "none" } },
  amber: { border: { border: true, thick: 2, color: "edge" }, shadow: { shadow: "custom", shadowCss: "inset 0 0 30px rgb(0 0 0 / .45), 0 0 0 1px rgb(0 0 0 / .6)" } },
  mystic: { border: { border: true, thick: 1, color: "edge" }, shadow: { shadow: "custom", shadowCss: "var(--lrt-shadow-sm), var(--my-glow)" } },
  quest: { border: { border: true, thick: 1, color: "edge" }, shadow: { shadow: "custom", shadowCss: "0 10px 26px rgb(0 0 0 / .3)" } },
  // 3.59: the new styles are rows only (their sheets don't draw the box)
  cathedral: { border: { border: true, thick: 1, color: "accent", alpha: 55, inner: true, innerLine: "solid", innerThick: 1, innerColor: "accent", innerAlpha: 22, innerIn: 4 }, shadow: { shadow: "custom", shadowCss: "0 14px 34px rgb(0 0 0 / .5), 0 0 28px -6px color-mix(in srgb, var(--lrt-accent2) 30%, transparent)" } },
  stream: { border: { border: false }, shadow: { shadow: "none" } },
  arcade: { border: { border: true, thick: 3, color: "custom", hex: "#0a0a1e" }, shadow: { shadow: "custom", shadowCss: "inset 3px 3px 0 rgb(255 255 255 / .12), inset -3px -3px 0 rgb(0 0 0 / .28), 5px 5px 0 rgb(0 0 0 / .45)" } },
  tome: { border: { border: true, thick: 1, color: "text", alpha: 14 }, shadow: { shadow: "none" } },
  // 3.64: the Library's thin lilac-white line
  artdeco: { border: { border: true, thick: 1, color: "accent", alpha: 70, inner: true, innerLine: "solid", innerThick: 1, innerColor: "accent", innerAlpha: 40, innerIn: 5 }, shadow: { shadow: "custom", shadowCss: "0 12px 30px rgb(0 0 0 / .55)" } }
};
var LINE_DESIGNS = ["comic", "cyberdeck", "aphelion"];
var LOOK_DRAWS = new Set(OWN_LOOKS.filter((l) => l !== "moonlit" && !ROW_LOOKS.includes(l)));
var myBoxStyles = () => store().boxStyles || {};
function presetOf(id) {
  if (id && id.startsWith("my:")) {
    const m = myBoxStyles()[id.slice(3)];
    if (m?.preset) return full(m.preset);
  }
  if (PORT_LOOKS.includes(id)) return full({ border: "look", depth: "look", box: {} });
  if (STYLE_PRESETS[id]) return full({ border: "values", depth: "values", ...STYLE_PRESETS[id] });
  const o = OWN2[id] || OWN2.none;
  return full({ border: "values", depth: "values", box: { ...o.border, ...o.shadow } });
}
var full = (o) => ({ border: o.border || "values", depth: o.depth || "values", box: { ...BOX_DEFAULTS, ...o.box || {}, from: "" }, msg: { ...MSG_DEFAULTS, ...o.msg || {} }, shape: { ...SHAPE_DEFAULTS, ...o.shape || {} } });
var srcOf = (v, art) => v === "look" ? "look" : art.includes(v) ? v : "values";
function valuesOf(p) {
  const c = p.chat || {};
  const ob = p.onbox || {};
  return {
    border: srcOf(c.mesBorder, BORDER_ART),
    depth: srcOf(c.mesShadow, SHADOW_ART),
    box: { ...BOX_DEFAULTS, ...p.box || {} },
    msg: { style: c.style || "look", surface: c.mesSurface || "look", edge: c.mesEdge || "look", side: c.userSide || "look", corner: cornerKey(c.mesCorner), mirror: c.cornerMirror !== false },
    shape: Object.fromEntries(SHAPE_KEYS.map((k) => [k, ob[k] ?? SHAPE_DEFAULTS[k]]))
  };
}
var MSG_PATHS = { "chat.style": "style", "chat.mesSurface": "surface", "chat.mesEdge": "edge", "chat.userSide": "side", "chat.mesCorner": "corner", "chat.cornerMirror": "mirror" };
var PRESET_PATHS = ["chat.mesBorder", "chat.mesShadow", ...Object.keys(MSG_PATHS), ...SHAPE_KEYS.map((k) => "onbox." + k), ...Object.keys(BOX_DEFAULTS).filter((k) => k !== "from").map((k) => "box." + k)];
var readPath = (v, path) => path === "chat.mesBorder" ? v.border : path === "chat.mesShadow" ? v.depth : MSG_PATHS[path] ? v.msg?.[MSG_PATHS[path]] : path.startsWith("onbox.") ? v.shape?.[path.slice(6)] : v.box[path.slice(4)];
var fromOf = (p) => p.box?.from || p.look;
function presetValue(p, path) {
  return readPath(presetOf(fromOf(p)), path);
}
var same = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
function counts(v, path) {
  if (path.startsWith("box.") && !path.startsWith("box.inner")) {
    const isShadow = path.startsWith("box.shadow");
    if ((isShadow ? v.depth : v.border) !== "values") return false;
  }
  return true;
}
function changedPaths(p) {
  const now = valuesOf(p), pre = presetOf(fromOf(p));
  return PRESET_PATHS.filter((path) => !same(readPath(now, path), readPath(pre, path)) && (counts(now, path) || counts(pre, path)));
}
function writePath(p, path, v) {
  p.chat ??= {};
  p.box ??= { ...BOX_DEFAULTS };
  if (path === "chat.mesBorder") p.chat.mesBorder = v;
  else if (path === "chat.mesShadow") p.chat.mesShadow = v;
  else if (path === "chat.mesCorner") {
    try {
      p.chat.mesCorner = { ...CORNER_DEFAULT, ...JSON.parse(v) };
    } catch {
      p.chat.mesCorner = { ...CORNER_DEFAULT };
    }
  } else if (path === "chat.cornerMirror") p.chat.cornerMirror = v !== false;
  else if (MSG_PATHS[path]) p.chat[path.slice(5)] = v;
  else if (path.startsWith("onbox.")) {
    p.onbox ??= {};
    p.onbox[path.slice(6)] = v;
  } else p.box[path.slice(4)] = v;
}
function startFrom(p, id, keep) {
  const mine = keep ? new Set(changedPaths(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf(id), out = [];
  for (const path of PRESET_PATHS) {
    if (mine.has(path)) continue;
    const v = readPath(pre, path);
    if (!same(v, readPath(valuesOf(p), path))) out.push(path);
    writePath(p, path, v);
  }
  p.box.from = id;
  return out;
}
function migrateBox(p) {
  const c = p.chat || {}, look = p.look || "asgard";
  const own = !PORT_LOOKS.includes(look);
  const pre = presetOf(own ? look : "none");
  const box = { ...pre.box };
  const b = c.mesBorder || "look", s = c.mesShadow || "look";
  const BORDER = {
    none: { border: false },
    thin: { border: true, line: "solid", thick: 1, color: "line", alpha: 100, sides: "all" },
    accent: { border: true, line: "solid", thick: 1.5, color: "speaker", alpha: 100, sides: "all" },
    edge: { border: true, line: "solid", thick: 3, color: "speaker", alpha: 100, sides: "avatar" },
    inked: { border: true, line: "solid", thick: 2, color: "text", alpha: 100, sides: "all" },
    dashed: { border: true, line: "dashed", thick: 1.5, color: "text", alpha: 45, sides: "all" }
  };
  const SHADOW = {
    none: { shadow: "none" },
    soft: { shadow: "soft", shadowSize: 14, shadowAlpha: 30 },
    strong: { shadow: "strong", shadowSize: 15, shadowAlpha: 55 },
    glow: { shadow: "glow", shadowSize: 18, shadowAlpha: 40, shadowColor: "speaker" },
    hard: { shadow: "hard", shadowSize: 13, shadowAlpha: 100, shadowColor: "text" }
  };
  let mesBorder = c.mesBorder, mesShadow = c.mesShadow;
  if (BORDER[b]) {
    Object.assign(box, BORDER[b]);
    mesBorder = "values";
  } else if (b === "look") mesBorder = own ? "values" : "look";
  if (SHADOW[s]) {
    Object.assign(box, SHADOW[s]);
    mesShadow = "values";
  } else if (s === "look") mesShadow = own ? "values" : "look";
  p.chat.mesBorder = mesBorder;
  p.chat.mesShadow = mesShadow;
  box.from = look;
  return box;
}
function reasons(p, ctx2) {
  const v = valuesOf(p), b = v.box;
  const noBox = ctx2?.boxed === false ? "This look has no box (Flat, Chat app and Log draw none)" : "";
  const art = v.border !== "values" ? v.border === "look" ? "The style's own design draws its border" : "The border drawing from a style is on" : "";
  const bWhy = noBox || art || (!b.border ? "Border is off" : "");
  const custom = b.line === "custom" ? parseLine(b.css) : null;
  const iWhy = noBox || (!b.inner ? "Inner line is off" : "");
  const icustom = b.innerLine === "custom" ? parseLine(b.innerCss) : null;
  const dArt = v.depth !== "values" ? v.depth === "look" ? "The style's own design draws its depth" : "The depth drawing from a style is on" : "";
  const sWhy = noBox || dArt || (b.shadow === "none" ? "No shadow or glow" : b.shadow === "custom" ? "Set by your custom shadow" : "");
  return {
    "chat.mesBorder": noBox,
    "chat.mesShadow": noBox,
    "box.border": noBox || art,
    "box.line": bWhy,
    "box.css": bWhy,
    "box.sides": bWhy,
    "box.thick": bWhy || (custom && custom.w !== null ? "Set by your custom border" : ""),
    "box.color": bWhy || (custom && custom.c ? "Set by your custom border" : ""),
    "box.alpha": bWhy || (custom && custom.c ? "Set by your custom border" : ""),
    "box.inner": noBox,
    "box.innerLine": iWhy,
    "box.innerCss": iWhy,
    "box.innerIn": iWhy,
    "box.innerThick": iWhy || (icustom && icustom.w !== null ? "Set by your custom line" : ""),
    "box.innerColor": iWhy || (icustom && icustom.c ? "Set by your custom line" : ""),
    "box.innerAlpha": iWhy || (icustom && icustom.c ? "Set by your custom line" : ""),
    "box.shadow": noBox || dArt,
    "box.shadowCss": noBox || dArt,
    "box.shadowSize": sWhy,
    "box.shadowColor": sWhy || (["soft", "strong"].includes(b.shadow) ? "Soft and strong shadows are always dark" : ""),
    "box.shadowAlpha": sWhy,
    "box.dEdge": "",
    "box.dThick": ""
  };
}

// src/settings/names.js
var lookFont = (id) => BUILTIN_FONT_SETS[LOOK_FONT_SET[id]]?.headingFont || "";
var NAMES_VALUES = {
  font: "",
  size: 1,
  weight: "600",
  case: "none",
  spacing: 0,
  italic: false,
  glow: "none",
  glowColor: "accent",
  glowHex: "",
  glowAlpha: 70,
  glowSize: 8,
  glowCss: "0 0 8px #f3c46b",
  ul: "none",
  ulThick: 1,
  ulColor: "accent",
  ulHex: "",
  ulAlpha: 60
};
var NAME_GLOWS = [["none", "None"], ["soft", "Soft glow"], ["strong", "Strong glow"], ["shadow", "Drop shadow"], ["custom", "Custom…"]];
var NAME_ULS = [["none", "None"], ["solid", "Line"], ["double", "Double"], ["dotted", "Dotted"], ["dashed", "Dashed"], ["wavy", "Wavy"]];
var KEYS = Object.keys(NAMES_VALUES);
var OWN3 = {
  none: { size: 1, weight: "600" },
  asgard: { size: 1.35, weight: "700", case: "uppercase", spacing: 0.14 },
  moonlit: { size: 0.82, weight: "700", case: "uppercase", spacing: 0.1 },
  tavern: { size: 0.95, weight: "600" },
  halcyon: { size: 1.04, weight: "700", case: "uppercase", spacing: 0.14 },
  glass: { size: 1.02, weight: "600", spacing: 0.01 },
  ink: { size: 1.08, weight: "700", spacing: 0.01 },
  tva: { size: 1.02, weight: "700", case: "uppercase", spacing: 0.18, glow: "custom", glowCss: "var(--tva-glow)" },
  amber: { size: 1.55, weight: "400", case: "uppercase", spacing: 0.04, glow: "custom", glowCss: "var(--amb-glow)" },
  mystic: { size: 1.05, weight: "700", spacing: 0.12 },
  quest: { size: 1.18, weight: "700", spacing: 0.01 },
  // 3.59 (rows only: written out, not drawn by a sheet)
  cathedral: { size: 1.12, weight: "700", spacing: 0.05, glow: "soft", glowColor: "accent", glowAlpha: 35, glowSize: 10 },
  stream: { size: 0.98, weight: "700", case: "uppercase", spacing: 0.14, glow: "soft", glowColor: "accent", glowAlpha: 75, glowSize: 8 },
  arcade: { size: 0.78, weight: "400", spacing: 0.04 },
  artdeco: { size: 1.12, weight: "400", case: "uppercase", spacing: 0.18 },
  tome: { size: 1.3, weight: "600", spacing: 0.01 },
  // 3.64: Cormorant Garamond runs small
  // 3.76: the brought-in styles' names as values too, read from their sheets (css/pieces/names/<id>.css).
  // Their sheet still draws what isn't a row (Comic's name plate, the foil and gilt text, Journal's ruled row);
  // a row you change is written over it.
  comic: { size: 1.15, weight: "400", spacing: 0.06 },
  cyberdeck: { size: 1.07, weight: "600", case: "uppercase", spacing: 0.06, glow: "custom", glowCss: "0 0 10px var(--deck-voice-glow)" },
  aphelion: { size: 0.9, weight: "400", case: "uppercase", spacing: 0.06 },
  grimoire: { size: 1.27, weight: "400" },
  thornfield: { size: 1.6, weight: "400" },
  mosaic: { size: 1.3, weight: "700" },
  journal: { size: 1.75, weight: "700" },
  typewriter: { size: 1.07, weight: "400", case: "uppercase", spacing: 0.04 }
};
var myNameStyles = () => store().nameStyles || {};
function presetOf2(id) {
  if (id && id.startsWith("my:")) {
    const m = myNameStyles()[id.slice(3)];
    if (m?.preset) return { design: m.preset.design || "ygg", names: { ...NAMES_VALUES, ...m.preset.names } };
  }
  if (PORT_LOOKS.includes(id)) return { design: "look", names: { ...NAMES_VALUES, ...OWN3[id] || {}, font: lookFont(id) } };
  return { design: "ygg", names: { ...NAMES_VALUES, ...OWN3[id] || OWN3.none, font: OWN3[id] ? lookFont(id) : "" } };
}
var lookNames = (look) => ({ ...NAMES_VALUES, ...OWN3[look] || OWN3.none });
var fromOf2 = (p) => p.names?.from || p.look;
var valuesOf2 = (p) => ({ design: p.pieces?.names === "look" || !p.pieces?.names ? PORT_LOOKS.includes(p.look) ? "look" : "ygg" : p.pieces.names, names: { ...NAMES_VALUES, ...pick(p.names) } });
var pick = (n) => Object.fromEntries(KEYS.filter((k) => n && k in n).map((k) => [k, n[k]]));
var PRESET_PATHS2 = KEYS.map((k) => "names." + k);
var readPath2 = (v, path) => v.names[path.slice(6)];
var same2 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
var presetValue2 = (p, path) => readPath2(presetOf2(fromOf2(p)), path);
function changedPaths2(p) {
  const now = valuesOf2(p), pre = presetOf2(fromOf2(p));
  const ownFont = (path) => path === "names.font" && !readPath2(now, path) && fromOf2(p) === p.look;
  return PRESET_PATHS2.filter((path) => !ownFont(path) && !same2(readPath2(now, path), readPath2(pre, path)));
}
function writePath2(p, path, v) {
  p.names ??= {};
  p.names[path.slice(6)] = v;
}
function startFrom2(p, id, keep) {
  const mine = keep ? new Set(changedPaths2(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf2(id), out = [];
  for (const path of PRESET_PATHS2) {
    if (mine.has(path)) continue;
    const v = readPath2(pre, path);
    if (!same2(v, readPath2(valuesOf2(p), path))) out.push(path);
    writePath2(p, path, v);
  }
  p.names.from = id;
  const d = PORT_LOOKS.includes(id) ? id : presetOf2(id).design;
  p.pieces ??= {};
  if (isFamily("names", d)) {
    if (p.pieces.names !== d) out.push("$design");
    p.pieces.names = d;
  } else if (isFamily("names", p.pieces.names)) {
    p.pieces.names = "ygg";
    out.push("$design");
  }
  return out;
}
function migrateNames(p) {
  const n = p.names || {};
  const look = PORT_LOOKS.includes(p.look) ? "none" : p.look || "asgard";
  const base = lookNames(look);
  const out = { ...n };
  if (!n.on) for (const k of ["font", "size", "weight", "case", "spacing", "italic"]) out[k] = base[k];
  for (const k of KEYS) if (!(k in out)) out[k] = base[k];
  out.from = p.look || "asgard";
  out.v = 2;
  delete out.on;
  return out;
}
function portOf(p) {
  const v = p.pieces?.names;
  if (PORT_LOOKS.includes(v)) return v;
  return (!v || v === "look") && PORT_LOOKS.includes(p.look) ? p.look : "";
}
function migrateNames3(p) {
  const port = portOf(p);
  if (port) {
    const base = lookNames(port);
    for (const k of KEYS) p.names[k] = base[k];
  }
  p.names.v = 3;
}
function reasons2(p, pieceOf2) {
  const n = valuesOf2(p).names;
  const fam2 = "";
  const r = {};
  for (const k of KEYS) r["names." + k] = fam2;
  const gWhy = fam2 || (n.glow === "none" ? "No glow" : n.glow === "custom" ? "Set by your custom glow" : "");
  for (const k of ["glowColor", "glowAlpha", "glowSize"]) r["names." + k] = gWhy;
  if (!fam2 && n.glow === "shadow") r["names.glowColor"] = "A drop shadow is always dark";
  const uWhy = fam2 || (n.ul === "none" ? "No underline" : "");
  for (const k of ["ulThick", "ulColor", "ulAlpha"]) r["names." + k] = uWhy;
  return r;
}

// src/settings/comp.js
var COMP_DEFAULTS = {
  from: "",
  fill: "own",
  fillHex: "",
  fillAlpha: 100,
  blur: "st",
  blurSize: 10,
  border: true,
  line: "solid",
  thick: 1,
  color: "edge",
  hex: "",
  alpha: 100,
  sides: "all",
  css: "1px solid #000000",
  rounding: "set",
  radius: 10,
  round: "bottom",
  shadow: "none",
  shadowColor: "accent",
  shadowHex: "",
  shadowAlpha: 40,
  shadowSize: 18,
  shadowCss: "0 8px 24px rgb(0 0 0 / .35)",
  focus: "faint",
  font: "chat",
  prompt: "none",
  promptText: ">",
  // 3.76: over a brought-in style's design (it keeps its own look; these start as its own: own / -1 / empty)
  dFont: "own",
  dRadius: -1,
  dFill: "",
  dEdge: ""
};
var COMP_DFONTS = [["own", "The design's own"], ...[["chat", "Message font"], ["ui", "Interface font"], ["heading", "Heading font"], ["mono", "Typewriter (mono)"]]];
var COMP_FILLS = [["own", "Style's own"], ["tint", "Blur tint"], ["surface", "Surface"], ["surface2", "Raised"], ["bg", "Page"], ["deep", "Deep"], ["clear", "See-through"], ["custom", "Your own"]];
var COMP_BLURS = [["none", "None"], ["theme", "The theme's"], ["st", "SillyTavern's"], ["blur", "Set here"]];
var COMP_ROUNDING = [["theme", "The style's"], ["set", "Set here"]];
var COMP_LINES = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["custom", "Custom…"]];
var COMP_COLORS = [["edge", "The style's edge"], ["accent", "Accent"], ["warm", "Warm accent"], ["text", "Text"], ["line", "Line"], ["custom", "Your own"]];
var COMP_SIDES = [["all", "All round"], ["top", "Top only"], ["tb", "Top and bottom"]];
var COMP_ROUND = [["all", "All corners"], ["bottom", "Bottom corners"], ["top", "Top corners"]];
var COMP_SHADOWS = [["none", "None"], ["soft", "Soft shadow"], ["strong", "Strong shadow"], ["glow", "Glow"], ["hard", "Hard offset"], ["custom", "Custom…"]];
var COMP_FOCUS = [["none", "Nothing"], ["faint", "A faint outline (SillyTavern's)"], ["line", "Accent border"], ["glow", "An accent glow"]];
var COMP_FONTS = [["chat", "Message font"], ["ui", "Interface font"], ["heading", "Heading font"], ["mono", "Typewriter (mono)"]];
var COMP_PROMPTS = [["none", "None"], ["mark", "A mark before the text"]];
var COMP_ART = [["index", "Index card"], ["sheet", "Typing sheet"]];
var ART = COMP_ART.map(([id]) => id);
var MODERN = { blur: "theme", rounding: "theme", round: "all", shadow: "custom", shadowCss: "var(--lrt-shadow-sm)" };
var OWN4 = {
  none: {},
  moonlit: {},
  asgard: { sides: "top" },
  // Parchment with its ornate details on: a gilded bar across the top instead of the line, and a shadow
  asgardOrnate: { border: false, shadow: "custom", shadowCss: "0 -6px 18px rgba(0, 0, 0, .4)" },
  tavern: { blur: "none" },
  halcyon: { blur: "blur", blurSize: 10, shadow: "custom", shadowCss: "inset 0 -2px 0 color-mix(in srgb, var(--lrt-accent) 70%, transparent), 0 10px 24px -14px var(--lrt-accent)" },
  glass: { color: "custom", hex: "#ffffff14", shadow: "custom", shadowCss: "0 12px 34px rgb(0 0 0 / .3), inset 0 1px 0 rgb(255 255 255 / .06)" },
  ink: { blur: "none", shadow: "none" },
  tva: { blur: "none", thick: 1.5, shadow: "custom", shadowCss: "var(--tva-glow-box)" },
  amber: { blur: "none", thick: 2, shadow: "custom", shadowCss: "inset 0 0 18px rgb(0 0 0 / .5)", focus: "glow" },
  mystic: { rounding: "set", radius: 999, round: "all", shadow: "custom", shadowCss: "var(--my-glow)" },
  quest: { shadow: "custom", shadowCss: "0 8px 24px rgb(0 0 0 / .35)" },
  // 3.59 (rows only)
  cathedral: { color: "accent", alpha: 45, shadow: "custom", shadowCss: "0 10px 28px rgb(0 0 0 / .45)", focus: "line" },
  stream: { color: "accent", alpha: 70, radius: 2, round: "all", blur: "blur", blurSize: 10, shadow: "custom", shadowCss: "0 0 18px color-mix(in srgb, var(--lrt-accent) 28%, transparent)", focus: "glow" },
  arcade: { blur: "none", fill: "surface", thick: 3, color: "text", alpha: 85, radius: 0, round: "all", shadow: "custom", shadowCss: "inset 3px 3px 0 rgb(255 255 255 / .1), 4px 4px 0 rgb(0 0 0 / .5)", focus: "line" },
  artdeco: { color: "accent", alpha: 60, radius: 0, round: "all", shadow: "none", focus: "line" },
  tome: { color: "text", alpha: 26, radius: 16, round: "all", shadow: "none", focus: "line" }
  // 3.64
};
var RADIUS_VAR = { tva: "--lrt-radius", amber: "--lrt-radius-lg", quest: "--lrt-radius-lg" };
var OLD = {
  plain: { fill: "surface", blur: "none", border: true, thick: 1, color: "line", sides: "top", radius: 0, round: "all", shadow: "none", focus: "none" },
  card: { fill: "surface2", blur: "none", border: true, thick: 1, color: "line", sides: "all", radius: 12, round: "all", shadow: "custom", shadowCss: "var(--lrt-shadow-sm)", focus: "line" },
  pill: { fill: "surface2", blur: "none", border: true, thick: 1, color: "line", sides: "all", radius: 999, round: "all", shadow: "custom", shadowCss: "var(--lrt-shadow-sm)", focus: "none" },
  float: { fill: "surface2", fillAlpha: 75, blur: "blur", blurSize: 12, border: true, thick: 1, color: "line", sides: "all", radius: 12, round: "all", shadow: "custom", shadowCss: "var(--lrt-shadow)", focus: "none" },
  terminal: { fill: "deep", blur: "none", border: true, thick: 1, color: "accent", alpha: 55, sides: "all", radius: 0, round: "all", shadow: "custom", shadowCss: "0 0 0 1px rgb(0 0 0 / .4)", focus: "glow", font: "mono", prompt: "mark", promptText: ">" },
  inked: { fill: "surface", blur: "none", border: true, thick: 2, color: "text", sides: "all", radius: 0, round: "all", shadow: "hard", shadowSize: 13, shadowAlpha: 100, shadowColor: "text", focus: "none" }
};
var myCompStyles = () => store().compStyles || {};
var compArea = (p) => {
  const f = p.comp?.from;
  if (f === "none" || OWN_LOOKS.includes(f)) return f;
  return OWN_LOOKS.includes(p.look) ? p.look : "none";
};
var lookComp = (look, p) => ({ ...COMP_DEFAULTS, ...isModern(p?.look ?? look) ? MODERN : {}, ...OWN4[look] || OWN4.none, ...look === "asgard" && p?.ornate ? OWN4.asgardOrnate : {}, from: "" });
var barsOn = (p) => p?.bars === true;
function presetOf3(id, p) {
  if (id && id.startsWith("my:")) {
    const m = myCompStyles()[id.slice(3)];
    if (m?.preset) return { design: m.preset.design || "values", comp: { ...COMP_DEFAULTS, ...m.preset.comp, from: "" } };
  }
  if (PORT_LOOKS.includes(id)) return { design: "look", comp: lookComp("none", p) };
  return { design: "values", comp: lookComp(id, p) };
}
var KEYS2 = Object.keys(COMP_DEFAULTS).filter((k) => k !== "from");
var fromOf3 = (p) => p.comp?.from || p.look;
var designOf = (v) => v === "look" || ART.includes(v) || isFamily("composer", v) ? v : "values";
var valuesOf3 = (p) => ({ design: designOf(p.iface?.composer), comp: { ...COMP_DEFAULTS, ...p.comp || {} } });
var PRESET_PATHS3 = ["iface.composer", ...KEYS2.map((k) => "comp." + k)];
var readPath3 = (v, path) => path === "iface.composer" ? v.design : v.comp[path.slice(5)];
var same3 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
var presetValue3 = (p, path) => readPath3(presetOf3(fromOf3(p), p), path);
function changedPaths3(p) {
  const now = valuesOf3(p), pre = presetOf3(fromOf3(p), p);
  const rest = now.design !== "values" && pre.design !== "values";
  return PRESET_PATHS3.filter((path) => !same3(readPath3(now, path), readPath3(pre, path)) && (path === "iface.composer" || !rest));
}
function writePath3(p, path, v) {
  p.iface ??= {};
  p.comp ??= { ...COMP_DEFAULTS };
  if (path === "iface.composer") p.iface.composer = v;
  else p.comp[path.slice(5)] = v;
}
function startFrom3(p, id, keep) {
  const mine = keep ? new Set(changedPaths3(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf3(id, p), out = [];
  for (const path of PRESET_PATHS3) {
    if (mine.has(path)) continue;
    const v = readPath3(pre, path);
    if (!same3(v, readPath3(valuesOf3(p), path))) out.push(path);
    writePath3(p, path, v);
  }
  p.comp.from = id;
  if (!keep && !String(id).startsWith("my:")) p.bars = id === "asgard";
  return out;
}
function migrateComp(p) {
  const look = p.look || "asgard", own = !PORT_LOOKS.includes(look);
  const w = p.iface?.composer || "look";
  p.iface ??= {};
  let comp = lookComp(own ? look : "none", p), from = look;
  if (w === "look" || w === "auto" || !w) p.iface.composer = own ? "values" : "look";
  else if (w === "none" || OWN_LOOKS.includes(w)) {
    comp = lookComp(w, p);
    from = w;
    p.iface.composer = "values";
  } else if (OLD[w]) {
    comp = { ...lookComp(own ? look : "none", p), ...OLD[w] };
    p.iface.composer = "values";
  }
  return { ...comp, from, v: 1 };
}
function reasons3(p) {
  const v = valuesOf3(p), c = v.comp;
  const art = v.design !== "values" ? v.design === "look" ? "The style's own design draws the typing box" : "A whole drawing from a style is on" : "";
  const r = {};
  for (const k of KEYS2) r["comp." + k] = art;
  for (const k of ["dFont", "dRadius", "dFill", "dEdge"]) r["comp." + k] = "";
  if (art) return r;
  const bars = barsOn(p) ? "The parchment writing field is on (top of this page): it draws this" : "";
  if (bars) {
    for (const k of ["fill", "fillHex", "fillAlpha", "blur", "blurSize", "border", "line", "thick", "color", "hex", "alpha", "sides", "css", "rounding", "radius", "round", "shadow", "shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss", "focus"]) r["comp." + k] = bars;
    return r;
  }
  const custom = c.line === "custom" ? parseLine(c.css) : null;
  const bWhy = !c.border ? "Border is off" : "";
  for (const k of ["line", "css", "sides"]) r["comp." + k] = bWhy;
  r["comp.thick"] = bWhy || (custom && custom.w !== null ? "Set by your custom border" : "");
  for (const k of ["color", "alpha"]) r["comp." + k] = bWhy || (custom && custom.c ? "Set by your custom border" : "");
  r["comp.fillAlpha"] = c.fill === "clear" ? "See-through has no colour" : "";
  r["comp.blurSize"] = c.blur !== "blur" ? c.blur === "none" ? "No blur" : c.blur === "theme" ? "Follows the theme's Blur behind (Interface → Panels)" : "Set by SillyTavern's Blur Strength" : "";
  r["comp.radius"] = c.rounding === "theme" ? "Follows the style's rounding" : "";
  r["comp.round"] = c.rounding !== "theme" && Number(c.radius) <= 0 ? "Square corners" : "";
  const sWhy = c.shadow === "none" ? "No shadow or glow" : c.shadow === "custom" ? "Set by your custom shadow" : "";
  for (const k of ["shadowSize", "shadowAlpha"]) r["comp." + k] = sWhy;
  r["comp.shadowColor"] = sWhy || (["soft", "strong"].includes(c.shadow) ? "Soft and strong shadows are always dark" : "");
  r["comp.promptText"] = c.prompt === "none" ? "No mark" : "";
  return r;
}

// src/settings/pan.js
var PAN_DEFAULTS = {
  from: "",
  fill: "own",
  fillHex: "",
  fillAlpha: 100,
  texture: "own",
  blur: "own",
  blurSize: 16,
  border: "own",
  line: "solid",
  thick: 1,
  color: "line",
  hex: "",
  alpha: 100,
  css: "1px solid #000000",
  shadow: "own",
  shadowColor: "accent",
  shadowHex: "",
  shadowAlpha: 40,
  shadowSize: 20,
  shadowCss: "0 16px 40px rgb(0 0 0 / .5)",
  hFont: "own",
  hSize: "own",
  hCase: "own",
  hSpace: "own",
  hColor: "own",
  hHex: "",
  hRule: "own",
  hPrefix: ""
};
var OWN1 = ["own", "Style's own"];
var PAN_FILLS = [OWN1, ["surface", "Surface"], ["surface2", "Raised"], ["bg", "Page"], ["deep", "Deep"], ["custom", "Your own"]];
var PAN_TEXTURES = [OWN1, ["none", "None"], ["grain", "Paper grain"], ["sheen", "Glass sheen"], ["lines", "Scan lines"]];
var PAN_BLURS = [OWN1, ["none", "None"], ["theme", "The theme's"], ["set", "Set here"]];
var PAN_BORDERS = [OWN1, ["none", "None"], ["line", "A line"]];
var PAN_LINES = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["custom", "Custom…"]];
var PAN_COLORS = [["line", "Line"], ["accentline", "Soft accent"], ["accent", "Accent"], ["warm", "Warm accent"], ["text", "Text"], ["custom", "Your own"]];
var PAN_SHADOWS = [OWN1, ["none", "None"], ["soft", "Soft shadow"], ["strong", "Strong shadow"], ["glow", "Glow"], ["hard", "Hard offset"], ["custom", "Custom…"]];
var PAN_HFONTS = [OWN1, ["ui", "Interface"], ["heading", "Heading"], ["mono", "Mono"]];
var PAN_HSIZES = [OWN1, ["small", "Smaller"], ["normal", "Normal"], ["large", "Larger"]];
var PAN_HCASES = [OWN1, ["none", "As written"], ["uppercase", "Capitals"], ["small-caps", "Small caps"]];
var PAN_HSPACES = [OWN1, ["normal", "Normal"], ["wide", "Wide"], ["wider", "Wider"]];
var PAN_HCOLORS = [OWN1, ["text", "Text"], ["muted", "Muted"], ["accent", "Accent"], ["warm", "Warm accent"], ["custom", "Your own"]];
var PAN_HRULES = [OWN1, ["none", "None"], ["line", "A line under them"]];
var KEYS3 = Object.keys(PAN_DEFAULTS).filter((k) => k !== "from");
var OLD2 = {
  solid: { fill: "surface", texture: "none", blur: "none", border: "line", thick: 1, color: "line", shadow: "custom", shadowCss: "var(--lrt-shadow)" },
  glass: { fill: "surface", fillAlpha: 62, texture: "sheen", blur: "set", blurSize: 18, border: "line", thick: 1, color: "custom", hex: "#ffffff1f", shadow: "custom", shadowCss: "var(--lrt-shadow)" },
  paper: { fill: "surface", texture: "grain", border: "line", thick: 1, color: "warm", alpha: 35, shadow: "custom", shadowCss: "var(--lrt-shadow)" },
  terminal: { fill: "deep", texture: "lines", blur: "none", border: "line", thick: 1, color: "accentline", shadow: "custom", shadowCss: "0 0 0 1px rgb(0 0 0 / .5), 0 0 24px color-mix(in srgb, var(--lrt-accent) 12%, transparent)" },
  inked: { fill: "surface", texture: "none", blur: "none", border: "line", thick: 2, color: "text", shadow: "hard", shadowSize: 20, shadowAlpha: 100, shadowColor: "text" }
};
var OLD_HEADS = {
  plain: { hFont: "ui", hCase: "none", hSpace: "normal", hColor: "text" },
  rule: { hRule: "line" },
  caps: { hFont: "ui", hSize: "small", hCase: "uppercase", hSpace: "wider", hColor: "muted" },
  display: { hFont: "heading", hColor: "warm", hSpace: "wide" },
  terminal: { hFont: "mono", hCase: "uppercase", hSpace: "wider", hColor: "accent", hPrefix: "// " }
};
var myPanStyles = () => store().panStyles || {};
function presetOf4(id) {
  if (id && id.startsWith("my:")) {
    const m = myPanStyles()[id.slice(3)];
    if (m?.preset) return { design: m.preset.design || "values", pan: { ...PAN_DEFAULTS, ...m.preset.pan, from: "" } };
  }
  return { design: PORT_LOOKS.includes(id) ? "look" : "values", pan: { ...PAN_DEFAULTS, from: "" } };
}
var fromOf4 = (p) => p.pan?.from || p.look;
var designOf2 = (v) => v === "look" || isFamily("panels", v) ? v : "values";
var valuesOf4 = (p) => ({ design: designOf2(p.iface?.panels), pan: { ...PAN_DEFAULTS, ...p.pan || {} } });
var PRESET_PATHS4 = ["iface.panels", ...KEYS3.map((k) => "pan." + k)];
var readPath4 = (v, path) => path === "iface.panels" ? v.design : v.pan[path.slice(4)];
var same4 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
var presetValue4 = (p, path) => readPath4(presetOf4(fromOf4(p)), path);
function changedPaths4(p) {
  const now = valuesOf4(p), pre = presetOf4(fromOf4(p));
  const rest = now.design !== "values" && pre.design !== "values";
  return PRESET_PATHS4.filter((path) => !same4(readPath4(now, path), readPath4(pre, path)) && (path === "iface.panels" || !rest) && !hidden(now.pan, path));
}
function hidden(v, path) {
  const k = path.slice(4);
  if (["fillHex", "fillAlpha"].includes(k)) return v.fill === "own" || k === "fillHex" && v.fill !== "custom";
  if (k === "blurSize") return v.blur !== "set";
  if (["line", "thick", "color", "hex", "alpha", "css"].includes(k)) return v.border !== "line";
  if (["shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss"].includes(k)) return ["own", "none"].includes(v.shadow);
  if (k === "hHex") return v.hColor !== "custom";
  return false;
}
function writePath4(p, path, v) {
  p.iface ??= {};
  p.pan ??= { ...PAN_DEFAULTS };
  if (path === "iface.panels") p.iface.panels = v;
  else p.pan[path.slice(4)] = v;
}
function startFrom4(p, id, keep) {
  const mine = keep ? new Set(changedPaths4(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf4(id), out = [];
  for (const path of PRESET_PATHS4) {
    if (mine.has(path)) continue;
    const v = readPath4(pre, path);
    if (!same4(v, readPath4(valuesOf4(p), path))) out.push(path);
    writePath4(p, path, v);
  }
  p.pan.from = id;
  return out;
}
function migratePan(p) {
  const look = p.look || "asgard", own = !PORT_LOOKS.includes(look);
  p.iface ??= {};
  const w = p.iface.panels || "look";
  let pan = { ...PAN_DEFAULTS }, from = look;
  if (w === "look" || !w) p.iface.panels = own ? "values" : "look";
  else if (w === "none" || OWN_LOOKS.includes(w)) {
    from = w;
    p.iface.panels = "values";
  } else if (OLD2[w]) {
    Object.assign(pan, OLD2[w]);
    p.iface.panels = "values";
  }
  const h = p.iface.headers;
  if (OLD_HEADS[h]) Object.assign(pan, OLD_HEADS[h]);
  p.iface.headers = "look";
  return { ...pan, from, v: 1 };
}
function reasons4(p) {
  const v = valuesOf4(p), c = v.pan;
  const r = {};
  for (const k of KEYS3) r["pan." + k] = "";
  const own = "The style's own";
  r["pan.fillAlpha"] = c.fill === "own" ? own : "";
  r["pan.blurSize"] = c.blur !== "set" ? c.blur === "own" ? own : c.blur === "none" ? "No blur" : "Follows Blur behind below" : "";
  const custom = c.line === "custom" ? parseLine(c.css) : null;
  const bWhy = c.border !== "line" ? c.border === "own" ? "The style's own border" : "No border" : "";
  for (const k of ["line", "css"]) r["pan." + k] = bWhy;
  r["pan.thick"] = bWhy || (custom && custom.w !== null ? "Set by your custom border" : "");
  for (const k of ["color", "alpha"]) r["pan." + k] = bWhy || (custom && custom.c ? "Set by your custom border" : "");
  const sWhy = ["own", "none"].includes(c.shadow) ? c.shadow === "own" ? "The style's own shadow" : "No shadow or glow" : c.shadow === "custom" ? "Set by your custom shadow" : "";
  for (const k of ["shadowSize", "shadowAlpha"]) r["pan." + k] = sWhy;
  r["pan.shadowColor"] = sWhy || (["soft", "strong"].includes(c.shadow) ? "Soft and strong shadows are always dark" : "");
  return r;
}

// src/settings/bar.js
var BAR_DEFAULTS = {
  from: "",
  fill: "own",
  fillHex: "",
  fillAlpha: 100,
  edge: "own",
  edgeThick: 1,
  edgeColor: "line",
  edgeHex: "",
  edgeAlpha: 100,
  shadow: "own",
  shadowColor: "accent",
  shadowHex: "",
  shadowAlpha: 40,
  shadowSize: 16,
  shadowCss: "0 0 24px rgb(0 0 0 / .4)",
  icons: "own",
  iconHex: "",
  active: "own",
  activeHex: "",
  // 3.59: a menu button under the pointer
  hover: "own",
  hoverColor: "accent",
  hoverHex: "",
  hoverIcon: "own",
  hoverIconHex: "",
  hoverShape: "own",
  hoverGrow: false
};
var OWN12 = ["own", "Style's own"];
var BAR_FILLS = [OWN12, ["surface", "Surface"], ["surface2", "Raised"], ["bg", "Page"], ["deep", "Deep"], ["clear", "See-through"], ["custom", "Your own"]];
var BAR_EDGES = [OWN12, ["none", "None"], ["line", "A line"]];
var BAR_COLORS = [["line", "Line"], ["accentline", "Soft accent"], ["accent", "Accent"], ["warm", "Warm accent"], ["text", "Text"], ["custom", "Your own"]];
var BAR_SHADOWS = [OWN12, ["none", "None"], ["soft", "Soft shadow"], ["strong", "Strong shadow"], ["glow", "Glow"], ["custom", "Custom…"]];
var BAR_HOVERS = [OWN12, ["none", "Nothing"], ["tint", "Tint"], ["fill", "Filled"], ["outline", "Outline"], ["glow", "Glow"], ["bar", "Side bar"]];
var BAR_HOVER_ICONS = [OWN12, ["text", "Text"], ["accent", "Accent"], ["warm", "Warm accent"], ["dark", "Dark"], ["custom", "Your own"]];
var BAR_HOVER_SHAPES = [OWN12, ["square", "Square"], ["rounded", "Rounded"], ["round", "Round"]];
var BAR_ICONS = [OWN12, ["text", "Text"], ["muted", "Muted"], ["accent", "Accent"], ["warm", "Warm accent"], ["custom", "Your own"]];
var KEYS4 = Object.keys(BAR_DEFAULTS).filter((k) => k !== "from");
var myBarStyles = () => store().barStyles || {};
var chromeFor = (id, p) => !id || id === p?.look ? "look" : id;
function presetOf5(id, p) {
  if (id && id.startsWith("my:")) {
    const m = myBarStyles()[id.slice(3)];
    if (m?.preset) return { chrome: chromeFor(m.preset.chrome, p), bar: { ...BAR_DEFAULTS, ...m.preset.bar, from: "" } };
  }
  const ok = id === "none" || OWN_LOOKS.includes(id) || PORT_LOOKS.includes(id);
  return { chrome: ok ? chromeFor(id, p) : "look", bar: { ...BAR_DEFAULTS, from: "" } };
}
var fromOf5 = (p) => p.bar?.from || p.look;
var valuesOf5 = (p) => ({ chrome: chromeFor(p.finish?.chrome, p), bar: { ...BAR_DEFAULTS, ...p.bar || {} } });
var PRESET_PATHS5 = ["finish.chrome", ...KEYS4.map((k) => "bar." + k)];
var readPath5 = (v, path) => path === "finish.chrome" ? v.chrome : v.bar[path.slice(4)];
var same5 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
var presetValue5 = (p, path) => readPath5(presetOf5(fromOf5(p), p), path);
function hidden2(v, path) {
  const k = path.slice(4);
  if (["fillHex", "fillAlpha"].includes(k)) return ["own", "clear"].includes(v.fill) || k === "fillHex" && v.fill !== "custom";
  if (k.startsWith("edge") && k !== "edge") return v.edge !== "line" || k === "edgeHex" && v.edgeColor !== "custom";
  if (k.startsWith("shadow") && k !== "shadow") return ["own", "none"].includes(v.shadow);
  if (k === "iconHex") return v.icons !== "custom";
  if (k === "activeHex") return v.active !== "custom";
  if (k === "hoverColor") return ["own", "none"].includes(v.hover);
  if (k === "hoverHex") return ["own", "none"].includes(v.hover) || v.hoverColor !== "custom";
  if (k === "hoverIconHex") return v.hoverIcon !== "custom";
  return false;
}
function changedPaths5(p) {
  const now = valuesOf5(p), pre = presetOf5(fromOf5(p), p);
  return PRESET_PATHS5.filter((path) => !same5(readPath5(now, path), readPath5(pre, path)) && !(path !== "finish.chrome" && hidden2(now.bar, path)));
}
function writePath5(p, path, v) {
  p.finish ??= {};
  p.bar ??= { ...BAR_DEFAULTS };
  if (path === "finish.chrome") p.finish.chrome = v;
  else p.bar[path.slice(4)] = v;
}
function startFrom5(p, id, keep) {
  const mine = keep ? new Set(changedPaths5(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf5(id, p), out = [];
  for (const path of PRESET_PATHS5) {
    if (mine.has(path)) continue;
    const v = readPath5(pre, path);
    if (!same5(v, readPath5(valuesOf5(p), path))) out.push(path);
    writePath5(p, path, v);
  }
  p.bar.from = id;
  return out;
}
function migrateBar(p) {
  const g = p.glass || {}, bar2 = { ...BAR_DEFAULTS };
  if (g.railClear) bar2.fill = "clear";
  else if (g.railColor) {
    bar2.fill = "custom";
    bar2.fillHex = g.railColor;
  }
  if (g.iconColor) {
    bar2.icons = "custom";
    bar2.iconHex = g.iconColor;
  }
  if (p.glass) {
    p.glass.railClear = false;
    p.glass.railColor = "";
    p.glass.iconColor = "";
  }
  const ch = p.finish?.chrome;
  return { ...bar2, from: ch && ch !== "look" ? ch : p.look || "asgard", v: 1 };
}
function reasons5(p) {
  const b = valuesOf5(p).bar, r = {};
  const own = "The style's own";
  if (menuMode() !== "rail") {
    const why = "For the rail: pick Rail under Menu above";
    for (const k of ["fill", "fillHex", "fillAlpha", "edge", "edgeThick", "edgeColor", "edgeHex", "edgeAlpha", "shadow", "shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss"]) r["bar." + k] = why;
    return r;
  }
  r["bar.fillAlpha"] = b.fill === "own" ? own : b.fill === "clear" ? "See-through has no colour" : "";
  const eWhy = b.edge !== "line" ? b.edge === "own" ? "The style's own edge" : "No edge line" : "";
  for (const k of ["edgeThick", "edgeColor", "edgeAlpha"]) r["bar." + k] = eWhy;
  const sWhy = b.fill === "clear" ? "A see-through rail has no shadow" : ["own", "none"].includes(b.shadow) ? b.shadow === "own" ? "The style's own shadow" : "No shadow or glow" : b.shadow === "custom" ? "Set by your custom shadow" : "";
  r["bar.shadow"] = b.fill === "clear" ? sWhy : "";
  r["bar.shadowCss"] = b.fill === "clear" ? sWhy : "";
  for (const k of ["shadowSize", "shadowAlpha"]) r["bar." + k] = sWhy;
  r["bar.shadowColor"] = sWhy || (["soft", "strong"].includes(b.shadow) ? "Soft and strong shadows are always dark" : "");
  return r;
}

// src/settings/picks.js
var uidOf = () => "s" + Math.random().toString(36).slice(2, 8);
var ROW_PARTS = {
  box: {
    noun: "Message box",
    key: "boxStyles",
    fromOf,
    setFrom: (p, id) => {
      p.box ??= {};
      p.box.from = id;
    },
    changed: (p) => changedPaths(p),
    snapshot: (p) => {
      const v = valuesOf(p);
      return { border: v.border, depth: v.depth, box: { ...v.box, from: "" }, msg: { ...v.msg }, shape: { ...v.shape } };
    }
  },
  avatar: {
    noun: "Avatar",
    key: "avStyles",
    fromOf: (p) => p.av?.from || p.look,
    setFrom: (p, id) => {
      p.av ??= {};
      p.av.from = id;
    },
    changed: (p) => changedPaths6(p, pieceOf),
    snapshot: (p) => {
      const v = valuesOf6(p, pieceOf);
      return { kind: v.kind, shape: v.shape, radius: v.radius, frame: v.frame, av: { ...v.av, from: "" } };
    }
  },
  names: {
    noun: "Names",
    key: "nameStyles",
    fromOf: fromOf2,
    setFrom: (p, id) => {
      p.names ??= {};
      p.names.from = id;
    },
    changed: (p) => changedPaths2(p),
    snapshot: (p) => {
      const v = valuesOf2(p);
      return { design: v.design, names: { ...v.names, from: "" } };
    }
  },
  comp: {
    noun: "Typing box",
    key: "compStyles",
    fromOf: fromOf3,
    setFrom: (p, id) => {
      p.comp ??= {};
      p.comp.from = id;
    },
    changed: (p) => changedPaths3(p),
    snapshot: (p) => {
      const v = valuesOf3(p);
      return { design: v.design, comp: { ...v.comp, from: "" } };
    }
  },
  pan: {
    noun: "Panels",
    key: "panStyles",
    fromOf: fromOf4,
    setFrom: (p, id) => {
      p.pan ??= {};
      p.pan.from = id;
    },
    changed: (p) => changedPaths4(p),
    snapshot: (p) => {
      const v = valuesOf4(p);
      return { design: v.design, pan: { ...v.pan, from: "" } };
    }
  },
  bar: {
    noun: "Rail and menu",
    key: "barStyles",
    fromOf: fromOf5,
    setFrom: (p, id) => {
      p.bar ??= {};
      p.bar.from = id;
    },
    changed: (p) => changedPaths5(p),
    snapshot: (p) => {
      const v = valuesOf5(p);
      return { chrome: v.chrome === "look" ? p.look : v.chrome, bar: { ...v.bar, from: "" } };
    }
  }
};
var stable = (o) => JSON.stringify(o, Object.keys(flat(o)).sort());
function flat(o, out = {}) {
  if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
    out[k] = 1;
    flat(v, out);
  }
  return out;
}
function syncPicks(s, id) {
  const p = s.profiles?.[id];
  if (!p) return false;
  let touched2 = false;
  const picks = p.picks && typeof p.picks === "object" ? p.picks : (p.picks = {}, touched2 = true, p.picks);
  for (const [part, R5] of Object.entries(ROW_PARTS)) {
    const from = R5.fromOf(p);
    let pick2;
    try {
      if (!R5.changed(p).length) pick2 = from;
      else {
        const lib = s[R5.key] ??= {};
        const cur = picks[part]?.startsWith?.("my:") ? picks[part].slice(3) : "";
        const own = cur && lib[cur]?.owner === id ? cur : Object.keys(lib).find((k) => lib[k]?.owner === id && lib[k]?.part === part);
        const preset = R5.snapshot(p);
        if (own) {
          const st = lib[own];
          if (stable(st.preset) !== stable(preset) || st.base !== from) {
            st.preset = preset;
            st.base = from;
            touched2 = true;
          }
          if (st.name !== `${p.name || "Theme"}: ${R5.noun}`) {
            st.name = `${p.name || "Theme"}: ${R5.noun}`;
            touched2 = true;
          }
          pick2 = "my:" + own;
        } else {
          const nid = uidOf();
          lib[nid] = { name: `${p.name || "Theme"}: ${R5.noun}`, part, owner: id, base: from, preset };
          pick2 = "my:" + nid;
          touched2 = true;
        }
      }
    } catch (err) {
      console.warn("[Yggdrasil] picks:", part, err);
      continue;
    }
    if (picks[part] !== pick2) {
      picks[part] = pick2;
      touched2 = true;
    }
  }
  return touched2;
}
function syncAllPicks(s) {
  let touched2 = false;
  for (const id of Object.keys(s.profiles || {})) touched2 = syncPicks(s, id) || touched2;
  return dropOrphans(s) || touched2;
}
function dropOrphans(s) {
  let touched2 = false;
  for (const R5 of Object.values(ROW_PARTS)) {
    const lib = s[R5.key];
    if (!lib) continue;
    for (const [k, st] of Object.entries(lib)) {
      if (!st?.owner) continue;
      const p = s.profiles?.[st.owner];
      const used = Object.values(s.profiles || {}).some((t) => Object.values(t.picks || {}).includes("my:" + k) || Object.values(ROW_PARTS).some((r) => r.fromOf(t) === "my:" + k));
      if (!p || !used) {
        delete lib[k];
        touched2 = true;
      }
    }
  }
  return touched2;
}
var listable = (lib) => Object.fromEntries(Object.entries(lib || {}).filter(([, st]) => !st?.owner));
function stylesFor(s, p) {
  const out = {};
  for (const [part, R5] of Object.entries(ROW_PARTS)) {
    for (const ref of /* @__PURE__ */ new Set([p.picks?.[part], R5.fromOf(p)])) {
      if (!ref?.startsWith?.("my:")) continue;
      const st = s[R5.key]?.[ref.slice(3)];
      if (st) (out[R5.key] ??= {})[ref.slice(3)] = structuredClone(st);
    }
  }
  return out;
}
function adoptStyles(s, p, styles, newId) {
  if (!styles || typeof styles !== "object") return;
  const remap = {};
  for (const R5 of Object.values(ROW_PARTS)) {
    const incoming = styles[R5.key];
    if (!incoming || typeof incoming !== "object") continue;
    const lib = s[R5.key] ??= {};
    for (const [oldId, st] of Object.entries(incoming)) {
      if (!st?.preset) continue;
      const nid = uidOf();
      lib[nid] = { ...structuredClone(st), ...st.owner ? { owner: newId } : {} };
      remap["my:" + oldId] = "my:" + nid;
    }
  }
  for (const [part, R5] of Object.entries(ROW_PARTS)) {
    if (remap[R5.fromOf(p)]) R5.setFrom(p, remap[R5.fromOf(p)]);
    if (p.picks?.[part] && remap[p.picks[part]]) p.picks[part] = remap[p.picks[part]];
  }
}

// src/settings/avatar.js
var AV_DEFAULTS = {
  from: "",
  // the border round the picture
  border: false,
  line: "solid",
  thick: 2,
  color: "accent",
  hex: "",
  alpha: 100,
  gap: 0,
  css: "3px solid #000000",
  // a line inside the picture
  inner: false,
  innerLine: "solid",
  innerThick: 1,
  innerColor: "accent",
  innerHex: "",
  innerAlpha: 60,
  innerIn: 4,
  innerCss: "1px solid #ffffff",
  // a second, outer ring
  ring2: false,
  ring2Line: "solid",
  ring2Thick: 1,
  ring2Color: "line",
  ring2Hex: "",
  ring2Alpha: 100,
  ring2Gap: 2,
  ring2Css: "1px dashed #ffffff",
  // light or shadow round it
  glow: "none",
  glowColor: "accent",
  glowHex: "",
  glowAlpha: 85,
  glowSize: 14,
  glowCss: "0 0 12px 2px #f3c46b"
};
var AV_LINES = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["groove", "Groove"], ["ridge", "Ridge"], ["gradient", "Gradient"], ["custom", "Custom…"]];
var AV_LINES_PLAIN = AV_LINES.filter(([id]) => id !== "gradient");
var AV_COLORS = [["accent", "Accent"], ["warm", "Warm accent"], ["accent2", "Second accent"], ["text", "Text"], ["line", "Line"], ["speaker", "Speaker"], ["custom", "Your own"]];
var AV_GLOWS = [["none", "None"], ["soft", "Soft glow"], ["strong", "Strong glow"], ["drop", "Drop shadow"], ["hard", "Hard shadow"], ["custom", "Custom…"]];
var AV_KINDS = [["picture", "Picture"], ["portrait", "Portrait"], ["panel", "Panel"], ["letter", "Letter"], ["none", "None"]];
var CUT_SHAPES = ["angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"];
var LINE_IDS = AV_LINES.map(([id]) => id);
var CSS_LINES = ["solid", "double", "dashed", "dotted", "groove", "ridge", "inset", "outset"];
var RING = {
  line: { border: true, thick: 1, color: "accent", alpha: 60 },
  strong: { border: true, thick: 2, color: "line", alpha: 100 },
  ring: { border: true, thick: 1, color: "accent", alpha: 55, gap: 2, glow: "drop", glowSize: 16, glowAlpha: 40 },
  hair: { border: true, thick: 1, color: "text", alpha: 22 },
  edge: { border: true, thick: 1, color: "accent", alpha: 30 },
  shadow: { glow: "drop", glowSize: 18, glowAlpha: 35 }
};
var ring = (id) => ({ line: "solid", gap: 0, ...RING[id] || {} });
var OWN5 = {
  none: { kind: "picture", shape: "circle", av: {} },
  asgard: { kind: "portrait", shape: "square", frame: "ornate", av: {} },
  moonlit: { kind: "picture", shape: "circle", av: ring("strong") },
  tavern: { kind: "picture", shape: "circle", av: ring("strong") },
  halcyon: { kind: "picture", shape: "angled", av: ring("edge") },
  glass: { kind: "picture", shape: "rounded", radius: 16, av: ring("strong") },
  ink: { kind: "picture", shape: "circle", av: ring("hair") },
  tva: { kind: "picture", shape: "rounded", radius: 6, av: ring("line") },
  amber: { kind: "picture", shape: "rounded", radius: 12, av: ring("line") },
  // 3.10: Mystic's dashed rune ring and Fantasy Quest's gold ring were drawn by the style itself
  mystic: { kind: "picture", shape: "circle", av: { ...ring("ring"), ring2: true, ring2Line: "dashed", ring2Thick: 1, ring2Color: "accent", ring2Alpha: 48, ring2Gap: 2 } },
  quest: { kind: "picture", shape: "circle", av: { border: true, line: "solid", thick: 2.5, color: "accent", alpha: 100, gap: 1 } },
  // 3.59
  cathedral: { kind: "picture", shape: "gothic", av: { border: true, line: "solid", thick: 1.5, color: "accent", alpha: 90, gap: 0, glow: "drop", glowSize: 14, glowAlpha: 30 } },
  stream: { kind: "picture", shape: "hex", av: { border: true, line: "solid", thick: 2, color: "accent", alpha: 100, gap: 0, glow: "drop", glowSize: 14, glowAlpha: 70 } },
  arcade: { kind: "picture", shape: "square", av: { border: true, line: "solid", thick: 3, color: "text", alpha: 100, gap: 0 } },
  tome: { kind: "picture", shape: "circle", av: { border: true, line: "solid", thick: 1, color: "accent", alpha: 55, gap: 0 } },
  // 3.64
  artdeco: { kind: "picture", shape: "octagon", av: { border: true, line: "solid", thick: 1.5, color: "accent", alpha: 100, gap: 0, ring2: true, ring2Line: "solid", ring2Thick: 1, ring2Color: "accent", ring2Alpha: 55, ring2Gap: 4 } }
};
var myStyles = () => store().avStyles || {};
function presetOf6(id) {
  if (id && id.startsWith("my:")) {
    const m = myStyles()[id.slice(3)];
    if (m?.preset) return fullPreset(m.preset);
  }
  if (PORT_LOOKS.includes(id)) return fullPreset({ kind: "picture", shape: isFamily("avatar", id) ? "own" : "circle", frame: isFamily("avatar", id) ? id : "", av: {} });
  return fullPreset(OWN5[id] || OWN5.none);
}
var fullPreset = (o) => ({ kind: o.kind || "picture", shape: o.shape || "circle", radius: o.radius ?? 12, frame: o.frame || "", av: { ...AV_DEFAULTS, ...o.av || {}, from: "" } });
function frameOf(p, pieceOf2) {
  const d = pieceOf2(p, "avatar");
  if (isFamily("avatar", d)) return d;
  return p.chat?.avFrame === "ornate" ? "ornate" : "";
}
var kindOf = (p) => {
  const k = p.chat?.avatar;
  return k === "own" || k === "tall" ? k === "tall" ? "portrait" : "picture" : ["picture", "portrait", "panel", "letter", "none"].includes(k) ? k : "picture";
};
function valuesOf6(p, pieceOf2) {
  return { kind: kindOf(p), shape: p.chat?.shape || "circle", radius: Number(p.chat?.avRadius ?? 12), frame: frameOf(p, pieceOf2), av: { ...AV_DEFAULTS, ...p.av || {} } };
}
var PRESET_PATHS6 = ["chat.avatar", "chat.shape", "chat.avRadius", "$frame", ...Object.keys(AV_DEFAULTS).filter((k) => k !== "from").map((k) => "av." + k)];
var readPath6 = (v, path) => path === "chat.avatar" ? v.kind : path === "chat.shape" ? v.shape : path === "chat.avRadius" ? v.radius : path === "$frame" ? v.frame : v.av[path.slice(3)];
function presetValue6(p, path) {
  const pre = presetOf6(p.av?.from || p.look);
  if (path === "chat.avatar" && kindOf(p) === pre.kind) return p.chat?.avatar;
  return readPath6(pre, path);
}
var same6 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
function changedPaths6(p, pieceOf2) {
  const now = valuesOf6(p, pieceOf2), pre = presetOf6(p.av?.from || p.look);
  return PRESET_PATHS6.filter((path) => !same6(readPath6(now, path), readPath6(pre, path)));
}
function writePath6(p, path, v) {
  p.chat ??= {};
  p.av ??= { ...AV_DEFAULTS };
  if (path === "chat.avatar") {
    p.chat.avatar = v === "picture" && p.chat.avatar === "own" ? "own" : v;
  } else if (path === "chat.shape") p.chat.shape = v;
  else if (path === "chat.avRadius") p.chat.avRadius = Number(v);
  else if (path === "$frame") setFrame(p, v);
  else p.av[path.slice(3)] = v;
}
function setFrame(p, v) {
  p.pieces ??= {};
  p.chat ??= {};
  if (isFamily("avatar", v)) {
    p.pieces.avatar = v;
    p.chat.shape = "own";
    if (p.chat.avFrame === "ornate") p.chat.avFrame = "none";
    if (p.chat.avatar === "own") p.chat.avatar = "picture";
  } else {
    p.pieces.avatar = OWN_LOOKS.includes(p.look) ? "look" : "ygg";
    p.chat.avFrame = v === "ornate" ? "ornate" : "none";
    if (p.chat.shape === "own") p.chat.shape = "circle";
    if (p.chat.avatar === "own") p.chat.avatar = "picture";
  }
  for (const k of ["avhover", "avtreat"]) {
    if (isFamily(k, v)) p.pieces[k] = v;
    else if (isFamily(k, p.pieces[k])) p.pieces[k] = "none";
  }
}
function startFrom6(p, id, keep, pieceOf2) {
  const mine = keep ? new Set(changedPaths6(p, pieceOf2)) : /* @__PURE__ */ new Set();
  const pre = presetOf6(id), out = [];
  for (const path of ["$frame", ...PRESET_PATHS6.filter((x) => x !== "$frame")]) {
    if (mine.has(path)) continue;
    const v = readPath6(pre, path), was = readPath6(valuesOf6(p, pieceOf2), path);
    if (!same6(v, was)) out.push(path);
    writePath6(p, path, v);
  }
  p.av.from = id;
  return out;
}
function migrateAv(p) {
  const c = p.chat || {};
  const area = p.pieces?.avatar === "none" ? "none" : OWN_LOOKS.includes(p.pieces?.avatar) ? p.pieces.avatar : OWN_LOOKS.includes(p.look) ? p.look : "none";
  const av = { ...AV_DEFAULTS };
  const ringId = c.noAvatarBorder ? "none" : c.avRing;
  Object.assign(av, ring(ringId));
  if (!RING[ringId] || c.avatar === "portrait" || c.avatar === "tall") {
    av.border = false;
    if (RING[ringId]?.glow) av.glow = "none";
  }
  if (area === "quest") Object.assign(av, OWN5.quest.av);
  if (area === "mystic") Object.assign(av, OWN5.mystic.av);
  if (ROW_LOOKS.includes(area)) Object.assign(av, OWN5[area].av);
  const inset = c.avatar === "portrait" || c.avatar === "tall" ? 6 : 3;
  if (c.avFrame === "line") Object.assign(av, { inner: true, innerLine: "solid", innerThick: 1, innerColor: "accent", innerAlpha: 60, innerIn: inset });
  if (c.avFrame === "double") Object.assign(av, { inner: true, innerLine: "double", innerThick: 3, innerColor: "accent", innerAlpha: 60, innerIn: inset - 1 });
  if (c.avGlow) Object.assign(av, { glow: "soft", glowSize: 14, glowAlpha: 85, glowColor: c.avGlowColor ? "custom" : "speaker", glowHex: c.avGlowColor || "" });
  av.from = p.look || "asgard";
  return av;
}
function parseLine(text3) {
  const out = { w: null, st: null, c: null, err: "" };
  for (const t of String(text3 || "").trim().split(/\s+/)) {
    if (!t) continue;
    const tl = t.toLowerCase();
    if (/^\d*\.?\d+(px)?$/.test(tl)) out.w = parseFloat(tl);
    else if (CSS_LINES.includes(tl)) out.st = tl;
    else if (tl.startsWith("#")) {
      if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(tl)) out.c = tl;
      else {
        out.err = `${t} isn't a colour: it needs 3, 4, 6 or 8 digits after #`;
        break;
      }
    } else if (globalThis.CSS?.supports?.("color", tl)) out.c = tl;
    else {
      out.err = `Didn't understand "${t}"`;
      break;
    }
  }
  if (!out.err && out.w !== null && (out.w < 0 || out.w > 40)) out.err = "Keep the thickness between 0 and 40 px";
  return out;
}
function parseShadow(text3) {
  const t = String(text3 || "").trim();
  if (!t) return { ok: false, err: "Type a shadow, like 0 0 12px 2px #f3c46b" };
  if (/[;{}<>]|url\(/i.test(t)) return { ok: false, err: "Only a shadow: no ; { } or url()" };
  if (globalThis.CSS?.supports && !CSS.supports("box-shadow", t)) return { ok: false, err: "That isn't a shadow the browser can draw" };
  return { ok: true, value: t };
}
function parseNote(kind, text3) {
  if (kind === "shadow") {
    const r2 = parseShadow(text3);
    return r2.ok ? { ok: true, text: "Drawn as typed" } : { ok: false, text: r2.err };
  }
  const r = parseLine(text3);
  if (r.err) return { ok: false, text: r.err };
  return { ok: true, text: "Read as: " + [r.w !== null ? r.w + " px" : "thickness from the row below", r.st || "solid", r.c || "colour from the row below"].join(" · ") };
}
function reasons6(p, pieceOf2, aroundOf) {
  const v = valuesOf6(p, pieceOf2), a = v.av, k = v.kind;
  const none = k === "none", portrait = k === "portrait", fam2 = isFamily("avatar", v.frame);
  const cut = !portrait && CUT_SHAPES.includes(v.shape);
  const NA = "No avatar is shown";
  const famWhy = "";
  const ornWhy = v.frame === "ornate" ? "Parchment's frame draws its own lines" : "";
  const bWhy = ornWhy || (!a.border ? "Border is off" : "");
  const innerOff = fam2 && k === "own" ? "The style's frame draws inside the picture itself" : cut ? "Not with cut shapes" : v.frame === "ornate" ? "Parchment's frame already has inner lines" : "";
  const iWhy = innerOff || (!a.inner ? "Inner border is off" : "");
  const own = (onWhy, more = "") => none ? NA : famWhy || onWhy || more;
  const custom = a.line === "custom" ? parseLine(a.css) : null;
  const icustom = a.innerLine === "custom" ? parseLine(a.innerCss) : null;
  const around = aroundOf?.(p);
  const r = {
    "chat.shape": none ? NA : portrait ? "A portrait is always a tall card" : v.shape === "own" && !fam2 ? "Pick a shape: there is no frame to take one from" : "",
    "chat.avRadius": none ? NA : famWhy || (portrait ? "Set the portrait's corners below" : !["rounded", "tall"].includes(v.shape) ? v.shape === "circle" ? "A circle has no corners" : v.shape === "square" ? "Square keeps sharp corners (pick Rounded square)" : "Cut shapes have no corners to round" : ""),
    "$frame": none ? NA : portrait && fam2 ? "A style's frame is drawn for a small picture, so it rests on a portrait" : "",
    "av.border": own(ornWhy),
    "av.line": own(bWhy),
    "av.css": own(bWhy),
    "av.thick": own(bWhy || (custom && custom.w !== null ? "Set by your custom border" : "")),
    "av.color": own(bWhy || (custom && custom.c ? "Set by your custom border" : "")),
    "av.alpha": own(bWhy || (custom && custom.c ? "Set by your custom border" : "")),
    "av.gap": own(bWhy || (portrait ? "A portrait's border sits on its edge" : cut ? "Cut shapes sit flush against their border" : "")),
    "av.inner": own(innerOff),
    "av.innerLine": own(iWhy),
    "av.innerCss": own(iWhy),
    "av.innerThick": own(iWhy || (icustom && icustom.w !== null ? "Set by your custom line" : "")),
    "av.innerColor": own(iWhy || (icustom && icustom.c ? "Set by your custom line" : "")),
    "av.innerAlpha": own(iWhy || (icustom && icustom.c ? "Set by your custom line" : "")),
    "av.innerIn": own(iWhy),
    "av.ring2": own(portrait ? "A portrait fills its column: no room outside it" : cut ? "Not with cut shapes" : a.border && a.line === "gradient" ? "Not with a gradient border" : ""),
    "av.glow": own(["mat", "halo", "ring"].includes(around) ? "Avatar extras → Around it already draws round the picture" : "")
  };
  for (const k2 of ["ring2Line", "ring2Thick", "ring2Color", "ring2Alpha", "ring2Gap", "ring2Css"]) r["av." + k2] = r["av.ring2"] || (!a.ring2 ? "Second ring is off" : "");
  for (const k2 of ["glowColor", "glowAlpha", "glowSize"]) r["av." + k2] = r["av.glow"] || (a.glow === "none" ? "No glow or shadow" : a.glow === "custom" ? "Set by your custom shadow" : "");
  if (a.glow === "drop" && !r["av.glowColor"]) r["av.glowColor"] = "A drop shadow is always dark";
  r["av.glowCss"] = r["av.glow"];
  return r;
}
function settle(p, path, pieceOf2) {
  const v = valuesOf6(p, pieceOf2), a = p.av;
  const cut = v.kind !== "portrait" && CUT_SHAPES.includes(v.shape);
  if (cut && a.border && !["solid", "custom"].includes(a.line)) {
    a.line = "solid";
    return "Border line set to Solid: cut shapes take a solid border.";
  }
  if (v.kind === "portrait" && a.border && a.line === "gradient") {
    a.line = "solid";
    return "Border line set to Solid: a portrait can't take a gradient border.";
  }
  if (path === "av.line" && a.line === "gradient" && a.ring2) {
    a.ring2 = false;
    return "Second ring turned off: it can't go with a gradient border.";
  }
  if (!LINE_IDS.includes(a.line)) a.line = "solid";
  return "";
}
function lineChoices(p, pieceOf2) {
  const v = valuesOf6(p, pieceOf2);
  const cut = v.kind !== "portrait" && CUT_SHAPES.includes(v.shape);
  return AV_LINES.map(([id, l]) => [id, l, cut && !["solid", "custom"].includes(id) || v.kind === "portrait" && id === "gradient"]);
}

// src/util/dom.js
function svgUrl(svg2) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg2)}")`;
}
function el(id, tag, parent) {
  let node = document.getElementById(id);
  if (!node) {
    node = document.createElement(tag);
    node.id = id;
    (parent || document.head).appendChild(node);
  }
  return node;
}
function removeEl(id) {
  document.getElementById(id)?.remove();
}
var esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// src/ornaments.js
var CROWN = [
  "M10.500 24C10.500 18 12.500 15 16 15s5.500 3 5.500 9z",
  // helm dome
  "M10.500 21.500C3 21 .8 11 6 1 6.800 8 10.500 12.500 14.200 15.500z",
  // left horn
  "M21.500 21.500c7.500-.5 9.700-10.500 4.500-20.500C25.200 8 21.500 12.500 17.800 15.500z",
  // right horn
  "M16 4.500l2.200 9.500-2.200 2.500-2.200-2.500z",
  // crest fin
  "M9 24.500h14v3H9z"
  // band
];
var crownPaths = () => CROWN.map((d) => `<path d="${d}"/>`).join("");
var STAR_PATH = "M32 14l4.500 11.500L48 22l-6.500 10L48 42l-11.500-3.500L32 50l-4.500-11.500L16 42l6.500-10L16 22l11.500 3.500z";
function crestUrl(color) {
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="${color}">${crownPaths()}</g></svg>`);
}
var SEAL_ICONS = [
  ["crown", "Horned crown"],
  ["star", "Star"],
  ["hammer", "Hammer"],
  ["valknut", "Valknut"],
  ["rune", "Rune (Algiz)"],
  ["letter", "Letter (type it below)"],
  ["fa", "Font Awesome icon (type its name below)"],
  ["none", "Plain (no mark)"]
];
var faCache = /* @__PURE__ */ new Map();
var glyphListeners = [];
function onGlyphDrawn(fn) {
  glyphListeners.push(fn);
}
function faClasses(name) {
  const parts = String(name || "").trim().toLowerCase().split(/\s+/).filter(Boolean).map((w) => /^fa-/.test(w) || /^fa[srb]$/.test(w) ? w : "fa-" + w);
  if (!parts.some((w) => /^fa-(solid|regular|brands)$|^fa[srb]$/.test(w))) parts.unshift("fa-solid");
  return parts.filter((w) => /^[a-z0-9-]+$/.test(w)).join(" ");
}
function faGlyph(name, color) {
  const cls = faClasses(name);
  const key = cls + "|" + color;
  if (faCache.has(key)) return faCache.get(key);
  faCache.set(key, null);
  (async () => {
    let url = "";
    try {
      const i = document.createElement("i");
      i.className = cls;
      i.style.cssText = "position:absolute;left:-9999px;top:0";
      document.body.appendChild(i);
      const before = getComputedStyle(i, "::before");
      const glyph = (before.content || "").replace(/^["']|["']$/g, "");
      const family = before.fontFamily, weight = before.fontWeight || "900";
      i.remove();
      if (glyph && glyph !== "none" && glyph !== "normal") {
        await document.fonts.load(`${weight} 96px ${family}`, glyph);
        const c = document.createElement("canvas");
        c.width = c.height = 128;
        const g = c.getContext("2d");
        g.font = `${weight} 96px ${family}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        const m = g.measureText(glyph);
        const y = 64 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        g.fillStyle = color;
        g.fillText(glyph, 64, y);
        url = c.toDataURL("image/png");
      }
    } catch (err) {
      console.warn("[Yggdrasil] could not draw icon", name, err);
    }
    faCache.set(key, url);
    for (const fn of glyphListeners) fn();
  })();
  return null;
}
function sealMark(kind, hi, lo, letter, fa) {
  const ink = `fill="${lo}" fill-opacity=".8"`;
  const line = `fill="none" stroke="${lo}" stroke-opacity=".82" stroke-linecap="round" stroke-linejoin="round"`;
  switch (kind) {
    case "crown":
      return `<g transform="translate(19.2 20.2) scale(.8)" ${ink}>${crownPaths()}</g>`;
    case "star":
      return `<path d="${STAR_PATH}" ${ink}/><circle cx="32" cy="32" r="4" fill="${hi}" fill-opacity=".5"/>`;
    case "hammer":
      return `<g ${ink}><path d="M19 19h26l-2.500 5.500L45 30H19l2.500-5.500z"/><path d="M29.600 30h4.800v13h-4.800z"/><circle cx="32" cy="45.500" r="2.800"/></g>`;
    case "valknut":
      return `<g ${line} stroke-width="2.200"><path d="M32 18l8 13.500H24z"/><path d="M27.500 25.500l8 13.500h-16z"/><path d="M36.500 25.500l8 13.500h-16z"/></g>`;
    case "rune":
      return `<g ${line} stroke-width="3.600"><path d="M32 18v28M32 32L22.500 20M32 32l9.500-12"/></g>`;
    case "letter": {
      const ch = esc(String(letter || "").trim().slice(0, 2) || "A");
      return `<text x="32" y="40.500" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${ch.length > 1 ? 18 : 23}" font-weight="700" ${ink}>${ch}</text>`;
    }
    case "fa": {
      const png = faGlyph(fa || "dragon", lo);
      return png ? `<image href="${png}" x="20" y="20" width="24" height="24" opacity=".85"/>` : "";
    }
    default:
      return "";
  }
}
function sealUrl(kind, wax, letter, fa) {
  const hi = shade(wax, 0.32), lo = shade(wax, -0.5), mid = shade(wax, -0.2);
  const blob = "M32 3c6 0 9 4 15 5s10 6 9 13 5 9 3 16-6 9-8 14-8 7-14 7-9 4-15 0-9-5-12-11-8-8-6-15 3-9 4-15 8-9 13-11 7-3 11-3z";
  const mark3 = sealMark(kind, hi, lo, letter, fa);
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${wax}"/><stop offset="1" stop-color="${lo}"/></radialGradient></defs><path d="${blob}" fill="url(#g)"/><path d="${blob}" fill="none" stroke="${mid}" stroke-width="1.6" stroke-opacity=".7" transform="translate(32 32) scale(.8) translate(-32 -32)"/><circle cx="32" cy="32" r="19.500" fill="none" stroke="${lo}" stroke-opacity=".55" stroke-width="2"/>` + mark3 + `</svg>`
  );
}
function cornerSvg(c, rot) {
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g transform="rotate(${rot} 24 24)"><g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><path d="M3 33V3h30" stroke-width="1.8"/><path d="M8 24V8h16" stroke-width="1"/><path d="M33 3c5 0 7.500 3.500 5.500 6.500-1.700 2.500-5.500 1.500-4.800-1.200" stroke-width="1.4"/><path d="M3 33c0 5 3.500 7.500 6.500 5.500 2.500-1.700 1.500-5.500-1.200-4.800" stroke-width="1.4"/><path d="M8 8l6.500 6.500" stroke-width="1.2"/><path d="M24 8c3 0 4 3 2 4.500M8 24c0 3 3 4 4.500 2" stroke-width="1"/></g><g fill="${c}"><circle cx="3" cy="3" r="2.600"/><path d="M17 13.500l3.500 3.500-3.500 3.500-3.500-3.500z"/><circle cx="33" cy="3" r="1.300"/><circle cx="3" cy="33" r="1.300"/></g></g></svg>`
  );
}
var corners = (c) => [0, 90, 180, 270].map((r) => cornerSvg(c, r));
function dividerSvg(c) {
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 16"><g fill="none" stroke="${c}" stroke-linecap="round"><path d="M46 8c6 0 8-5 13-5M94 8c-6 0-8-5-13-5" stroke-width="1.2"/><path d="M46 8c6 0 8 5 13 5M94 8c-6 0-8 5-13 5" stroke-width="1.2"/></g><g fill="${c}"><path d="M70 1l7 7-7 7-7-7z"/><circle cx="56" cy="8" r="1.800"/><circle cx="84" cy="8" r="1.800"/><circle cx="40" cy="8" r="1.200"/><circle cx="100" cy="8" r="1.200"/></g></svg>`
  );
}
function fleuronSvg(c) {
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><g fill="${c}"><path d="M10 2l3.200 8L10 18l-3.200-8z"/><path d="M2 10l8-2.400 8 2.400-8 2.400z" fill-opacity=".75"/><circle cx="10" cy="10" r="1.600" fill-opacity=".5"/></g></svg>`
  );
}

// src/theme/text.js
var MES = "html.lrt-on #chat .mes .mes_text";
var cssString = (t) => '"' + [...t].map((ch) => {
  const c = ch.codePointAt(0);
  return c < 32 || c > 126 || ch === '"' || ch === "\\" ? `\\${c.toString(16)} ` : ch;
}).join("") + '"';
var glyphCache = /* @__PURE__ */ new Map();
function glyphFor(input) {
  const raw = String(input ?? "").trim().slice(0, 40);
  if (!raw) return { content: '"✦"', font: "" };
  if (glyphCache.has(raw)) return glyphCache.get(raw);
  let out = { content: cssString(raw.slice(0, 6)), font: "" };
  if (/^[a-z0-9 -]+$/i.test(raw) && raw.length > 1) {
    const i = document.createElement("i");
    i.className = faClasses(raw);
    i.style.cssText = "position:absolute;left:-9999px;top:0";
    document.body.appendChild(i);
    const b = getComputedStyle(i, "::before");
    const ch = (b.content || "").replace(/^["']|["']$/g, "");
    if (ch && ch !== "none" && ch !== "normal") {
      const fam2 = String(b.fontFamily || "").replace(/[^\w\s,"'-]/g, "");
      out = { content: cssString(ch), font: `font-family: ${fam2} !important; font-weight: ${b.fontWeight || 900} !important;` };
    }
    i.remove();
  }
  glyphCache.set(raw, out);
  return out;
}
var BREAK_SHAPES = { line: { line: "solid" }, double: { line: "double" }, fade: { line: "solid", fade: true }, ornament: { line: "solid", orn: "one" }, glyphs: { line: "none", orn: "three" }, space: { line: "none", orn: "none" } };
function breakCss(p, drawing = "") {
  const b = p.breaks || {};
  if (b.style === "values") return dividerCss(b, `${MES} hr`, "var(--lrt-break-look)");
  return placeCss(b, drawing) + "\n" + (drawing ? overDrawingCss(b, drawing) : "");
}
var BREAK_ALIGNS = [["left", "Left"], ["center", "Centre"], ["right", "Right"]];
var sides = (a) => a === "left" ? ["0", "auto"] : a === "right" ? ["auto", "0"] : ["auto", "auto"];
function placeCss(b, id) {
  const page2 = id === "journal" ? ":not(.lrt-pc-text-journal)" : "";
  const HR = `html.lrt-on${page2}:not(#lrtx):not(#lrty):not(#lrtz) :is(.mes_text, .mes_reasoning) hr`;
  const [l, r] = sides(b.align);
  const w = Number(b.dWidth) || 0;
  return `${HR} { margin-left: ${l} !important; margin-right: ${r} !important; text-align: ${b.align === "left" || b.align === "right" ? b.align : "center"} !important;${w ? ` width: ${num(w, 10, 100, 100)}% !important; max-width: 100% !important;` : ""} }`;
}
var DRAWING_COLOUR = {
  comic: (c) => `--ht-ink: ${c} !important;`,
  typewriter: (c) => `color: ${c} !important;`,
  aphelion: (c) => `--aph-holo-beam: linear-gradient(90deg, transparent, ${c} 50%, transparent) !important; --aph-holo-glow: color-mix(in srgb, ${c} 30%, transparent) !important;`,
  cyberdeck: (c) => `--deck-primary: ${c} !important; --deck-edge-voice: ${c} !important;`,
  journal: (c) => `--journal-primary-ink: ${c} !important;`
};
var DRAWING_FIXED_SIZE = ["journal"];
var drawingTakesColour = (id) => !!DRAWING_COLOUR[id];
var drawingTakesSize = (id) => !DRAWING_FIXED_SIZE.includes(id);
function overDrawingCss(b, id) {
  const HR = "html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) :is(.mes_text, .mes_reasoning) hr";
  const d = [];
  const sp = Number(b.dSpace) || 0, c = okColor(b.dColor);
  if (drawingTakesSize(id) && sp) d.push(`margin-top: ${num(sp, 0.2, 4, 1)}em !important; margin-bottom: ${num(sp, 0.2, 4, 1)}em !important;`);
  if (c && DRAWING_COLOUR[id]) d.push(DRAWING_COLOUR[id](c));
  return d.length ? `${HR} { ${d.join(" ")} }` : "";
}
function dividerCss(b, hr, fallback) {
  const c = okColor(b.color) || fallback;
  const w = num(b.width, 10, 100, 60), sp = num(b.space, 0, 4, 1.4), t = num(b.thick, 1, 6, 1), sz = num(b.size, 0.6, 3, 1);
  const line = ["solid", "double", "dashed", "dotted", "steps", "ticks", "taper"].includes(b.line) ? b.line : "none";
  const orn2 = ["one", "three", "dots"].includes(b.orn) ? b.orn : "none";
  const g = glyphFor(b.glyph);
  const lineH = line === "double" ? t * 2 + 3 : line === "steps" ? t * 3 + 6 : line === "ticks" ? t + 6 : line === "taper" ? t + 2 : t;
  const tall = orn2 !== "none" ? `max(${lineH}px, ${sz * 1.2}em)` : `${lineH}px`;
  const out = [
    `${hr} { display: block !important; position: relative !important; overflow: visible !important; box-sizing: border-box !important; width: ${w}% !important; height: ${line === "none" && orn2 === "none" ? "0" : tall} !important; margin: ${line === "none" && orn2 === "none" ? sp * 1.5 : sp}em ${sides(b.align)[1]} ${line === "none" && orn2 === "none" ? sp * 1.5 : sp}em ${sides(b.align)[0]} !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; opacity: 1 !important; color: ${c} !important; background: none !important; }`,
    `${hr}::before, ${hr}::after { content: none !important; }`
  ];
  if (line !== "none") {
    const seg = { solid: c, dashed: `repeating-linear-gradient(90deg, ${c} 0 ${t * 4}px, transparent ${t * 4}px ${t * 7}px)`, dotted: `repeating-linear-gradient(90deg, ${c} 0 ${t}px, transparent ${t}px ${t * 3}px)` };
    const L = (pos, wd, h = t) => `linear-gradient(${c}, ${c}) ${pos} / ${wd} ${h}px no-repeat`;
    const fill = line === "double" ? `${L("top", "100%")}, ${L("bottom", "100%")}` : line === "steps" ? `${L("center top", "100%")}, ${L("center", "66%")}, ${L("center bottom", "33%")}` : line === "ticks" ? `${L("center", "100%")}, ${L("left center", "16px", t + 4)}, ${L("right center", "16px", t + 4)}, repeating-linear-gradient(90deg, ${c} 0 1px, transparent 1px 12px) center / 100% ${t + 6}px no-repeat` : line === "taper" ? `linear-gradient(90deg, transparent, ${c} 50%, transparent) center / 100% ${t}px no-repeat, linear-gradient(90deg, transparent 20%, ${c} 50%, transparent 80%) center / 100% ${t + 2}px no-repeat` : line === "solid" ? c : seg[line];
    const masks = [];
    if (b.fade) masks.push("linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent)");
    if (orn2 !== "none") {
      const gap = orn2 === "three" ? sz * 3.2 + 0.6 : orn2 === "dots" ? sz * 2.1 + 0.5 : sz * 0.9 + 0.5;
      masks.push(`linear-gradient(90deg, #000 calc(50% - ${gap}em), transparent calc(50% - ${gap}em), transparent calc(50% + ${gap}em), #000 calc(50% + ${gap}em))`);
    }
    const mask = masks.length ? `-webkit-mask: ${masks.join(", ")}; mask: ${masks.join(", ")}; ${masks.length > 1 ? "-webkit-mask-composite: source-in; mask-composite: intersect;" : ""}` : "";
    out.push(`${hr}::before { content: "" !important; display: block !important; opacity: 1 !important; position: absolute !important; left: 0 !important; right: 0 !important; top: 50% !important; height: ${lineH}px !important; transform: translateY(-50%) !important; background: ${fill} !important; ${mask} }`);
  }
  if (orn2 !== "none") {
    const content = orn2 === "three" ? g.content.replace(/^"(.*)"$/, '"$1   $1   $1"') : orn2 === "dots" ? g.content.replace(/^"(.*)"$/, '"·  ·  $1  ·  ·"') : g.content;
    out.push(`${hr}::after { content: ${content} !important; display: block !important; position: absolute !important; left: 50% !important; top: 50% !important; transform: translate(-50%, -52%) !important; ${g.font} font-size: ${sz}em !important; line-height: 1 !important; white-space: pre !important; color: ${c} !important; ${orn2 === "three" ? "letter-spacing: .15em !important;" : ""} }`);
  }
  return out.join("\n");
}
var THOUGHT_SEL = {
  code: `${MES} :not(pre) > code`,
  strong: `${MES} strong`,
  del: `${MES} :is(del, s)`
};
var mark = (kind, colour6) => {
  if (kind === "tint") return `background: color-mix(in srgb, ${colour6} 14%, transparent) !important; border-radius: 3px !important; padding: 0 .15em !important; -webkit-box-decoration-break: clone; box-decoration-break: clone;`;
  if (kind === "underline") return `text-decoration: underline 1px color-mix(in srgb, ${colour6} 55%, transparent) !important; text-underline-offset: .22em !important;`;
  if (kind === "pill") return `background: color-mix(in srgb, ${colour6} 16%, transparent) !important; border-radius: 999px !important; padding: .05em .5em !important; -webkit-box-decoration-break: clone; box-decoration-break: clone;`;
  return "";
};
function speechCss(p) {
  const s = p.speech || {};
  if (!s.on) return "";
  const out = [];
  const qColour = "var(--SmartThemeQuoteColor)";
  out.push(`${MES} q { font-weight: ${s.qBold ? 700 : "inherit"} !important; font-style: ${s.qItalic ? "italic" : "inherit"} !important; ${mark(s.qMark, qColour)} }`);
  out.push(`${MES} :is(em, i):not(q *) { font-style: ${s.aItalic ? "italic" : "normal"} !important; ${s.aDim ? "opacity: .8;" : ""} }`);
  const sel = THOUGHT_SEL[s.tSource];
  if (sel) {
    const tc = okColor(s.tColor);
    const tColour = tc || "var(--lrt-em, currentColor)";
    out.push(`${sel} { font-family: inherit !important; font-size: inherit !important; font-weight: inherit !important; font-style: ${s.tItalic ? "italic" : "normal"} !important; text-decoration: none !important; color: ${tc || "inherit"} !important; background: none !important; border: 0 !important; padding: 0 !important; ${mark(s.tMark, tColour)} }`);
  }
  return out.join("\n");
}

// src/settings/ctl.js
var OWN13 = ["own", "Style's own"];
var CTL_DEFAULTS = {
  fill: "own",
  bFill: "own",
  border: "own",
  thick: 1,
  color: "strong",
  hex: "",
  corners: "own",
  shadow: "own",
  ink: "own",
  font: "own",
  bCase: "own",
  hover: "own",
  focus: "own",
  ticks: "own",
  bShape: "own"
};
var CTL_FILLS = [OWN13, ["none", "None"], ["surface", "Surface"], ["surface2", "Raised"], ["surface3", "Raised more"], ["deep", "Deep"]];
var CTL_BORDERS = [OWN13, ["none", "None"], ["line", "A line"]];
var CTL_COLORS = [["faint", "Faint line"], ["strong", "Line"], ["accentline", "Soft accent"], ["accent", "Accent"], ["text", "Text"], ["custom", "Your own"]];
var CTL_CORNERS = [OWN13, ["square", "Square"], ["small", "Slightly round"], ["theme", "The theme's rounding"], ["pill", "Fully round"]];
var CTL_SHADOWS = [OWN13, ["none", "None"], ["inset", "Pressed in"], ["hard", "Hard offset"]];
var CTL_INKS = [OWN13, ["text", "Text"], ["accent", "Accent"]];
var CTL_FONTS = [OWN13, ["ui", "Interface"], ["mono", "Mono"]];
var CTL_CASES = [OWN13, ["none", "As written"], ["caps", "Capitals"], ["bold", "Bold"]];
var CTL_BSHAPES = [OWN13, ["plaque", "Plaque"], ["slant", "Slanted"], ["pixel", "Pixel"]];
var CTL_HOVERS = [OWN13, ["soft", "A soft tint"], ["accent", "Accent outline and text"], ["fill", "Filled with the accent"], ["press", "Pressed down when clicked"]];
var CTL_FOCUS = [OWN13, ["ring", "Accent line and ring"], ["glow", "Accent line and glow"]];
var CTL_TICKS = [OWN13, ["accent", "Accent"], ["text", "Text"]];
var SCR_DEFAULTS = { show: "own", width: "own", color: "own", hex: "", track: "own", corners: "own" };
var SCR_SHOWS = [OWN13, ["shown", "Shown"], ["hidden", "Hidden"]];
var SCR_WIDTHS = [OWN13, ["thin", "Thin"], ["medium", "Medium"], ["thick", "Thick"]];
var SCR_COLORS = [OWN13, ["line", "Line"], ["accentline", "Soft accent"], ["accent", "Accent"], ["custom", "Your own"]];
var SCR_TRACKS = [OWN13, ["clear", "Clear"], ["filled", "Filled"]];
var SCR_CORNERS = [OWN13, ["round", "Round"], ["square", "Square"]];
var TYP_DEFAULTS = { shape: "own", color: "own", font: "own", type: "own", size: "own", cursor: "own" };
var TYP_SHAPES = [OWN13, ["bare", "Just the words"], ["pill", "A small pill"]];
var TYP_COLORS = [OWN13, ["faint", "Faint"], ["muted", "Muted"], ["text", "Text"], ["accent", "Accent"]];
var TYP_FONTS = [OWN13, ["ui", "Interface"], ["mono", "Mono"]];
var TYP_TYPES = [OWN13, ["none", "As written"], ["italic", "Italic"], ["caps", "Spaced capitals"]];
var TYP_SIZES = [OWN13, ["normal", "Normal"], ["small", "Small"], ["smaller", "Smaller"]];
var TYP_CURSORS = [OWN13, ["none", "None"], ["blink", "A blinking _"]];
var OLD_CTL = {
  plain: { fill: "none", bFill: "none", border: "line", thick: 1, color: "strong", corners: "small", shadow: "none", font: "ui", hover: "soft" },
  matched: { fill: "surface2", bFill: "surface3", border: "line", thick: 1, color: "faint", corners: "theme", shadow: "inset", ink: "text", hover: "accent", focus: "ring", ticks: "accent" },
  terminal: { fill: "deep", bFill: "none", border: "line", thick: 1, color: "accentline", corners: "square", shadow: "none", ink: "accent", font: "mono", bCase: "caps", hover: "fill", focus: "glow", ticks: "accent" },
  inked: { fill: "surface", bFill: "surface2", border: "line", thick: 2, color: "text", corners: "square", shadow: "hard", bCase: "bold", hover: "press", ticks: "text" }
};
var OLD_SCR = {
  thin: { show: "shown", width: "thin", color: "line", track: "clear", corners: "round" },
  accent: { show: "shown", width: "medium", color: "accentline", track: "clear", corners: "round" },
  block: { show: "shown", width: "thick", color: "accent", track: "filled", corners: "square" },
  hidden: { show: "hidden" }
};
var OLD_TYP = {
  quiet: { shape: "bare", color: "faint", type: "italic", size: "small" },
  pill: { shape: "pill", color: "muted" },
  terminal: { shape: "bare", color: "accent", font: "mono", type: "caps", size: "smaller", cursor: "blink" }
};
function migrateCtl(p) {
  const f = p.iface ??= {}, g = p.glass ??= {};
  p.ctl = { ...CTL_DEFAULTS, ...p.ctl || {}, ...OLD_CTL[f.controls] || {} };
  p.scr = { ...SCR_DEFAULTS, ...p.scr || {}, ...OLD_SCR[f.scroll] || {} };
  p.typ = { ...TYP_DEFAULTS, ...p.typ || {}, ...OLD_TYP[f.typing] || {} };
  if (String(g.scrollColor || "").trim()) {
    p.scr.color = "custom";
    p.scr.hex = String(g.scrollColor).trim();
  }
  delete f.controls;
  delete f.scroll;
  delete f.typing;
  delete g.scrollColor;
  return p;
}

// src/settings/swc.js
var OWN14 = ["own", "Style's own"];
var PAD_DEFAULT = { mode: "own", t: 0, r: 0, b: 0, l: 0, link: true };
var SWC_DEFAULTS = {
  // the layout
  layout: "own",
  side: "right",
  gap: 4,
  // the arrows
  aShape: "own",
  aFill: "own",
  aSet: "fa",
  aLeft: "chevron-left",
  aRight: "chevron-right",
  aMirror: true,
  aFillHex: "",
  aBorder: "own",
  aBorderHex: "",
  aInk: "own",
  aInkHex: "",
  aSize: 0,
  aGlyph: "own",
  aPad: { ...PAD_DEFAULT },
  // the number
  shape: "own",
  fill: "own",
  fillHex: "",
  border: "own",
  borderHex: "",
  ink: "own",
  inkHex: "",
  font: "own",
  size: 0,
  bold: "own",
  pad: { ...PAD_DEFAULT },
  format: "own",
  // 3.85.3: room round the whole row (arrows and number together), from the box's edges
  rowPad: { ...PAD_DEFAULT }
};
var SWC_LAYOUTS = [OWN14, ["around", "‹ 2/5 ›"], ["after", "‹ › 2/5"], ["before", "2/5 ‹ ›"], ["numtop", "2/5 over ‹ ›"], ["numbottom", "‹ › over 2/5"]];
var SWC_SIDES = [["left", "Left"], ["center", "Centre"], ["right", "Right"]];
var SWC_ASHAPES = [OWN14, ["plain", "Plain"], ["square", "Square"], ["rounded", "Rounded"], ["round", "Round"], ["plaque", "Plaque"], ["slant", "Slanted"], ["pixel", "Pixel"]];
var SWC_GLYPHS = [OWN14, ["chevron", "❯"], ["angle", "›"], ["caret", "▸"], ["arrow", "→"], ["custom", "Your own"]];
var SWC_SHAPES = [OWN14, ["plain", "Plain"], ["pill", "Pill"], ["box", "Box"], ["soft", "Rounded"], ["round", "Badge"], ["under", "Underline"], ["plaque", "Plaque"], ["slant", "Slanted"], ["pixel", "Pixel"]];
var SWC_FILLS = [OWN14, ["none", "None"], ["tint", "Tint"], ["surface", "Surface"], ["accent", "Accent"], ["custom", "Your own"]];
var SWC_BORDERS = [OWN14, ["none", "None"], ["line", "Line"], ["accent", "Accent"], ["custom", "Your own"]];
var SWC_INKS = [OWN14, ["muted", "Muted"], ["text", "Text"], ["accent", "Accent"], ["custom", "Your own"]];
var SWC_FONTS = [OWN14, ["ui", "Interface"], ["chat", "Chat"], ["head", "Heading"], ["mono", "Mono"]];
var SWC_BOLDS = [OWN14, ["normal", "Regular"], ["bold", "Bold"]];
var SWC_FORMATS = [OWN14, ["slash", "2/5"], ["spaced", "2 / 5"], ["of", "2 of 5"], ["current", "2"], ["word", "Reply 2 of 5"]];
function migrateSwc(p) {
  const old = p.swc || {};
  p.swc = { ...SWC_DEFAULTS, ...old };
  if (!old.pad && (Number(old.padX) || Number(old.padY))) {
    const x = Number(old.padX) || 0, y = Number(old.padY) || 0;
    p.swc.pad = { mode: "set", t: y, r: x, b: y, l: x, link: x === y };
  }
  delete p.swc.padX;
  delete p.swc.padY;
  p.swc.pad = { ...PAD_DEFAULT, ...p.swc.pad || {} };
  p.swc.aPad = { ...PAD_DEFAULT, ...p.swc.aPad || {} };
  p.swc.rowPad = { ...PAD_DEFAULT, ...p.swc.rowPad || {} };
  return p;
}

// src/settings/pcard.js
var PCARD_DEFAULTS = {
  on: false,
  width: 230,
  // the portrait's width on computers (px)
  fade: 42,
  // where the dark band starts, from the top of the picture (%)
  art: true,
  // the full-size picture instead of the avatar thumbnail
  actions: "side",
  // side, bar (attached under the box), between (in the gap under the message), st (SillyTavern's own)
  swipes: "numbers",
  // numbers (1 2 3 …, paged past 5), st (SillyTavern's own arrows)
  latest: true,
  // the newest message gets an accent ring
  travel: true,
  // 3.64.2: the picture (with its name and details) travels down long replies
  shape: "2:3",
  // 3.64.3: the picture's shape: 3:4, 2:3 or 9:16 (width : height)
  phone: "flat",
  // flat (small picture, the name line), card (the card, narrower)
  lore: false,
  // Lore used chips (any layout)
  loreAlways: "fold",
  // always-on entries: fold (one "+N always on" chip), show, hide
  loreMax: 6,
  // 3.63.1: chips shown before "+N more" (0: all)
  loreWhy: "chip",
  // 3.65.0: the keyword that brought an entry in (Lorekeeper 2.5.0): chip, tip (on hover), off
  loreGroup: "none",
  // 3.65.0: none (prompt order), book (grouped under each lorebook's name)
  loreHide: [],
  // 3.65.0: lorebooks whose entries aren't shown as chips
  loreClick: "card"
  // 3.68.0: a chip opens a card about its entry (card), or the entry in Lorekeeper (open)
};
var PCARD_ACTIONS = [["side", "A column on the right"], ["bar", "A bar under the box"], ["between", "A bar between messages"], ["st", "SillyTavern's own"]];
var PCARD_SHAPES = [["3:4", "3:4, shorter"], ["2:3", "2:3"], ["9:16", "9:16, taller"]];
var PCARD_SHAPE_K = { "3:4": 4 / 3, "2:3": 1.5, "9:16": 16 / 9 };
var PCARD_SWIPES = [["numbers", "Numbers (1 2 3 …)"], ["st", "SillyTavern's arrows"]];
var PCARD_PHONES = [["flat", "Flat: small picture, name line"], ["card", "The card, narrower"]];
var LORE_WHY = [["chip", "On the chip"], ["tip", "On hover only"], ["off", "Not shown"]];
var LORE_CLICK = [["card", "A card about the entry"], ["open", "Lorekeeper"]];
var LORE_GROUP = [["none", "In prompt order"], ["book", "Grouped by lorebook"]];
var LORE_ALWAYS = [["fold", 'One chip: "+N always on"'], ["show", "A chip each"], ["hide", "Left out"]];
var LORE_KEYS = ["lore", "loreAlways", "loreMax", "loreWhy", "loreGroup", "loreHide", "loreClick"];
function migrateLore(s) {
  if (s.ui.lore) return;
  const themes = Object.values(s.profiles || {});
  const from = [s.profiles?.[s.active], ...themes].find((t) => t?.pcard?.lore) || s.profiles?.[s.active] || {};
  const lore = {};
  for (const k of LORE_KEYS) lore[k] = structuredClone(from.pcard?.[k] ?? PCARD_DEFAULTS[k]);
  if (!Array.isArray(lore.loreHide)) lore.loreHide = [];
  s.ui.lore = lore;
}
function migratePcard(p, loreOn = false) {
  p.pcard = { ...PCARD_DEFAULTS, ...p.pcard || {} };
  if (typeof p.pcard.loreShow !== "boolean") p.pcard.loreShow = !!loreOn;
  if (!Array.isArray(p.pcard.loreHide)) p.pcard.loreHide = [];
  return p;
}

// src/settings/store.js
var isFamilyAvatar = (d) => isFamily("avatar", d);
function migrate353(p, layout2) {
  if (!p || p.v353frame) return p;
  p.v353frame = true;
  p.chat ??= {};
  const old = Number(layout2?.avatarSize);
  if (old && old !== 48 && ["picture", "letter"].includes(p.chat.avatar) && !(Number(p.chat.avPx) >= 16)) p.chat.avPx = old;
  const d = p.pieces?.avatar;
  if (d && !["look", "ygg", "none"].includes(d) && p.chat.avatar !== "own" && isFamilyAvatar(d)) p.chat.shape = "own";
  return p;
}
var avatarFor = (c) => c.avatar || "picture";
var OLD_TALL_RADIUS = { asgard: 0, moonlit: 14, tavern: 12, halcyon: 4, glass: 16, ink: 4 };
var FAMILIES = {
  gilded: { ids: ["emerald", "gilded", "frost"], name: "Gilded", old: ["Emerald Scroll", "Gilded Throne", "Frost and Silver", "Frost and Gold"] },
  halcyon: { ids: ["halcyon", "halcyonIce", "halcyonGraphite"], name: "Holographic", old: ["Halcyon: Arc Blue", "Halcyon: Ice Cyan", "Halcyon: Graphite", "Halcyon"] },
  glass: { ids: ["glass", "glassRose", "glassSmoke"], name: "Glass", old: ["Glass: Clear", "Glass: Rose Quartz", "Glass: Smoke"] },
  ink: { ids: ["ink", "inkSepia", "inkNight"], name: "Ink", old: ["Ink: Paper", "Ink: Sepia", "Ink: Night"] }
};
var lc = (v) => String(v ?? "").toLowerCase();
function keepPieces(s, id, p) {
  const pal2 = BUILTIN_PALETTES[p.palette] || s.palettes[p.palette];
  const want = pal2 ? completePalette(pal2.colors) : null;
  if (p.colors && (!want || PALETTE_KEYS.some((k) => lc(p.colors[k]) !== lc(want[k])))) {
    s.palettes["v38-" + id] = { name: `${p.name} colours`.slice(0, 40), colors: structuredClone(p.colors) };
  }
  const set = BUILTIN_FONT_SETS[p.fontSet] || s.fontSets[p.fontSet];
  if (p.urls && (!set || FONT_SET_KEYS.some((k) => (p.urls[k] || "") !== (set[k] || "")))) {
    s.fontSets["v38-" + id] = { name: `${p.name} fonts`.slice(0, 40), ...Object.fromEntries(FONT_SET_KEYS.map((k) => [k, p.urls[k] || ""])) };
  }
}
function migrate38(s) {
  s.palettes ??= {};
  s.fontSets ??= {};
  for (const [keep, fam2] of Object.entries(FAMILIES)) {
    const present = fam2.ids.filter((id) => s.profiles[id]?.builtin);
    if (!present.length) continue;
    const from = present.includes(s.active) ? s.active : present[0];
    const t = s.profiles[from];
    for (const id of present) {
      if (id === from) continue;
      keepPieces(s, id, s.profiles[id]);
      delete s.profiles[id];
    }
    if (from !== keep) {
      delete s.profiles[from];
      s.profiles[keep] = t;
    }
    if (fam2.ids.includes(s.active)) s.active = keep;
    if (fam2.old.includes(t.name)) t.name = fam2.name;
  }
  const order = [...BUILTIN_IDS.filter((id) => s.profiles[id]), ...Object.keys(s.profiles).filter((id) => !BUILTIN_IDS.includes(id))];
  s.profiles = Object.fromEntries(order.map((id) => [id, s.profiles[id]]));
  s.v38 = true;
}
function migrate3221(s) {
  const shared = Number(s.layout?.avatarW) || 175;
  for (const p of Object.values(s.profiles || {})) {
    const c = p.chat;
    if (!c) continue;
    if (!Number(c.portraitW)) c.portraitW = c.avatar === "tall" ? Number(c.rippleW) || 160 : shared;
    if (c.avatar !== "tall") continue;
    c.avatar = "portrait";
    c.portraitArt = true;
    if (!c.avCorners || c.avCorners === "look") {
      const r = Number(c.avRadius ?? 12);
      c.avCorners = r <= 2 ? "look" : r <= 9 ? "soft" : r <= 20 ? "round" : "pill";
    }
  }
  s.v3221 = true;
}
function migrate321(s) {
  for (const p of Object.values(s.profiles || {})) {
    const sp = p.speech, n = p.names;
    if (sp && p.colors) {
      if (sp.on && okColor(sp.qColor)) p.colors.quote = sp.qColor;
      if (sp.on && okColor(sp.aColor)) p.colors.em = sp.aColor;
      sp.qColor = "";
      sp.aColor = "";
    }
    if (n && !n.on) {
      n.charColor = "";
      n.userColor = "";
    }
  }
  s.v321 = true;
}
function retireStarters(s) {
  const keep = new Set([s.active, s.phoneTheme].filter(Boolean));
  const gone = [];
  for (const id of BUILTIN_IDS) {
    const p = s.profiles[id];
    if (!p) continue;
    if (keep.has(id) || p.locked) {
      p.builtin = false;
      if (p.name === DEFAULT_PROFILES[id]?.name) p.name = `${p.name} (mine)`.slice(0, 40);
      continue;
    }
    delete s.profiles[id];
    if (s.locks) delete s.locks[id];
    gone.push(id);
  }
  if (gone.length) s.dropSaved = [.../* @__PURE__ */ new Set([...s.dropSaved || [], ...gone])];
  delete s.seenBuiltins;
  s.v372 = true;
}
function migrate(s) {
  s.profiles ??= structuredClone(DEFAULTS.profiles);
  s.palettes ??= {};
  s.fontSets ??= {};
  if (!s.v38) migrate38(s);
  if (!s.v321) migrate321(s);
  if (!s.v3221) migrate3221(s);
  s.tidyMenus ??= true;
  s.letters ??= {};
  s.charPieces ??= {};
  s.speakerColors ??= {};
  s.avStyles ??= {};
  s.boxStyles ??= {};
  s.nameStyles ??= {};
  s.compStyles ??= {};
  s.panStyles ??= {};
  s.barStyles ??= {};
  if (!s.v372) retireStarters(s);
  if (!Object.keys(s.profiles).length) s.profiles = structuredClone(DEFAULTS.profiles);
  if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0];
  s.palettes ??= {};
  s.fontSets ??= {};
  if (!s.ui) {
    const cur = s.profiles[s.active] || {};
    s.ui = {
      ...structuredClone(UI_DEFAULTS),
      phone: { ...UI_DEFAULTS.phone, ...cur.phone || {} },
      noAnim: !!cur.glass?.noAnim,
      noSpinners: cur.glass?.noSpinners !== false,
      compactWI: !!cur.glass?.compactWI,
      favSymbol: cur.chat?.favSymbol || "",
      favPulse: cur.chat?.favPulse !== false
    };
  }
  const hadMotion = !!s.ui.motion;
  s.ui = { ...structuredClone(UI_DEFAULTS), ...s.ui, phone: { ...UI_DEFAULTS.phone, ...s.ui.phone || {} }, library: { ...UI_DEFAULTS.library, ...s.ui.library || {} }, icons: { ...ICON_DEFAULTS, ...UI_DEFAULTS.icons, ...s.ui.icons || {} }, splash: { ...UI_DEFAULTS.splash, ...s.ui.splash || {} } };
  migrateLore(s);
  s.ui.auto = { ...UI_DEFAULTS.auto, ...s.ui.auto || {} };
  delete s.ui.band;
  s.ui.wsp = { ...UI_DEFAULTS.wsp, ...s.ui.wsp || {}, per: { ...UI_DEFAULTS.wsp.per, ...s.ui.wsp?.per || {} } };
  s.ui.pins = { chats: {}, who: {}, ...s.ui.pins || {} };
  for (const k of ["motion", "phoneMotion"]) s.ui[k] = { ...structuredClone(UI_DEFAULTS[k]), ...s.ui[k], move: { ...s.ui[k].move || {} }, glow: { ...s.ui[k].glow || {} } };
  if (!hadMotion && s.profiles?.[s.active]?.fx === false) s.ui.motion.level = "still";
  if (!s.v323) {
    s.ui.phoneMotion.noBlur = true;
    s.v323 = true;
  }
  delete s.ui.panelAll;
  delete s.assign;
  for (const id of Object.keys(s.profiles)) {
    const p = s.profiles[id];
    p.look ??= "asgard";
    p.palette ??= p.builtin && BUILTIN_PALETTES[id] ? id : "";
    p.fontSet ??= LOOK_FONT_SET[p.look] || "book";
    delete p.looks;
    const base = DEFAULT_PROFILES[isModern(p.look) ? p.look : "gilded"];
    const raw = (BUILTIN_PALETTES[isModern(p.look) ? p.look : "emerald"] || BUILTIN_PALETTES[p.palette] || BUILTIN_PALETTES.emerald).colors;
    p.colors = completePalette({ ...raw, ...p.colors || {} });
    p.urls = { ...base.urls, ...p.urls || {} };
    p.vars ??= "";
    p.css ??= "";
    p.ornate ??= !isModern(p.look);
    p.bars ??= !isModern(p.look);
    p.fx ??= true;
    p.torn ??= true;
    if (p.torn === false && (!p.chat?.mesEdge || p.chat.mesEdge === "look")) {
      p.chat ??= {};
      p.chat.mesEdge = "none";
    }
    p.torn = true;
    p.seals = { ...SEAL_DEFAULTS, ...p.seals || {} };
    p.names = { ...NAME_DEFAULTS, ...p.names || {} };
    p.fonts = { ...FONT_DEFAULTS, ...p.fonts || {} };
    for (const k of ["headSize", "uiSize"]) if (typeof p.fonts[k] === "number") p.fonts[k] = p.fonts[k] === 100 ? "" : +(p.fonts[k] / 100).toFixed(2) + "em";
    p.breaks = { ...BREAK_DEFAULTS, ...p.breaks || {} };
    p.chat ??= {};
    if (THINK_PRESETS[p.chat.thinking]) {
      p.think = { ...THINK_DEFAULTS, ...THINK_PRESETS[p.chat.thinking] };
      p.chat.thinking = "values";
    }
    p.think = { ...THINK_DEFAULTS, ...p.think || {} };
    if (BREAK_SHAPES[p.breaks.style]) {
      Object.assign(p.breaks, { line: "solid", fade: false, orn: "none" }, BREAK_SHAPES[p.breaks.style]);
      p.breaks.style = "values";
    }
    p.pieces = { layout: "look", text: "look", avatar: "look", avhover: "look", mshover: "look", names: "look", avtreat: "look", around: "look", ...p.pieces || {} };
    p.speech = { ...SPEECH_DEFAULTS, ...p.speech || {} };
    p.speakers = { ...SPEAKER_DEFAULTS, ...p.speakers || {} };
    if (!p.chat?.v37) {
      const c0 = { ...p.chat || {} };
      const lay = { portrait: "portrait", cards: "picture", bubbles: "picture", hush: "none", ripple: "tall" }[c0.style];
      if (lay && (!c0.avatar || c0.avatar === "look")) c0.avatar = lay;
      if (c0.avatar === "ripple") c0.avatar = "tall";
      p.chat = { ...c0, ...finishAvatar(c0, p.look, p.ornate ?? !isModern(p.look)), v37: true };
    }
    p.chat = { ...CHAT_DEFAULTS, ...p.chat || {} };
    if (p.box && Number(p.box.padY) >= 0) {
      const x = Number(p.box.pad) || 0, y = Math.round(Number(p.box.padY));
      if (p.box.padSides?.mode !== "set") p.box.padSides = { mode: "set", t: y, r: x, b: y, l: x, link: x === y };
      p.box.padY = -1;
    }
    p.iface = { ...IFACE_DEFAULTS, ...p.iface || {} };
    if (!p.chat.v371) {
      if (p.chat.avatar === "tall") p.chat.avRadius = OLD_TALL_RADIUS[p.look] ?? 12;
      p.chat.v371 = true;
    }
    if (["echo", "whisper"].includes(p.chat.style)) {
      p.chat.art = p.chat.style;
      p.chat.style = "look";
    }
    if (p.chat.style === "ripple") {
      p.chat.avatar = "ripple";
      p.chat.style = "look";
    }
    {
      const c = p.chat;
      const lay = { portrait: ["card", "portrait"], cards: ["card", "picture"], bubbles: ["bubble", "picture"], hush: ["flat", "none"], tide: ["chatapp"], terminal: ["log"] }[c.style];
      if (lay) {
        c.style = lay[0];
        if (lay[1] && c.avatar === "look") c.avatar = lay[1];
      }
      if (c.avatar === "ripple") c.avatar = "tall";
      if (c.mesCorners && c.mesCorners !== "look" && c.cornerStyle === "look") c.cornerStyle = c.mesCorners;
      delete c.mesCorners;
      if (c.stripe === true || c.stripe === "look") c.stripe = avatarFor(c) === "portrait" ? "on" : "off";
      else if (c.stripe === false) c.stripe = "off";
      if (["look", ""].includes(c.avatar)) c.avatar = "picture";
      if (["look", ""].includes(c.shape)) c.shape = "circle";
      if (["look", ""].includes(c.avFrame)) c.avFrame = "none";
      if (!c.v33) {
        c.artHideUser = !!c.echoHideUser;
        c.artHideMobile = !!c.echoHideMobile;
        c.v33 = true;
      }
      delete c.echoHideUser;
      delete c.echoHideMobile;
    }
    p.glass = { ...GLASS_DEFAULTS, ...p.glass || {} };
    delete p.phone;
    for (const k of ["noAnim", "noSpinners", "compactWI"]) delete p.glass[k];
    for (const k of ["favSymbol", "favPulse", "icons"]) delete p.chat[k];
    migrateMeta(p);
    if (!p.v332) {
      const f = p.finish || {}, own = p.look && OWN_LOOKS.includes(p.look);
      p.pieces ??= {};
      p.breaks ??= {};
      p.iface ??= {};
      const into = {
        messages: [p.pieces, "layout"],
        names: [p.pieces, "names"],
        avatar: [p.pieces, "avatar"],
        text: [p.pieces, "text"],
        hr: [p.breaks, "style"],
        thinking: [p.chat, "thinking"],
        composer: [p.iface, "composer"],
        panels: [p.iface, "panels"]
      };
      for (const [a, [o, k]] of Object.entries(into)) if (f[a] && f[a] !== "look" && (f[a] === "none" || OWN_LOOKS.includes(f[a]))) o[k] = f[a];
      for (const k of ["layout", "names", "avatar", "text"]) if (p.pieces[k] === "ygg") p.pieces[k] = own ? "look" : "none";
      p.v332 = true;
    }
    p.finish = { chrome: p.finish?.chrome || "look" };
    if (!p.v333) {
      const c = p.chat, R5 = { square: 0, soft: 6, round: 14, pill: 24, angled: 12 }, ids2 = Object.keys(R5);
      if (ids2.includes(c.cornerStyle)) {
        const sets2 = { all: "tl tr bl br", top: "tl tr", bottom: "bl br", left: "tl bl", right: "tr br", tl: "tl", tr: "tr", bl: "bl", br: "br", tlbr: "tl br", trbl: "tr bl", notl: "tr bl br", notr: "tl bl br", nobl: "tl tr br", nobr: "tl tr bl" };
        const pick2 = (sets2[c.cornerWhich] || sets2.all).split(" "), other = ids2.includes(c.cornerOther) ? c.cornerOther : "square";
        const shape2 = (k) => pick2.includes(k) ? c.cornerStyle : other;
        const cut = ["tl", "tr", "br", "bl"].some((k) => shape2(k) === "angled");
        const px6 = (k) => cut ? shape2(k) === "angled" ? 12 : 0 : R5[shape2(k)];
        c.mesCorner = { mode: "custom", tl: px6("tl"), tr: px6("tr"), br: px6("br"), bl: px6("bl"), cut };
        c.mesCorner.link = (/* @__PURE__ */ new Set([px6("tl"), px6("tr"), px6("br"), px6("bl")])).size === 1;
      }
      const AV = { soft: 6, round: 14, pill: 26 };
      if (AV[c.avCorners]) {
        const r = AV[c.avCorners];
        c.avCorner = { mode: "custom", tl: r, tr: r, br: r, bl: r };
      } else if (c.avCorners === "messages") c.avCorner = { mode: "messages" };
      const PN = { square: 0, soft: 6, round: 14 };
      if (p.iface.corners in PN) {
        const r = PN[p.iface.corners];
        p.iface.corner = { mode: "custom", tl: r, tr: r, br: r, bl: r };
      }
      p.v333 = true;
    }
    if (!p.av) p.av = migrateAv(p);
    p.av = { ...AV_DEFAULTS, ...p.av };
    if (!p.av.from) p.av.from = p.look || "asgard";
    if (p.decorV !== 1) migrateDecor(p);
    if (p.decor?.v !== 2) migrateDecor2(p);
    if (p.names?.v !== 2 && p.names?.v !== 3) p.names = migrateNames(p);
    if (p.names.v === 2) migrateNames3(p);
    if (!p.comp) p.comp = migrateComp(p);
    if (!p.pan) p.pan = migratePan(p);
    if (!p.bar) p.bar = migrateBar(p);
    migrateCtl(p);
    migrateSwc(p);
    migrateOnbox(p);
    migratePcard(p, s.ui?.lore?.lore);
    if (!p.box) p.box = migrateBox(p);
    p.box = { ...BOX_DEFAULTS, ...p.box };
    if (!p.box.from) p.box.from = p.look || "asgard";
    p.chat.mesCorner = { ...CORNER_DEFAULT, ...p.chat.mesCorner || {} };
    p.chat.avCorner = { ...CORNER_DEFAULT, ...p.chat.avCorner || {} };
    p.iface.corner = { ...CORNER_DEFAULT, ...p.iface.corner || {} };
    const tk = p.tracker || {};
    if (!tk.top && ["ledger", "chips", "banner"].includes(tk.style)) tk.top = tk.fold = tk.cards = tk.style;
    if (tk.top && !tk.v) {
      tk.icons = tk.top === "chips";
      tk.labels = tk.top === "chips" ? !!tk.labels : true;
      tk.v = 2;
    }
    p.tracker = { ...TRACKER_DEFAULTS, ...tk };
    const g = String(p.colors.gold).toLowerCase();
    if (p.builtin && OLD_GOLDS[g]) p.colors.gold = OLD_GOLDS[g];
  }
  for (const p of Object.values(s.profiles)) migrate353(p, s.layout);
  s.locks ??= {};
  for (const id of Object.keys(s.locks)) if (!s.profiles[id]?.locked) delete s.locks[id];
  for (const [id, p] of Object.entries(s.profiles)) {
    if (p.locked && s.locks[id]?.v !== VERSION) s.locks[id] = { v: VERSION, p: structuredClone(p) };
  }
}
function migrateDecor(p) {
  if (isModern(p.look || "asgard") && !Object.values(p.finish || {}).includes("asgard") && !Object.values(p.pieces || {}).includes("asgard")) {
    p.ornate = false;
    p.bars = false;
    p.seals = { ...p.seals || {}, show: false };
  }
  p.decorV = 1;
}
function migrateDecor2(p) {
  const orn2 = p.ornate !== false;
  p.decor = { ...p.decor || {}, v: 2, fleurons: p.decor?.fleurons ?? orn2 };
  p.onbox ??= {};
  if (orn2 && (!p.onbox.orn || p.onbox.orn === "none")) p.onbox.orn = "filigree";
  p.bars = orn2 && p.bars !== false;
}
function store() {
  const { extensionSettings } = ctx();
  if (!extensionSettings[MODULE]) extensionSettings[MODULE] = structuredClone(DEFAULTS);
  const s = extensionSettings[MODULE];
  if (!s.__migrated) {
    migrate(s);
    Object.defineProperty(s, "__migrated", { value: true, enumerable: false });
    syncAllPicks(s);
  }
  if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0];
  if (s.phoneTheme && !s.profiles[s.phoneTheme]) s.phoneTheme = "";
  return s;
}
function remigrate() {
  const s = store();
  migrate(s);
  syncAllPicks(s);
  return s;
}
function pinKeys() {
  const c = ctx();
  let chat = "";
  try {
    chat = c.getCurrentChatId?.() || "";
  } catch {
  }
  const ch = c.characterId != null && c.characterId !== "" ? c.characters?.[c.characterId] : null;
  const who = c.groupId ? "g:" + c.groupId : ch?.avatar ? "c:" + ch.avatar : "";
  return { chat, who, group: !!c.groupId, name: c.groupId ? c.groups?.find((g) => g.id === c.groupId)?.name || "this group" : ch?.name || "" };
}
var shownMemo = null;
function forgetShowing() {
  shownMemo = null;
}
function showing() {
  if (shownMemo) return shownMemo;
  shownMemo = work();
  if (typeof queueMicrotask === "function") queueMicrotask(() => {
    shownMemo = null;
  });
  else shownMemo = null;
  return shownMemo ?? work();
}
function work() {
  const s = store(), pins = s.ui?.pins, k = pinKeys();
  const has2 = (id) => !!(id && s.profiles[id]);
  if (k.chat && has2(pins?.chats?.[k.chat])) return { why: "chat", id: pins.chats[k.chat] };
  if (k.who && has2(pins?.who?.[k.who])) return { why: "who", id: pins.who[k.who] };
  if (isPhone() && has2(s.phoneTheme)) return { why: "phone", id: s.phoneTheme };
  const a = s.ui?.auto;
  if (a && a.mode !== "off") {
    const slot = isDark(a) ? "dark" : "light";
    if (has2(a[slot])) return { why: "auto", slot, id: a[slot] };
  }
  return { why: "chosen", id: s.active };
}
var darkMq = null;
function isDark(a = store().ui?.auto) {
  if (a?.mode === "system") {
    darkMq ??= typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
    return !!darkMq?.matches;
  }
  const mins = (t) => {
    const [h, m] = String(t || "").split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  const d = /* @__PURE__ */ new Date(), now = d.getHours() * 60 + d.getMinutes(), l = mins(a?.lightAt ?? "07:00"), k = mins(a?.darkAt ?? "19:00");
  return l < k ? now < l || now >= k : now >= k && now < l;
}
var effectiveId = () => showing().id;
var active = () => store().profiles[effectiveId()];
var ui = () => store().ui;
function layout() {
  const s = store();
  s.layout = { ...LAYOUT_DEFAULTS, ...s.layout || {} };
  return s.layout;
}

// src/settings/rename.js
import { extension_settings, extensionNames } from "../../../../../extensions.js";
import { saveSettingsDebounced } from "../../../../../../script.js";
var OLD3 = "asgardRail";
var OLD_XW = "asgardRailExpanded";
var NEW_XW = "yggdrasilExpanded";
var OLD_FOLDER = "third-party/SillyTavern-AsgardRail";
function adoptOldSettings() {
  let moved = false;
  if (!extension_settings[MODULE] && extension_settings[OLD3]) {
    extension_settings[MODULE] = structuredClone(extension_settings[OLD3]);
    moved = true;
  }
  if (!extension_settings[NEW_XW] && extension_settings[OLD_XW]) {
    extension_settings[NEW_XW] = structuredClone(extension_settings[OLD_XW]);
    moved = true;
  }
  if (moved) {
    saveSettingsDebounced();
    console.info("[Yggdrasil] settings copied from Asgard Rail");
  }
  if (!moved && extension_settings[MODULE] && !oldStillOn() && (extension_settings[OLD3] || extension_settings[OLD_XW])) {
    delete extension_settings[OLD3];
    delete extension_settings[OLD_XW];
    saveSettingsDebounced();
    console.info("[Yggdrasil] removed the old Asgard Rail settings");
  }
  return moved;
}
function oldStillOn() {
  try {
    return extensionNames.includes(OLD_FOLDER) && !(extension_settings.disabledExtensions || []).includes(OLD_FOLDER);
  } catch {
    return false;
  }
}

// src/features/basetheme.js
var NAME = "Yggdrasil";
var URL_ = new URL("../../theme/Yggdrasil.json", import.meta.url).href;
var baseThemeInstalled = () => !!document.querySelector(`#themes option[value="${NAME}"]`);
var baseThemeActive = () => $("#themes").val() === NAME;
async function installBaseTheme() {
  if (baseThemeInstalled()) return true;
  const { powerUserSettings, saveSettingsDebounced: saveSettingsDebounced2 } = SillyTavern.getContext();
  const before = powerUserSettings.theme;
  const input = document.getElementById("ui_preset_import_file");
  if (!input) return false;
  const text3 = await (await fetch(URL_, { cache: "no-cache" })).text();
  const file = new File([text3], `${NAME}.json`, { type: "application/json" });
  const dt = new DataTransfer();
  dt.items.add(file);
  input.files = dt.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
  for (let i = 0; i < 30 && !baseThemeInstalled(); i++) await new Promise((r) => setTimeout(r, 100));
  await new Promise((r) => setTimeout(r, 150));
  if (before && powerUserSettings.theme !== before) {
    powerUserSettings.theme = before;
    $("#themes").val(before);
    saveSettingsDebounced2();
  }
  return baseThemeInstalled();
}
async function useBaseTheme() {
  if (!await installBaseTheme()) {
    toastr.error("Could not add the Yggdrasil UI theme.", "Yggdrasil");
    return;
  }
  $("#themes").val(NAME).trigger("change");
}
async function offerBaseTheme() {
  const s = store();
  if (s.baseThemeOffered) return;
  s.baseThemeOffered = true;
  save();
  if (baseThemeInstalled()) return;
  try {
    if (await installBaseTheme()) toastr.info("Pick it in User Settings → UI Theme, or in Yggdrasil → Advanced → Base theme.", "Yggdrasil UI theme added", { timeOut: 9e3 });
  } catch (e) {
    console.warn("[Yggdrasil] base theme", e);
  }
}

// src/util/fresh.js
var EXT_ROOT = new URL("../../", import.meta.url).href;
var assetUrl = (path) => `${EXT_ROOT}${path}?v=${encodeURIComponent(VERSION)}`;
var TRIED = "lrt-refresh-tried";
async function checkFresh() {
  let installed = "";
  try {
    const r = await fetch(EXT_ROOT + "manifest.json", { cache: "no-store" });
    installed = r.ok ? String((await r.json()).version || "") : "";
  } catch {
    return;
  }
  if (!installed || installed === VERSION) {
    try {
      sessionStorage.removeItem(TRIED);
    } catch {
    }
    return;
  }
  console.warn(`[Yggdrasil] ${installed} is installed, but the browser is running cached scripts from ${VERSION}`);
  let tried = "";
  try {
    tried = sessionStorage.getItem(TRIED) || "";
  } catch {
  }
  const { Popup } = SillyTavern.getContext();
  if (tried === installed) {
    toastr.warning(`Yggdrasil ${installed} is installed, but this browser is still running ${VERSION}. Hard-refresh the page (Ctrl+Shift+R; on a phone, clear the site's cached files) to finish the update.`, "Yggdrasil", { timeOut: 0, extendedTimeOut: 0, closeButton: true });
    return;
  }
  const urls = new Set(performance.getEntriesByType("resource").map((e) => e.name.split("?")[0]).filter((u) => u.startsWith(EXT_ROOT)));
  urls.add(EXT_ROOT + "index.js");
  await Promise.allSettled([...urls].map((u) => fetch(u, { cache: "reload" })));
  try {
    sessionStorage.setItem(TRIED, installed);
  } catch {
  }
  const ok = await Popup.show.confirm("Yggdrasil was updated", `Version ${installed} is installed, but this page is still running ${VERSION} from the browser's cache. Reload now to finish the update?`);
  if (ok) location.reload();
}

// src/theme/icons.js
var ICON_SET_CHOICES = [["fa", "Font Awesome"], ["lucide", "Lucide"], ["tabler", "Tabler"], ["phosphor", "Phosphor"], ["phosphor-bold", "Phosphor Bold"], ["phosphor-duotone", "Phosphor Duotone"], ["phosphor-fill", "Phosphor Fill"]];
var SETS = ICON_SET_CHOICES.map(([id]) => id).filter((id) => id !== "fa");
var WRAP = /^(ph|ph-(fill|bold|duotone|light|thin|regular)|ti|ti-filled|lucide|fa|fa-(solid|regular|brands|light|thin|duotone|sharp)|fas|far|fab|fa-fw)$/;
var clean = (name) => {
  let s = String(name || "").trim();
  const cls = s.match(/class(?:Name)?\s*=\s*["'{]+([^"'}]*)["'}]/i);
  if (cls) s = cls[1];
  else {
    const tag = s.match(/<\s*([A-Z][A-Za-z0-9]*)/);
    if (tag) s = tag[1];
  }
  if (/^[A-Z][A-Za-z0-9]*$/.test(s)) s = s.replace(/Icon$/, "").replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2");
  const toks = s.toLowerCase().split(/\s+/).filter((t) => t && !WRAP.test(t));
  return (toks.at(-1) || "").replace(/^(ph|ti|fa|lucide)-/, "").replace(/[^a-z0-9-]/g, "");
};
var probe = null;
var faCache2 = /* @__PURE__ */ new Map();
function faContent(name) {
  const n = clean(name);
  if (!n) return "";
  if (faCache2.has(n)) return faCache2.get(n);
  if (!probe) {
    probe = document.createElement("i");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;left:-9999px;top:-9999px;visibility:hidden";
    document.body.append(probe);
  }
  probe.className = `fa-solid fa-${n}`;
  let c = getComputedStyle(probe, "::before").content;
  if (!c || c === "none" || c === "normal" || c === '""') {
    probe.className = `fa-regular fa-${n}`;
    c = getComputedStyle(probe, "::before").content;
  }
  const ch = c && c !== "none" && c !== "normal" && c !== '""' ? c.replace(/^"(.*)"$/, "$1") : "";
  const out = ch ? `"${[...ch].map((x) => "\\" + x.codePointAt(0).toString(16)).join("")}"` : "";
  faCache2.set(n, out);
  return out;
}
var brands = null;
function faBrand(name) {
  if (!brands) {
    brands = /* @__PURE__ */ new Set();
    for (const sh of document.styleSheets) {
      if (!/brands/i.test(sh.href || "")) continue;
      let rules;
      try {
        rules = sh.cssRules;
      } catch {
        continue;
      }
      for (const r of rules) {
        const s = r.selectorText;
        if (s) for (const m of s.matchAll(/\.fa-([a-z0-9-]+):{1,2}before/g)) brands.add(m[1]);
      }
    }
  }
  return brands.has(clean(name));
}
var faFont = (name) => faBrand(name) ? 'font-family: "Font Awesome 6 Brands" !important; font-weight: 400 !important;' : 'font-family: "Font Awesome 6 Free" !important; font-weight: 900 !important;';
var faStyle = (name) => faBrand(name) ? "fa-brands" : "fa-solid";
function faNames() {
  const out = /* @__PURE__ */ new Set();
  for (const sh of document.styleSheets) {
    let rules;
    try {
      rules = sh.cssRules;
    } catch {
      continue;
    }
    for (const r of rules) {
      const s = r.selectorText;
      if (!s || !s.includes(":before")) continue;
      for (const m of s.matchAll(/\.fa-([a-z0-9-]+):{1,2}before/g)) out.add(m[1]);
    }
  }
  return [...out].sort();
}
var sets = /* @__PURE__ */ new Map();
var loading = /* @__PURE__ */ new Map();
function loadSet(set) {
  if (!SETS.includes(set)) return Promise.resolve(null);
  if (sets.has(set)) return Promise.resolve(sets.get(set));
  if (loading.has(set)) return loading.get(set);
  const p = fetch(assetUrl(`css/icons/${set}.css`)).then((r) => r.text()).then((text3) => {
    const map2 = /* @__PURE__ */ new Map();
    for (const m of text3.matchAll(/^html\.lrt-ic-[a-z-]+ ([^{]+)\{\s*--lrt-ic:\s*(url\("[^"]+"\))/gm)) {
      for (const n of m[1].matchAll(/\.fa-([a-z0-9-]+)/g)) map2.set(n[1], m[2]);
    }
    sets.set(set, map2);
    window.dispatchEvent(new Event("lrt-icons-ready"));
    return map2;
  }).catch(() => {
    sets.set(set, /* @__PURE__ */ new Map());
    return null;
  });
  loading.set(set, p);
  return p;
}
var fulls = /* @__PURE__ */ new Map();
var fullLoading = /* @__PURE__ */ new Map();
var fullUrls = /* @__PURE__ */ new Map();
function loadFull(set) {
  if (!SETS.includes(set)) return Promise.resolve(null);
  if (fulls.has(set)) return Promise.resolve(fulls.get(set));
  if (fullLoading.has(set)) return fullLoading.get(set);
  const p = fetch(assetUrl(`icons/full/${set}.json`)).then((r) => r.ok ? r.json() : null).catch(() => null).then((j) => {
    fulls.set(set, j && typeof j === "object" ? j : null);
    window.dispatchEvent(new Event("lrt-icons-ready"));
    return fulls.get(set);
  });
  fullLoading.set(set, p);
  return p;
}
var svgUrl2 = (svg2) => `url("data:image/svg+xml,${encodeURIComponent(svg2).replace(/'/g, "%27").replace(/"/g, "%22")}")`;
function setIcon(set, name) {
  const n = clean(name);
  const map2 = sets.get(set);
  if (!map2) {
    loadSet(set);
    return "";
  }
  if (!n) return "";
  const key = set + "|" + n;
  if (fullUrls.has(key)) return fullUrls.get(key);
  const hit = map2.get(n) || "";
  if (!fulls.has(set)) {
    loadFull(set);
    return hit;
  }
  const lib = fulls.get(set) || {};
  let svg2 = lib[n];
  if (!svg2 && set.startsWith("phosphor")) svg2 = lib[n.replace(/-(fill|bold|duotone|light|thin|regular)$/, "")];
  const u = svg2 ? svgUrl2(svg2) : hit;
  fullUrls.set(key, u);
  return u;
}
var page = { set: null, follow: true };
function setPageIcons(set, follow) {
  page = { set: SETS.includes(set) ? set : null, follow: follow !== false };
}
var followSet = () => page.follow ? page.set : null;
function sheetHas(set, fa) {
  const m = sets.get(set);
  return !!(m && m.get(clean(fa)));
}
var followUrls = /* @__PURE__ */ new Map();
function followIcon(set, fa) {
  const n = clean(fa);
  if (!n || !SETS.includes(set)) return "";
  const map2 = sets.get(set);
  if (!map2) {
    loadSet(set);
    return "";
  }
  if (map2.get(n)) return map2.get(n);
  if (!fulls.has(set)) {
    loadFull(set);
    return "";
  }
  const key = set + "|" + n;
  if (followUrls.has(key)) return followUrls.get(key);
  const lib = fulls.get(set) || {};
  const svg2 = lib[n] || lib[n.replace(/-/g, "")] || (set === "tabler" ? lib[n + "-filled"] : "") || "";
  const u = svg2 ? svgUrl2(svg2) : "";
  followUrls.set(key, u);
  return u;
}
var followStage = (set) => !SETS.includes(set) ? 2 : sets.has(set) ? fulls.has(set) ? 2 : 1 : 0;
function followLoad(set, full2 = false) {
  loadSet(set);
  if (full2) loadFull(set);
}
async function setNames(set) {
  const [map2, full2] = await Promise.all([loadSet(set), loadFull(set)]);
  const out = new Set(map2 ? map2.keys() : []);
  for (const k of Object.keys(full2 || {})) out.add(k);
  return [...out].sort();
}
var iconName = clean;
var setLoaded = (set) => sets.has(set) && fulls.has(set);
var tagFiles = /* @__PURE__ */ new Map();
var tagId = (set) => set === "fa" ? "fa" : set.startsWith("phosphor") ? "phosphor" : set;
function setTags(set) {
  const id = tagId(set);
  if (!tagFiles.has(id)) tagFiles.set(id, fetch(assetUrl(`icons/full/${id}.tags.json`)).then((r) => r.ok ? r.json() : {}).catch(() => ({})));
  return tagFiles.get(id);
}
async function libraryNames(set) {
  if (set === "fa") {
    const tags = await setTags("fa");
    const all2 = faNames();
    const known = all2.filter((n) => n in tags);
    return known.length > 300 ? known : all2;
  }
  const lib = await loadFull(set);
  if (lib) return Object.keys(lib).sort();
  return [...(await loadSet(set) || /* @__PURE__ */ new Map()).keys()].sort();
}

// src/theme/iconswaps.js
var S = "html:not(#lrtw1):not(#lrtw2):not(#lrtw3):not(#lrtw4):not(#lrtw5):not(#lrtw6)";
function swapsCss(list2) {
  const out = [];
  for (const w of Array.isArray(list2) ? list2 : []) {
    const from = iconName(w?.from), name = iconName(w?.name);
    if (!from || !name) continue;
    const sel = `${S} .fa-${from}::before`;
    if (!w.set || w.set === "fa") {
      const ch = faContent(name);
      if (ch) out.push(`${sel} { content: ${ch} !important; display: inline-block !important; width: auto !important; height: auto !important; background: none !important; -webkit-mask: none !important; mask: none !important; ${faFont(name)} font-style: normal !important; }`);
    } else {
      const u = setIcon(w.set, name);
      if (u) out.push(`${sel} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; vertical-align: -.125em; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important; clip-path: none !important; }`);
    }
  }
  return out.join("\n");
}

// src/features/shortcuts.js
var visible = (el2) => el2 && getComputedStyle(el2).display !== "none";
var text = (el2) => (el2?.textContent || "").replace(/\s+/g, " ").trim();
var YGG_LABEL = "Customize Yggdrasil";
var GO = [
  { label: "Living World for this chat", fa: "earth-europe", ready: () => typeof window.LivingWorld?.open === "function", open: () => window.LivingWorld.open() }
];
function shortcutTargets() {
  const out = [{ kind: "ygg", label: YGG_LABEL, fa: "tree" }];
  for (const g of GO) if (g.ready()) out.push({ kind: "go", label: g.label, fa: g.fa });
  const seen = /* @__PURE__ */ new Set();
  for (const ic of document.querySelectorAll("#extensionsMenu .extensionsMenuExtensionButton")) {
    const row = ic.closest(".list-group-item") || ic.parentElement;
    const label = text(row);
    if (!label || !visible(row) || row.id === "lrt-wand" || seen.has("w" + label)) continue;
    seen.add("w" + label);
    const fa = [...ic.classList].find((c) => c.startsWith("fa-") && !/^fa-(solid|regular|brands|fw)$/.test(c))?.slice(3) || "";
    out.push({ kind: "wand", label, fa });
  }
  for (const d of topDrawers()) {
    const label = settingsLabel(d);
    if (!label || seen.has("s" + label)) continue;
    seen.add("s" + label);
    out.push({ kind: "settings", label, fa: "puzzle-piece" });
  }
  return out.sort((a, b) => a.kind === b.kind ? a.label.localeCompare(b.label) : 0);
}
var topDrawers = () => [...document.querySelectorAll("#extensions_settings .inline-drawer, #extensions_settings2 .inline-drawer")].filter((d) => !d.parentElement.closest(".inline-drawer"));
function settingsLabel(d) {
  const h = d.querySelector(":scope > .inline-drawer-header, :scope > .inline-drawer-toggle");
  return text(h?.querySelector("b") || h).replace(/\s*\?$/, "");
}
function findWand(label) {
  for (const ic of document.querySelectorAll("#extensionsMenu .extensionsMenuExtensionButton")) {
    const row = ic.closest(".list-group-item") || ic.parentElement;
    if (text(row) === label) return row;
  }
  return null;
}
function findSettings(label) {
  return topDrawers().find((d) => settingsLabel(d) === label) || null;
}
function run(sc) {
  if (sc.kind === "ygg") {
    closePop();
    window.dispatchEvent(new Event("lrt-toggle-ygg"));
    return;
  }
  if (sc.kind === "go") {
    const g = GO.find((x) => x.label === sc.label);
    if (!g?.ready()) return toastr.info(`"${sc.label}" can't open now. Is the extension on?`);
    closePop();
    try {
      g.open();
    } catch (err) {
      console.error("[Yggdrasil]", err);
      toastr.error(`"${sc.label}" didn't open.`);
    }
    return;
  }
  if (sc.kind === "wand") {
    const row = findWand(sc.label);
    if (!row) return toastr.info(`"${sc.label}" isn't in the wand menu now. Is the extension on?`);
    row.click();
    return;
  }
  const d = findSettings(sc.label);
  if (!d) return toastr.info(`No settings called "${sc.label}" in the Extensions panel now. Is the extension on?`);
  openPop(sc, d);
}
var pop = null;
var held = null;
function closePop() {
  if (held) {
    const { node, home, shown } = held;
    if (home.parentNode) home.replaceWith(node);
    node.style.display = shown;
    held = null;
  }
  pop?.classList.remove("is-open");
  document.documentElement.classList.remove("lrt-scpop-open");
}
function openPop(sc, d) {
  if (held?.label === sc.label) {
    closePop();
    return;
  }
  closePop();
  const node = d.querySelector(":scope > .inline-drawer-content");
  if (!node) return toastr.info(`"${sc.label}" has no settings to show.`);
  if (!pop) {
    pop = document.createElement("div");
    pop.id = "lrt-scpop";
    pop.setAttribute("role", "dialog");
    pop.innerHTML = '<div class="lrt-scpop-head"><span class="lrt-scpop-ic"></span><b class="lrt-scpop-title"></b><button type="button" class="lrt-scpop-full menu_button" title="Show it in the Extensions panel"><i class="fa-solid fa-up-right-from-square"></i></button><button type="button" class="lrt-scpop-x menu_button" title="Close"><i class="fa-solid fa-xmark"></i></button></div><div class="lrt-scpop-body"></div>';
    pop.querySelector(".lrt-scpop-x").addEventListener("click", closePop);
    pop.querySelector(".lrt-scpop-full").addEventListener("click", () => {
      const lab = held?.label;
      closePop();
      if (lab) inPanel(findSettings(lab));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && held) closePop();
    });
    document.body.append(pop);
  }
  const home = document.createComment("lrt-scpop");
  node.replaceWith(home);
  held = { label: sc.label, node, home, shown: node.style.display };
  node.style.display = "block";
  pop.querySelector(".lrt-scpop-title").textContent = sc.label;
  pop.querySelector(".lrt-scpop-ic").innerHTML = iconHtml(sc.set, sc.name, sc.fa || "puzzle-piece");
  const body = pop.querySelector(".lrt-scpop-body");
  body.replaceChildren(node);
  body.scrollTop = 0;
  pop.classList.add("is-open");
  document.documentElement.classList.add("lrt-scpop-open");
}
function inPanel(d) {
  if (!d) return;
  const panel2 = document.getElementById("rm_extensions_block");
  const toggle2 = document.querySelector("#extensions-settings-button > .drawer-toggle");
  const content = d.querySelector(":scope > .inline-drawer-content");
  if (!panel2?.classList.contains("openDrawer")) toggle2?.click();
  if (!(content && visible(content))) d.querySelector(":scope > .inline-drawer-toggle, :scope > .inline-drawer-header")?.click();
  setTimeout(() => d.scrollIntoView({ block: "start", behavior: "smooth" }), 260);
}
function iconHtml(set, name, fallback = "puzzle-piece") {
  const own = iconName(name), n = own || fallback;
  const masked = (u) => `<div class="drawer-icon lrt-sc-set" style="-webkit-mask: ${u.replace(/"/g, "&quot;")} center / contain no-repeat; mask: ${u.replace(/"/g, "&quot;")} center / contain no-repeat;"></div>`;
  if (own && set && set !== "fa") {
    const u = setIcon(set, n);
    if (u) return masked(u);
  }
  const fs = !own && followSet();
  if (fs) {
    const u = followIcon(fs, n);
    if (u) return masked(u);
    if (followStage(fs) < 2) followLoad(fs, true);
  }
  return `<div class="drawer-icon lrt-sc-fa ${faStyle(faContent(n) ? n : fallback)} fa-${faContent(n) ? n : fallback}"></div>`;
}
function runShortcut(i, list2) {
  const sc = (list2 || [])[i];
  if (sc) run(sc);
}
var drawn = "";
function renderShortcuts(list2) {
  const holder = document.getElementById("top-settings-holder");
  if (!holder) return;
  const items = Array.isArray(list2) ? list2.filter((s) => s?.label) : [];
  const fs = followSet();
  const sig3 = JSON.stringify(items) + "|" + items.map((s) => s.set && s.set !== "fa" ? setIcon(s.set, s.name) ? 1 : 0 : 1).join("") + "|" + fs + (fs ? followStage(fs) : "");
  document.documentElement.classList.toggle("lrt-has-sc", items.length > 0);
  if (sig3 === drawn && holder.querySelectorAll(".lrt-shortcut").length === items.length) return;
  drawn = sig3;
  holder.querySelectorAll(".lrt-shortcut").forEach((el2) => el2.remove());
  const before = document.getElementById("lrt-quick");
  items.forEach((sc, i) => {
    const d = document.createElement("div");
    d.id = `lrt-sc-${i}`;
    d.className = "drawer lrt-shortcut" + (i === 0 ? " lrt-shortcut-first" : "") + (i === items.length - 1 ? " lrt-shortcut-last" : "");
    const title = sc.kind === "settings" ? `${sc.label} settings` : sc.kind === "ygg" ? "Yggdrasil" : sc.label;
    d.innerHTML = `<div class="drawer-toggle" title="${title.replace(/"/g, "&quot;")}">${iconHtml(sc.set, sc.name, sc.fa || "puzzle-piece")}</div>`;
    d.querySelector(".drawer-toggle").addEventListener("click", (e) => {
      e.stopPropagation();
      run(sc);
    });
    holder.insertBefore(d, before && before.parentElement === holder ? before : null);
  });
}

// src/features/railicons.js
var S2 = "html:not(#lrtr1):not(#lrtr2):not(#lrtr3):not(#lrtr4):not(#lrtr5):not(#lrtr6)";
var NOT_ICON = /^fa-(solid|regular|brands|fw|xs|sm|lg|xl|2xl|\dx)$/;
var slug = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
function railButtons() {
  const holder = document.getElementById("top-settings-holder");
  if (!holder) return [];
  const out = [], seen = /* @__PURE__ */ new Set();
  for (const d of holder.children) {
    if (d.classList.contains("lrt-shortcut")) continue;
    const toggle2 = d.matches(".drawer-toggle") ? d : d.querySelector(":scope > .drawer-toggle") || (d.matches(".drawer, [id]") ? d : null);
    if (!toggle2) continue;
    const icon = toggle2.querySelector(".drawer-icon") || toggle2.querySelector('i[class*="fa-"], div[class*="fa-"], span[class*="fa-"]') || toggle2.querySelector("img, svg");
    if (!icon || d.offsetParent === null && getComputedStyle(d).display === "none") continue;
    const title = toggle2.getAttribute("title") || icon.getAttribute?.("title") || d.getAttribute("title") || "";
    let key = d.id || toggle2.id || slug(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const fa = icon.classList ? [...icon.classList].find((c) => c.startsWith("fa-") && !NOT_ICON.test(c))?.slice(3) || "" : "";
    out.push({ key, label: title || d.id.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase()), toggle: toggle2, icon, fa, picture: /^(IMG|svg)$/i.test(icon.tagName) });
  }
  return out;
}
var MARK = "@mark";
var map = {};
var SM = "html:not(#lrtm1):not(#lrtm2):not(#lrtm3):not(#lrtm4):not(#lrtm5):not(#lrtm6):where(.lrt-menu-rail) #top-settings-holder::before";
var markTimer2 = 0;
function markEmblem(again = true) {
  const w = map[MARK], name = iconName(w?.name);
  let el2 = document.getElementById("lrt-style-railmark");
  let css2 = "";
  if (name) {
    if (!w.set || w.set === "fa") {
      const ch = faContent(name);
      if (ch) css2 = `${SM} { content: ${ch} !important; ${faFont(name)} }`;
    } else {
      const u = setIcon(w.set, name);
      const holder = document.getElementById("top-settings-holder");
      if (u && holder) {
        el2?.remove();
        el2 = null;
        const ink = getComputedStyle(holder, "::before").color || "currentColor";
        const tinted = u.replace(/currentColor/g, encodeURIComponent(ink)).replace(/(fill|stroke)='(black|%23000000?|#000000?)'/g, `$1='${encodeURIComponent(ink)}'`);
        css2 = `${SM} { content: "" !important; background-image: ${tinted} !important; background-repeat: no-repeat !important; background-position: center !important; background-size: 18px 18px !important; }`;
      }
    }
  }
  if (!css2) {
    el2?.remove();
    return;
  }
  if (!el2) {
    el2 = document.createElement("style");
    el2.id = "lrt-style-railmark";
  }
  if (el2.textContent !== css2) el2.textContent = css2;
  if (el2 !== document.head.lastElementChild) document.head.append(el2);
  if (again) {
    clearTimeout(markTimer2);
    markTimer2 = setTimeout(() => markEmblem(false), 450);
  }
}
function emblemNow() {
  const h = document.getElementById("top-settings-holder");
  if (!h) return "";
  const c = getComputedStyle(h, "::before").content;
  return c && c !== "none" && c !== "normal" ? c.replace(/^"(.*)"$/, "$1") : "";
}
var observer = null;
var follows = /* @__PURE__ */ new Map();
function followOf(key) {
  const f = follows.get(key);
  return f ? f === "fa" ? { fa: true } : { url: f } : null;
}
function followCss() {
  let el2 = document.getElementById("lrt-style-railfollow");
  const out = [];
  for (const [key, f] of follows) {
    const k = String(key).replace(/["\\]/g, "");
    const sel = `${S2} #top-settings-holder [data-lrt-railfollow="${k}"]::before`;
    out.push(f === "fa" ? `${sel} { font-size: .8em !important; }` : `${sel} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; background: currentColor !important; -webkit-mask: ${f} center / contain no-repeat !important; mask: ${f} center / contain no-repeat !important; clip-path: none !important; }`);
  }
  const css2 = out.join("\n");
  if (!css2) {
    el2?.remove();
    return;
  }
  if (!el2) {
    el2 = document.createElement("style");
    el2.id = "lrt-style-railfollow";
  }
  if (el2.textContent !== css2) el2.textContent = css2;
  if (!el2.isConnected) document.head.append(el2);
}
function mark2() {
  const want = /* @__PURE__ */ new Set(), wantF = /* @__PURE__ */ new Set();
  const fset = followSet();
  follows.clear();
  for (const b of railButtons()) {
    const on2 = map[b.key] && iconName(map[b.key].name);
    const el2 = b.picture ? b.toggle : b.icon;
    if (on2) {
      want.add(el2);
      if (el2.dataset.lrtRailic !== b.key) el2.dataset.lrtRailic = b.key;
      el2.classList.toggle("lrt-railic-pic", b.picture);
      continue;
    }
    if (!fset || b.picture || !b.fa) continue;
    const stage = followStage(fset);
    if (!stage) {
      followLoad(fset);
      continue;
    }
    if (sheetHas(fset, b.fa)) continue;
    const u = followIcon(fset, b.fa);
    if (!u && stage < 2) {
      followLoad(fset, true);
      continue;
    }
    follows.set(b.key, u || "fa");
    wantF.add(el2);
    if (el2.dataset.lrtRailfollow !== b.key) el2.dataset.lrtRailfollow = b.key;
  }
  for (const el2 of document.querySelectorAll("#top-settings-holder [data-lrt-railic]")) {
    if (!want.has(el2)) {
      delete el2.dataset.lrtRailic;
      el2.classList.remove("lrt-railic-pic");
    }
  }
  for (const el2 of document.querySelectorAll("#top-settings-holder [data-lrt-railfollow]")) if (!wantF.has(el2)) delete el2.dataset.lrtRailfollow;
  followCss();
}
var markTimer = 0;
var markedSig = null;
var queueMark = () => {
  clearTimeout(markTimer);
  markTimer = setTimeout(mark2, 120);
};
function railIconsCss(m) {
  map = m && typeof m === "object" ? m : {};
  const holder = document.getElementById("top-settings-holder");
  if (holder && !observer) {
    observer = new MutationObserver(queueMark);
    observer.observe(holder, { childList: true });
  }
  const fs = followSet();
  const sig3 = JSON.stringify(map) + "|" + fs + (fs ? followStage(fs) : "");
  if (sig3 !== markedSig) {
    markedSig = sig3;
    mark2();
  }
  const out = [];
  markEmblem();
  for (const [key, w] of Object.entries(map)) {
    const name = iconName(w?.name);
    if (!name || key === MARK) continue;
    const k = String(key).replace(/["\\]/g, "");
    const sel = `${S2} #top-settings-holder [data-lrt-railic="${k}"]::before`;
    if (!w.set || w.set === "fa") {
      const ch = faContent(name);
      if (ch) out.push(`${sel} { content: ${ch} !important; display: inline-block !important; width: auto !important; height: auto !important; background: none !important; -webkit-mask: none !important; mask: none !important; ${faFont(name)} font-style: normal !important; }`);
    } else {
      const u = setIcon(w.set, name);
      if (u) out.push(`${sel} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important; clip-path: none !important; }`);
    }
  }
  if (out.length) out.push(
    `${S2} #top-settings-holder .lrt-railic-pic > :is(img, svg) { display: none !important; }`,
    `${S2} #top-settings-holder .lrt-railic-pic::before { font-size: var(--lrt-icon-size, 1.15em); }`
  );
  return out.join("\n");
}

// src/settings/paper.js
var hex2 = (v) => {
  const c = okColor(v);
  return c && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : null;
};
function paperSplit(p) {
  const paper = PAPER_LOOKS.includes(p?.look) ? hex2(p.colors?.paper) : null, bg = hex2(p?.colors?.bg);
  return paper && bg && paper !== bg ? { paper, backdrop: bg } : null;
}
function keepPaper(p) {
  if (PAPER_LOOKS.includes(p?.look) && !hex2(p.colors?.paper) && hex2(p.colors?.bg)) p.colors.paper = hex2(p.colors.bg);
}
function keepProse(p) {
  if (PROSE_EM_LOOKS.includes(p?.look) && !hex2(p.colors?.chatText) && hex2(p.colors?.em)) p.colors.chatText = hex2(p.colors.em);
}

// src/features/panelload.js
var PANEL = "./panel.js?v=" + VERSION;
var panel = null;
var loading2 = null;
var panelShell = () => `
<div class="inline-drawer" id="lrt-panel">
  <div class="inline-drawer-toggle inline-drawer-header">
    <b>Yggdrasil</b>
    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
  </div>
  <div class="inline-drawer-content">
  <div id="lrt-drawer" class="lrt-ui"><p class="lrt-note">Loading the settings…</p></div>
  </div>
</div>`;
function loadPanel() {
  return loading2 ??= import(PANEL).then((m) => {
    m.start();
    loadPanel.done?.();
    return panel = m;
  }).catch((e) => {
    loading2 = null;
    console.error("[Yggdrasil] the settings could not load", e);
    toastr.error("The settings didn't load. Reload the page (Ctrl+F5) and try again.", "Yggdrasil");
    throw e;
  });
}
var quiet = () => {
};
function watchPanel() {
  const el2 = document.getElementById("lrt-panel");
  if (!el2) return;
  $(document).on("click.lrtload", "#extensions-settings-button", () => loadPanel().catch(quiet));
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) loadPanel().catch(quiet);
  });
  io.observe(el2);
  loadPanel.done = () => {
    io.disconnect();
    $(document).off("click.lrtload");
  };
}
var customizeOpen = () => {
  const cz = document.getElementById("lrt-cz");
  return !!cz && !cz.hidden;
};
var toggleCustomize = () => loadPanel().then((m) => m.toggleCustomize(), quiet);
var syncPanel = () => panel?.syncPanel();
var snapPhoneShared = () => panel?.snapPhoneShared();

// src/features/rail.js
var LAYOUT_CLASSES = ["lrt-rail-left", "lrt-rail-right", "lrt-rail-top", "lrt-rail-bottom", "lrt-rail-h", "lrt-rail-always", "lrt-rail-hover", "lrt-rail-toggle", "lrt-rail-flip", "lrt-chat-left", "lrt-chat-right"];
var railFlip = false;
function isRailFlipped() {
  return railFlip;
}
function resetRailFlip() {
  railFlip = false;
}
function flipRail() {
  railFlip = !railFlip;
  document.documentElement.classList.toggle("lrt-rail-flip", railFlip);
  ensureRailTab();
  setTimeout(updatePortrait, 260);
}
function ensureRailTab() {
  let tab2 = document.getElementById("lrt-rail-tab");
  if (!tab2) {
    tab2 = document.createElement("div");
    tab2.id = "lrt-rail-tab";
    tab2.setAttribute("role", "button");
    tab2.tabIndex = 0;
    tab2.addEventListener("click", (e) => {
      e.stopPropagation();
      flipRail();
    });
    tab2.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flipRail();
      }
    });
    document.body.appendChild(tab2);
  }
  const arrow = { left: "fa-chevron-right", right: "fa-chevron-left", top: "fa-chevron-down", bottom: "fa-chevron-up" };
  tab2.className = "fa-solid " + (arrow[layout().railSide] || arrow.left);
  tab2.title = `Show the menu rail (${layout().railKey || "no shortcut"})`;
}
function keyMatch(e, combo) {
  const parts = String(combo || "").split("+").map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (!parts.length) return false;
  const key = parts.pop();
  const want = { alt: parts.includes("alt"), ctrl: parts.includes("ctrl"), shift: parts.includes("shift"), meta: parts.includes("meta") || parts.includes("cmd") };
  if (e.altKey !== want.alt || e.ctrlKey !== want.ctrl || e.shiftKey !== want.shift || e.metaKey !== want.meta) return false;
  const code = (e.code || "").toLowerCase();
  return (e.key || "").toLowerCase() === key || code === "key" + key || code === "digit" + key;
}
function comboFromEvent(e) {
  if (["Alt", "Control", "Shift", "Meta", "AltGraph"].includes(e.key)) return null;
  const mods = [];
  if (e.ctrlKey) mods.push("Ctrl");
  if (e.altKey) mods.push("Alt");
  if (e.shiftKey) mods.push("Shift");
  if (e.metaKey) mods.push("Meta");
  let k = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : /^Digit\d$/.test(e.code) ? e.code.slice(5) : e.key;
  if (k === " ") k = "Space";
  if (!mods.length && !/^F\d{1,2}$/.test(k)) return "";
  return [...mods, k.length === 1 ? k.toUpperCase() : k].join("+");
}
function onRailKey(e) {
  const s = store();
  if (!s.enabled || !railOn() || e.target?.id === "lrt-rail-key") return;
  if (keyMatch(e, layout().railKey)) {
    e.preventDefault();
    e.stopPropagation();
    flipRail();
  }
}
function toggleYggdrasil() {
  toggleCustomize();
}
window.addEventListener("lrt-toggle-ygg", () => toggleYggdrasil());
function addWandEntry() {
  const menu = document.getElementById("extensionsMenu");
  if (!menu || document.getElementById("lrt-wand")) return;
  const row = document.createElement("div");
  row.id = "lrt-wand";
  row.className = "list-group-item flex-container flexGap5";
  row.title = "Open the Yggdrasil settings in a floating window";
  row.innerHTML = '<div class="fa-solid fa-tree extensionsMenuExtensionButton"></div><span>Yggdrasil</span>';
  row.addEventListener("click", toggleYggdrasil);
  menu.appendChild(row);
}

// src/features/portrait.js
function updatePortrait() {
  const s = store(), l = layout(), c = ctx();
  const ch = !c.groupId ? c.characters?.[c.characterId] : null;
  let box = document.getElementById("lrt-portrait");
  if (!s.enabled || !l.portrait || l.chatPos === "middle" || isPhone() || !ch?.avatar) {
    box?.remove();
    return;
  }
  if (!box) {
    box = document.createElement("div");
    box.id = "lrt-portrait";
    box.innerHTML = '<div class="lrt-portrait-frame"><img alt="" decoding="async"></div><div class="lrt-portrait-name"></div>';
    document.body.appendChild(box);
  }
  const src = "/characters/" + encodeURIComponent(ch.avatar);
  const img = box.querySelector("img");
  if (img.getAttribute("src") !== src) img.src = src;
  img.alt = ch.name || "";
  box.querySelector(".lrt-portrait-name").textContent = ch.name || "";
  positionPortrait();
}
function positionPortrait() {
  const box = document.getElementById("lrt-portrait");
  const sheld = document.getElementById("sheld");
  if (!box || !sheld) return;
  const l = layout(), sh = sheld.getBoundingClientRect();
  const holder = document.getElementById("top-settings-holder");
  const rail = railOn();
  const shown = rail && l.railShow === "always" && !isRailFlipped() && holder;
  const horizontal = l.railSide === "top" || l.railSide === "bottom";
  const space = shown && !horizontal ? holder.getBoundingClientRect().width : 0;
  const topBar = rail ? 0 : document.getElementById("top-bar")?.getBoundingClientRect().height || 0;
  const railH = shown && horizontal ? holder.getBoundingClientRect().height : topBar;
  const railRight = rail && l.railSide === "right";
  let left, right;
  if (l.chatPos === "left") {
    left = sh.right;
    right = innerWidth - (railRight ? space : 0);
  } else {
    left = railRight ? 0 : space;
    right = sh.left;
  }
  const free = right - left, h = innerHeight - railH, top0 = !rail || l.railSide === "top" ? railH : 0;
  if (free < 200 || h < 300) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const w = Math.max(140, Math.min(free - 56, (h - 130) * 2 / 3, 560));
  const ph = w * 1.5;
  box.style.width = w + "px";
  box.style.left = Math.round(left + (free - w) / 2) + "px";
  box.style.top = top0 + Math.max(20, Math.round((h - ph - 50) / 2)) + "px";
  box.querySelector(".lrt-portrait-frame").style.height = Math.round(ph) + "px";
}

// src/features/pins.js
var NATIVE = {
  "right-nav-panel": "rm_button_panel_pin",
  "left-nav-panel": "lm_button_panel_pin",
  "WorldInfo": "WI_panel_pin"
};
var PUSH_MIN = 1001;
var btn = null;
var target = null;
var drawers = () => [...document.querySelectorAll("#top-settings-holder .drawer-content[id]")];
var iconOf = (d) => d.closest(".drawer")?.querySelector(".drawer-icon");
function ensureButton() {
  if (btn) return btn;
  btn = document.createElement("div");
  btn.id = "lrt-pin";
  btn.className = "fa-solid fa-thumbtack";
  btn.setAttribute("role", "button");
  btn.tabIndex = 0;
  btn.addEventListener("mousedown", (e) => e.stopPropagation());
  btn.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (target) setPin(target, !target.classList.contains("pinnedOpen"));
  });
  btn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      btn.click();
    }
  });
  document.body.appendChild(btn);
  return btn;
}
function setPin(drawer, on2) {
  if (!drawer) return;
  if (on2) {
    for (const d of drawers()) if (d !== drawer && d.classList.contains("pinnedOpen")) setPin(d, false);
  }
  const nat = document.getElementById(NATIVE[drawer.id] || "");
  if (nat) {
    if (nat.checked !== on2) nat.click();
  } else {
    drawer.classList.toggle("pinnedOpen", on2);
    iconOf(drawer)?.classList.toggle("drawerPinnedOpen", on2);
    const l = layout();
    if (on2) l.pin = drawer.id;
    else if (l.pin === drawer.id) l.pin = "";
    save();
  }
  updatePins();
}
function restorePin() {
  if (!railOn()) return;
  const id = layout().pin;
  const d = id && !NATIVE[id] && document.getElementById(id);
  if (!d) return;
  d.classList.add("pinnedOpen");
  iconOf(d)?.classList.add("drawerPinnedOpen");
}
function updatePins(sheet = null, rect = null, side = "left") {
  const root2 = document.documentElement;
  const on2 = store().enabled;
  const pinned = on2 && railOn() ? document.querySelector("#top-settings-holder .drawer-content.pinnedOpen.openDrawer") : null;
  const push = !!pinned && innerWidth >= PUSH_MIN && layout().pinPush !== false;
  root2.classList.toggle("lrt-pinned", push);
  if (push) root2.style.setProperty("--lrt-pin-w", Math.round(pinned.getBoundingClientRect().width) + "px");
  else root2.style.removeProperty("--lrt-pin-w");
  const b = ensureButton();
  target = sheet;
  if (!on2 || !sheet || !rect || !railOn()) {
    b.classList.remove("is-on");
    return;
  }
  const isPinned = sheet.classList.contains("pinnedOpen");
  b.classList.add("is-on");
  b.classList.toggle("is-pinned", isPinned);
  b.title = isPinned ? "Unpin this panel" : "Pin this panel open beside the chat";
  b.style.top = rect.top + 64 + "px";
  b.style.left = (side === "right" ? rect.left - 36 : rect.right + 6) + "px";
}

// src/features/sheets.js
var MIN_W = 300;
var grip = null;
var dragging = null;
function openSheet() {
  if (!railOn()) return null;
  return document.querySelector("#top-settings-holder .drawer-content.openDrawer[id]:not(.pinnedOpen)") || document.querySelector("#top-settings-holder .drawer-content.openDrawer[id]");
}
function sideOf(sheet) {
  if (sheet.classList.contains("lrt-wsp") && !sheet.classList.contains("pinnedOpen")) return "top";
  if (layout().panelStyle === "centre" && !sheet.classList.contains("pinnedOpen")) return "top";
  const side = layout().railSide;
  return (side === "top" || side === "bottom") && sheet.classList.contains("pinnedOpen") ? "left" : side;
}
function ensureGrip() {
  if (grip) return grip;
  grip = document.createElement("div");
  grip.id = "lrt-grip";
  grip.title = "Drag to resize. Double-click to reset.";
  grip.addEventListener("pointerdown", startDrag);
  grip.addEventListener("dblclick", resetWidth);
  document.body.appendChild(grip);
  return grip;
}
function updateGrip() {
  const s = store();
  const sheet = s.enabled ? openSheet() : null;
  const g = ensureGrip();
  if (!sheet) {
    g.classList.remove("is-on");
    updatePins();
    return;
  }
  const r = sheet.getBoundingClientRect();
  if (!r.width || !r.height) {
    g.classList.remove("is-on");
    updatePins();
    return;
  }
  const framed = sheet.classList.contains("lrt-wsp") && !sheet.classList.contains("pinnedOpen");
  if (framed && (ui()?.wsp?.width || "wide") !== "drawer") {
    g.classList.remove("is-on");
    updatePins(sheet, r, sideOf(sheet));
    return;
  }
  const side = sideOf(sheet);
  updatePins(sheet, r, side);
  g.classList.add("is-on");
  g.style.top = r.top + "px";
  g.style.height = r.height + "px";
  g.style.left = (side === "right" ? r.left - 5 : r.right - 5) + "px";
}
function startDrag(e) {
  const sheet = openSheet();
  if (!sheet) return;
  e.preventDefault();
  const r = sheet.getBoundingClientRect();
  dragging = { sheet, left: r.left, right: r.right, center: r.left + r.width / 2, side: sideOf(sheet) };
  grip.setPointerCapture(e.pointerId);
  grip.classList.add("is-dragging");
  document.documentElement.classList.add("lrt-sheet-dragging");
  grip.addEventListener("pointermove", onDrag);
  grip.addEventListener("pointerup", endDrag, { once: true });
  grip.addEventListener("pointercancel", endDrag, { once: true });
}
function widthAt(x) {
  const d = dragging;
  if (d.side === "right") return d.right - x;
  if (d.side === "top" || d.side === "bottom") return 2 * Math.abs(x - d.center);
  return x - d.left;
}
function onDrag(e) {
  if (!dragging) return;
  const w = Math.round(Math.max(MIN_W, Math.min(widthAt(e.clientX), innerWidth - 24)));
  dragging.sheet.style.setProperty("--lrt-sheet-w", w + "px");
  dragging.w = w;
  updateGrip();
}
function endDrag() {
  if (!dragging) return;
  grip.removeEventListener("pointermove", onDrag);
  grip.classList.remove("is-dragging");
  document.documentElement.classList.remove("lrt-sheet-dragging");
  if (dragging.w) {
    const l = layout();
    l.sheetW = { ...l.sheetW || {}, [dragging.sheet.id]: dragging.w };
    save();
  }
  dragging = null;
}
function resetWidth() {
  const sheet = openSheet();
  if (!sheet) return;
  const l = layout();
  if (l.sheetW) {
    delete l.sheetW[sheet.id];
    save();
  }
  sheet.style.removeProperty("--lrt-sheet-w");
  requestAnimationFrame(updateGrip);
}
function watchSheets() {
  const holder = document.getElementById("top-settings-holder");
  if (holder) {
    new MutationObserver(() => requestAnimationFrame(updateGrip)).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  }
  window.addEventListener("resize", () => requestAnimationFrame(updateGrip));
  document.addEventListener("transitionend", (e) => {
    if (e.target?.classList?.contains("drawer-content")) updateGrip();
  }, true);
}
function sheetWidthCss() {
  const w = layout().sheetW || {};
  return Object.entries(w).filter(([id, px6]) => /^[\w-]+$/.test(id) && Number(px6) >= MIN_W).map(([id, px6]) => `:root:root #${id} { --lrt-sheet-w: ${Math.round(Number(px6))}px; }`).join("\n");
}

// src/features/sections.js
var $id = (id) => document.getElementById(id);
var text2 = (el2) => (el2?.textContent || "").replace(/\s+/g, " ").trim();
var headingOf = (el2) => text2(el2?.querySelector(":scope > h4, :scope > .standoutHeader, :scope > div > h4, h4, .inline-drawer-header b, .inline-drawer-header"));
var MENUS = {
  "user-settings-block": {
    mountBefore: () => $id("user-settings-block-content"),
    columns: () => [...$id("user-settings-block-content")?.children || []],
    sections: () => {
      const custom = $id("UI-Customization");
      const charBlock = custom?.children[0];
      const misc = custom?.children[1];
      const css2 = $id("CustomCSS-block");
      const opts = $id("power-user-option-checkboxes");
      const chat = opts?.children[0];
      return [
        { key: "theme", label: headingOf($id("UI-presets-block")) || "Theme", els: [$id("UI-Theme-Block")] },
        { key: "chat", label: headingOf(chat) || "Chat", els: [chat] },
        { key: "characters", label: headingOf(charBlock) || "Characters", els: [charBlock] },
        { key: "misc", label: headingOf(misc) || "Miscellaneous", els: misc ? [...misc.children].filter((c) => c !== css2) : [] },
        { key: "css", label: headingOf(css2) || "Custom CSS", els: [css2] },
        { key: "scripts", label: "AutoComplete & STscript", els: opts ? [...opts.children].slice(1) : [] }
      ];
    },
    search: () => $id("settingsSearch")
  },
  "AdvancedFormatting": {
    mountBefore: () => $id("ContextSettings")?.parentElement,
    columns: () => [...$id("ContextSettings")?.parentElement?.children || []],
    sections: () => {
      const sys = $id("SystemPromptColumn");
      const kids = sys ? [...sys.children] : [];
      const rest = kids.slice(2).map((el2, i) => ({ key: "sys" + i, label: headingOf(el2) || (el2.querySelector("#tokenizer") ? "Tokenizer" : "More"), els: [el2] }));
      return [
        { key: "context", label: headingOf($id("ContextSettings")) || "Context", els: [$id("ContextSettings")] },
        { key: "instruct", label: headingOf($id("InstructSettingsColumn")) || "Instruct", els: [$id("InstructSettingsColumn")] },
        { key: "system", label: text2(kids[0]) || "System Prompt", els: kids.slice(0, 2) },
        ...rest
      ];
    }
  },
  "left-nav-panel": {
    // Chat Completion only: other APIs fill this panel differently
    when: () => $id("main_api")?.value === "openai",
    mountBefore: () => $id("respective-ranges-and-temps"),
    columns: () => ["common-gen-settings-block", "respective-ranges-and-temps", "advanced-ai-config-block"].map($id).filter(Boolean),
    sections: () => {
      const rbo = $id("range_block_openai");
      const quick = $id("main_prompt_quick_edit_textarea")?.closest(".inline-drawer");
      const util = $id("impersonation_prompt_restore")?.closest(".inline-drawer");
      const sampling = rbo ? [...rbo.children].filter((c) => c !== quick && c !== util) : [];
      const pm = $id("completion_prompt_manager")?.closest(".range-block");
      const bias = $id("logit_bias_openai")?.closest(".range-block");
      const behaviour = $id("openai_settings")?.firstElementChild;
      return [
        { key: "sampling", label: "Sampling", els: sampling },
        { key: "prompts", label: "Prompts", els: [pm, quick, util] },
        { key: "behaviour", label: "Behaviour", els: [behaviour] },
        { key: "bias", label: text2(bias?.querySelector(".range-block-title")) || "Logit Bias", els: [bias] }
      ];
    }
  },
  // 3.77: Workspace look only. Each extension's settings (anything with a drawer header) is a section.
  "rm_extensions_block": {
    onlyWs: true,
    fresh: true,
    // extensions add their settings late, so the list is made again each time it opens
    mountBefore: () => $id("extensions_settings")?.parentElement,
    columns: () => ["extensions_settings", "extensions_settings2"].map($id).filter(Boolean),
    sections: () => extSections()
  }
};
var ST_BOXES = /* @__PURE__ */ new Set(["assets_container", "typing_indicator_container", "expressions_container", "sd_container", "tts_container", "rvc_container", "stt_container", "audio_container", "silence_container", "objective_container", "blip_container", "live2d_container", "vrm_container", "timelines_container", "webllm_container", "rss_container", "websearch_container", "emulatorjs_container", "qr_container", "translation_container", "caption_container", "idle_container", "summarize_container", "hypebot_container", "regex_container", "vectors_container", "randomizer_container", "chromadb_container", "message_limit_container", "injects_container", "accuweather_container", "dice_container"]);
var extrasEls = () => {
  const col = $id("extensions_settings2"), out = [];
  for (let el2 = col?.nextElementSibling; el2; el2 = el2.nextElementSibling) if (!el2.matches(".lrt-secnav, .lrt-wsside")) out.push(el2);
  return out;
};
function extSections() {
  const out = [], seen = /* @__PURE__ */ new Set();
  for (const col of ["extensions_settings", "extensions_settings2"].map($id).filter(Boolean)) {
    for (const el2 of col.children) {
      const head = el2.querySelector(".inline-drawer-header");
      if (!head || getComputedStyle(el2).display === "none") continue;
      const label = text2(head.querySelector("b")) || text2(head);
      if (!label) continue;
      let key = "x-" + (el2.id || label).replace(/[^\w]+/g, "-").toLowerCase();
      while (seen.has(key)) key += "-";
      seen.add(key);
      out.push({ key, label, group: ST_BOXES.has(el2.id) ? "Built in" : "Installed", els: [el2], open: el2.matches(".inline-drawer") ? el2 : el2.querySelector(".inline-drawer") });
    }
  }
  const extras = extrasEls();
  if (extras.some((el2) => el2.querySelector("#extensions_url"))) out.push({ key: "x-extras-api", label: "Extras API", group: "Built in", els: extras, span: true });
  return out.sort((a, b) => a.group === b.group ? a.label.localeCompare(b.label) : a.group === "Installed" ? -1 : 1);
}
var extMo = null;
var extT = 0;
function watchExtColumns(on2) {
  if (!on2) {
    extMo?.disconnect();
    extMo = null;
    return;
  }
  if (extMo) return;
  extMo = new MutationObserver(() => {
    clearTimeout(extT);
    extT = setTimeout(() => {
      if (built.has("rm_extensions_block")) {
        teardown("rm_extensions_block");
        build("rm_extensions_block");
      }
    }, 200);
  });
  for (const c of ["extensions_settings", "extensions_settings2"].map($id).filter(Boolean)) extMo.observe(c, { childList: true });
}
var built = /* @__PURE__ */ new Map();
var storeKey = (id) => "lrt-sec-" + id;
var wsOn = (id) => lookOf(id) === "ws" && !$id(id)?.classList.contains("pinnedOpen");
function enabled(id) {
  if (!document.documentElement.classList.contains("lrt-on")) return false;
  if (wsOn(id)) return true;
  return !MENUS[id]?.onlyWs && layout().sections !== false;
}
function modeOf(id, n) {
  if (!wsOn(id) || isPhone()) return "top";
  const side = ui()?.wsp?.side || "long";
  return side === "never" ? "top" : side === "always" ? "side" : n >= 4 ? "side" : "top";
}
var CARD_CLS = ["lrt-ws-card", "lrt-ws-span", "lrt-ws-cardgrid", "lrt-ws-head", "lrt-ws-open"];
var isHeading = (el2) => /^(H[1-6]|HR)$/.test(el2.tagName) || el2.classList.contains("standoutHeader");
var wideContent = (el2) => !!el2.querySelector("textarea, #completion_prompt_manager, table");
function clearCards(b) {
  for (const el2 of b.carded || []) el2.classList.remove(...CARD_CLS, "lrt-ws-grid");
  b.carded = [];
}
function cardsFor(b, sec) {
  clearCards(b);
  if (!b.ws || !sec) return;
  const mark3 = (el2, ...c) => {
    el2.classList.add(...c);
    b.carded.push(el2);
  };
  if (sec.open) mark3(sec.open, "lrt-ws-open");
  const els = sec.els;
  const parents = new Set(els.map((el2) => el2.parentElement));
  if (els.length > 6 && parents.size === 1) {
    const parent = [...parents][0];
    if (parent && !parent.classList.contains("drawer-content")) {
      mark3(parent, "lrt-ws-card", "lrt-ws-cardgrid", "lrt-ws-span");
      if (parent.parentElement) mark3(parent.parentElement, "lrt-ws-grid");
      return;
    }
  }
  for (const p of parents) if (p && !p.classList.contains("drawer-content")) mark3(p, "lrt-ws-grid");
  const cards = els.filter((el2) => !isHeading(el2));
  for (const el2 of els) {
    if (isHeading(el2)) {
      mark3(el2, "lrt-ws-head");
      continue;
    }
    mark3(el2, "lrt-ws-card");
    if (cards.length === 1 || sec.span || wideContent(el2)) el2.classList.add("lrt-ws-span");
  }
}
var wordsOf = (s) => s._words ??= (s.label + " " + s.els.map((el2) => el2.textContent).join(" ")).replace(/\s+/g, " ").toLowerCase().slice(0, 2e4);
function show(id, key) {
  const b = built.get(id);
  if (!b) return;
  if (!b.sections.some((s) => s.key === key)) key = b.sections[0].key;
  b.current = key;
  try {
    localStorage.setItem(storeKey(id), key);
  } catch {
  }
  for (const s of b.sections) for (const el2 of s.els) el2.classList.toggle("lrt-sec-off", s.key !== key);
  const cur = b.sections.find((s) => s.key === key);
  for (const col of b.columns) col.classList.toggle("lrt-sec-empty", !cur.els.some((el2) => col === el2 || col.contains(el2)));
  b.nav.querySelectorAll("button[data-sec]").forEach((btn3) => {
    const on2 = btn3.dataset.sec === key;
    btn3.classList.toggle("is-on", on2);
    btn3.setAttribute("aria-selected", String(on2));
  });
  cardsFor(b, cur);
  document.dispatchEvent(new CustomEvent("lrt-sec-shown", { detail: { id } }));
}
function teardown(id) {
  const b = built.get(id);
  if (!b) return;
  for (const s of b.sections) for (const el2 of s.els) el2.classList.remove("lrt-sec-off");
  for (const col of b.columns) col.classList.remove("lrt-sec-empty");
  clearCards(b);
  b.nav.remove();
  $id(id)?.classList.remove("lrt-sectioned", "lrt-sec-search", "lrt-ws-side");
  built.delete(id);
  if (id === "rm_extensions_block") watchExtColumns(false);
  document.dispatchEvent(new CustomEvent("lrt-sec-shown", { detail: { id } }));
}
function build(id) {
  const def = MENUS[id];
  const panel2 = $id(id);
  if (!def || !panel2) return;
  const want = enabled(id) && (!def.when || def.when());
  if (!want) {
    teardown(id);
    return;
  }
  if (built.has(id)) return;
  const mount = def.mountBefore();
  if (!mount) return;
  const sections = def.sections().map((s) => ({ ...s, els: (s.els || []).filter(Boolean) })).filter((s) => s.els.length);
  if (sections.length < (wsOn(id) ? 1 : 2)) return;
  const mode = modeOf(id, sections.length), ws = wsOn(id);
  const nav = document.createElement(mode === "side" ? "nav" : "div");
  nav.className = mode === "side" ? "lrt-wsside" : "lrt-secnav";
  let list2 = nav;
  if (mode === "side") {
    nav.setAttribute("aria-label", "Sections");
    nav.innerHTML = '<label class="lrt-wsside-find"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" placeholder="Find a setting" aria-label="Find a section or setting"></label><div class="lrt-wsside-list" role="tablist" aria-orientation="vertical"></div>';
    list2 = nav.querySelector(".lrt-wsside-list");
  } else nav.setAttribute("role", "tablist");
  let group = "";
  for (const s of sections) {
    if (mode === "side" && s.group && s.group !== group) {
      group = s.group;
      const g = document.createElement("div");
      g.className = "lrt-wsside-grp";
      g.textContent = group;
      list2.appendChild(g);
    }
    const btn3 = document.createElement("button");
    btn3.type = "button";
    btn3.className = "lrt-secnav-btn";
    btn3.dataset.sec = s.key;
    btn3.dataset.label = s.label;
    btn3.setAttribute("role", "tab");
    btn3.textContent = s.label;
    list2.appendChild(btn3);
  }
  nav.addEventListener("click", (e) => {
    const btn3 = e.target.closest(".lrt-secnav-btn");
    if (!btn3) return;
    show(id, btn3.dataset.sec);
    const scroller = nav.closest(".scrollableInner") || nav.closest(".drawer-content");
    scroller?.scrollTo({ top: 0 });
  });
  if (mode === "side") {
    nav.querySelector("input").addEventListener("input", function() {
      const q = this.value.trim().toLowerCase();
      for (const btn3 of list2.querySelectorAll(".lrt-secnav-btn")) {
        const s = sections.find((x) => x.key === btn3.dataset.sec);
        btn3.hidden = !!q && !q.split(/\s+/).every((w) => wordsOf(s).includes(w));
      }
      for (const g of list2.querySelectorAll(".lrt-wsside-grp")) {
        let n = g.nextElementSibling, any = false;
        while (n && !n.classList.contains("lrt-wsside-grp")) {
          if (!n.hidden) any = true;
          n = n.nextElementSibling;
        }
        g.hidden = !any;
      }
    });
    const scroller = panel2.querySelector(":scope > .scrollableInner") || panel2;
    const bar2 = scroller.querySelector(":scope > .lrt-wsbar");
    if (bar2) bar2.after(nav);
    else scroller.prepend(nav);
    panel2.classList.add("lrt-ws-side");
  } else mount.before(nav);
  panel2.classList.add("lrt-sectioned");
  built.set(id, { nav, sections, columns: (def.columns?.() || []).filter(Boolean), current: null, mode, ws, carded: [] });
  if (id === "rm_extensions_block") watchExtColumns(true);
  let saved2 = null;
  try {
    saved2 = localStorage.getItem(storeKey(id));
  } catch {
  }
  show(id, saved2 || sections[0].key);
  const search = def.search?.();
  if (search && !search.dataset.lrtSec) {
    search.dataset.lrtSec = "1";
    search.addEventListener("input", () => panel2.classList.toggle("lrt-sec-search", !!search.value.trim()));
  }
}
function updateSections() {
  for (const id of Object.keys(MENUS)) {
    const panel2 = $id(id);
    if (!panel2) continue;
    if (!enabled(id)) {
      teardown(id);
      continue;
    }
    const b = built.get(id), open2 = panel2.classList.contains("openDrawer");
    if (b && (b.ws !== wsOn(id) || b.mode !== modeOf(id, b.sections.length) || MENUS[id].fresh && !open2)) teardown(id);
    if (open2 || built.has(id)) build(id);
  }
}
function watchSections() {
  const holder = $id("top-settings-holder");
  let raf3 = 0;
  const schedule3 = () => {
    if (!raf3) raf3 = requestAnimationFrame(() => {
      raf3 = 0;
      updateSections();
    });
  };
  if (holder) new MutationObserver(schedule3).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class"] });
  $("#main_api").on("change", () => {
    teardown("left-nav-panel");
    setTimeout(updateSections, 300);
  });
  schedule3();
}

// src/features/wsp.js
var WSP_PANELS = {
  ext: { id: "rm_extensions_block", title: "Extensions", tools: [["extensions_details", "Manage extensions", "fa-cubes"], ["third_party_extension_button", "Install extension", "fa-plus", true]] },
  user: { id: "user-settings-block", title: "User Settings" },
  presets: { id: "left-nav-panel", title: "Presets", label: "preset" },
  conn: { id: "rm_api_block", title: "Connections", label: "status" },
  fmt: { id: "AdvancedFormatting", title: "AI Response Formatting", tools: [["af_master_import", "Import", "fa-file-import"], ["af_master_export", "Export", "fa-file-export"]] },
  persona: { id: "PersonaManagement", title: "Persona" },
  wi: { id: "WorldInfo", title: "World Info" },
  bg: { id: "Backgrounds", title: "Backgrounds" },
  chars: { id: "right-nav-panel", title: "Characters" }
};
var KEY_OF = Object.fromEntries(Object.entries(WSP_PANELS).map(([k, v]) => [v.id, k]));
var cfg = () => ui()?.wsp || {};
var okLook = (v) => ["st", "wide", "ws"].includes(v) ? v : "";
function lookOf(id) {
  const key = KEY_OF[id];
  if (!key || !store()?.enabled || !document.documentElement.classList.contains("lrt-on")) return "st";
  const c = cfg();
  return okLook(c.per?.[key]) || okLook(c.look) || "st";
}
var anyWsp = () => Object.values(WSP_PANELS).some((p) => lookOf(p.id) !== "st");
var num2 = (v, lo, hi, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};
var BAR_H = { slim: 44, normal: 56, tall: 70 };
function wspCss() {
  const c = cfg();
  const w = c.width === "full" ? "100vw" : "1280px";
  return `:root:root { --lrt-ws-pad: ${num2(c.pad, 4, 48, 22)}px; --lrt-ws-gap: ${num2(c.gap, 4, 40, 18)}px; --lrt-ws-around: ${num2(c.around, 0, 80, 18)}px; --lrt-ws-bar: ${BAR_H[c.bar] || 56}px; --lrt-ws-w: ${w}; }`;
}
var iconOf2 = (panel2) => {
  const ic = panel2.closest(".drawer")?.querySelector(".drawer-icon");
  const keep = [...ic?.classList || []].filter((c) => /^fa-/.test(c));
  return keep.length ? keep.join(" ") : "fa-solid fa-window-maximize";
};
var visible2 = (el2) => !!el2 && getComputedStyle(el2).display !== "none" && !el2.closest(".displayNone");
function makeBar(panel2, def) {
  const bar2 = document.createElement("header");
  bar2.className = "lrt-wsbar";
  const tools = (def.tools || []).map(([id, label, icon, main]) => `<button type="button" class="lrt-wsbar-btn${main ? " is-main" : ""}" data-press="${id}"><i class="fa-solid ${icon}" aria-hidden="true"></i><span>${label}</span></button>`).join("");
  bar2.innerHTML = `<i class="lrt-wsbar-icon ${iconOf2(panel2)}" aria-hidden="true"></i><h2 class="lrt-wsbar-title"></h2><span class="lrt-wsbar-sub"></span><span class="lrt-wsbar-fill"></span>` + (def.label ? '<button type="button" class="lrt-wsbar-label"></button>' : "") + tools + '<button type="button" class="lrt-wsbar-close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>';
  bar2.querySelector(".lrt-wsbar-title").textContent = def.title;
  bar2.querySelector(".lrt-wsbar-close").setAttribute("aria-label", "Close " + def.title);
  bar2.querySelector(".lrt-wsbar-close").title = "Close";
  bar2.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.classList.contains("lrt-wsbar-close")) {
      panel2.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
      return;
    }
    if (b.dataset.press) {
      document.getElementById(b.dataset.press)?.click();
      return;
    }
    if (b.classList.contains("lrt-wsbar-label")) {
      const target2 = def.label === "preset" ? presetSelect() : document.getElementById("main_api");
      if (!target2) return;
      target2.scrollIntoView({ block: "center", behavior: "smooth" });
      target2.focus({ preventScroll: true });
      try {
        target2.showPicker?.();
      } catch {
      }
    }
  });
  panel2.prepend(bar2);
  return bar2;
}
var PRESET_LISTS = { openai: "settings_preset_openai", novel: "settings_preset_novel", textgenerationwebui: "settings_preset_textgenerationwebui", kobold: "settings_preset", koboldhorde: "settings_preset" };
var presetSelect = () => document.getElementById(PRESET_LISTS[document.getElementById("main_api")?.value] || "") || [...document.querySelectorAll("#respective-presets-block select")].find(visible2);
function labelText(def) {
  if (def.label === "preset") {
    const sel = presetSelect();
    return sel?.selectedOptions?.[0]?.textContent?.trim() || "";
  }
  if (def.label === "status") {
    const st = [...document.querySelectorAll("#rm_api_block .online_status")].find(visible2);
    const txt = st?.querySelector(".online_status_text")?.textContent?.trim() || "";
    const ok = !!st?.querySelector(".online_status_indicator.success");
    return txt ? { txt, ok } : "";
  }
  return "";
}
function refreshBar(id) {
  const panel2 = document.getElementById(id);
  const bar2 = panel2?.querySelector(":scope > .lrt-wsbar");
  if (!bar2) return;
  const def = WSP_PANELS[KEY_OF[id]];
  const cur = panel2.querySelector(".lrt-secnav-btn.is-on");
  bar2.querySelector(".lrt-wsbar-sub").textContent = cur ? cur.dataset.label || cur.textContent.trim() : "";
  const lab = bar2.querySelector(".lrt-wsbar-label");
  if (lab) {
    const v = labelText(def);
    const txt = typeof v === "string" ? v : v.txt;
    lab.hidden = !txt;
    lab.classList.toggle("is-ok", typeof v === "object" && v.ok);
    lab.classList.toggle("is-status", def.label === "status");
    lab.textContent = txt;
  }
}
function updateWsp() {
  const root2 = document.documentElement;
  const on2 = root2.classList.contains("lrt-on") && store()?.enabled;
  const c = cfg();
  for (const [key, def] of Object.entries(WSP_PANELS)) {
    const panel2 = document.getElementById(def.id);
    if (!panel2) continue;
    const look = on2 ? lookOf(def.id) : "st";
    panel2.classList.toggle("lrt-wsp", look !== "st");
    panel2.classList.toggle("lrt-wsp-wide", look === "wide");
    panel2.classList.toggle("lrt-wsp-ws", look === "ws");
    let bar2 = panel2.querySelector(":scope > .lrt-wsbar");
    if (look === "st") {
      bar2?.remove();
      continue;
    }
    if (!bar2) bar2 = makeBar(panel2, def);
    panel2.dataset.lrtWsp = key;
    refreshBar(def.id);
  }
  const any = on2 && anyWsp();
  root2.classList.toggle("lrt-wsp-any", any);
  for (const k of ["slim", "tall"]) root2.classList.toggle("lrt-ws-bar-" + k, any && c.bar === k);
  root2.classList.toggle("lrt-ws-title-ui", any && c.title === "ui");
  for (const k of ["drawer", "wide", "full"]) root2.classList.toggle("lrt-ws-w-" + k, any && (c.width || "wide") === k);
  updateSections();
  syncConn();
  updateOpen();
}
var WSP_STATE_CLASSES = ["lrt-ws-full-open", "lrt-wsp-any", "lrt-ws-bar-slim", "lrt-ws-bar-tall", "lrt-ws-title-ui", "lrt-ws-w-drawer", "lrt-ws-w-wide", "lrt-ws-w-full"];
var openFramed = () => document.querySelector("#top-settings-holder .drawer-content.lrt-wsp.openDrawer:not(.pinnedOpen)");
function updateOpen() {
  const full2 = !isPhone() && cfg().width === "full" && !!openFramed() && document.documentElement.classList.contains("lrt-wsp-any");
  document.documentElement.classList.toggle("lrt-ws-full-open", full2);
}
function onKey(e) {
  if (e.key !== "Escape" || document.documentElement.classList.contains("lrt-panel-open")) return;
  if (document.querySelector('dialog[open], .popup[open], #shadow_popup[style*="display: block"], .select2-container--open, #lrt-fp-pop:not([hidden])')) return;
  if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
  const panel2 = openFramed();
  if (!panel2) return;
  e.preventDefault();
  panel2.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
}
var CONN_MAIN = [["create_connection_profile", "New"], ["update_connection_profile", "Save"]];
var CONN_MORE = [["edit_connection_profile", "Rename"], ["reload_connection_profile", "Reload"], ["view_connection_profile", "Details"], ["delete_connection_profile", "Delete"]];
var connSel = () => document.getElementById("connection_profiles");
var connWanted = () => {
  const panel2 = document.getElementById("rm_api_block");
  return !!panel2 && !!connSel() && lookOf("rm_api_block") === "ws" && !panel2.classList.contains("pinnedOpen") && !isPhone();
};
var faOf = (id) => [...document.getElementById(id)?.classList || []].filter((c) => /^fa-/.test(c) && c !== "fa-solid").join(" ");
var connSig = "";
var connMo = null;
function syncConn() {
  const panel2 = document.getElementById("rm_api_block");
  if (!panel2) return;
  let nav = panel2.querySelector(":scope > .lrt-wsconn");
  const src = connSel()?.closest(".wide100p");
  if (!connWanted()) {
    if (nav) {
      nav.remove();
      panel2.classList.remove("lrt-ws-side");
      src?.classList.remove("lrt-wsconn-src");
      connSig = "";
      refreshBar("rm_api_block");
    }
    return;
  }
  const sel = connSel();
  if (!nav) {
    nav = document.createElement("nav");
    nav.className = "lrt-wsside lrt-wsconn";
    nav.setAttribute("aria-label", "Connection profiles");
    const tool = ([id, label], words2) => `<button type="button" class="lrt-wsconn-tool" data-press="${id}" title="${label}" aria-label="${label}"><i class="fa-solid ${faOf(id)}" aria-hidden="true"></i>${words2 ? `<span>${label}</span>` : ""}</button>`;
    nav.innerHTML = `<div class="lrt-wsconn-tools is-main">${CONN_MAIN.map((t) => tool(t, true)).join("")}</div><div class="lrt-wsconn-tools">${CONN_MORE.map((t) => tool(t, false)).join("")}</div><div class="lrt-wsside-grp">Connection profiles</div><div class="lrt-wsside-list" role="listbox" aria-label="Connection profiles"></div>`;
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      if (b.dataset.press) {
        document.getElementById(b.dataset.press)?.click();
        setTimeout(syncConn, 300);
        return;
      }
      const s2 = connSel();
      if (!s2 || b.dataset.v === void 0 || s2.value === b.dataset.v) return;
      s2.value = b.dataset.v;
      s2.dispatchEvent(new Event("change", { bubbles: true }));
      syncConn();
    });
    const bar2 = panel2.querySelector(":scope > .lrt-wsbar");
    if (bar2) bar2.after(nav);
    else panel2.prepend(nav);
    panel2.classList.add("lrt-ws-side");
    src?.classList.add("lrt-wsconn-src");
    connMo?.disconnect();
    connMo = new MutationObserver(() => syncConn());
    connMo.observe(sel, { childList: true, subtree: true, characterData: true });
  }
  for (const b of nav.querySelectorAll("[data-press]")) b.disabled = !!document.getElementById(b.dataset.press)?.classList.contains("disabled");
  const opts = [...sel.options].map((o) => [o.value, o.textContent.trim(), o.selected]);
  const sig3 = JSON.stringify(opts);
  if (sig3 !== connSig) {
    connSig = sig3;
    const list2 = nav.querySelector(".lrt-wsside-list");
    list2.replaceChildren(...opts.map(([v, label, on2]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lrt-secnav-btn" + (on2 ? " is-on" : "") + (v ? "" : " is-none");
      b.dataset.v = v;
      b.dataset.label = label;
      b.setAttribute("role", "option");
      b.setAttribute("aria-selected", String(on2));
      b.textContent = label;
      b.title = label;
      return b;
    }));
  }
  refreshBar("rm_api_block");
}
function watchWsp() {
  let t = 0;
  const later3 = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      for (const p of Object.values(WSP_PANELS)) refreshBar(p.id);
    }, 150);
  };
  document.addEventListener("change", (e) => {
    if (e.target?.closest?.("#left-nav-panel, #rm_api_block")) later3();
  }, true);
  document.addEventListener("lrt-sec-shown", (e) => refreshBar(e.detail?.id));
  const status = document.querySelectorAll("#rm_api_block .online_status_text");
  for (const el2 of status) new MutationObserver(later3).observe(el2, { childList: true, characterData: true, subtree: true });
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(updateWsp, 200);
  });
  document.addEventListener("keydown", onKey);
  let raf3 = 0;
  const onPanels = () => {
    if (!raf3) raf3 = requestAnimationFrame(() => {
      raf3 = 0;
      syncConn();
      updateOpen();
    });
  };
  const holder = document.getElementById("top-settings-holder");
  if (holder) new MutationObserver(onPanels).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class"] });
  document.addEventListener("change", (e) => {
    if (e.target?.id === "connection_profiles") setTimeout(syncConn, 50);
  }, true);
  try {
    const { eventSource, event_types } = SillyTavern.getContext();
    if (event_types?.CONNECTION_PROFILE_LOADED) eventSource.on(event_types.CONNECTION_PROFILE_LOADED, () => setTimeout(syncConn, 50));
  } catch {
  }
  updateWsp();
}

// src/features/speakers.js
var hues = /* @__PURE__ */ new Map();
var queued = 0;
var measured = [];
function onSpeakersMeasured(fn) {
  measured.push(fn);
}
var tellT = 0;
function speakerKey(mes) {
  const src = mes.querySelector(".avatar img")?.getAttribute("src") || "";
  const m = src.match(/[?&]type=(\w+)&file=([^&]+)/);
  if (m) return `${m[1]}:${decodeURIComponent(m[2])}`;
  const file = src.match(/\/(?:characters|User Avatars)\/([^/?#]+)$/);
  if (file) return `file:${decodeURIComponent(file[1])}`;
  return "name:" + (mes.getAttribute("ch_name") || mes.querySelector(".name_text")?.textContent || "").trim();
}
function nameHue(text3) {
  let h = 7;
  for (const ch of String(text3)) h = h * 31 + ch.codePointAt(0) >>> 0;
  return h % 360;
}
function measure(key, src, name) {
  hues.set(key, null);
  const done = (h) => {
    hues.set(key, h);
    schedulePaint();
    clearTimeout(tellT);
    tellT = setTimeout(() => measured.forEach((fn) => fn()), 100);
  };
  if (!src) {
    done(nameHue(name));
    return;
  }
  const img = new Image();
  img.onload = () => {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 24;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, 24, 24);
      const d = g.getImageData(0, 0, 24, 24).data;
      const bins = new Float64Array(36);
      const sums = new Float64Array(36);
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, gr = d[i + 1] / 255, b = d[i + 2] / 255;
        const max = Math.max(r, gr, b), min = Math.min(r, gr, b), v = max, s = max ? (max - min) / max : 0;
        if (d[i + 3] < 128 || v < 0.18 || s < 0.22) continue;
        let h = max === min ? 0 : max === r ? (gr - b) / (max - min) : max === gr ? 2 + (b - r) / (max - min) : 4 + (r - gr) / (max - min);
        h = (h * 60 + 360) % 360;
        const w = s * v;
        const bin = Math.floor(h / 10) % 36;
        bins[bin] += w;
        sums[bin] += h * w;
      }
      let best = -1, total = 0;
      bins.forEach((w, i) => {
        total += w;
        if (best < 0 || w > bins[best]) best = i;
      });
      done(total > 4 ? Math.round(sums[best] / bins[best]) : nameHue(name));
    } catch {
      done(nameHue(name));
    }
  };
  img.onerror = () => done(nameHue(name));
  img.src = src;
}
function clear(mes) {
  if (!mes.hasAttribute("data-lrt-spk")) return;
  mes.removeAttribute("data-lrt-spk");
  mes.style.removeProperty("--lrt-speaker");
  mes.style.removeProperty("--lrt-speaker-h");
}
function speakersOn() {
  const s = store(), sp = active()?.speakers;
  return !!(s.enabled && sp?.on && (!sp.groupOnly || ctx().groupId));
}
function paintSpeakers() {
  queued = 0;
  const on2 = speakersOn();
  const sp = active()?.speakers || {};
  const root2 = document.documentElement;
  root2.classList.toggle("lrt-spk-name", on2 && sp.name !== false);
  root2.classList.toggle("lrt-spk-edge", on2 && sp.edge !== false);
  const mine = store().speakerColors || {};
  for (const mes of document.querySelectorAll("#chat > .mes")) {
    const user = mes.getAttribute("is_user") === "true";
    if (!on2 || mes.getAttribute("is_system") === "true" || user && !sp.user) {
      clear(mes);
      continue;
    }
    const key = speakerKey(mes);
    const own = mine[key];
    if (own && /^#[0-9a-f]{6}$/i.test(own)) {
      mes.style.setProperty("--lrt-speaker", own);
      mes.style.removeProperty("--lrt-speaker-h");
    } else {
      if (!hues.has(key)) measure(key, mes.querySelector(".avatar img")?.getAttribute("src"), mes.getAttribute("ch_name") || key);
      const h = hues.get(key);
      if (h === null || h === void 0) continue;
      mes.style.removeProperty("--lrt-speaker");
      mes.style.setProperty("--lrt-speaker-h", String(h));
    }
    mes.setAttribute("data-lrt-spk", "");
  }
}
function schedulePaint() {
  if (queued) return;
  queued = requestAnimationFrame(paintSpeakers);
}
function chatSpeakers() {
  const sp = active()?.speakers || {};
  const seen = /* @__PURE__ */ new Map();
  for (const mes of document.querySelectorAll("#chat > .mes")) {
    if (mes.getAttribute("is_system") === "true") continue;
    const user = mes.getAttribute("is_user") === "true";
    if (user && !sp.user) continue;
    const key = speakerKey(mes);
    if (seen.has(key)) continue;
    const name = (mes.querySelector(".name_text")?.textContent || mes.getAttribute("ch_name") || key).trim();
    const h = hues.get(key);
    const paper = document.documentElement.classList.contains("lrt-look-asgard");
    seen.set(key, { key, name, auto: typeof h === "number" ? hslHex(h, paper ? 0.55 : 0.62, paper ? 0.3 : 0.68) : "#888888" });
  }
  return [...seen.values()];
}
function watchSpeakers() {
  const chat = document.getElementById("chat");
  if (!chat) return;
  new MutationObserver(schedulePaint).observe(chat, { childList: true });
  schedulePaint();
}

// src/features/art.js
var LAYER_STYLES = /* @__PURE__ */ new Set(["top", "echo", "whisper", "watermark"]);
function letterFor(mes) {
  const own = store().letters?.[speakerKey(mes)];
  if (own) return String(own).slice(0, 2);
  const name = (mes.getAttribute("ch_name") || mes.querySelector(".name_text")?.textContent || "?").trim();
  return [...name.replace(/^[^\p{L}\p{N}]+/u, "")][0]?.toUpperCase() || "?";
}
var queued2 = 0;
function fullSize(src) {
  const m = String(src).match(/\/thumbnail\?type=(avatar|persona)&file=([^&]+)/);
  if (!m) return src;
  return (m[1] === "avatar" ? "/characters/" : "/User Avatars/") + m[2];
}
var cssUrl2 = (u) => `url("${String(u).replace(/["\\\n\r]/g, encodeURIComponent)}")`;
function paintArt() {
  queued2 = 0;
  const s = store(), c = active()?.chat || {};
  const layer = s.enabled && LAYER_STYLES.has(c.art);
  const av = s.enabled ? avatarLook(active()) : "";
  const art = layer || av === "portrait" && !!c.portraitArt;
  const letters = av === "letter";
  for (const mes of document.querySelectorAll("#chat > .mes")) {
    const box = mes.querySelector(".avatar");
    const lt = box?.querySelector(":scope > .lrt-letter");
    if (letters && box) {
      const ch = letterFor(mes);
      if (!lt) {
        const d = document.createElement("span");
        d.className = "lrt-letter";
        d.setAttribute("aria-hidden", "true");
        d.textContent = ch;
        box.append(d);
      } else if (lt.textContent !== ch) lt.textContent = ch;
    } else lt?.remove();
    const block = mes.querySelector(":scope > .mes_block");
    const old = block?.querySelector(":scope > .lrt-art");
    if (!art) {
      mes.style.removeProperty("--lrt-art");
      old?.remove();
      continue;
    }
    const src = mes.querySelector(".avatar img")?.src;
    if (!src) continue;
    const url = cssUrl2(c.fullArt ? fullSize(src) : src);
    if (mes.style.getPropertyValue("--lrt-art") !== url) mes.style.setProperty("--lrt-art", url);
    if (layer && block && !old) {
      const d = document.createElement("div");
      d.className = "lrt-art";
      d.setAttribute("aria-hidden", "true");
      block.prepend(d);
    } else if (!layer) old?.remove();
  }
}
function scheduleArt() {
  if (queued2) return;
  queued2 = requestAnimationFrame(paintArt);
}
function watchArt() {
  const chat = document.getElementById("chat");
  if (!chat) return;
  new MutationObserver(scheduleArt).observe(chat, { childList: true });
  scheduleArt();
}

// src/theme/vars.js
var RADII = {
  asgard: [0, 0, 0, 0],
  moonlit: [6, 10, 14, 18],
  tavern: [4, 8, 12, 16],
  halcyon: [2, 3, 4, 4],
  glass: [8, 12, 16, 22],
  ink: [2, 3, 4, 6],
  tva: [3, 4, 6, 8],
  amber: [6, 10, 14, 16],
  mystic: [6, 10, 14, 16],
  quest: [8, 12, 18, 20],
  cathedral: [2, 3, 4, 6],
  stream: [2, 3, 4, 4],
  arcade: [0, 0, 0, 0],
  artdeco: [0, 0, 0, 0],
  tome: [8, 12, 16, 20]
};
var GLASS_SEE = { solid: 0.97, light: 0.9, glassy: 0.78, clear: 0.66 };
var GLASS_BLUR = { none: "0px", light: "6px", medium: "12px", strong: "18px", heavy: "26px" };
function sharedTokens(p, col) {
  const look = p.look || "asgard";
  const modern = isModern(look);
  const t = {};
  const text3 = col("text");
  const bg = col("bg");
  const accent = col("gold");
  if (modern) {
    const surface = col("surface");
    t["--lrt-bg"] = bg;
    t["--lrt-surface"] = surface;
    const light = luminance(bg) > 0.4;
    t["--lrt-surface-2"] = mix(surface, light ? "#000000" : "#ffffff", light ? 0.04 : 0.05);
    t["--lrt-surface-3"] = mix(surface, light ? "#000000" : "#ffffff", light ? 0.08 : 0.11);
    t["--lrt-scheme"] = light ? "light" : "dark";
    const ownGlass = look === "moonlit" ? 0.72 : look === "glass" ? 0.66 : look === "quest" ? 0.9 : look === "halcyon" ? 0.94 : look === "stream" ? 0.86 : look === "cathedral" ? 0.92 : 0.97;
    t["--lrt-glass"] = rgba(surface, GLASS_SEE[p.glass?.see] ?? ownGlass);
    t["--lrt-line"] = rgba(text3, 0.08);
    t["--lrt-line-strong"] = rgba(text3, 0.16);
    t["--lrt-muted"] = col("muted");
    t["--lrt-faint"] = mix(col("muted"), bg, 0.4);
    t["--lrt-bubble-char"] = col("bubbleChar");
    t["--lrt-bubble-user"] = col("bubbleUser");
    t["--lrt-quote"] = col("quote");
    t["--lrt-em"] = col("em");
    t["--lrt-accent2"] = col("accent2");
    t["--lrt-blur"] = GLASS_BLUR[p.glass?.blur] ?? (look === "moonlit" ? "14px" : look === "glass" ? "18px" : look === "quest" ? "8px" : look === "stream" ? "10px" : look === "cathedral" ? "6px" : "0px");
    t["--lrt-rail-w"] = "64px";
    t["--lrt-shadow-sm"] = light ? "0 1px 4px rgb(0 0 0 / .08)" : "0 2px 10px rgb(0 0 0 / .28)";
    t["--lrt-shadow"] = light ? "0 12px 32px rgb(0 0 0 / .16)" : "0 16px 40px rgb(0 0 0 / .5)";
    t["--lrt-warm"] = okColor(col("warm")) || accent;
    if (["halcyon", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome", ...PORT_LOOKS].includes(look)) {
      t["--lrt-muted"] = readable(col("muted"), [bg, surface, col("bubbleChar")]);
      t["--lrt-faint"] = readable(mix(col("muted"), bg, 0.25), [bg, surface], 3.2);
    }
  } else {
    const stripe = col("stripe");
    t["--lrt-bg"] = bg;
    t["--lrt-surface"] = mix(bg, stripe, 0.55);
    t["--lrt-surface-2"] = stripe;
    t["--lrt-surface-3"] = mix(stripe, accent, 0.12);
    t["--lrt-glass"] = rgba(bg, GLASS_SEE[p.glass?.see] ?? 0.96);
    t["--lrt-line"] = rgba(accent, 0.24);
    t["--lrt-line-strong"] = rgba(accent, 0.42);
    const own = okColor(p.colors?.hint);
    t["--lrt-muted"] = own && own.startsWith("#") ? helperColor(p, col) : readable(mix(text3, bg, 0.35), [bg, col("stripe")]);
    t["--lrt-faint"] = mix(text3, bg, 0.55);
    t["--lrt-quote"] = accent;
    t["--lrt-em"] = col("accent2");
    t["--lrt-blur"] = GLASS_BLUR[p.glass?.blur] ?? "0px";
    t["--lrt-rail-w"] = p.ornate !== false ? "60px" : "56px";
    t["--lrt-shadow-sm"] = "0 2px 8px rgb(0 0 0 / .4)";
    t["--lrt-shadow"] = "0 10px 30px rgb(0 0 0 / .55)";
  }
  t["--lrt-text"] = text3;
  t["--lrt-accent"] = accent;
  t["--lrt-warm"] ??= accent;
  t["--lrt-accent2"] ??= okColor(col("accent2")) || accent;
  t["--lrt-quote"] ??= accent;
  t["--lrt-bubble-char"] ??= t["--lrt-surface"];
  t["--lrt-bubble-user"] ??= t["--lrt-surface-2"] || t["--lrt-surface"];
  t["--lrt-accent-ink"] = luminance(accent) > 0.45 ? "#141414" : "#ffffff";
  t["--lrt-accent-on"] = contrast(accent, "#141414") >= contrast(accent, "#ffffff") ? "#141414" : "#ffffff";
  const [sm2, md, lg, xl] = RADII[look] || (isModern(look) ? [4, 6, 8, 10] : RADII.asgard);
  t["--lrt-radius-sm"] = sm2 + "px";
  t["--lrt-radius"] = md + "px";
  t["--lrt-radius-lg"] = lg + "px";
  t["--lrt-radius-xl"] = xl + "px";
  return Object.entries(t).map(([k, v]) => `${k}: ${v};`);
}
function helperColor(p, col) {
  const bgs = [col("bg"), col("stripe")];
  const own = okColor(p.colors?.hint);
  if (own && own.startsWith("#")) return readable(own, bgs);
  const accent2 = col("accent2");
  if (bgs.every((b) => contrast(accent2, b) >= 4.5)) return accent2;
  return readable(mix(col("text"), col("bg"), 0.3), bgs);
}
function asgardVars(p, col) {
  const c = p.colors;
  const lines = [];
  lines.push(`--vr-bg: ${col("bg")};`);
  lines.push(`--vr-stripe: ${rgba(col("stripe"), Number(c.stripeA ?? 0.7))};`);
  lines.push(`--vr-accent: ${col("gold")};`);
  lines.push(`--vr-accent-2: ${col("accent2")};`);
  lines.push(`--vr-parch: ${col("parch")};`);
  lines.push(`--vr-ink: ${col("ink")};`);
  lines.push(`--vr-ink-quote: ${col("inkQuote")};`);
  lines.push(`--vr-ink-em: ${col("inkEm")};`);
  lines.push(`--vr-rule: ${col("rule")};`);
  lines.push(`--vr-on-accent: ${col("bg")};`);
  const gold = col("gold"), rule2 = col("rule"), stripe = col("stripe");
  const silver = saturation(gold) < 0.4;
  const hi = silver ? "#ffffff" : "#ffdf9a", lo = silver ? "#1a2230" : "#4a2504";
  lines.push(`--vr-gold-hi: ${mix(gold, hi, silver ? 0.5 : 0.55)};`);
  lines.push(`--vr-gold-lo: ${mix(gold, lo, 0.55)};`);
  lines.push(`--vr-rule-hi: ${mix(rule2, hi, 0.35)};`);
  lines.push(`--vr-age: ${mix(rule2, "#000000", 0.12)};`, `--vr-age-deep: ${mix(rule2, "#000000", 0.42)};`);
  lines.push(`--vr-stripe-solid: ${stripe};`);
  lines.push(`--vr-stripe-deep: ${mix(stripe, "#000000", 0.35)};`);
  lines.push(`--vr-wax-char: ${col("waxChar")};`);
  lines.push(`--vr-wax-user: ${col("waxUser")};`);
  const [rtl, rtr, rbr, rbl] = corners(rule2), [gtl, gtr, gbr, gbl] = corners(gold);
  lines.push(`--vr-c-tl: ${rtl};`, `--vr-c-tr: ${rtr};`, `--vr-c-br: ${rbr};`, `--vr-c-bl: ${rbl};`);
  lines.push(`--vr-gc-tl: ${gtl};`, `--vr-gc-tr: ${gtr};`, `--vr-gc-br: ${gbr};`, `--vr-gc-bl: ${gbl};`);
  lines.push(`--vr-divider: ${dividerSvg(rule2)};`, `--vr-divider-gold: ${dividerSvg(gold)};`);
  lines.push(`--vr-fleuron: ${fleuronSvg(rule2)};`, `--vr-fleuron-gold: ${fleuronSvg(gold)};`);
  lines.push(`--vr-rail-w: ${p.ornate !== false ? 60 : 56}px;`);
  lines.push(`--lrt-gc-tl: ${gtl};`, `--lrt-gc-tr: ${gtr};`, `--lrt-gc-br: ${gbr};`, `--lrt-gc-bl: ${gbl};`);
  const u = p.urls;
  lines.push(`--vr-crest: ${cssUrl(u.crest) || crestUrl(gold)};`);
  const sl = p.seals || SEAL_DEFAULTS;
  lines.push(`--vr-seal-char: ${cssUrl(u.sealChar) || sealUrl(sl.charIcon, col("waxChar"), sl.charLetter, sl.charFa)};`);
  lines.push(`--vr-seal-user: ${cssUrl(u.sealUser) || sealUrl(sl.userIcon, col("waxUser"), sl.userLetter, sl.userFa)};`);
  lines.push(`--vr-seal-size: ${Math.max(24, Math.min(96, Number(sl.size) || 48))}px;`, `--vr-seal-gap: ${Math.max(0, Math.min(80, Number(sl.gap) || 0))}px;`);
  const paper = cssUrl(u.paper);
  if (paper) lines.push(`--vr-grain: ${paper};`, `--vr-fibers: none;`);
  lines.push(`--SmartThemeBodyColor: ${col("text")} !important;`);
  lines.push(`--SmartThemeEmColor: ${helperColor(p, col)} !important;`);
  lines.push(`--SmartThemeQuoteColor: ${gold} !important;`);
  lines.push(`--SmartThemeUnderlineColor: ${col("text")} !important;`);
  lines.push(`--SmartThemeBlurTintColor: ${rgba(col("bg"), 0.96)} !important;`);
  lines.push(`--SmartThemeUserMesBlurTintColor: ${rgba(stripe, 0.25)} !important;`);
  lines.push(`--SmartThemeBotMesBlurTintColor: ${rgba(stripe, 0.25)} !important;`);
  lines.push(`--SmartThemeBorderColor: ${rgba(gold, 0.24)} !important;`);
  return lines;
}
function modernVars(p, col) {
  return [
    `--SmartThemeBodyColor: ${col("text")} !important;`,
    // helper text in menus and the / command list: lightened if it would not read
    `--SmartThemeEmColor: ${["halcyon", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome"].includes(p.look) ? readable(col("em"), [col("bg"), col("surface")]) : col("em")} !important;`,
    `--SmartThemeQuoteColor: ${col("quote")} !important;`,
    `--SmartThemeUnderlineColor: ${col("gold")} !important;`,
    `--SmartThemeBlurTintColor: ${rgba(col("surface"), 0.94)} !important;`,
    `--SmartThemeUserMesBlurTintColor: ${col("bubbleUser")} !important;`,
    `--SmartThemeBotMesBlurTintColor: ${col("bubbleChar")} !important;`,
    `--SmartThemeBorderColor: ${rgba(col("text"), 0.1)} !important;`,
    `--SmartThemeBlurStrength: 0px !important;`
  ];
}
function buildVars(p) {
  const c = p.colors, u = p.urls;
  const base = completePalette(c);
  const raw = (k) => {
    const v = okColor(c[k]);
    return v && v.startsWith("#") ? v : base[k] ?? "#808080";
  };
  const split = paperSplit(p);
  const col = isModern(p.look) ? split ? (k) => k === "bg" ? split.paper : raw(k) : raw : (k) => k === "text" ? readable(raw("text"), [raw("bg"), raw("stripe")]) : raw(k);
  const lines = [...sharedTokens(p, col)];
  if (split) lines.push(`--lrt-backdrop: ${split.backdrop};`);
  lines.push(...isModern(p.look) ? modernVars(p, col) : asgardVars(p, col));
  if (isModern(p.look)) {
    const pc = (k) => k === "text" ? readable(raw("text"), [raw("bg"), raw("stripe")]) : raw(k);
    lines.push(...asgardVars(p, pc).filter((l) => l.startsWith("--vr-")));
  }
  lines.push(`--SmartThemeChatTintColor: transparent !important;`, `--SmartThemeShadowColor: transparent !important;`);
  lines.push(`--lrt-stripe: ${rgba(raw("stripe"), Number(c.stripeA ?? 0.7))};`);
  if (isModern(p.look)) {
    const [a, b, d, e] = corners(raw("gold"));
    lines.push(`--lrt-gc-tl: ${a};`, `--lrt-gc-tr: ${b};`, `--lrt-gc-br: ${d};`, `--lrt-gc-bl: ${e};`);
  }
  const head = okFont(u.headingFont), chat = okFont(u.chatFont), ui2 = okFont(u.uiFont);
  if (head) lines.push(`--vr-name-font: ${head};`, `--lrt-font-head: ${head};`);
  if (chat) lines.push(`--vr-chat-font: ${chat};`, `--lrt-font-chat: ${chat};`);
  if (ui2) lines.push(`--mainFontFamily: ${ui2} !important;`, `--lrt-font-ui: ${ui2};`);
  const bg = cssUrl(u.bg);
  if (bg) lines.push(`--lrt-bg-image: ${bg};`);
  lines.push(`--lrt-mes-alpha: ${Math.round((FINISH_ALPHA[p.look] ?? 92) * num(layout().paperA, 40, 100, 100) / 100)}%;`);
  for (const row of String(p.vars || "").split("\n")) {
    const m = row.match(/^\s*([\w-]+)\s*=\s*(\S+)\s*$/);
    const v = m && cssUrl(m[2]);
    if (v) lines.push(`--url-${m[1]}: ${v};`);
  }
  return `:root:root {
  ${lines.join("\n  ")}
}
`;
}
var WEIGHT = (w) => /^[1-9]00$/.test(String(w)) ? String(w) : "";
function cssSize(v, { minPx = 8, maxPx = 72, minEm = 0.4, maxEm = 4 } = {}) {
  const m = String(v ?? "").trim().toLowerCase().match(/^(\d*\.?\d+)\s*(px|em|rem)?$/);
  if (!m) return null;
  const n = Number(m[1]), unit = m[2] === "px" ? "px" : "em";
  if (unit === "px") return n >= minPx && n <= maxPx ? { n, unit, css: `${n}px` } : null;
  return n >= minEm && n <= maxEm ? { n, unit, css: `${n}em` } : null;
}
function textRules(caseV, spacing, style, important) {
  const imp2 = important ? " !important" : "";
  const r = [];
  if (["none", "uppercase", "capitalize"].includes(caseV)) r.push(`text-transform: ${caseV}${imp2};`, `font-variant: normal${imp2};`);
  if (caseV === "small-caps") r.push(`text-transform: none${imp2};`, `font-variant: small-caps${imp2};`);
  const sp = Number(spacing);
  if (Number.isFinite(sp) && sp !== 0) r.push(`letter-spacing: ${num(sp, -0.05, 0.4, 0)}em${imp2};`);
  if (["normal", "italic"].includes(style)) r.push(`font-style: ${style}${imp2};`);
  return r.join(" ");
}
function fontCss(p) {
  const f = p.fonts || {}, out = [];
  const names = "#chat .mes .ch_name .name_text, ";
  const rest = ".drawer-content :is(h3, h4, h5), .popup :is(h2, h3), .swipe_picker_popup h3, #another-character-library-root .acl-card h2";
  const hs = cssSize(f.headSize), hw = WEIGHT(f.headWeight);
  if (hs) out.push(`html.lrt-on :is(${namesTouched(p).some((g) => ["size", "weight"].includes(g)) ? "" : names}${rest}) { font-size: ${hs.css} !important; }`);
  if (hw) out.push(`html.lrt-on :is(${namesTouched(p).some((g) => ["size", "weight"].includes(g)) ? "" : names}${rest}) { font-weight: ${hw} !important; }`);
  const cs = cssSize(f.chatSize), cw = WEIGHT(f.chatWeight);
  if (cs) out.push(`:root:root:root { --lrt-text-size: ${cs.css}; --vr-text-size: ${cs.css}; --lrt-text-k: ${cs.unit === "px" ? +(cs.n / 15).toFixed(4) : cs.n}; }`);
  if (cw) out.push(`html.lrt-on #chat .mes_text { font-weight: ${cw}; }`);
  const us = cssSize(f.uiSize, { minPx: 8, maxPx: 32, minEm: 0.5, maxEm: 2.5 }), uw = WEIGHT(f.uiWeight);
  if (us) {
    out.push(`html.lrt-on:root { --mainFontSize: ${us.unit === "px" ? us.css : `calc(var(--fontScale, 1) * 15px * ${us.n})`} !important; }`);
    out.push(`html.lrt-on #chat { --mainFontSize: calc(var(--fontScale, 1) * 15px); font-size: var(--mainFontSize); }`);
  }
  if (uw) out.push(`html.lrt-on body { font-weight: ${uw}; }`, `html.lrt-on #chat { font-weight: ${cw || 400}; }`);
  const heads = `html.lrt-on :is(${namesTouched(p).length ? "" : names}${rest})`;
  const head = textRules(f.headCase, f.headSpacing, f.headStyle, true);
  if (head) out.push(`${heads} { ${head} }`);
  const chat = textRules(f.chatCase, f.chatSpacing, f.chatStyle, true);
  if (chat) out.push(`html.lrt-on #chat .mes_text { ${chat} }`);
  const ui2 = textRules(f.uiCase, f.uiSpacing, f.uiStyle, false);
  if (ui2) out.push(`html.lrt-on body { ${ui2} }`, "html.lrt-on #chat { text-transform: none; font-variant: normal; letter-spacing: normal; font-style: normal; }");
  return out.join("\n");
}
var HEAD_SEL = "#chat .mes .ch_name .name_text, .drawer-content :is(h3, h4, h5), .popup :is(h2, h3), .swipe_picker_popup h3, #another-character-library-root .acl-card h2";
function textColourCss(p) {
  const c = p.colors || {}, n = p.names || {}, out = [];
  const head = okColor(c.head), chat = okColor(c.chatText);
  if (head) out.push(`html.lrt-on:not(#lrtx) :is(${HEAD_SEL}) { color: ${head} !important; -webkit-text-fill-color: currentColor; }`);
  if (chat) out.push(`html.lrt-on:not(#lrtx) #chat .mes_text, html.lrt-on:not(#lrtx) #chat .mes_text :is(p, li, ol, ul, blockquote, span:not([class]), div:not([class])) { color: ${chat} !important; }`);
  const ut = okColor(c.userText), uq = okColor(c.userQuote), ue = okColor(c.userEm);
  const U = 'html.lrt-on:not(#lrtx):not(#lrty) #chat .mes[is_user="true"]';
  if (ut) out.push(`${U} .mes_text, ${U} .mes_text :is(p, li, ol, ul, blockquote, span:not([class]), div:not([class])) { color: ${ut} !important; }`);
  if (uq || ue) out.push(`${U}, ${U} .mes_text { ${uq ? `--lrt-quote: ${uq} !important; --SmartThemeQuoteColor: ${uq} !important;` : ""}${ue ? ` --lrt-em: ${ue} !important; --SmartThemeEmColor: ${ue} !important;` : ""} }`);
  if (ue) out.push(`${U} .mes_text :is(em, i) { color: ${ue} !important; }`);
  if (uq) out.push(`${U} .mes_text :is(q, .lrt-quote), ${U} .mes_text :is(q, .lrt-quote) :is(em, i) { color: ${uq} !important; }`);
  const ug = okColor(c.userEdge);
  if (ug) out.push(`html.lrt-on:not(.lrt-famlay):not(#lrtx):not(#lrty):not(#lrtz) #chat .mes[is_user="true"] > .mes_block, html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes[is_user="true"], html.lrt-on.lrt-pcd:not(.lrt-pcd-flat):not(#lrtx):not(#lrty):not(#lrtz) #chat > .mes[is_user="true"] { border-color: ${ug} !important; }`);
  const cc = okColor(n.charColor), uc = okColor(n.userColor);
  if (cc) out.push(`html.lrt-on:not(#lrtx) #chat .mes[is_user="false"] .ch_name .name_text { color: ${cc} !important; -webkit-text-fill-color: currentColor; }`);
  if (uc) out.push(`html.lrt-on:not(#lrtx) #chat .mes[is_user="true"] .ch_name .name_text { color: ${uc} !important; -webkit-text-fill-color: currentColor; }`);
  return out.join("\n");
}
var NAME_ROLE = { accent: "var(--lrt-accent)", warm: "var(--lrt-warm, var(--lrt-accent))", accent2: "var(--lrt-accent2, var(--lrt-accent))", text: "var(--lrt-text)", line: "var(--lrt-line-strong)", speaker: "var(--lrt-speaker, var(--lrt-accent))" };
var nameColour = (role, hex3, a) => {
  const base = role === "custom" ? okColor(hex3) || NAME_ROLE.accent : NAME_ROLE[role] || NAME_ROLE.accent;
  const x = num(a, 0, 100, 100);
  return x >= 100 ? base : `color-mix(in srgb, ${base} ${x}%, transparent)`;
};
var GLOW_VARS = { "--tva-glow": "0 0 6px color-mix(in srgb, var(--lrt-accent) 70%, transparent)", "--amb-glow": "0 0 4px var(--lrt-accent), 0 0 12px color-mix(in srgb, var(--lrt-accent) 50%, transparent)", "--deck-voice-glow": "var(--lrt-accent)" };
var glowWithFallback = (css2) => String(css2 || "").replace(/var\((--[\w-]+)\)/g, (m, v) => GLOW_VARS[v] ? `var(${v}, ${GLOW_VARS[v]})` : m);
function nameDecls(n) {
  const font = okFont(n.font), S3 = num(n.glowSize, 0, 60, 8), gc = nameColour(n.glowColor, n.glowHex, n.glowAlpha);
  const glow = n.glow === "soft" ? `0 0 ${S3}px ${gc}` : n.glow === "strong" ? `0 0 ${(S3 * 0.6).toFixed(1)}px ${gc}, 0 0 ${(S3 * 1.6).toFixed(1)}px ${gc}` : n.glow === "shadow" ? `0 2px ${(S3 * 0.5).toFixed(1)}px rgb(0 0 0 / ${num(n.glowAlpha, 0, 100, 70) / 100})` : n.glow === "custom" && /^[^;{}<>]*$/.test(n.glowCss || "") && !/url\(/i.test(n.glowCss || "") ? glowWithFallback(n.glowCss) : "none";
  const ul = ["solid", "double", "dotted", "dashed", "wavy"].includes(n.ul) ? n.ul : "none";
  return {
    font: font ? `font-family: ${font} !important;` : "",
    size: `font-size: ${num(n.size, 0.4, 3, 1)}em !important;`,
    weight: /^[1-9]00$/.test(String(n.weight)) ? `font-weight: ${n.weight} !important;` : "",
    italic: `font-style: ${n.italic ? "italic" : "normal"} !important;`,
    case: `text-transform: ${["uppercase", "capitalize", "lowercase"].includes(n.case) ? n.case : "none"} !important; font-variant: ${n.case === "small-caps" ? "small-caps" : "normal"} !important;`,
    spacing: `letter-spacing: ${num(n.spacing, -0.1, 0.5, 0)}em !important;`,
    glow: `text-shadow: ${glow} !important;`,
    ul: ul === "none" ? "text-decoration: none !important;" : `text-decoration: underline ${ul} ${nameColour(n.ulColor, n.ulHex, n.ulAlpha)} !important; text-decoration-thickness: ${num(n.ulThick, 0.5, 8, 1)}px !important; text-underline-offset: .25em;`
  };
}
var GROUPS = { font: ["font"], size: ["size"], weight: ["weight"], italic: ["italic"], case: ["case"], spacing: ["spacing"], glow: ["glow", "glowColor", "glowHex", "glowAlpha", "glowSize", "glowCss"], ul: ["ul", "ulThick", "ulColor", "ulHex", "ulAlpha"] };
function namesTouched(p) {
  const pc = pieceOf(p, "names");
  if (pc !== "ygg" && !PORT_LOOKS.includes(pc)) return [];
  const n = { ...NAMES_VALUES, ...p.names }, area = partsOf(p).names;
  const base = PORT_LOOKS.includes(pc) ? lookNames(pc) : lookNames(OWN_LOOKS.includes(area) && !ROW_LOOKS.includes(area) ? area : "none");
  return Object.keys(GROUPS).filter((g) => GROUPS[g].some((k) => String(n[k] ?? "") !== String(base[k] ?? "")));
}
function nameCss(p) {
  const n = { ...NAMES_VALUES, ...p.names }, d = nameDecls(n);
  const touched2 = namesTouched(p);
  const out = [`#lrt-body .lrt-pv-name { ${Object.values(d).join(" ")} }`];
  if (touched2.length) out.unshift(`html.lrt-on #chat .mes .ch_name .name_text { ${touched2.map((g) => d[g]).join(" ")} }`);
  return out.join("\n") + "\n";
}
function buildLayoutCss() {
  const l = layout(), out = [];
  const pct = num(l.pct, 30, 100, 85), px6 = num(l.px, 320, 4e3, 1e3);
  if (l.widthMode === "pct") out.push(`@media (min-width: 1001px) { :root:root { --sheldWidth: calc((100vw - var(--lrt-rail-space)) * ${pct / 100}) !important; } }`);
  if (l.widthMode === "px") out.push(`@media (min-width: 1001px) { :root:root { --sheldWidth: min(${px6}px, calc(100vw - var(--lrt-rail-space))) !important; } }`);
  out.push(`@media (min-width: 1001px) { :root:root { --vr-avatar-w: ${num(l.avatarW, 60, 400, 175)}px; } }`);
  const text3 = num(l.textSize, 70, 160, 100), lh = num(l.lineH, 1.1, 2.4, 1.6), gap = num(l.gap, 0, 48, 10);
  out.push(`:root:root { --lrt-scrim-dim: ${num(l.scrimDim, 0, 90, 55) / 100}; --lrt-scrim-blur: ${num(l.scrimBlur, 0, 24, 6)}px; --lrt-panel-alpha: ${num(l.panelAlpha, 50, 100, 92)}%; }`);
  out.push(`:root:root { --lrt-avatar: ${num(l.avatarSize, 24, 400, 48)}px; --lrt-text-size: ${text3}%; --vr-text-size: ${text3}%; --lrt-text-k: ${text3 / 100}; --lrt-line-h: ${lh}; --lrt-line-k: ${+(lh / 1.6).toFixed(4)}; --vr-line-h: ${lh}; --vr-parch-a: ${num(l.paperA, 40, 100, 100)}%; --lrt-mes-gap: ${gap}px; --vr-mes-gap: ${gap}px; }`);
  return out.join("\n");
}

// src/features/charpieces.js
var CHAR_PIECES = ["avatar", "avhover", "avtreat", "around", "names", "mshover"];
var STYLE_ID = "lrt-charpieces";
var cache = /* @__PURE__ */ new Map();
var lastKey = "";
var seq = 0;
var fetchText = (path) => {
  if (!cache.has(path)) cache.set(path, fetch(assetUrl(path)).then((r) => r.ok ? r.text() : "").catch(() => ""));
  return cache.get(path);
};
var attr = (n) => `[ch_name="${String(n).replace(/["\\]/g, "\\$&")}"]`;
function overridesByPiece(charPieces) {
  const out = {};
  for (const [name, o] of Object.entries(charPieces || {})) {
    if (!name.trim()) continue;
    for (const pc of CHAR_PIECES) {
      const v = o?.[pc];
      if (v && v !== "look") ((out[pc] ||= {})[v] ||= []).push(name);
    }
  }
  return out;
}
var keepsClass = (pc, value, charPieces) => !overridesByPiece(charPieces)[pc] || isFamily(pc, value) || ["ygg", "none", ""].includes(value);
function splitSel(text3) {
  const out = [];
  let depth = 0, cur = "";
  for (const ch of text3) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (ch === "," && !depth) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}
function rewrite(text3, pc, id, names, only, pickOwn) {
  let sheet;
  try {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(text3);
  } catch {
    return "";
  }
  const cls = new RegExp(`\\.lrt-pc-${pc}-${id}(?![\\w-])`, "g"), has2 = new RegExp(cls.source);
  const who = only ? `:is(${names.map(attr).join(", ")})` : `:not(${names.map(attr).join(", ")})`;
  const walk = (list2) => {
    const out = [];
    for (const r of list2) {
      if (r instanceof CSSStyleRule) {
        let sels = splitSel(r.selectorText);
        if (pickOwn) sels = sels.filter((s) => has2.test(s));
        sels = sels.map((s) => s.replace(cls, "")).map((s) => {
          if (!/\.mes(?![\w-])/.test(s)) return only && !/^html(:not\(#lrt[xy]\))*$/.test(s.trim()) ? null : s;
          return s.replace(/\.mes(?![\w-])/g, `.mes${who}`);
        }).filter(Boolean);
        if (sels.length) out.push(`${sels.join(", ")} { ${r.style.cssText} }`);
      } else if (r instanceof CSSMediaRule || r instanceof CSSSupportsRule) {
        const inner = walk(r.cssRules);
        if (inner.length) out.push(`@${r instanceof CSSMediaRule ? "media " + r.conditionText : "supports " + r.conditionText} {
${inner.join("\n")}
}`);
      } else if (!pickOwn || only) out.push(r.cssText);
    }
    return out;
  };
  return walk(sheet.cssRules).join("\n");
}
async function cssFor(pc, value, names, only, still) {
  if (isFamily(pc, value)) return rewrite(await fetchText(pieceSheet(pc, value, still)), pc, value, names, only, false);
  if (["ygg", "none", "", "look"].includes(value)) return "";
  return rewrite(await fetchText("css/pieces.css"), pc, value, names, only, true);
}
function applyCharPieces(charPieces, global, still) {
  const by = overridesByPiece(charPieces);
  const replaced = new Set(Object.keys(by).filter((pc) => isFamily(pc, global(pc))));
  const key = JSON.stringify([by, Object.keys(by).map(global), still]);
  if (key === lastKey) return replaced;
  lastKey = key;
  const mine = ++seq;
  if (!Object.keys(by).length) {
    document.getElementById(STYLE_ID)?.remove();
    return replaced;
  }
  (async () => {
    const parts = [];
    for (const [pc, values] of Object.entries(by)) {
      const all2 = Object.values(values).flat();
      parts.push(`/* ${pc}: the theme's choice, for everyone else */
` + await cssFor(pc, global(pc), all2, false, still));
      for (const [v, names] of Object.entries(values)) parts.push(`/* ${pc} = ${v}: ${names.join(", ")} */
` + await cssFor(pc, v, names, true, still));
    }
    if (mine !== seq) return;
    let el2 = document.getElementById(STYLE_ID);
    if (!el2) {
      el2 = document.createElement("style");
      el2.id = STYLE_ID;
    }
    el2.textContent = parts.join("\n\n");
    const vars = document.getElementById("lrt-style-vars");
    if (vars) vars.before(el2);
    else document.head.append(el2);
  })();
  return replaced;
}
function removeCharPieces() {
  lastKey = "";
  seq++;
  document.getElementById(STYLE_ID)?.remove();
}

// src/theme/avcss.js
var ROLE = {
  accent: "var(--lrt-accent, #c9a14a)",
  warm: "var(--lrt-warm, var(--lrt-accent))",
  accent2: "var(--lrt-accent2, var(--lrt-accent))",
  text: "var(--lrt-text, #ddd)",
  line: "var(--lrt-line-strong, rgb(255 255 255 / .16))",
  speaker: "var(--lrt-speaker, var(--lrt-accent, #c9a14a))"
};
var LINES = ["solid", "double", "dashed", "dotted", "groove", "ridge", "inset", "outset"];
function colour(role, hex3, alpha) {
  const base = role === "custom" ? okColor(hex3) || ROLE.accent : ROLE[role] || ROLE.accent;
  const a = num(alpha, 0, 100, 100);
  return a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`;
}
var px = (n) => `${+Number(n).toFixed(2)}px`;
function lineOf(a, pre) {
  const style = a[pre === "" ? "line" : pre + "Line"];
  const K = (k) => a[pre === "" ? k : pre + k[0].toUpperCase() + k.slice(1)];
  let w = num(K("thick"), 0, 40, 1), st = LINES.includes(style) ? style : "solid";
  let c = colour(K("color"), K("hex"), K("alpha"));
  if (style === "custom") {
    const r = parseLine(pre === "" ? a.css : a[pre + "Css"]);
    if (!r.err) {
      if (r.w !== null) w = r.w;
      if (r.st) st = r.st;
      if (r.c && okColor(r.c)) c = r.c;
    }
  }
  if (st === "double") w = Math.max(3, w);
  return { w, st, c, gradient: style === "gradient" };
}
function avatarClasses(p, pieceOf2, kind) {
  const out = [];
  if (kind === "none" || kind === "own") return out;
  if (isFamily("avatar", frameOf(p, pieceOf2))) return out;
  out.push("lrt-avs");
  return out;
}
var PV = "#lrt-body .lrt-pv-av";
var CUT_CLIP = { angled: "polygon(0 0, 78% 0, 100% 22%, 100% 100%, 0 100%)", hex: "polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)", diamond: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)", shield: "polygon(0 0, 100% 0, 100% 55%, 50% 100%, 0 55%)" };
function previewCss(p, pieceOf2, kind, rules, S3) {
  const c = p.chat || {}, out = [`${PV} { position: relative; } ${PV} > .lrt-pv-avimg { border: 0 !important; }`];
  if (kind === "none") return out.concat(`${PV} { visibility: hidden; }`).join("\n");
  if (kind === "own" || isFamily("avatar", frameOf(p, pieceOf2))) return out.concat(`${PV} > .lrt-pv-avimg { box-shadow: 0 0 0 2px var(--lrt-accent, #888); }`).join("\n");
  const portrait = kind === "portrait";
  const r = portrait ? "6px" : c.shape === "circle" ? "50%" : ["rounded", "tall"].includes(c.shape) ? "var(--lrt-av-r, 12px)" : "0px";
  out.push(`${PV} { border-radius: ${r}; ${portrait ? "width: 40px; height: 56px;" : c.shape === "tall" ? "height: 58px;" : ""} }`);
  if (!portrait && CUT_CLIP[c.shape]) out.push(`${PV} > .lrt-pv-avimg { clip-path: ${CUT_CLIP[c.shape]}; border-radius: 0; }`);
  for (const rule2 of rules) out.push(rule2.split(S3).join(PV));
  return out.join("\n");
}
function overFrameCss(p) {
  const a = { ...AV_DEFAULTS, ...p.av || {} };
  const S3 = "html.lrt-on:not(#lrtx):not(#lrty) #chat .mes .avatar img";
  const d = [], shadows = [];
  let outer = 0;
  if (a.border) {
    const L = lineOf(a, "");
    const G = num(a.gap, 0, 40, 0);
    if (L.gradient) {
      shadows.push(`0 0 0 ${px(G)} transparent`, `0 0 0 ${px(G + L.w)} ${L.c}`);
    } else d.push(`outline: ${px(L.w)} ${L.st} ${L.c} !important; outline-offset: ${px(G)} !important;`);
    outer = G + L.w;
  }
  if (a.ring2) {
    const L = lineOf(a, "ring2");
    const R5 = outer + num(a.ring2Gap, 0, 40, 2);
    shadows.push(`0 0 0 ${px(R5 + L.w)} ${L.c}`);
    if (R5 > 0) shadows.unshift(`0 0 0 ${px(R5)} var(--lrt-bg, transparent)`);
  }
  const G2 = num(a.glowSize, 0, 80, 14), ga = num(a.glowAlpha, 0, 100, 85);
  const gc = (al) => colour(a.glowColor, a.glowHex, al);
  if (a.glow === "soft") shadows.push(`0 0 ${px(G2 * 0.43)} ${gc(ga)}`, `0 0 ${px(G2)} ${gc(ga * 0.53)}`);
  if (a.glow === "strong") shadows.push(`0 0 ${px(G2 * 1.4)} ${px(G2 * 0.35)} ${gc(ga)}`);
  if (a.glow === "drop") shadows.push(`0 ${px(G2 * 0.4)} ${px(G2)} rgb(0 0 0 / ${ga / 100})`);
  if (a.glow === "hard") shadows.push(`${px(G2 * 0.35)} ${px(G2 * 0.35)} 0 ${a.glowColor === "accent" && !a.glowHex ? `rgb(0 0 0 / ${ga / 100})` : gc(ga)}`);
  if (a.glow === "custom") {
    const r = parseShadow(a.glowCss);
    if (r.ok) shadows.push(r.value);
  }
  if (shadows.length) d.push(`box-shadow: ${shadows.join(", ")} !important;`);
  return d.length ? `${S3} { ${d.join(" ")} }` : "";
}
function avatarCss(p, pieceOf2, kind) {
  const S0 = "html.lrt-on.lrt-avs:not(#lrtx) #chat .mes .avatar";
  if (kind === "own" && isFamily("avatar", frameOf(p, pieceOf2))) return overFrameCss(p) + "\n" + previewCss(p, pieceOf2, kind, [], S0);
  if (kind === "none" || kind === "own") return previewCss(p, pieceOf2, kind, [], S0);
  const a = { ...AV_DEFAULTS, ...p.av || {} };
  const c = p.chat || {};
  const portrait = kind === "portrait";
  const cut = !portrait && CUT_SHAPES.includes(c.shape);
  const S3 = "html.lrt-on.lrt-avs:not(#lrtx) #chat .mes .avatar";
  const rules = [];
  const shadows = [];
  let filter = "";
  const radius = portrait ? null : c.shape === "circle" ? "50%" : null;
  const grow = (n) => radius || `calc(var(--lrt-avs-r, 0px) + ${px(n)})`;
  let outerEdge = 0;
  if (a.border && frameOf(p, pieceOf2) !== "ornate") {
    const L = lineOf(a, "");
    const G = portrait ? 0 : num(a.gap, 0, 40, 0);
    if (cut) {
      const w = px(Math.max(0.5, L.w));
      filter = [`drop-shadow(${w} 0 0 ${L.c})`, `drop-shadow(-${w} 0 0 ${L.c})`, `drop-shadow(0 ${w} 0 ${L.c})`, `drop-shadow(0 -${w} 0 ${L.c})`].join(" ");
    } else if (L.gradient) {
      const g = `conic-gradient(from 210deg, ${L.c}, var(--lrt-warm, var(--lrt-accent)), var(--lrt-accent2, var(--lrt-accent)), ${L.c})`;
      rules.push(`${S3} { overflow: visible !important; }`);
      rules.push(`${S3}::before { content: "" !important; display: block !important; position: absolute; z-index: 0; pointer-events: none; inset: -${px(G + L.w)}; padding: ${px(L.w)}; border-radius: ${grow(G + L.w)}; background: ${g}; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }`);
      outerEdge = G + L.w;
    } else {
      const off = portrait ? -L.w : G;
      rules.push(`${S3} { outline: ${px(L.w)} ${L.st} ${L.c} !important; outline-offset: ${px(off)} !important; }`);
      outerEdge = portrait ? 0 : G + L.w;
    }
  }
  if (a.ring2 && !portrait && !cut && !(a.border && a.line === "gradient")) {
    const L = lineOf(a, "ring2");
    const R5 = outerEdge + num(a.ring2Gap, 0, 40, 2);
    rules.push(`${S3} { overflow: visible !important; }`);
    rules.push(`${S3}::before { content: "" !important; display: block !important; position: absolute; z-index: 0; pointer-events: none; inset: -${px(R5 + L.w)}; border: ${px(L.w)} ${L.st} ${L.c}; border-radius: ${grow(R5 + L.w)}; background: none; }`);
  }
  if (a.inner && !cut && frameOf(p, pieceOf2) !== "ornate") {
    const L = lineOf(a, "inner");
    const I = num(a.innerIn, 0, 60, 4);
    rules.push(`${S3}::after { content: "" !important; display: block !important; position: absolute; z-index: 2; pointer-events: none; inset: ${px(I)}; border: ${px(L.w)} ${L.st} ${L.c}; border-radius: ${radius || "inherit"}; background: none; }`);
  }
  const G2 = num(a.glowSize, 0, 80, 14);
  const gc = (alpha) => colour(a.glowColor, a.glowHex, alpha);
  const ga = num(a.glowAlpha, 0, 100, 85);
  let glowF = "";
  if (a.glow === "soft") {
    shadows.push(`0 0 ${px(G2 * 0.43)} ${gc(ga)}`, `0 0 ${px(G2)} ${gc(ga * 0.53)}`);
    glowF = `drop-shadow(0 0 ${px(G2 * 0.43)} ${gc(ga)}) drop-shadow(0 0 ${px(G2)} ${gc(ga * 0.53)})`;
  }
  if (a.glow === "strong") {
    shadows.push(`0 0 ${px(G2 * 1.4)} ${px(G2 * 0.35)} ${gc(ga)}`);
    glowF = `drop-shadow(0 0 ${px(G2 * 0.8)} ${gc(ga)})`;
  }
  if (a.glow === "drop") {
    shadows.push(`0 ${px(G2 * 0.4)} ${px(G2)} rgb(0 0 0 / ${ga / 100})`);
    glowF = `drop-shadow(0 ${px(G2 * 0.3)} ${px(G2 * 0.6)} rgb(0 0 0 / ${ga / 100}))`;
  }
  if (a.glow === "hard") {
    shadows.push(`${px(G2 * 0.35)} ${px(G2 * 0.35)} 0 ${a.glowColor === "accent" && !a.glowHex ? `rgb(0 0 0 / ${ga / 100})` : gc(ga)}`);
    glowF = `drop-shadow(${px(G2 * 0.3)} ${px(G2 * 0.3)} 0 rgb(0 0 0 / ${ga / 100}))`;
  }
  if (a.glow === "custom") {
    const r = parseShadow(a.glowCss);
    if (r.ok) {
      shadows.push(r.value);
      glowF = "";
    }
  }
  if (cut) {
    if (filter || glowF) rules.push(`${S3} { --lrt-avr-f: ${filter || " "}; --lrt-glow-f: ${glowF || " "}; filter: ${[filter, glowF].filter(Boolean).join(" ")} !important; }`);
  } else if (shadows.length) {
    rules.push(`${S3} { box-shadow: ${shadows.join(", ")} !important; }`);
  }
  if (!radius) rules.push(`${S3} { --lrt-avs-r: ${portrait ? "0px" : c.shape === "square" ? "0px" : "var(--lrt-av-r, 12px)"}; }`);
  if (rules.length) rules.unshift(`${S3} { position: relative; }`);
  return rules.join("\n") + "\n" + previewCss(p, pieceOf2, kind, rules, S3);
}

// src/theme/boxcss.js
var EDGE = { quest: "--q-edge", mystic: "--my-line", amber: "--amb-bezel", ink: "--lrt-ink-rule", tva: "--tva-line", cathedral: "--gg-line", stream: "--ns-line", arcade: "--px-line", artdeco: "--ad-line", tome: "--lib-line" };
var LINES2 = ["solid", "double", "dashed", "dotted", "groove", "ridge", "inset", "outset"];
var px2 = (n) => `${+Number(n).toFixed(2)}px`;
function colour2(role, hex3, alpha, look) {
  const ROLE4 = {
    edge: `var(${EDGE[look] || "--lrt-line"}, var(--lrt-line, rgb(255 255 255 / .1)))`,
    accent: "var(--lrt-accent, #c9a14a)",
    warm: "var(--lrt-warm, var(--lrt-accent))",
    accent2: "var(--lrt-accent2, var(--lrt-accent))",
    text: "var(--lrt-text, #ddd)",
    line: "var(--lrt-line-strong, var(--SmartThemeBorderColor))",
    speaker: "var(--lrt-speaker, var(--lrt-accent-line, var(--lrt-accent, #c9a14a)))",
    quote: "var(--lrt-quote, var(--SmartThemeQuoteColor, var(--lrt-accent, #c9a14a)))"
    // 3.81
  };
  const base = role === "custom" ? okColor(hex3) || ROLE4.accent : ROLE4[role] || ROLE4.accent;
  const a = num(alpha, 0, 100, 100);
  return a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`;
}
function lineOf2(b, pre, look) {
  const K = (k) => b[pre ? pre + k[0].toUpperCase() + k.slice(1) : k];
  const style = K("line");
  let w = num(K("thick"), 0, 40, 1), st = LINES2.includes(style) ? style : "solid", c = colour2(K("color"), K("hex"), K("alpha"), look);
  if (style === "custom") {
    const r = parseLine(pre ? b[pre + "Css"] : b.css);
    if (!r.err) {
      if (r.w !== null) w = r.w;
      if (r.st) st = r.st;
      if (r.c && okColor(r.c)) c = r.c;
    }
  }
  if (st === "double") w = Math.max(3, w);
  return `${px2(w)} ${st} ${c}`;
}
var BORDER_KEYS = ["border", "line", "thick", "color", "hex", "alpha", "sides", "css"];
var SHADOW_KEYS = ["shadow", "shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss"];
var sameGroup = (a, b, keys) => keys.every((k) => String(a[k] ?? "") === String(b[k] ?? ""));
function shadowOf(b, look) {
  const S3 = num(b.shadowSize, 0, 80, 18), a = num(b.shadowAlpha, 0, 100, 40);
  const c = colour2(b.shadowColor, b.shadowHex, a, look);
  if (b.shadow === "none") return "none";
  if (b.shadow === "soft") return `0 ${px2(S3 * 0.3)} ${px2(S3)} rgb(0 0 0 / ${a / 100})`;
  if (b.shadow === "strong") return `0 ${px2(S3 * 0.67)} ${px2(S3 * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * 0.73 / 100).toFixed(2)})`;
  if (b.shadow === "glow") return `0 0 ${px2(S3)} ${c}`;
  if (b.shadow === "hard") return `${px2(S3 * 0.3)} ${px2(S3 * 0.3)} 0 ${c}`;
  if (b.shadow === "custom") {
    const r = parseShadow(b.shadowCss);
    return r.ok ? r.value : "";
  }
  return "";
}
var overLine = (p) => LINE_DESIGNS.includes(pieceOf(p, "layout")) || !PORT_LOOKS.includes(p.look);
function boxCss(p, { box, fam: fam2 }) {
  const v = valuesOf(p), b = v.box, look = p.look;
  const S3 = fam2 ? "html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty) #chat .mes" : "html.lrt-on:not(.lrt-famlay):not(#lrtx) #chat .mes > .mes_block";
  const SR = fam2 ? 'html.lrt-on.lrt-famlay.lrt-cl-right:not(#lrtx):not(#lrty) #chat .mes[is_user="true"]' : 'html.lrt-on.lrt-cl-right:not(.lrt-famlay):not(#lrtx) #chat .mes[is_user="true"] > .mes_block';
  const LITE = fam2 ? "html.lrt-on.lrt-famlay.lrt-ph-lite-shadow:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes" : "html.lrt-on.lrt-ph-lite-shadow:not(.lrt-famlay):not(#lrtx):not(#lrty) #chat .mes > .mes_block";
  const PV2 = "#lrt-body .lrt-pv-mes", PVR = "#lrt-body .lrt-pv-user";
  const own = presetOf(look).box;
  const drawn2 = LOOK_DRAWS.has(look) && !fam2;
  const rules = [], pv = [];
  const borderRules = (sel, selR) => {
    const out = [];
    if (!b.border) return [`${sel} { border-color: transparent !important; border-image: none !important; }`];
    const L = lineOf2(b, "", look);
    if (b.sides === "all") out.push(`${sel} { border: ${L} !important; border-image: none !important; }`);
    else if (b.sides === "tb") out.push(`${sel} { border: 0 !important; border-image: none !important; border-top: ${L} !important; border-bottom: ${L} !important; }`);
    else if (b.sides === "bottom") out.push(`${sel} { border: 0 !important; border-image: none !important; border-bottom: ${L} !important; }`);
    else {
      out.push(`${sel} { border: 0 !important; border-image: none !important; border-left: ${L} !important; }`);
      out.push(`${selR} { border-left: 0 !important; border-right: ${L} !important; }`);
    }
    return out;
  };
  if (box && v.border === "values") {
    if (!(drawn2 && sameGroup(b, own, BORDER_KEYS))) rules.push(...borderRules(S3, SR));
  }
  if (v.border === "values") pv.push(...borderRules(PV2, PVR));
  if (box && b.inner) {
    const L = lineOf2(b, "inner", look), I = num(b.innerIn, 0, 40, 5);
    const w = parseFloat(L);
    rules.push(`${S3} { outline: ${L} !important; outline-offset: ${px2(-(I + w))} !important; }`);
    pv.push(`${PV2} { outline: ${L}; outline-offset: ${px2(-(Math.min(I, 4) + w))}; }`);
  }
  if (v.depth === "values") {
    const sh = shadowOf(b, look);
    if (box && sh && !(drawn2 && sameGroup(b, own, SHADOW_KEYS))) rules.push(`${S3} { box-shadow: ${sh} !important; }`, `@media (max-width: 1000px) { ${LITE} { box-shadow: none !important; } }`);
    if (sh) pv.push(`${PV2} { box-shadow: ${sh}; }`);
  }
  if (fam2 && v.border === "look" && overLine(p)) {
    const d = [], edge = okColor(b.dEdge), t = Number(b.dThick);
    if (edge) d.push(`border-color: ${edge} !important;`);
    if (Number.isFinite(t) && t >= 0) d.push(`border-width: ${px2(Math.min(t, 12))} !important;`);
    if (d.length) rules.push(`html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes { ${d.join(" ")} }`);
  }
  if (b.fill === "none") rules.push(`${S3} { background: transparent !important; background-image: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`);
  const set = (v2, max = 80) => {
    const n = Number(v2);
    return Number.isFinite(n) && n >= 0 ? Math.min(max, Math.round(n)) : null;
  };
  const ps = b.padSides?.mode === "set" ? b.padSides : null;
  const pad0 = Number(b.pad) || 0;
  const side = ps ? { t: set(ps.t) ?? 0, r: set(ps.r) ?? 0, b: set(ps.b) ?? 0, l: set(ps.l) ?? 0 } : pad0 > 0 ? { t: Math.round(pad0 * 0.75), r: pad0, b: Math.round(pad0 * 0.75), l: pad0 } : null;
  const padY = side ? side.t : null;
  const avX = set(b.avPadX) ?? (side ? side.l : null), avY = set(b.avPadY) ?? padY;
  const ig = Number(p.chat?.avInGap);
  if (side) rules.push(`html.lrt-on { --lrt-box-pb: ${side.b}px; }`);
  rules.push(`html.lrt-on.lrt-avin { ${avY !== null ? `--lrt-in-i: ${avY}px;` : ""} ${avX !== null ? `--lrt-in-x: ${avX}px;` : ""} --lrt-in-g: ${Number.isFinite(ig) ? Math.max(0, Math.min(80, ig)) : 14}px; }`);
  const pc = p.chat || {}, cm = pc.mesCorner?.mode === "custom" ? pc.mesCorner : null;
  if (avX === 0 && avY === 0) {
    const r = (k) => cm ? `${Math.max(0, Number(cm[k]) || 0)}px` : "var(--lrt-pnl-r, 14px)";
    rules.push(`html.lrt-on.lrt-avin.lrt-pnl { --lrt-pnl-rtl: ${r("tl")}; --lrt-pnl-rbl: ${r("bl")}; }`);
    rules.push(`html.lrt-on.lrt-avin.lrt-pnl.lrt-cl-right #chat > .mes[is_user="true"] { --lrt-pnl-rtl: var(--lrt-pnl-r, 14px); --lrt-pnl-rbl: var(--lrt-pnl-r, 14px); --lrt-pnl-rtr: ${cm ? `${Math.max(0, Number(pc.cornerMirror === false ? cm.tr : cm.tl) || 0)}px` : "var(--lrt-pnl-r, 14px)"}; --lrt-pnl-rbr: ${cm ? `${Math.max(0, Number(pc.cornerMirror === false ? cm.br : cm.bl) || 0)}px` : "var(--lrt-pnl-r, 14px)"}; }`);
  }
  if (side) {
    const pp = `${side.t}px ${side.r}px ${side.b}px ${side.l}px`;
    rules.push(`${S3} { padding-left: calc(var(--lrt-band-l, 0px) + ${side.l}px) !important; padding-right: calc(var(--lrt-band-r, 0px) + ${side.r}px) !important; padding-top: ${side.t}px !important; }`);
    if (side.l !== side.r) rules.push(`${SR} { padding-left: calc(var(--lrt-band-l, 0px) + ${side.r}px) !important; padding-right: calc(var(--lrt-band-r, 0px) + ${side.l}px) !important; }`);
    const rest = S3.replace(/^html\.lrt-on/, "");
    rules.push(`html.lrt-on:not(.lrt-fin-messages-asgard)${rest}, html.lrt-on.lrt-no-seals${rest} { padding-bottom: ${side.b}px !important; }`);
    pv.push(`${PV2}, ${PVR} { padding: ${pp} !important; }`);
  }
  return [...rules, ...pv].join("\n");
}

// src/theme/compcss.js
var ST_EDGE = "var(--SmartThemeBorderColor)";
var MODERN_EDGE = "var(--lrt-line)";
var EDGE2 = { halcyon: "var(--hc-edge)", ink: "var(--lrt-ink-rule)", tva: "var(--tva-line)", amber: "var(--amb-bezel)", mystic: "var(--my-line-strong)", quest: "var(--q-edge-gold)", cathedral: "var(--gg-line)", stream: "var(--ns-line)", arcade: "var(--px-line)", artdeco: "var(--ad-line)", tome: "var(--lib-line)", glass: "rgb(255 255 255 / .08)" };
var MODERN_FILL = "var(--lrt-glass)";
var FILL = {
  tavern: "var(--lrt-surface)",
  halcyon: "var(--lrt-glass)",
  glass: "color-mix(in srgb, var(--lrt-surface) 62%, transparent)",
  ink: "var(--lrt-surface)",
  tva: "var(--lrt-bg)",
  amber: "color-mix(in srgb, var(--lrt-bg) 70%, #000)",
  mystic: "color-mix(in srgb, var(--lrt-bg) 85%, transparent)",
  quest: "color-mix(in srgb, var(--lrt-surface) 82%, transparent)"
};
var LINES3 = ["solid", "double", "dashed", "dotted"];
var FONTS2 = { ui: "var(--lrt-font-ui, var(--mainFontFamily))", chat: "var(--lrt-font-chat, var(--mainFontFamily))", heading: "var(--lrt-font-head, var(--mainFontFamily))", mono: 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)' };
var px3 = (n) => `${+Number(n).toFixed(2)}px`;
var mix2 = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;
function colour3(role, hex3, alpha, area, modern) {
  const ROLE4 = {
    edge: EDGE2[area] || (modern ? MODERN_EDGE : ST_EDGE),
    accent: "var(--lrt-accent, #c9a14a)",
    warm: "var(--lrt-warm, var(--lrt-accent))",
    text: "var(--lrt-text, #ddd)",
    line: "var(--lrt-line-strong, var(--SmartThemeBorderColor))"
  };
  const base = role === "custom" ? okColor(hex3) || ROLE4.accent : ROLE4[role] || ROLE4.accent;
  return mix2(base, num(alpha, 0, 100, 100));
}
function fillOf(c, area, modern) {
  const a = num(c.fillAlpha, 0, 100, 100);
  const F2 = {
    own: FILL[area] || (modern ? MODERN_FILL : "var(--SmartThemeBlurTintColor)"),
    tint: "var(--SmartThemeBlurTintColor)",
    surface: "var(--lrt-surface)",
    surface2: "var(--lrt-surface-2, var(--lrt-surface))",
    bg: "var(--lrt-bg)",
    deep: "color-mix(in srgb, var(--lrt-bg) 85%, #000)",
    custom: okColor(c.fillHex) || "var(--lrt-surface)"
  };
  return c.fill === "clear" ? "transparent" : mix2(F2[c.fill] || F2.own, a);
}
function lineOf3(c, area, modern) {
  let w = num(c.thick, 0, 40, 1), st = LINES3.includes(c.line) ? c.line : "solid", col = colour3(c.color, c.hex, c.alpha, area, modern);
  if (c.line === "custom") {
    const r = parseLine(c.css);
    if (!r.err) {
      if (r.w !== null) w = r.w;
      if (r.st) st = r.st;
      if (r.c && okColor(r.c)) col = r.c;
    }
  }
  if (st === "double") w = Math.max(3, w);
  return `${px3(w)} ${st} ${col}`;
}
function shadowOf2(c, area, modern) {
  const S3 = num(c.shadowSize, 0, 80, 18), a = num(c.shadowAlpha, 0, 100, 40);
  const col = colour3(c.shadowColor, c.shadowHex, a, area, modern);
  if (c.shadow === "soft") return `0 ${px3(S3 * 0.3)} ${px3(S3)} rgb(0 0 0 / ${a / 100})`;
  if (c.shadow === "strong") return `0 ${px3(S3 * 0.67)} ${px3(S3 * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * 0.73 / 100).toFixed(2)})`;
  if (c.shadow === "glow") return `0 0 ${px3(S3)} ${col}`;
  if (c.shadow === "hard") return `${px3(S3 * 0.3)} ${px3(S3 * 0.3)} 0 ${col}`;
  if (c.shadow === "custom") {
    const r = parseShadow(c.shadowCss);
    return r.ok ? r.value : "none";
  }
  return "none";
}
var GROUPS2 = {
  fill: ["fill", "fillHex", "fillAlpha"],
  blur: ["blur", "blurSize"],
  border: ["border", "line", "thick", "color", "hex", "alpha", "sides", "css"],
  shape: ["rounding", "radius", "round"],
  shadow: ["shadow", "shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss"],
  focus: ["focus"],
  font: ["font"],
  prompt: ["prompt", "promptText"]
};
var sameGroup2 = (a, b, keys) => keys.every((k) => String(a[k] ?? "") === String(b[k] ?? ""));
function decls(c, area, modern) {
  const L = lineOf3(c, area, modern);
  const R5 = c.rounding === "theme" ? `var(${RADIUS_VAR[area] || (modern ? "--lrt-radius-xl" : "--lrt-radius-lg")})` : px3(num(c.radius, 0, 999, 10));
  const rad = c.round === "bottom" ? `0 0 ${R5} ${R5}` : c.round === "top" ? `${R5} ${R5} 0 0` : R5;
  const border = !c.border ? ["border-color: transparent", "border-image: none"] : c.sides === "top" ? ["border: 0", "border-top: " + L, "border-image: none"] : c.sides === "tb" ? ["border: 0", "border-top: " + L, "border-bottom: " + L, "border-image: none"] : ["border: " + L, "border-image: none"];
  const blur = c.blur === "none" ? "none" : c.blur === "st" ? "blur(var(--SmartThemeBlurStrength))" : c.blur === "theme" ? `blur(var(--lrt-blur))${area === "glass" ? " saturate(1.2)" : ""}` : `blur(${px3(num(c.blurSize, 0, 60, 10))})`;
  return {
    border,
    blur: ["backdrop-filter: " + blur, "-webkit-backdrop-filter: " + blur],
    shape: ["border-radius: " + rad, "clip-path: none"],
    shadow: ["box-shadow: " + shadowOf2(c, area, modern)]
  };
}
var bang = (list2) => list2.map((d) => d + " !important").join("; ");
function compCss(p) {
  const v = valuesOf3(p);
  if (v.design !== "values") return overDesignCss(p, v);
  const c = { ...COMP_DEFAULTS, ...v.comp }, area = compArea(p), own = lookComp(ROW_LOOKS.includes(area) ? "none" : area, p);
  const S3 = "html.lrt-on:not(#lrtx):not(#lrty) #form_sheld #send_form";
  const PV2 = "#lrt-body .lrt-pv-comp";
  const BAR_GROUPS = ["font", "prompt"];
  const touched2 = Object.keys(GROUPS2).filter((g) => (!barsOn(p) || BAR_GROUPS.includes(g)) && !sameGroup2(c, own, GROUPS2[g]));
  const modern = isModern(p.look);
  const D = decls(c, area, modern), fill = fillOf(c, area, modern), sh = shadowOf2(c, area, modern);
  const out = [];
  const write = (sel, groups, pv) => {
    const list2 = [];
    for (const g of ["blur", "border", "shape", "shadow"]) if (groups.includes(g)) list2.push(...D[g]);
    if (list2.length) out.push(`${sel} { ${bang(list2)}; }`);
    if (groups.includes("fill")) {
      if (pv) out.push(`${sel} { background: ${fill} !important; }`);
      else {
        out.push(`html.lrt-on:not(.lrt-bars):not(#lrtx):not(#lrty) #form_sheld #send_form { background: ${fill} !important; background-image: none !important; }`);
        out.push(`html.lrt-on.lrt-bars:not(#lrtx):not(#lrty) #form_sheld #send_form { background-color: ${fill} !important; }`);
      }
    }
    if (["focus", "border", "shadow"].some((g) => groups.includes(g))) {
      const f = [];
      if (pv) {
      } else {
        f.push("outline: 0");
        if (c.focus === "faint") f.push("outline: 1px solid var(--interactable-outline-color-faint)", "border-color: var(--interactable-outline-color-faint)");
        if (c.focus === "line") f.push("border-color: var(--lrt-accent, var(--interactable-outline-color-faint))");
        if (c.focus === "glow") f.push("outline: 1px solid var(--interactable-outline-color-faint)", "border-color: var(--interactable-outline-color-faint)");
        f.push("box-shadow: " + (c.focus === "glow" ? (sh === "none" ? "" : sh + ", ") + "0 0 10px color-mix(in srgb, var(--lrt-accent) 35%, transparent)" : sh));
        out.push(`${sel}:focus-within { ${bang(f)}; }`);
      }
    }
    if (groups.includes("font")) out.push(`${sel} #send_textarea { font-family: ${FONTS2[c.font] || FONTS2.ui} !important; }`);
    if (groups.includes("prompt") && c.prompt === "mark") {
      const t = String(c.promptText || ">").slice(0, 4).replace(/["\\]/g, "\\$&");
      if (pv) out.push(`${sel}::before { content: "${t}"; margin-right: 6px; color: var(--lrt-accent); font-family: ${FONTS2.mono}; }`);
      else {
        out.push(`${sel} { position: relative; padding-left: 18px !important; }`);
        out.push(`${sel}::before { content: "${t}" !important; position: absolute !important; left: 8px !important; top: 50% !important; translate: 0 -50%; inset: auto; width: auto !important; height: auto !important; background: none !important; opacity: 1 !important; animation: none !important; color: var(--lrt-accent); font-family: ${FONTS2.mono}; pointer-events: none; z-index: 1; }`);
      }
    }
  };
  write(S3, touched2, false);
  const glowy = c.shadow === "glow" || c.shadow === "strong" || c.shadow === "custom" && /glow|(^|,)\s*0 0 \d/.test(String(c.shadowCss || ""));
  if (!barsOn(p) && glowy) {
    const reach = c.shadow === "custom" ? 12 : Math.round(num(c.shadowSize, 0, 80, 18) * (c.shadow === "strong" ? 1.3 : 1));
    if (reach > 0) out.push(`@media (min-width: 1001px) { html.lrt-on:not(#lrtx) #form_sheld { padding-left: ${Math.min(reach, 28)}px !important; padding-right: ${Math.min(reach, 28)}px !important; box-sizing: border-box !important; } }`);
  }
  if (modern && touched2.some((g) => g === "border" || g === "shape")) out.push(`@media (max-width: 1000px) { ${S3} { border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; border-bottom: 0 !important; } }`);
  write(PV2, Object.keys(GROUPS2), true);
  return out.join("\n");
}
function overDesignCss(p, v) {
  if (!isFamily("composer", pieceOf(p, "composer"))) return "";
  const c = { ...COMP_DEFAULTS, ...v.comp }, S3 = "html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) #form_sheld #send_form", d = [], out = [];
  const r = Number(c.dRadius);
  if (Number.isFinite(r) && r >= 0) d.push(`border-radius: ${Math.min(r, 999)}px !important;`);
  const fill = okColor(c.dFill), edge = okColor(c.dEdge);
  if (fill) d.push(`background-color: ${fill} !important;`);
  if (edge) d.push(`border-color: ${edge} !important;`);
  if (d.length) out.push(`${S3} { ${d.join(" ")} }`);
  if (FONTS2[c.dFont]) out.push(`${S3} #send_textarea { font-family: ${FONTS2[c.dFont]} !important; }`);
  return out.join("\n");
}

// src/theme/pancss.js
var PANELS = ":is(#top-settings-holder :is(.drawer-content, #WorldInfo), #movingDivs > div, .lrt-sheet)";
var POPS = ":is(dialog.popup, .popup:not(dialog), #toast-container > .toast, .ui-tooltip, .list-group:not(.select2-results__options))";
var HEADS = ":is(h3, h4, .standoutHeader, .inline-drawer-header > b, .inline-drawer-header > span:first-child, .lrt-sec-title)";
var RULED = ":is(h3, h4, .standoutHeader)";
var GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url%28%23n%29'/%3E%3C/svg%3E"), radial-gradient(ellipse at 50% 30%, transparent 60%, rgb(0 0 0 / .18))`;
var TEXTURE = { none: "none", grain: GRAIN, sheen: "linear-gradient(160deg, rgb(255 255 255 / .05), transparent 40%)", lines: "repeating-linear-gradient(180deg, transparent 0 2px, rgb(0 0 0 / .12) 2px 3px)" };
var LINES4 = ["solid", "double", "dashed", "dotted"];
var FONTS3 = { ui: "var(--lrt-font-ui)", heading: "var(--lrt-font-head)", mono: 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)' };
var SPACES = { normal: "normal", wide: ".04em", wider: ".12em" };
var SIZES = { small: ".82em", normal: "1em", large: "1.15em" };
var px4 = (n) => `${+Number(n).toFixed(2)}px`;
var mix3 = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;
var ROLE2 = {
  line: "var(--lrt-line-strong, var(--SmartThemeBorderColor))",
  accentline: "var(--lrt-accent-line, var(--lrt-accent))",
  accent: "var(--lrt-accent, #c9a14a)",
  warm: "var(--lrt-warm, var(--lrt-accent))",
  text: "var(--lrt-text, #ddd)",
  muted: "var(--lrt-muted, var(--lrt-text))"
};
var colour4 = (role, hex3, alpha) => mix3(role === "custom" ? okColor(hex3) || ROLE2.accent : ROLE2[role] || ROLE2.accent, num(alpha, 0, 100, 100));
function shadowOf3(c) {
  const S3 = num(c.shadowSize, 0, 80, 20), a = num(c.shadowAlpha, 0, 100, 40);
  const col = colour4(c.shadowColor, c.shadowHex, a);
  if (c.shadow === "none") return "none";
  if (c.shadow === "soft") return `0 ${px4(S3 * 0.3)} ${px4(S3)} rgb(0 0 0 / ${a / 100})`;
  if (c.shadow === "strong") return `0 ${px4(S3 * 0.67)} ${px4(S3 * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * 0.73 / 100).toFixed(2)})`;
  if (c.shadow === "glow") return `0 0 ${px4(S3)} ${col}`;
  if (c.shadow === "hard") return `${px4(S3 * 0.3)} ${px4(S3 * 0.3)} 0 ${col}`;
  if (c.shadow === "custom") {
    const r = parseShadow(c.shadowCss);
    return r.ok ? r.value : "";
  }
  return "";
}
function lineOf4(c) {
  let w = num(c.thick, 0, 40, 1), st = LINES4.includes(c.line) ? c.line : "solid", col = colour4(c.color, c.hex, c.alpha);
  if (c.line === "custom") {
    const r = parseLine(c.css);
    if (!r.err) {
      if (r.w !== null) w = r.w;
      if (r.st) st = r.st;
      if (r.c && okColor(r.c)) col = r.c;
    }
  }
  if (st === "double") w = Math.max(3, w);
  return `${px4(w)} ${st} ${col}`;
}
function boxDecls(c) {
  const d = [];
  if (c.fill !== "own") {
    const F2 = { surface: "var(--lrt-surface)", surface2: "var(--lrt-surface-2, var(--lrt-surface))", bg: "var(--lrt-bg)", deep: "color-mix(in srgb, var(--lrt-bg) 88%, #000)", custom: okColor(c.fillHex) || "var(--lrt-surface)" };
    d.push("background-color: " + mix3(F2[c.fill] || F2.surface, num(c.fillAlpha, 0, 100, 100)));
  }
  if (c.texture !== "own") d.push("background-image: " + (TEXTURE[c.texture] || "none"));
  if (c.blur !== "own") {
    const b = c.blur === "none" ? "none" : c.blur === "theme" ? "blur(var(--lrt-blur))" : `blur(${px4(num(c.blurSize, 0, 60, 16))})`;
    d.push("backdrop-filter: " + b, "-webkit-backdrop-filter: " + b);
  }
  if (c.border === "none") d.push("border-color: transparent", "border-image: none");
  else if (c.border === "line") d.push("border: " + lineOf4(c), "border-image: none");
  if (c.shadow !== "own") {
    const s = shadowOf3(c);
    if (s) d.push("box-shadow: " + s);
  }
  return d;
}
function headDecls(c) {
  const d = [];
  if (c.hFont !== "own") d.push("font-family: " + (FONTS3[c.hFont] || FONTS3.ui));
  if (c.hSize !== "own") d.push("font-size: " + (SIZES[c.hSize] || "1em"));
  if (c.hCase === "small-caps") d.push("text-transform: none", "font-variant: small-caps");
  else if (c.hCase !== "own") d.push("text-transform: " + (c.hCase === "uppercase" ? "uppercase" : "none"), "font-variant: normal");
  if (c.hSpace !== "own") d.push("letter-spacing: " + (SPACES[c.hSpace] || "normal"));
  if (c.hColor !== "own") d.push("color: " + colour4(c.hColor, c.hHex, 100));
  return d;
}
var bang2 = (list2) => list2.map((x) => x + " !important").join("; ");
function panCss(p) {
  const v = valuesOf4(p);
  const c = { ...PAN_DEFAULTS, ...v.pan };
  const pops = (p.iface?.popups || "follow") === "follow";
  const H = "html.lrt-on:not(#lrtx):not(#lrty)";
  const out = [];
  const box = boxDecls(c);
  if (box.length) {
    out.push(`${H} ${PANELS} { ${bang2(box)}; }`);
    if (pops) out.push(`${H} ${POPS} { ${bang2(box.filter((x) => !x.startsWith("background-image")))}; }`);
    if (c.blur !== "own" && c.blur !== "none") out.push(`html.lrt-on.lrt-noblur:not(#lrtx):not(#lrty) :is(${PANELS}${pops ? ", " + POPS : ""}) { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`);
  }
  const head = headDecls(c);
  if (head.length) out.push(`${H} ${PANELS} ${HEADS} { ${bang2(head)}; }`);
  if (c.hRule === "none") out.push(`${H} ${PANELS} ${RULED} { border-bottom: 0 !important; }`);
  else if (c.hRule === "line") out.push(`${H} ${PANELS} ${RULED} { border-bottom: 1px solid var(--lrt-accent-line) !important; padding-bottom: 4px !important; }`);
  const pre = String(c.hPrefix || "").slice(0, 6).replace(/["\\]/g, "\\$&");
  if (pre) out.push(`${H} ${PANELS} ${RULED}::before { content: "${pre}"; opacity: .6; }`);
  return out.join("\n");
}

// src/theme/barcss.js
var px5 = (n) => `${+Number(n).toFixed(2)}px`;
var mix4 = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;
var ROLE3 = {
  line: "var(--lrt-line-strong, var(--SmartThemeBorderColor))",
  accentline: "var(--lrt-accent-line, var(--lrt-accent))",
  accent: "var(--lrt-accent, #c9a14a)",
  warm: "var(--lrt-warm, var(--lrt-accent))",
  text: "var(--lrt-text, #ddd)",
  muted: "var(--lrt-muted, var(--lrt-text))"
};
var colour5 = (role, hex3, alpha = 100) => mix4(role === "custom" ? okColor(hex3) || ROLE3.accent : ROLE3[role] || ROLE3.accent, num(alpha, 0, 100, 100));
function barCss(p) {
  const b = { ...BAR_DEFAULTS, ...p.bar || {} }, out = [];
  const R5 = "html.lrt-on:where(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty)";
  const side = (s) => `html.lrt-on.lrt-rail-${s}:where(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty)`;
  if (b.fill === "clear") out.push(`${R5} { background: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; }`);
  else if (b.fill !== "own") {
    const F2 = { surface: "var(--lrt-surface)", surface2: "var(--lrt-surface-2, var(--lrt-surface))", bg: "var(--lrt-bg)", deep: "color-mix(in srgb, var(--lrt-bg) 85%, #000)", custom: okColor(b.fillHex) || "var(--lrt-surface)" };
    out.push(`:root:root { --lrt-rail-fill: ${mix4(F2[b.fill] || F2.surface, num(b.fillAlpha, 0, 100, 100))}; }`);
  }
  if (b.edge === "none") out.push(`${R5} { border-color: transparent !important; border-image: none !important; }`);
  else if (b.edge === "line") {
    const L = `${px5(num(b.edgeThick, 0, 12, 1))} solid ${colour5(b.edgeColor, b.edgeHex, b.edgeAlpha)}`;
    out.push(`${R5} { border: 0 !important; border-image: none !important; border-right: ${L} !important; }`);
    out.push(`${side("right")} { border-right: 0 !important; border-left: ${L} !important; }`);
    out.push(`${side("top")} { border-right: 0 !important; border-bottom: ${L} !important; }`);
    out.push(`${side("bottom")} { border-right: 0 !important; border-top: ${L} !important; }`);
  }
  if (b.fill !== "clear" && b.shadow !== "own") {
    const S3 = num(b.shadowSize, 0, 80, 16), a = num(b.shadowAlpha, 0, 100, 40);
    let sh = "none";
    if (b.shadow === "soft") sh = `0 0 ${px5(S3)} rgb(0 0 0 / ${a / 100})`;
    else if (b.shadow === "strong") sh = `0 0 ${px5(S3 * 2)} rgb(0 0 0 / ${a / 100}), 0 0 6px rgb(0 0 0 / ${(a * 0.73 / 100).toFixed(2)})`;
    else if (b.shadow === "glow") sh = `0 0 ${px5(S3)} ${colour5(b.shadowColor, b.shadowHex, a)}`;
    else if (b.shadow === "custom") {
      const r = parseShadow(b.shadowCss);
      sh = r.ok ? r.value : "none";
    }
    out.push(`${R5} { box-shadow: ${sh} !important; }`);
  }
  if (b.icons !== "own") out.push(`html.lrt-on #top-settings-holder .drawer-icon:not(.openIcon), html.lrt-on #lrt-quick .drawer-icon { color: ${colour5(b.icons, b.iconHex)} !important; }`);
  if (b.active !== "own") out.push(`html.lrt-on #top-settings-holder .drawer-icon.openIcon { color: ${colour5(b.active, b.activeHex)} !important; }`);
  const H = "html.lrt-on #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover";
  const hc = colour5(b.hoverColor, b.hoverHex);
  const HOVER = {
    none: "background: transparent !important; box-shadow: none !important; outline: 0 !important; border-color: transparent !important;",
    tint: `background: ${mix4(hc, 18)} !important; box-shadow: none !important; border-color: transparent !important;`,
    fill: `background: ${hc} !important; box-shadow: none !important; border-color: transparent !important;`,
    outline: `background: transparent !important; box-shadow: inset 0 0 0 1.5px ${hc} !important; border-color: transparent !important;`,
    glow: `background: ${mix4(hc, 10)} !important; box-shadow: 0 0 14px ${mix4(hc, 60)}, inset 0 0 0 1px ${mix4(hc, 50)} !important; border-color: transparent !important;`,
    bar: `background: ${mix4(hc, 10)} !important; box-shadow: inset 3px 0 0 ${hc} !important; border-color: transparent !important;`
  };
  if (HOVER[b.hover]) out.push(`${H} { ${HOVER[b.hover]} }`);
  if (b.hover === "bar") {
    out.push(`html.lrt-on.lrt-rail-right #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover { box-shadow: inset -3px 0 0 ${hc} !important; }`);
    out.push(`html.lrt-on:not(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover { box-shadow: inset 0 -3px 0 ${hc} !important; }`);
  }
  const R22 = { square: "0", rounded: "8px", round: "50%" }[b.hoverShape];
  if (R22) out.push(`html.lrt-on #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle { border-radius: ${R22} !important; }`);
  if (b.hoverIcon !== "own") {
    const ic = b.hoverIcon === "dark" ? "var(--lrt-bg, #111)" : colour5(b.hoverIcon, b.hoverIconHex);
    out.push(`${H} .drawer-icon, ${H} .drawer-icon.openIcon { color: ${ic} !important; }`);
  }
  if (b.hoverGrow) {
    out.push(`html.lrt-on #top-settings-holder .drawer-toggle .drawer-icon { transition: transform .15s ease, color .15s ease; }`);
    out.push(`${H} .drawer-icon { transform: scale(1.18); }`);
  }
  return out.join("\n");
}

// src/theme/shapes.js
var PIX = "polygon(0 4px, 2px 4px, 2px 2px, 4px 2px, 4px 0, calc(100% - 4px) 0, calc(100% - 4px) 2px, calc(100% - 2px) 2px, calc(100% - 2px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 2px) calc(100% - 4px), calc(100% - 2px) calc(100% - 2px), calc(100% - 4px) calc(100% - 2px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 2px), 2px calc(100% - 2px), 2px calc(100% - 4px), 0 calc(100% - 4px))";
function buttonShape(shape2, edge = "var(--lrt-line-strong, var(--lrt-line))") {
  if (shape2 === "plaque") return ["border-radius: 0", "clip-path: polygon(0 50%, .55em 0, calc(100% - .55em) 0, 100% 50%, calc(100% - .55em) 100%, .55em 100%)", "padding-inline: .9em"];
  if (shape2 === "slant") return ["border-radius: 0", "clip-path: polygon(.4em 0, 100% 0, calc(100% - .4em) 100%, 0 100%)", "padding-inline: .75em"];
  if (shape2 === "pixel") return ["border-radius: 0", `clip-path: ${PIX}`, `box-shadow: inset 0 0 0 2px ${edge}`, "border-color: transparent", "image-rendering: pixelated"];
  return [];
}
var BUTTON_SHAPES = ["plaque", "slant", "pixel"];

// src/theme/ctlcss.js
var R = "html.lrt-on:not(#lrtx):not(#lrty)";
var SCOPE = `${R} :is(.drawer-content, .popup, #lrt-body, dialog, #extensions_settings, #extensions_settings2)`;
var FIELD = `${SCOPE} :is(.text_pole, input[type=text], input[type=search], input[type=number], input[type=url], input[type=password], textarea, select)`;
var BTN = `${SCOPE} .menu_button`;
var MONO = 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)';
var LINE = {
  faint: "var(--lrt-line)",
  strong: "var(--lrt-line-strong)",
  accentline: "var(--lrt-accent-line)",
  accent: "var(--lrt-accent)",
  text: "var(--lrt-text)"
};
var FILL2 = {
  none: "transparent",
  surface: "var(--lrt-surface)",
  surface2: "var(--lrt-surface-2)",
  surface3: "var(--lrt-surface-3)",
  deep: "color-mix(in srgb, var(--lrt-bg) 80%, #000)"
};
var RADIUS = { square: "0", small: "var(--lrt-radius-sm)", theme: "var(--lrt-radius)", pill: "999px" };
var rule = (sel, d) => d.length ? `${sel} { ${d.map((x) => x + " !important").join("; ")}; }` : "";
function ctlCss(c) {
  const out = [], f = [], b = [];
  const lc2 = c.color === "custom" ? okColor(c.hex) || LINE.accent : LINE[c.color] || LINE.strong;
  const w = num(c.thick, 0, 12, 1);
  if (FILL2[c.fill]) f.push("background: " + FILL2[c.fill], "background-image: none");
  if (FILL2[c.bFill]) b.push("background: " + FILL2[c.bFill], "background-image: none");
  for (const d of [f, b]) {
    if (c.border === "none") d.push("border: 0", "border-image: none");
    else if (c.border === "line") d.push(`border: ${w}px solid ${lc2}`, "border-image: none");
    if (RADIUS[c.corners]) d.push("border-radius: " + RADIUS[c.corners]);
    if (c.border !== "own" || c.corners !== "own" || c.fill !== "own" || c.bFill !== "own") d.push("clip-path: none");
    if (c.ink === "text" || c.ink === "accent") d.push(`color: var(--lrt-${c.ink})`);
    if (c.font === "ui") d.push("font-family: var(--lrt-font-ui)");
    else if (c.font === "mono") d.push("font-family: " + MONO);
  }
  if (c.shadow === "none") {
    f.push("box-shadow: none");
    b.push("box-shadow: none");
  } else if (c.shadow === "inset") f.push("box-shadow: inset 0 1px 2px rgb(0 0 0 / .2)");
  else if (c.shadow === "hard") {
    f.push(`box-shadow: 2px 2px 0 ${lc2}`);
    b.push(`box-shadow: 3px 3px 0 ${lc2}`);
  }
  const bs = buttonShape(c.bShape, c.border === "line" ? lc2 : void 0);
  out.push(rule(FIELD, f), rule(BTN, [...b, ...bs]));
  if (c.bCase === "caps") out.push(`${BTN} { text-transform: uppercase; letter-spacing: .06em; }`);
  else if (c.bCase === "bold") out.push(`${BTN} { font-weight: 700; }`);
  else if (c.bCase === "none") out.push(`${BTN} { text-transform: none; letter-spacing: normal; font-weight: normal; }`);
  if (c.hover === "soft") out.push(`${BTN}:hover { background: var(--lrt-accent-soft) !important; }`);
  else if (c.hover === "accent") out.push(`${BTN}:hover { border-color: var(--lrt-accent-line) !important; color: var(--lrt-accent) !important; }`);
  else if (c.hover === "fill") out.push(`${BTN}:hover { background: var(--lrt-accent) !important; color: var(--lrt-accent-ink, #000) !important; }`);
  else if (c.hover === "press") {
    out.push(`${BTN} { transition: transform .1s, box-shadow .1s; }`);
    out.push(`${BTN}:active { transform: translate(2px, 2px); ${c.shadow === "hard" ? `box-shadow: 1px 1px 0 ${lc2} !important;` : ""} }`);
  }
  if (c.focus === "ring") out.push(`${FIELD}:focus-visible { border-color: var(--lrt-accent) !important; outline: 0 !important; box-shadow: 0 0 0 3px var(--lrt-accent-soft) !important; }`);
  else if (c.focus === "glow") out.push(`${FIELD}:focus-visible { border-color: var(--lrt-accent) !important; outline: 0 !important; box-shadow: 0 0 8px color-mix(in srgb, var(--lrt-accent) 35%, transparent) !important; }`);
  if (c.ticks === "accent" || c.ticks === "text") {
    out.push(`${SCOPE} input[type=checkbox] { accent-color: var(--lrt-${c.ticks}); }`);
    out.push(`${SCOPE} input[type=range] { accent-color: var(--lrt-accent); }`);
  }
  return out.filter(Boolean);
}
var SW = { thin: 6, medium: 8, thick: 12 };
var SCOL = { line: "var(--lrt-line-strong)", accentline: "var(--lrt-accent-line)", accent: "var(--lrt-accent)" };
function scrCss(s) {
  const out = [];
  if (s.show === "hidden") return [`${R}, ${R} * { scrollbar-width: none; }`, `${R} ::-webkit-scrollbar { width: 0; height: 0; }`];
  const col = s.color === "custom" ? okColor(s.hex) : SCOL[s.color];
  const track = s.track === "filled" ? "var(--lrt-surface)" : "transparent";
  const std = [];
  if (SW[s.width]) std.push(`scrollbar-width: ${s.width === "thick" ? "auto" : "thin"}`);
  if (col || s.track !== "own") std.push(`scrollbar-color: ${col || "var(--lrt-line-strong)"} ${track}`);
  if (std.length) out.push(`${R}, ${R} * { ${std.join("; ")}${s.color === "custom" && s.width === "own" && s.track === "own" ? " !important" : ""}; }`);
  if (SW[s.width]) out.push(`${R} ::-webkit-scrollbar { width: ${SW[s.width]}px; height: ${SW[s.width]}px; }`);
  const th = [];
  if (col) th.push("background: " + col);
  if (s.corners === "round" || s.corners === "own" && SW[s.width]) th.push(`border-radius: ${SW[s.width] || 8}px`);
  else if (s.corners === "square") th.push("border-radius: 0");
  if (s.track === "filled") th.push("border: 2px solid var(--lrt-surface)");
  else if (s.track === "clear") th.push("border: 0");
  if (th.length) out.push(`${R} ::-webkit-scrollbar-thumb { ${th.join("; ")}; }`);
  if (s.color === "accentline") out.push(`${R} ::-webkit-scrollbar-thumb:hover { background: var(--lrt-accent); }`);
  if (s.track !== "own") out.push(`${R} ::-webkit-scrollbar-track { background: ${track}; }`);
  return out;
}
var TCOL = { faint: "var(--lrt-muted)", muted: "var(--lrt-muted)", text: "var(--lrt-text)", accent: "var(--lrt-accent)" };
var TSIZE = { normal: "1em", small: ".85em", smaller: ".78em" };
function typCss(t) {
  const out = [], d = [], soft = [];
  const T = `${R} .typing_indicator`;
  if (t.shape === "bare") d.push("background: none !important", "border: 0 !important", "box-shadow: none !important");
  else if (t.shape === "pill") d.push("background: var(--lrt-surface-2) !important", "border: 1px solid var(--lrt-line) !important", "border-radius: 999px !important", "padding: 2px 12px !important", "box-shadow: var(--lrt-shadow-sm) !important");
  if (TCOL[t.color]) d.push(`color: ${TCOL[t.color]} !important`);
  if (t.color === "faint") soft.push("opacity: .8");
  if (t.font === "ui") d.push("font-family: var(--lrt-font-ui) !important");
  else if (t.font === "mono") d.push(`font-family: ${MONO} !important`);
  if (t.type === "italic") soft.push("font-style: italic");
  else if (t.type === "caps") soft.push("text-transform: uppercase", "letter-spacing: .1em");
  else if (t.type === "none") soft.push("font-style: normal", "text-transform: none", "letter-spacing: normal");
  if (TSIZE[t.size]) d.push(`font-size: ${TSIZE[t.size]} !important`);
  if (d.length || soft.length) out.push(`${T} { ${[...d, ...soft].join("; ")}; }`);
  if (t.cursor === "blink") {
    out.push(`${T}::after { content: "_"; animation: lrt-blink 1s steps(1) infinite; }`);
    out.push(`html.lrt-on.lrt-still-interface:not(#lrtx):not(#lrty) .typing_indicator::after { animation: none; }`);
  }
  return out;
}
function ctlRowsCss(p) {
  const c = { ...CTL_DEFAULTS, ...p.ctl || {} }, s = { ...SCR_DEFAULTS, ...p.scr || {} }, t = { ...TYP_DEFAULTS, ...p.typ || {} };
  return [...ctlCss(c), ...scrCss(s), ...typCss(t)].join("\n");
}

// src/theme/swccss.js
var R2 = "html.lrt-on:not(#lrtx):not(#lrty)";
var FAMS = ["comic", "cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic", "journal", "typewriter"].map((f) => `.lrt-pc-layout-${f}`).join(", ");
var M = `${R2} #chat .mes`;
var C = `${M} .swipes-counter`;
var A = `${M} :is(.swipe_left, .swipe_right)`;
var FILL3 = { none: "transparent", tint: "color-mix(in srgb, var(--lrt-accent) 16%, transparent)", surface: "var(--lrt-surface-2)", accent: "var(--lrt-accent)" };
var LINE2 = { line: "var(--lrt-line-strong, var(--lrt-line))", accent: "var(--lrt-accent)" };
var INK = { muted: "var(--lrt-muted)", text: "var(--lrt-text)", accent: "var(--lrt-accent)" };
var FONT = { ui: "var(--lrt-font-ui, inherit)", chat: "var(--lrt-font-chat, inherit)", head: "var(--lrt-font-head, inherit)", mono: "var(--lrt-font-mono, ui-monospace, Consolas, monospace)" };
var RADIUS2 = { plain: "0", pill: "999px", box: "0", soft: "var(--lrt-radius-sm, 6px)", round: "999px", under: "0" };
var A_RADIUS = { plain: "0", square: "0", rounded: "var(--lrt-radius-sm, 6px)", round: "50%" };
var GLYPH = { chevron: ["\\f053", "\\f054"], angle: ["\\f104", "\\f105"], caret: ["\\f0d9", "\\f0da"], arrow: ["\\f060", "\\f061"] };
var imp = (d) => d.map((x) => x + " !important").join("; ");
function pads(o) {
  const p = { ...PAD_DEFAULT, ...o || {} };
  if (p.mode !== "set") return null;
  return ["t", "r", "b", "l"].map((k) => num(p[k], 0, 40, 0));
}
function paint(d, c, k, shape2, under) {
  const fill = c[k.fill] === "custom" ? okColor(c[k.fill + "Hex"]) : FILL3[c[k.fill]];
  if (fill && shape2 !== "plain" && shape2 !== "under") d.push("background: " + fill, "background-image: none");
  if (c[k.border] === "none") d.push("border: 0");
  else if (c[k.border] !== "own") {
    const lc2 = c[k.border] === "custom" ? okColor(c[k.border + "Hex"]) || LINE2.accent : LINE2[c[k.border]];
    d.push(under ? "border: 0" : "border: 1px solid " + lc2);
    if (under) d.push("border-bottom: 1px solid " + lc2);
  }
  const ink = c[k.ink] === "custom" ? okColor(c[k.ink + "Hex"]) : INK[c[k.ink]];
  if (ink) d.push("color: " + ink, "opacity: 1");
  else if (c[k.fill] === "accent") d.push("color: var(--lrt-accent-ink, #000)", "opacity: 1");
}
function swcCss(p) {
  const c = { ...SWC_DEFAULTS, ...p.swc || {} }, out = [];
  const stack = ["numtop", "numbottom"].includes(c.layout);
  const row = ["around", "after", "before"].includes(c.layout) || stack;
  {
    const d = [], size = num(c.aSize, 0, 48, 0), ap = pads(c.aPad);
    if (BUTTON_SHAPES.includes(c.aShape)) d.push(...buttonShape(c.aShape, c.aBorder === "accent" ? "var(--lrt-accent)" : void 0), "width: auto", "min-width: var(--lrt-sw)");
    else if (c.aShape !== "own") {
      d.push("border-radius: " + A_RADIUS[c.aShape]);
      if (c.aShape === "plain") d.push("background: transparent", "border: 0", "box-shadow: none");
    }
    paint(d, c, { fill: "aFill", border: "aBorder", ink: "aInk" }, c.aShape, false);
    if (ap) d.push(`padding: ${ap.map((n) => n + "px").join(" ")}`, "box-sizing: content-box");
    if (d.length) out.push(`${A} { ${imp(d)}; }`);
    if (size) {
      out.push(`${M} { --lrt-sw: ${size}px; }`);
      out.push(`${A} { width: ${size}px !important; height: ${size}px !important; font-size: ${Math.round(size * 0.46)}px !important; }`);
    }
    const g = GLYPH[c.aGlyph];
    if (g) out.push(`${M} .swipe_left::before { content: "${g[0]}" !important; }`, `${M} .swipe_right::before { content: "${g[1]}" !important; }`);
    if (c.aGlyph === "custom") {
      const mirror2 = c.aMirror !== false;
      const draw = (side, name, flip) => {
        const sel = `${M} .swipe_${side}::before`;
        const turn = flip ? " transform: scaleX(-1);" : "";
        if (c.aSet === "fa" || !c.aSet) {
          const ch = faContent(name);
          if (ch) out.push(`${sel} { content: ${ch} !important; ${faFont(name)} display: inline-block;${turn} -webkit-mask: none !important; mask: none !important; background: none !important; }`);
        } else {
          const u = setIcon(c.aSet, name);
          if (u) out.push(`${sel} { content: "" !important; display: inline-block !important; width: 1.15em !important; height: 1.15em !important; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important;${turn} }`);
        }
      };
      draw("left", c.aLeft, false);
      draw("right", mirror2 ? c.aLeft : c.aRight, mirror2);
    }
  }
  {
    const d = [], size = num(c.size, 0, 24, 0), np = pads(c.pad);
    const shaped = c.shape !== "own";
    if (BUTTON_SHAPES.includes(c.shape)) {
      d.push(...buttonShape(c.shape, c.border === "accent" ? "var(--lrt-accent)" : void 0));
      if (!row) d.push("align-self: flex-end");
    } else if (shaped) {
      d.push("border-radius: " + RADIUS2[c.shape]);
      if (!row) d.push("align-self: " + (c.shape === "plain" || c.shape === "under" ? "stretch" : "flex-end"));
      if (c.shape === "plain") d.push("background: transparent", "border: 0", "box-shadow: none");
      if (c.shape === "under") d.push("background: transparent", "border: 0", "border-bottom: 1px solid currentColor", "box-shadow: none");
      if (c.shape === "round") d.push("min-width: 1.6em");
    }
    paint(d, c, { fill: "fill", border: "border", ink: "ink" }, c.shape, c.shape === "under");
    if (FONT[c.font]) d.push("font-family: " + FONT[c.font]);
    if (size) d.push(`font-size: ${size}px`);
    if (c.bold === "bold") d.push("font-weight: 700");
    else if (c.bold === "normal") d.push("font-weight: 400");
    if (np) d.push(`padding: ${np.map((n) => n + "px").join(" ")}`);
    const long = ["spaced", "of", "word"].includes(c.format);
    if (np || shaped) d.push("width: auto", "line-height: 1.2", "display: flex", "align-items: center", "justify-content: center");
    if (long || shaped || np) d.push("white-space: nowrap");
    if (d.length) out.push(`${C} { ${imp(d)}; }`);
    if (!row) {
      if (np || size || shaped) out.push(`${M} { --lrt-sw-count: calc(${size || 11}px * 1.2 + ${np ? np[0] + np[2] : 0}px + 2px); }`);
      if (long || np || shaped && c.shape !== "plain" && c.shape !== "under") {
        out.push(`${R2}:is(${FAMS}) #chat .mes .swipes-counter { position: absolute !important; right: 0 !important; bottom: calc(100% + 4px) !important; width: auto !important; margin: 0 !important; }`);
      }
    }
  }
  if (row) {
    const gap = num(c.gap, 0, 24, 4);
    const B = `${M} .swipeRightBlock`;
    const at = c.side === "left" ? "left: var(--lrt-sw-r, 10px) !important; right: auto !important; translate: none" : c.side === "center" ? "left: 50% !important; right: auto !important; translate: -50% 0" : "right: var(--lrt-sw-r, 10px) !important; left: auto !important; translate: none";
    out.push(`${B} { position: absolute !important; display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; align-items: center !important; justify-content: center !important; gap: ${gap}px !important; width: auto !important; height: auto !important; top: auto !important; bottom: var(--lrt-sw-b, 6px) !important; ${at}; margin: 0 !important; transform: none !important; }`);
    out.push(`${B} > :is(.swipe_left, .swipe_right, .swipes-counter) { position: static !important; inset: auto !important; margin: 0 !important; transform: none !important; translate: none !important; flex: none !important; align-self: center !important; }`);
    const rp = pads(c.rowPad);
    if (rp) out.push(`${B} { padding: ${rp.map((n) => n + "px").join(" ")} !important; box-sizing: content-box !important; }`);
    out.push(`${B} > .swipe_left { order: 0 !important; }`);
    out.push(`${B} > .swipe_right { order: 2 !important; }`);
    out.push(`${B} > .swipes-counter { order: ${c.layout === "around" ? 1 : c.layout === "after" ? 3 : -1} !important; align-self: center !important; height: auto !important; min-height: 0 !important; width: auto !important; white-space: nowrap !important; }`);
    const F2 = `html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty):not(#lrtz) #chat .mes:not([is_user="true"]):is(.last_mes, body.swipeAllMessages .mes)`;
    const self = c.side === "left" ? "flex-start" : c.side === "center" ? "center" : "flex-end";
    out.push(`${F2} > .mes_block { display: flex !important; flex-direction: column !important; padding-bottom: var(--lrt-box-pb, 6px) !important; }`);
    out.push(`${F2} > .mes_block > .swipeRightBlock { position: relative !important; inset: auto !important; translate: none !important; transform: none !important; align-self: ${self} !important; flex: none !important; margin: auto 0 calc(-1 * var(--lrt-box-pb, 6px)) !important; padding: ${rp ? rp.map((n) => n + "px").join(" ") : "10px 0 var(--lrt-box-pb, 6px)"} !important; box-sizing: content-box !important; }`);
    out.push(`html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty) body:not(.swipeAllMessages) #chat .mes:not(.last_mes) > .mes_block > .swipeRightBlock, html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty) #chat .mes[is_user="true"] > .mes_block > .swipeRightBlock { display: none !important; }`);
    out.push(`${B} > .swipes-counter[hidden] { display: none !important; }`);
    if (stack) {
      out.push(`${B} { flex-wrap: wrap !important; width: max-content !important; max-width: calc(var(--lrt-sw) * 2 + ${gap}px + 40px) !important; row-gap: ${Math.max(2, Math.round(gap / 2))}px !important; }`);
      out.push(`${B} > .swipes-counter { order: ${c.layout === "numtop" ? -1 : 3} !important; flex: 0 0 100% !important; width: 100% !important; text-align: center !important; justify-content: center !important; }`);
    }
  }
  return out.join("\n");
}

// src/theme/avimg.js
var R3 = "html.lrt-on:not(#lrtx):not(#lrty)";
var IMG = `${R3} #chat .mes .avatar img`;
var FY = { top: 0, upper: 0.25, center: 0.5, lower: 0.75, bottom: 1 };
var FX = { left: 0, center: 0.5, right: 1 };
function avImageCss(p) {
  const c = p.chat || {}, out = [];
  const fy = FY[c.avFocusY], fx = FX[c.avFocusX] ?? 0.5;
  const zoom = num(c.avZoom, 100, 300, 100) / 100;
  if (fy !== void 0 || zoom > 1) {
    const y = fy ?? 0.5, d = [`object-fit: cover`, `object-position: ${fx * 100}% ${y * 100}%`];
    if (zoom > 1) {
      const cut = (1 - 1 / zoom) * 100, r = (v) => +v.toFixed(2);
      d.push(`object-view-box: inset(${r(cut * y)}% ${r(cut * (1 - fx))}% ${r(cut * (1 - y))}% ${r(cut * fx)}%)`);
    }
    out.push(`${IMG} { ${d.map((x) => x + " !important").join("; ")}; }`);
  }
  const tilt = num(c.avTilt, -20, 20, 0);
  if (tilt) {
    const A2 = `${R3} #chat .mes .avatar`;
    out.push(`${A2} { rotate: ${tilt}deg; }`);
    if (c.avTiltAlt === "speaker") out.push(`${R3} #chat .mes[is_user="true"] .avatar { rotate: ${-tilt}deg; }`);
    else if (c.avTiltAlt === "alternate") out.push(`${R3} #chat .mes:nth-child(even of .mes) .avatar { rotate: ${-tilt}deg; }`);
  }
  const PT = `${R3}.lrt-cl-portrait #chat .mes .avatar`;
  if (c.ptTop === "arch") out.push(`${PT}, ${PT} img { clip-path: inset(0 round 50% 50% 0 0 / 22% 22% 0 0) !important; border-radius: 0 !important; }`);
  else if (c.ptTop === "gothic") out.push(`${PT}, ${PT} img { clip-path: polygon(0 100%, 0 26%, 1.5% 20.8%, 6% 15.7%, 13.4% 11%, 23.4% 6.7%, 35.7% 3%, 50% 0, 64.3% 3%, 76.6% 6.7%, 86.6% 11%, 94% 15.7%, 98.5% 20.8%, 100% 26%, 100% 100%) !important; border-radius: 0 !important; }`);
  return out.join("\n");
}

// src/theme/onboxcss.js
var R4 = "html.lrt-on:not(#lrtx):not(#lrty)";
var TAB = `${R4} #chat .mes .ch_name .name_text`;
var ORN = {
  deco: `<path d='M1.5 38.5V1.5H38.5M7 31V7H31M12.5 22V12.5H22' stroke-width='1.6'/><path d='M17.5 14l3.5 3.5-3.5 3.5-3.5-3.5z' fill='black' stroke='none'/>`,
  gothic: `<path d='M5 38V5H38' stroke-width='1.4'/><path d='M10 24Q10 10 24 10' stroke-width='1'/><path d='M5 .8L9.2 5 5 9.2.8 5z' fill='black' stroke='none'/><path d='M5 34.5l2 2.5-2 2.5-2-2.5zM34.5 5l2.5-2 2.5 2-2.5 2z' fill='black' stroke='none'/>`,
  hud: `<path d='M2 18V2H18' stroke-width='3'/><path d='M2 24V31M24 2H31' stroke-width='1.4'/><rect x='7' y='7' width='3.5' height='3.5' fill='black' stroke='none'/>`,
  vine: `<path d='M4 38V13Q4 4 13 4H38' stroke-width='1.3'/><path d='M4 14Q4 22 12 22Q17 22 17 17Q17 13 13 13Q10.5 13 10.5 15.5' stroke-width='1.2'/><path d='M14 4Q22 4 22 12Q22 17 17 17' stroke-width='1.2'/>`,
  dot: `<path d='M4 35V4H35' stroke-width='1.2'/><path d='M4 .5L7.5 4 4 7.5.5 4z' fill='black' stroke='none'/><circle cx='4' cy='13' r='1.5' fill='black' stroke='none'/><circle cx='13' cy='4' r='1.5' fill='black' stroke='none'/><circle cx='4' cy='21' r='1' fill='black' stroke='none'/><circle cx='21' cy='4' r='1' fill='black' stroke='none'/>`
};
var svg = (body, turn) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40' fill='none' stroke='black' stroke-linecap='square'><g transform='rotate(${turn} 20 20)'>${body}</g></svg>`)}")`;
var LINE3 = { line: "var(--lrt-line-strong, var(--lrt-line))", accent: "var(--lrt-accent)" };
var ORN_C = { accent: "var(--lrt-accent)", text: "var(--lrt-text)", line: "var(--lrt-line-strong, var(--lrt-line))", speaker: "var(--lrt-speaker, var(--lrt-accent))" };
function onboxCss(p) {
  const o = { ...ONBOX_DEFAULTS, ...p.onbox || {} }, out = [];
  if (o.tab === "edge" || o.tab === "above") {
    const above = o.tab === "above";
    const fill = o.tabFill === "custom" ? okColor(o.tabFillHex) || "var(--lrt-surface-2)" : { box: "var(--lrt-tab-bg, var(--lrt-bubble-char, var(--lrt-surface)))", surface: "var(--lrt-surface-2)", tint: "color-mix(in srgb, var(--lrt-accent) 18%, var(--lrt-surface))", accent: "var(--lrt-accent)" }[o.tabFill];
    const line = o.tabBorder === "none" ? "" : o.tabBorder === "custom" ? okColor(o.tabBorderHex) || LINE3.accent : LINE3[o.tabBorder] || LINE3.line;
    const ink = o.tabInk === "custom" ? okColor(o.tabInkHex) : { text: "var(--lrt-text)", accent: "var(--lrt-accent)", dark: "var(--lrt-accent-ink, #111)" }[o.tabInk];
    const pad = num(o.tabPad, 0, 30, 10);
    const shape2 = {
      pill: "border-radius: 999px",
      box: "border-radius: 0",
      rounded: "border-radius: var(--lrt-radius-sm, 6px)",
      plaque: `border-radius: 0; clip-path: polygon(0 50%, .7em 0, calc(100% - .7em) 0, 100% 50%, calc(100% - .7em) 100%, .7em 100%); padding-inline: calc(${pad}px + .5em) !important`,
      slant: `border-radius: 0; clip-path: polygon(.5em 0, 100% 0, calc(100% - .5em) 100%, 0 100%); padding-inline: calc(${pad}px + .35em) !important`
    }[o.tabShape] || "border-radius: 999px";
    const at = { start: "left: calc(var(--lrt-tab-dx, 0px) + 14px); right: auto", center: "left: calc(var(--lrt-tab-dx, 0px) + var(--lrt-tab-w, 100%) / 2); right: auto", end: "right: calc(var(--lrt-tab-dxr, 0px) + 14px); left: auto" };
    const side = o.tabSide === "speaker" ? "start" : o.tabSide in at ? o.tabSide : "start";
    const tx = side === "center" ? "-50%" : "0";
    const bd = line ? above ? `border: 1px solid ${line}; border-bottom: 0` : `border: 1px solid ${line}` : "border: 0";
    const rad = above && o.tabShape !== "plaque" && o.tabShape !== "slant" ? "; border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important" : "";
    out.push(`${TAB} { position: absolute !important; top: var(--lrt-tab-dy, 0px) !important; ${at[side]} !important; translate: ${tx} ${above ? "-100%" : "-50%"} !important; z-index: 4 !important; margin: 0 !important; padding: .18em ${pad}px !important; background: ${fill} !important; ${bd} !important; ${shape2} !important${rad}; white-space: nowrap !important; max-width: 70% !important; overflow: hidden !important; text-overflow: ellipsis !important; line-height: 1.35 !important; box-shadow: var(--lrt-shadow-sm, none);${ink ? ` color: ${ink} !important; -webkit-text-fill-color: ${ink} !important;` : ""} }`);
    out.push(`${TAB} { -webkit-background-clip: border-box !important; background-clip: border-box !important; animation: none !important; }`);
    if (!ink) out.push(`${R4}:is(.lrt-pc-names-grimoire, .lrt-pc-names-aphelion) #chat .mes .ch_name .name_text { color: var(--grim-gilt, var(--aph-foreground, var(--lrt-accent))) !important; -webkit-text-fill-color: currentColor !important; }`);
    out.push(`${R4}.lrt-pc-layout-cyberdeck #chat .mes:not([is_user="true"]) { clip-path: polygon(-600px -4em, 100% -4em, 100% calc(100% - var(--deck-cut)), calc(100% - var(--deck-cut)) 100%, -600px 100%) !important; }`);
    out.push(`${R4}.lrt-pc-layout-cyberdeck #chat .mes[is_user="true"] { clip-path: polygon(0 -4em, calc(100% + 600px) -4em, calc(100% + 600px) 100%, var(--deck-cut) 100%, 0 calc(100% - var(--deck-cut))) !important; }`);
    out.push(`${TAB}::before, ${TAB}::after { display: none !important; }`);
    if (o.tabSide === "speaker") out.push(`${R4}.lrt-cl-right #chat .mes[is_user="true"] .ch_name .name_text { right: calc(var(--lrt-tab-dxr, 0px) + 14px) !important; left: auto !important; }`);
    if (o.tabFill === "box") out.push(`${R4} #chat .mes[is_user="true"] { --lrt-tab-bg: var(--lrt-bubble-user, var(--lrt-surface)); }`);
    out.push(`${R4} #chat .mes > .mes_block, ${R4}.lrt-famlay #chat .mes { overflow: visible !important; }`);
    out.push(`${R4}.lrt-avover:not(.lrt-famlay) #chat .mes .ch_name .name_text { margin-left: calc(var(--lrt-out-w, var(--lrt-avatar, 48px)) * .5) !important; }`);
    out.push(`${R4} #chat .mes { margin-top: ${above ? "1.7em" : "1em"} !important; }`);
    if (above) out.push(`${R4} #chat .mes .mes_block { border-top-left-radius: 0; }`);
  }
  if (ORN[o.orn]) {
    const b = ORN[o.orn], s = num(o.ornSize, 12, 80, 26), i = num(o.ornInset, -10, 30, 6), a = num(o.ornAlpha, 10, 100, 90);
    const c = o.ornColor === "custom" ? okColor(o.ornHex) || ORN_C.accent : ORN_C[o.ornColor] || ORN_C.accent;
    const m = [svg(b, 0), svg(b, 90), svg(b, 180), svg(b, 270)];
    out.push(`${R4} { --lrt-orn-tl: ${m[0]}; --lrt-orn-tr: ${m[1]}; --lrt-orn-br: ${m[2]}; --lrt-orn-bl: ${m[3]}; }`);
    out.push(`${R4}:not(.lrt-famlay) #chat .mes > .mes_block, ${R4}.lrt-famlay #chat .mes { isolation: isolate; }`);
    out.push(`${R4} #chat .mes .lrt-orn { display: block; position: absolute; inset: ${i}px; z-index: -1; pointer-events: none; opacity: ${a / 100}; background: ${c};
  -webkit-mask: var(--lrt-orn-tl) left top / ${s}px ${s}px no-repeat, var(--lrt-orn-tr) right top / ${s}px ${s}px no-repeat, var(--lrt-orn-br) right bottom / ${s}px ${s}px no-repeat, var(--lrt-orn-bl) left bottom / ${s}px ${s}px no-repeat;
  mask: var(--lrt-orn-tl) left top / ${s}px ${s}px no-repeat, var(--lrt-orn-tr) right top / ${s}px ${s}px no-repeat, var(--lrt-orn-br) right bottom / ${s}px ${s}px no-repeat, var(--lrt-orn-bl) left bottom / ${s}px ${s}px no-repeat; }`);
    out.push(`${R4}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .mes_block { position: relative !important; isolation: isolate; }`);
    out.push(`${R4}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .mes_block > .lrt-orn, ${R4}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .lrt-orn { display: block !important; }`);
  }
  if (["banner", "chamfer", "notch", "ticket", "pixel", "deco"].includes(o.shape)) {
    const D = num(o.shapeDepth, 4, 60, 18);
    const BOX = `${R4}:not(.lrt-famlay) #chat .mes > .mes_block, ${R4}.lrt-famlay #chat .mes`;
    const clip = {
      banner: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, 100% 50%, calc(100% - ${D}px) 100%, ${D}px 100%, 0 50%, ${D}px 0)`,
      chamfer: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D}px) 100%, ${D}px 100%, 0 calc(100% - ${D}px), 0 ${D}px, ${D}px 0)`,
      // 3.59: two pixel steps at each corner (each half the depth), and Deco's square notches
      pixel: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, calc(100% - ${D}px) ${D / 2}px, calc(100% - ${D / 2}px) ${D / 2}px, calc(100% - ${D / 2}px) ${D}px, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D / 2}px) calc(100% - ${D}px), calc(100% - ${D / 2}px) calc(100% - ${D / 2}px), calc(100% - ${D}px) calc(100% - ${D / 2}px), calc(100% - ${D}px) 100%, ${D}px 100%, ${D}px calc(100% - ${D / 2}px), ${D / 2}px calc(100% - ${D / 2}px), ${D / 2}px calc(100% - ${D}px), 0 calc(100% - ${D}px), 0 ${D}px, ${D / 2}px ${D}px, ${D / 2}px ${D / 2}px, ${D}px ${D / 2}px, ${D}px 0)`,
      deco: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, calc(100% - ${D}px) ${D}px, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D}px) calc(100% - ${D}px), calc(100% - ${D}px) 100%, ${D}px 100%, ${D}px calc(100% - ${D}px), 0 calc(100% - ${D}px), 0 ${D}px, ${D}px ${D}px, ${D}px 0)`,
      notch: `polygon(0 -4em, 40% -4em, 40% 0, calc(40% + 6px) 6px, calc(40% + 84px) 6px, calc(40% + 90px) 0, calc(40% + 90px) -4em, 100% -4em, 100% calc(100% - ${D}px), calc(100% - ${D}px) 100%, 0 100%, 0 ${D}px, ${D}px 0)`
    }[o.shape];
    const d = [`border-color: transparent`, `border-image: none`, `box-shadow: none`, `outline: 0`, `overflow: visible`];
    if (clip) d.push(`clip-path: ${clip}`);
    else d.push(`-webkit-mask: radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat`, `mask: radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat`);
    if (o.shape === "banner") d.push(`padding-left: ${D + 12}px`, `padding-right: ${D + 12}px`);
    if (o.shape === "ticket") d.push("padding-left: 24px", "padding-right: 24px");
    out.push(`${BOX} { ${d.map((x) => x + " !important").join("; ")}; isolation: isolate; }`);
    out.push(`${BOX} > .lrt-shape { display: block; }`);
    const sc = o.shapeColor === "custom" ? okColor(o.shapeHex) || ORN_C.accent : ORN_C[o.shapeColor] || ORN_C.accent;
    out.push(`${R4} #chat .mes .lrt-shape { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; overflow: visible; color: ${sc};${o.shapeGlow ? ` filter: drop-shadow(0 0 3px ${sc}) drop-shadow(0 0 6px color-mix(in srgb, ${sc} 50%, transparent));` : ""} }`);
  }
  const place2 = p.chat?.avPlace;
  if (place2 === "edge" || place2 === "corner") {
    const W = "var(--lrt-out-w, var(--lrt-avatar, 48px))";
    const up = place2 === "corner" ? `calc(${W} * -.4)` : "0px";
    out.push(`${R4}:not(.lrt-famlay) #chat .mes:not([is_user="true"]) > .mesAvatarWrapper, ${R4}:not(.lrt-famlay):not(.lrt-cl-right) #chat .mes[is_user="true"] > .mesAvatarWrapper { margin-right: calc(${W} * -.5) !important; margin-top: ${up} !important; position: relative; z-index: 4; }`);
    out.push(`${R4}:not(.lrt-famlay) #chat .mes:not([is_user="true"]) > .mes_block, ${R4}:not(.lrt-famlay):not(.lrt-cl-right) #chat .mes[is_user="true"] > .mes_block { padding-left: calc(${W} * .5 + 12px) !important; }`);
    out.push(`${R4}.lrt-cl-right:not(.lrt-famlay) #chat .mes[is_user="true"] > .mesAvatarWrapper { margin-left: calc(${W} * -.5) !important; margin-top: ${up} !important; position: relative; z-index: 4; }`);
    out.push(`${R4}.lrt-cl-right:not(.lrt-famlay) #chat .mes[is_user="true"] > .mes_block { padding-right: calc(${W} * .5 + 12px) !important; }`);
    out.push(`${R4}.lrt-famlay.lrt-avout { --lrt-out-g: calc(${W} * -.5); }`);
    out.push(`${R4}.lrt-famlay.lrt-avout #chat .mes .mesAvatarWrapper { z-index: 4; margin-top: ${up} !important; }`);
    out.push(`${R4}.lrt-famlay.lrt-avout:not(.lrt-cl-right):not(.lrt-avout-ur) #chat .mes, ${R4}.lrt-famlay.lrt-avout:is(.lrt-cl-right, .lrt-avout-ur) #chat .mes:not([is_user="true"]) { padding-left: calc(${W} * .5 + 10px) !important; }`);
    out.push(`${R4}.lrt-famlay.lrt-avout:is(.lrt-cl-right, .lrt-avout-ur) #chat .mes[is_user="true"] { padding-right: calc(${W} * .5 + 10px) !important; }`);
    if (place2 === "corner") out.push(`${R4} #chat .mes { margin-top: max(1em, calc(${W} * .45)) !important; }`);
  }
  return out.join("\n");
}

// src/theme/extras.js
var MES_SHADOW_IDS = MES_SHADOWS.map(([k]) => k).filter((k) => k !== "look");
var MES_BORDER_IDS = MES_BORDERS.map(([k]) => k).filter((k) => k !== "look");
var MES_SURFACE_IDS = MES_SURFACES.map(([k]) => k).filter((k) => k !== "look");
var avOwnRows = (p) => {
  const d = pieceOf(p, "avatar");
  return d === "ygg" || isFamily("avatar", d) && p.chat?.avatar !== "own";
};
function sceneOf(p) {
  const g = p.glass || {};
  const auto = !g.scene || g.scene === "look";
  if (auto && okUrl(p.urls?.bg)) return null;
  const sc = auto ? FINISH_SCENE[p.look] : g.scene;
  return SCENE_IDS.includes(sc) ? sc : null;
}
var ids = (l) => l.map(([id]) => id).filter((id) => id !== "look");
var DC_IDS = ids(DROP_CAPS);
var IND_IDS = ids(INDENTS);
var INK_IDS = ids(INKS).filter((id) => id !== "none");
var MI_IDS = ids(MES_IMAGES);
var SW_IDS = ids(SWIPE_STYLES);
var MBT_IDS = ids(MES_BUTTONS);
var SPK_IDS = ids(SPEAKER_MARKS);
var IF_PIECES = [
  ["composer", "comp", IF_COMPOSERS],
  ["panels", "pan", IF_PANELS],
  ["corners", "pcor", IF_CORNERS],
  ["headers", "phd", IF_HEADERS],
  ["lists", "lst", IF_LISTS],
  ["select", "sel", IF_SELECT],
  ["focus", "foc", IF_FOCUS]
].map(([k, c, l]) => [k, c, ids(l)]);
var WALL_IDS = ids(WALL_FX).filter((id) => id !== "none");
var AMB_IDS = ids(AMBIENTS).filter((id) => id !== "none");
var IC_SETS = ICON_SETS.map(([id]) => id).filter((id) => id !== "fa");
var IF_CLASSES = ["lrt-amb-set", ...WALL_IDS.map((id) => "lrt-wall-" + id), ...AMB_IDS.map((id) => "lrt-amb-" + id), "lrt-ic-on", "lrt-ic-sized", ...IC_SETS.map((id) => "lrt-ic-" + id), ...ICON_AREAS.map(([a]) => "lrt-ic-no-" + a), "lrt-if-pop", ...IF_PIECES.flatMap(([, c, l]) => l.map((id) => `lrt-if-${c}-${id}`))];
var IF_PANEL_IDS = ids(IF_PANELS);
var IF_CORNER_IDS = ids(IF_CORNERS);
var EXTRA_CLASSES = [
  ...MES_SHADOW_IDS.map((k) => "lrt-msh-" + k),
  ...MES_BORDER_IDS.map((k) => "lrt-mb-" + k),
  ...MES_SURFACE_IDS.map((k) => "lrt-msf-" + k),
  ...PIECE_CLASSES,
  ...IF_CLASSES,
  "lrt-famlay",
  "lrt-think-quiet",
  "lrt-think-box",
  "lrt-think-hidden",
  "lrt-think-carbon",
  "lrt-think-orbit",
  "lrt-think-terminal",
  "lrt-thk-on",
  "lrt-thk-mk-ring",
  "lrt-thk-mk-brackets",
  "lrt-thk-mk-none",
  "lrt-thk-mono",
  "lrt-thk-caps",
  "lrt-thk-italic",
  "lrt-thk-soft",
  "lrt-thk-tint",
  "lrt-thk-ln-dashed",
  "lrt-thk-ln-fade",
  "lrt-thk-ln-none",
  "lrt-thk-lw2",
  "lrt-scene",
  ...SCENE_IDS.map((id) => "lrt-sc-" + id),
  "lrt-cl-portrait",
  "lrt-cl-panel",
  "lrt-cl-right",
  "lrt-ms-card",
  "lrt-ms-bubble",
  "lrt-ms-flat",
  "lrt-ms-vn",
  "lrt-cs-tide",
  "lrt-cs-terminal",
  "lrt-mc-on",
  "lrt-mc-cut",
  "lrt-avpx",
  "lrt-sw-compact",
  "lrt-sw-faint",
  "lrt-sw-hover",
  "lrt-sw-nocount",
  "lrt-mbt-always",
  "lrt-mbt-faint",
  "lrt-mbt-hover",
  "lrt-mbt-size",
  "lrt-spk-none",
  "lrt-spk-rail",
  "lrt-spk-tint",
  "lrt-spk-quiet",
  "lrt-dc-none",
  "lrt-dc-opening",
  "lrt-dc-every",
  "lrt-ind-none",
  "lrt-ind-first",
  "lrt-ind-all",
  "lrt-ink-ribbon",
  "lrt-ink-gilt",
  "lrt-ink-soft",
  "lrt-nolig",
  "lrt-measure",
  "lrt-mi-plain",
  "lrt-mi-candle",
  "lrt-mi-print",
  "lrt-mi-taped",
  "lrt-mi-inked",
  "lrt-mi-leaded",
  "lrt-mi-polaroid",
  "lrt-me-none",
  "lrt-me-parch",
  "lrt-me-torn",
  "lrt-me-ragged",
  "lrt-me-punched",
  "lrt-avc-custom",
  "lrt-avc-messages",
  "lrt-if-pcor-custom",
  "lrt-msh-none",
  "lrt-msh-soft",
  "lrt-msh-strong",
  "lrt-msh-glow",
  "lrt-mb-none",
  "lrt-mb-thin",
  "lrt-mb-accent",
  "lrt-mb-edge",
  "lrt-av-stripe",
  "lrt-av-stripe-round",
  "lrt-avf-line",
  "lrt-avf-double",
  "lrt-avf-ornate",
  "lrt-bgp-dots",
  "lrt-bgp-grid",
  "lrt-bgp-lines",
  "lrt-av-small",
  "lrt-av-letter",
  "lrt-av-none",
  "lrt-av-static",
  "lrt-av-travel",
  "lrt-av-glow",
  "lrt-pt-nostripe",
  "lrt-pt-round",
  "lrt-cs-ripple",
  "lrt-pt-art",
  "lrt-avin",
  "lrt-avout",
  "lrt-sh-circle",
  "lrt-sh-rounded",
  "lrt-sh-square",
  "lrt-sh-tall",
  "lrt-sh-angled",
  "lrt-sh-hex",
  "lrt-sh-diamond",
  "lrt-sh-shield",
  "lrt-sh-cut",
  "lrt-swl-row",
  "lrt-avover",
  "lrt-sh-arch",
  "lrt-sh-blob",
  "lrt-sh-octagon",
  "lrt-sh-pentagon",
  "lrt-sh-star",
  "lrt-sh-tilted",
  "lrt-sh-gothic",
  "lrt-avr-line",
  "lrt-avr-strong",
  "lrt-avr-ring",
  "lrt-avr-hair",
  "lrt-avr-edge",
  "lrt-avr-shadow",
  "lrt-avs",
  "lrt-stripe-bar",
  "lrt-stripe-noedge",
  "lrt-cs-echo",
  "lrt-cs-whisper",
  "lrt-cs-top",
  "lrt-cs-mark",
  "lrt-art-hide-user",
  "lrt-art-hide-mobile",
  "lrt-ripple-hide-user",
  "lrt-no-av-border",
  "lrt-justify",
  "lrt-div",
  "lrt-hide-details",
  "lrt-vn-fade",
  "lrt-ctx-custom",
  "lrt-square",
  "lrt-chat-fade",
  "lrt-no-anim",
  "lrt-no-spin",
  "lrt-compact-wi",
  "lrt-chat-glass",
  "lrt-ph-hidescroll",
  "lrt-ph-full",
  "lrt-ph-inputrow",
  "lrt-ph-inline",
  "lrt-ph-padm",
  "lrt-ph-padd",
  "lrt-qr-below",
  "lrt-hotswap-scroll",
  "lrt-ph-lite-shadow",
  "lrt-ph-lite-scene",
  "lrt-skip-off",
  "lrt-ph-slim",
  "lrt-ph-kbhide",
  "lrt-ph-scrollhide",
  "lrt-ph-dockmenu"
  // 3.23: lighter drawing on phones
];
var MES_EDGE_IDS = MES_EDGES.map(([id]) => id).filter((id) => id !== "look");
var px42 = (o, k) => num(o?.[k], 0, 200, 0);
function cornerMap(c) {
  const o = c.mesCorner;
  if (o?.mode !== "custom") return null;
  return { tl: px42(o, "tl"), tr: px42(o, "tr"), br: px42(o, "br"), bl: px42(o, "bl"), cut: !!o.cut };
}
var radii = (o) => `${px42(o, "tl")}px ${px42(o, "tr")}px ${px42(o, "br")}px ${px42(o, "bl")}px`;
function cornerVars(m) {
  const r = (k) => (m.cut ? 0 : m[k]) + "px", cut = (k) => (m.cut ? m[k] : 0) + "px";
  const radius = `${r("tl")} ${r("tr")} ${r("br")} ${r("bl")}`;
  const clip = `polygon(${cut("tl")} 0, calc(100% - ${cut("tr")}) 0, 100% ${cut("tr")}, 100% calc(100% - ${cut("br")}), calc(100% - ${cut("br")}) 100%, ${cut("bl")} 100%, 0 calc(100% - ${cut("bl")}), 0 ${cut("tl")})`;
  return `--lrt-mes-radius: ${radius}; --lrt-mes-clip: ${clip};`;
}
var mirror = (m) => ({ ...m, tl: m.tr, tr: m.tl, bl: m.br, br: m.bl });
function extraClasses(p) {
  const c = p.chat || {}, g = p.glass || {}, ph = p.phone || {};
  const on2 = /* @__PURE__ */ new Set();
  const look = p.look || "asgard";
  const ms = messageLook(p);
  const famOnOwn = isFamily("layout", pieceOf(p, "layout")) && !PORT_LOOKS.includes(look);
  if (!famOnOwn) on2.add({ chatapp: "lrt-cs-tide", log: "lrt-cs-terminal" }[ms] || "lrt-ms-" + ms);
  if (ms === "chatapp" || c.userSide === "right" || c.userSide !== "left" && FINISH_RIGHT[look]) on2.add("lrt-cl-right");
  const boxed = !famOnOwn && ["card", "bubble", "vn"].includes(ms);
  const famLayout = isFamily("layout", pieceOf(p, "layout"));
  if (famLayout) on2.add("lrt-famlay");
  const corners2 = (boxed || famLayout) && cornerMap(c);
  if (corners2) {
    on2.add("lrt-mc-on");
    if (corners2.cut && ["tl", "tr", "br", "bl"].some((k) => corners2[k] > 0)) on2.add("lrt-mc-cut");
  }
  const box = boxed || famLayout;
  if (box && MES_SHADOW_IDS.includes(c.mesShadow)) on2.add("lrt-msh-" + c.mesShadow);
  const border = !c.mesBorder || c.mesBorder === "look" ? FINISH_BORDER[look] : c.mesBorder;
  if (box && MES_BORDER_IDS.includes(border)) on2.add("lrt-mb-" + border);
  if (box && MES_SURFACE_IDS.includes(c.mesSurface)) on2.add("lrt-msf-" + c.mesSurface);
  if (box && MES_EDGE_IDS.includes(c.mesEdge)) on2.add("lrt-me-" + c.mesEdge);
  else if (box && (!c.mesEdge || c.mesEdge === "look") && partsOf(p).messages === "asgard") on2.add("lrt-me-parch");
  if (DC_IDS.includes(c.dropCap)) on2.add("lrt-dc-" + c.dropCap);
  if (IND_IDS.includes(c.indent)) on2.add("lrt-ind-" + c.indent);
  if (INK_IDS.includes(c.ink)) on2.add("lrt-ink-" + c.ink);
  if (c.ligatures === false) on2.add("lrt-nolig");
  if (num(c.measure, 0, 120, 0) >= 30) on2.add("lrt-measure");
  if (MI_IDS.includes(c.mesImg)) on2.add("lrt-mi-" + c.mesImg);
  const fc = p.iface || {};
  for (const [k, cls, l] of IF_PIECES) if (k !== "corners" && l.includes(fc[k])) on2.add(`lrt-if-${cls}-${fc[k]}`);
  const pcor = fc.corner?.mode === "custom";
  if (pcor) on2.add("lrt-if-pcor-custom");
  if (fc.popups !== "look" && (IF_PANEL_IDS.includes(fc.panels) || pcor)) on2.add("lrt-if-pop");
  if (WALL_IDS.includes(g.wall)) on2.add("lrt-wall-" + g.wall);
  if (g.ambient && g.ambient !== "look") {
    on2.add("lrt-amb-set");
    if (AMB_IDS.includes(g.ambient)) on2.add("lrt-amb-" + g.ambient);
  }
  const ic = p.icons || {};
  if (IC_SETS.includes(ic.set)) {
    on2.add("lrt-ic-on");
    on2.add("lrt-ic-" + ic.set);
    for (const [a] of ICON_AREAS) if (ic[a] === false) on2.add("lrt-ic-no-" + a);
    if (num(ic.size, 0.7, 1.6, 1) !== 1) on2.add("lrt-ic-sized");
  }
  if (SW_IDS.includes(c.swipes)) on2.add("lrt-sw-" + c.swipes);
  if (MBT_IDS.includes(c.mesButtons)) on2.add("lrt-mbt-" + c.mesButtons);
  if (num(c.mesButtonSize, 0.6, 1.6, 1) !== 1) on2.add("lrt-mbt-size");
  if (num(c.avPx, 0, 400, 0) >= 16) on2.add("lrt-avpx");
  if (SPK_IDS.includes(c.speakers)) on2.add("lrt-spk-" + c.speakers);
  const pattern = !g.pattern || g.pattern === "look" ? FINISH_PATTERN[look] : g.pattern;
  if (["dots", "grid", "lines"].includes(pattern)) on2.add("lrt-bgp-" + pattern);
  const scene = sceneOf(p);
  if (scene) on2.add("lrt-sc-" + scene).add("lrt-scene");
  for (const pc of Object.keys(PIECES)) {
    const v = pieceOf(p, pc);
    if (v && keepsClass(pc, v, p.charPieces)) on2.add(`lrt-pc-${pc}-${v}`);
  }
  if (avatarLook(p) === "portrait" && avOwnRows(p)) {
    for (const x of [...on2]) if (x.startsWith("lrt-pc-avatar-")) on2.delete(x);
  }
  const yggAv = avOwnRows(p);
  const av = yggAv ? avatarLook(p) : avatarLook(p) === "none" ? "none" : "own";
  const stripe = c.stripe === "on" || c.stripe === true;
  if (av === "portrait") {
    on2.add("lrt-cl-portrait");
    if (!stripe) on2.add("lrt-pt-nostripe");
    else if (c.stripeRound) on2.add("lrt-pt-round");
  } else if (av === "panel") {
    on2.add("lrt-cl-panel");
  } else if (av !== "own") {
    on2.add("lrt-av-small");
    if (stripe && av !== "none") on2.add("lrt-av-stripe");
    if (stripe && av !== "none" && c.stripeRound) on2.add("lrt-av-stripe-round");
  }
  if (stripe && av !== "none" && av !== "own") {
    if (c.stripeEdge === "bar") on2.add("lrt-stripe-bar");
    else if (c.stripeEdge === "none") on2.add("lrt-stripe-noedge");
  }
  if (c.avFrame === "ornate" && !["none", "letter", "own"].includes(av)) on2.add("lrt-avf-ornate");
  for (const k of avatarClasses(p, pieceOf, av)) on2.add(k);
  if (c.avPlace === "inside" && boxed && ["portrait", "panel", "picture", "letter"].includes(av) && !on2.has("lrt-cs-ripple")) on2.add("lrt-avin");
  if (["outside", "edge", "corner"].includes(c.avPlace) && famLayout && av !== "none") on2.add("lrt-avout");
  if (["edge", "corner"].includes(c.avPlace) && av !== "none") on2.add("lrt-avover");
  if (av === "portrait" && c.portraitArt) on2.add("lrt-pt-art");
  if (av === "none") on2.add("lrt-av-none");
  if (av === "letter") on2.add("lrt-av-letter");
  const famFrame = isFamily("avatar", pieceOf(p, "avatar"));
  const shape0 = c.shape === "own" && !famFrame ? "circle" : c.shape;
  if (["around", "after", "before"].includes(p.swc?.layout)) on2.add("lrt-swl-row");
  const shape2 = shape0 === "own" ? "own" : ["circle", "rounded", "square", "tall", "arch", "blob", "angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"].includes(shape0) ? shape0 : "circle";
  if (["picture", "letter"].includes(av) && shape2 !== "own") {
    on2.add("lrt-sh-" + shape2);
    if (["angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"].includes(shape2)) on2.add("lrt-sh-cut");
  }
  if (c.sticky === false && av !== "own") on2.add("lrt-av-static");
  if (c.stickyPic && ["picture", "letter"].includes(av)) on2.add("lrt-av-travel");
  const avm = c.avCorner?.mode;
  if ((av === "portrait" || ["picture", "letter"].includes(av) && ["rounded", "square", "tall"].includes(shape2)) && ["custom", "messages"].includes(avm)) on2.add(avm === "custom" ? "lrt-avc-custom" : "lrt-avc-messages");
  const art = { top: "top", echo: "echo", whisper: "whisper", watermark: "mark" }[c.art];
  if (art) on2.add("lrt-cs-" + art);
  if (art && c.artHideUser) on2.add("lrt-art-hide-user");
  if (art && c.artHideMobile) on2.add("lrt-art-hide-mobile");
  if (av === "portrait" && c.rippleHideUser) on2.add("lrt-ripple-hide-user");
  if (av !== "own" && !p.av?.border && c.avFrame !== "ornate" && !isFamily("avatar", pieceOf(p, "avatar"))) on2.add("lrt-no-av-border");
  if (["solid", "dashed", "dotted", "double"].includes(c.divLine)) on2.add("lrt-div");
  if (c.justify) on2.add("lrt-justify");
  if (c.details) on2.add("lrt-hide-details");
  if (c.thinking === "values") {
    const t = { ...THINK_DEFAULTS, ...p.think || {} };
    on2.add(t.header === "box" ? "lrt-think-box" : "lrt-think-quiet");
    on2.add("lrt-thk-on");
    if (t.show === "hidden") on2.add("lrt-think-hidden");
    if (t.marker !== "arrow") on2.add("lrt-thk-mk-" + t.marker);
    if (t.font === "mono") on2.add("lrt-thk-mono");
    if (t.caps) on2.add("lrt-thk-caps");
    if (t.italic) on2.add("lrt-thk-italic");
    if (t.soft) on2.add("lrt-thk-soft");
    if (t.tint) on2.add("lrt-thk-tint");
    if (t.line !== "solid") on2.add("lrt-thk-ln-" + t.line);
    if (Number(t.lw) >= 2) on2.add("lrt-thk-lw2");
  } else {
    const think = ["quiet", "box", "hidden", "carbon", "orbit", "terminal"].includes(c.thinking) ? c.thinking : c.thinking === "none" || isFamily("thinking", pieceOf(p, "thinking")) ? "" : "quiet";
    if (think) on2.add("lrt-think-" + think);
    if (["hidden", "carbon", "orbit", "terminal"].includes(think)) on2.add("lrt-think-quiet");
  }
  if (c.vnFade !== false) on2.add("lrt-vn-fade");
  if (c.ctxStyle && c.ctxStyle !== "look") on2.add("lrt-ctx-custom");
  if (g.square) on2.add("lrt-square");
  if (g.chatFade) on2.add("lrt-chat-fade");
  if (g.noAnim) on2.add("lrt-no-anim");
  if (g.noSpinners !== false) on2.add("lrt-no-spin");
  if (g.compactWI) on2.add("lrt-compact-wi");
  if (okColor(g.chatBg) || num(g.chatBlur, 0, 40, 0) || num(g.chatBlurMobile, 0, 40, 0)) on2.add("lrt-chat-glass");
  if (ph.hideScroll !== false) on2.add("lrt-ph-hidescroll");
  if (ph.fullPanels !== false) on2.add("lrt-ph-full");
  if (ph.inputRow) on2.add("lrt-ph-inputrow");
  if (ph.inlineMeta) on2.add("lrt-ph-inline");
  if (ph.padMobile) on2.add("lrt-ph-padm");
  if (ph.padDesktop) on2.add("lrt-ph-padd");
  if (ph.qrBelow) on2.add("lrt-qr-below");
  if (ph.hotswapScroll) on2.add("lrt-hotswap-scroll");
  if (ph.slimBars) on2.add("lrt-ph-slim");
  if (ph.kbHide) on2.add("lrt-ph-kbhide");
  if (ph.scrollHide) on2.add("lrt-ph-scrollhide");
  if (ph.dockMenu !== false) on2.add("lrt-ph-dockmenu");
  if (ph.liteShadow !== false) on2.add("lrt-ph-lite-shadow");
  if (ph.liteScene !== false) on2.add("lrt-ph-lite-scene");
  if (isPhone() && ph.liteIcons !== false) on2.add("lrt-ic-no-mes");
  return on2;
}
var cssString2 = (t) => '"' + [...String(t)].slice(0, 4).map((ch) => {
  const n = ch.codePointAt(0);
  return n < 32 || n > 126 || ch === '"' || ch === "\\" ? `\\${n.toString(16)} ` : ch;
}).join("") + '"';
function extrasCss(p) {
  const c = p.chat || {}, g = p.glass || {}, ph = p.phone || {};
  const out_c = [];
  const pw = Number(c.portraitW) > 0 ? num(c.portraitW, 60, 400, 175) : 0;
  if (["solid", "dashed", "dotted", "double"].includes(c.divLine)) {
    const ROLE4 = { line: "var(--lrt-line-strong, var(--SmartThemeBorderColor, rgb(255 255 255 / .2)))", accent: "var(--lrt-accent, #c9a14a)", warm: "var(--lrt-warm, var(--lrt-accent))", accent2: "var(--lrt-accent2, var(--lrt-accent))", text: "var(--lrt-text, #ddd)", muted: "var(--lrt-muted, #999)" };
    const base = c.divColor === "custom" ? okColor(c.divHex) || ROLE4.line : ROLE4[c.divColor] || ROLE4.line;
    const a = num(c.divAlpha, 5, 100, 100);
    const t = c.divLine === "double" ? Math.max(3, num(c.divThick, 1, 12, 3)) : num(c.divThick, 1, 12, 1);
    const len = num(c.divLen, 5, 100, 100), al = c.divAlign === "left" ? 0 : c.divAlign === "right" ? 100 - len : (100 - len) / 2;
    out_c.push(`html.lrt-on.lrt-div { --lrt-div-c: ${a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`}; --lrt-div-t: ${t}px; --lrt-div-s: ${c.divLine}; --lrt-div-w: ${len}%; --lrt-div-x: ${+al.toFixed(2)}%; }`);
    if (c.divFade) out_c.push(`html.lrt-on.lrt-div:not(#lrtx) #chat > .mes:not(.last_mes)::after { -webkit-mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent); mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent); }`);
  }
  if (pw) out_c.push(`@media (min-width: 1001px) { html.lrt-on.lrt-cl-portrait:not(#lrtx) { --vr-avatar-w: ${pw}px; } }`);
  const v = [
    `--lrt-echo-w: ${num(c.echoW, 10, 80, 30)}%;`,
    `--lrt-echo-h: ${num(c.echoH, 80, 900, 300)}px;`,
    `--lrt-echo-mw: ${num(c.echoMW, 10, 90, 35)}%;`,
    `--lrt-echo-mh: ${num(c.echoMH, 60, 700, 220)}px;`,
    `--lrt-whisper-w: ${num(c.whisperW, 15, 100, 50)}%;`,
    `--lrt-whisper-y: ${{ top: "0%", center: "35%", bottom: "100%" }[c.whisperAlign] || "35%"};`,
    `--lrt-ripple-w: ${num(c.rippleW, 60, 400, 160)}px;`,
    `--lrt-ripple-mw: ${num(c.rippleMW, 40, 200, 90)}px;`,
    `--lrt-av-r: ${num(c.avRadius, 0, 40, 12)}px;`,
    `--lrt-banner-h: ${num(c.bannerH, 40, 320, 120)}px;`,
    `--lrt-banner-y: ${{ top: "15%", center: "40%", bottom: "100%" }[c.bannerAlign] || "15%"};`,
    `--lrt-mark-a: ${num(c.markOpacity, 4, 60, 14) / 100};`,
    `--lrt-vn-h: ${num(c.vnHeight, 20, 90, 40)}dvh;`,
    `--lrt-letter: ${num(c.letter, -0.05, 0.3, 0)}em;`,
    `--lrt-para-top: ${num(c.paraTop, 0, 3, 0.4)}em;`,
    `--lrt-para-bottom: ${num(c.paraBottom, 0, 3, 0.7)}em;`,
    `--lrt-meta-dur: ${num(c.detailsDur, 0, 3, 0.4)}s;`,
    `--lrt-bg-blur: ${num(g.bgBlur, 0, 40, 0)}px;`,
    `--lrt-bg-opacity: ${num(g.bgOpacity, 0, 100, 100) / 100};`,
    `--lrt-chat-blur: ${num(g.chatBlur, 0, 40, 0)}px;`,
    `--lrt-chat-blur-m: ${num(g.chatBlurMobile, 0, 40, 0)}px;`,
    `--lrt-qr-rows: ${num(ph.qrRows, 1, 3, 2)};`,
    `--lrt-measure: ${num(c.measure, 0, 120, 0)}ch;`,
    `--lrt-mbt-scale: ${num(c.mesButtonSize, 0.6, 1.6, 1)};`,
    `--lrt-avpx-d: ${num(c.avPx, 0, 400, 0)};`,
    `--lrt-avpx-p: ${num(c.avPxPhone, 0, 400, 0) >= 16 ? num(c.avPxPhone, 0, 400, 0) : Math.min(num(c.avPx, 0, 400, 0), 96)};`,
    `--lrt-ic-scale: ${num(p.icons?.size, 0.7, 1.6, 1)};`,
    `--lrt-wall-s: ${num(g.wallStrength, 0, 100, 60) / 100};`,
    `--lrt-amb-s: ${num(g.ambientStrength, 0, 100, 100) / 100};`
  ];
  if (c.avCorner?.mode === "custom") v.push(`--lrt-avc-r: ${radii(c.avCorner)};`);
  if (p.iface?.corner?.mode === "custom") v.push(`--lrt-pcor-r: ${radii(p.iface.corner)};`);
  const cm = cornerMap(c);
  if (cm) {
    out_c.push(`:root:root { ${cornerVars(cm)} }`);
    const right = c.userSide === "right" || c.userSide !== "left" && FINISH_RIGHT[p.look || "asgard"];
    if (right && c.cornerMirror !== false) out_c.push(`html.lrt-on #chat .mes[is_user="true"] { ${cornerVars(mirror(cm))} }`);
  }
  const glow = okColor(c.avGlowColor), lc2 = okColor(c.letterColor), lb = okColor(c.letterBg);
  if (glow) v.push(`--lrt-av-glow: ${glow};`);
  if (lc2) v.push(`--lrt-letter-fg: ${lc2};`);
  if (lb) v.push(`--lrt-letter-bg: ${lb};`);
  const chatBg = okColor(g.chatBg);
  v.push(`--lrt-chat-bg: ${chatBg || "transparent"};`);
  const out = [`:root:root { ${v.join(" ")} }`, ...out_c];
  {
    const yggAv = avOwnRows(p);
    const av = yggAv ? avatarLook(p) : avatarLook(p) === "none" ? "none" : "own";
    const css2 = avatarCss(p, pieceOf, av);
    if (css2) out.push(css2);
  }
  {
    const ms = messageLook(p);
    const fam2 = isFamily("layout", pieceOf(p, "layout"));
    const famOnOwn = fam2 && !PORT_LOOKS.includes(p.look);
    const boxed = !famOnOwn && ["card", "bubble", "vn"].includes(ms);
    const css2 = boxCss(p, { box: boxed || fam2, fam: fam2 });
    if (css2) out.push(css2);
  }
  if (p.chat?.thinking === "values") {
    const t = { ...THINK_DEFAULTS, ...p.think || {} }, v2 = [`--lrt-think-size: ${num(t.size, 0.6, 1.4, 0.9)}em`];
    const hex3 = okColor(t.hex);
    if (t.color === "accent") v2.push("--lrt-think-ink: color-mix(in srgb, var(--lrt-accent) 35%, var(--lrt-text, #888))", "--lrt-think-hi: color-mix(in srgb, var(--lrt-accent) 60%, var(--lrt-text, #888))");
    if (t.color === "carbon") v2.push("--lrt-think-ink: color-mix(in srgb, #4a5aa8 70%, var(--lrt-text, #888))", "--lrt-think-line: color-mix(in srgb, #4a5aa8 45%, transparent)", "--lrt-think-hi: color-mix(in srgb, #5d6fd0 80%, var(--lrt-text, #888))");
    if (t.color === "custom" && hex3) v2.push(`--lrt-think-ink: ${hex3}`, `--lrt-think-line: color-mix(in srgb, ${hex3} 45%, transparent)`, `--lrt-think-hi: ${hex3}`);
    out.push(`html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) { ${v2.join("; ")}; }`);
  }
  if (isFamily("thinking", pieceOf(p, "thinking")) && p.chat?.thinking !== "values") {
    const t = { ...THINK_DEFAULTS, ...p.think || {} }, d = [];
    if (Number(t.dSize)) d.push(`font-size: calc(${num(t.dSize, 0.6, 1.4, 0.9)}em * var(--lrt-text-k, 1)) !important;`);
    if (t.dFont === "message") d.push("font-family: var(--lrt-font-chat, inherit) !important;");
    if (t.dFont === "mono") d.push("font-family: var(--lrt-font-mono, 'Courier Prime', 'Courier New', monospace) !important;");
    if (t.dItalic === "on" || t.dItalic === "off") d.push(`font-style: ${t.dItalic === "on" ? "italic" : "normal"} !important;`);
    const hex3 = okColor(t.dHex);
    if (hex3) d.push(`color: ${hex3} !important;`);
    if (d.length) out.push(`html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes .mes_reasoning { ${d.join(" ")} }`);
  }
  {
    const css2 = compCss(p);
    if (css2) out.push(css2);
  }
  {
    const css2 = panCss(p);
    if (css2) out.push(css2);
  }
  {
    const css2 = barCss(p);
    if (css2) out.push(css2);
  }
  {
    const css2 = ctlRowsCss(p);
    if (css2) out.push(css2);
  }
  {
    const css2 = swcCss(p);
    if (css2) out.push(css2);
  }
  {
    const css2 = avImageCss(p);
    if (css2) out.push(css2);
  }
  {
    const css2 = onboxCss(p);
    if (css2) out.push(css2);
  }
  out.push(`@media (max-width: 1000px) { :root:root { --lrt-banner-h: ${Math.min(num(c.bannerH, 40, 320, 120), 90)}px; } }`);
  const un = num(c.userNameSize, 0, 3, 0);
  if (un) out.push(`html.lrt-on #chat .mes[is_user="true"] .ch_name .name_text { font-size: ${un}em !important; }`);
  if (c.ctxStyle && c.ctxStyle !== "look") {
    const col = okColor(c.ctxColor) || "var(--lrt-accent, var(--SmartThemeQuoteColor))";
    const t = num(c.ctxThick, 1, 8, 2);
    out.push(c.ctxStyle === "none" ? "html.lrt-on #chat .mes.lastInContext { border-top: 0 !important; }" : `html.lrt-on #chat .mes.lastInContext { border-top: ${c.ctxStyle === "double" ? Math.max(3, t) : t}px ${c.ctxStyle} ${col} !important; }`);
  }
  if (String(c.favSymbol || "").trim()) {
    out.push(`html.lrt-on :is(.character_select, .group_select).is_fav :is(.ch_name, .group_name)::before { content: ${cssString2(String(c.favSymbol).trim())} " "; color: var(--lrt-accent, var(--golden)); ${c.favPulse !== false ? "display: inline-block; animation: lrt-fav-pulse 2.4s ease-in-out infinite;" : ""} }`);
    out.push(`html.lrt-on.lrt-drawer-cards #rm_print_characters_block { --lrt-fav-mark: ${cssString2(String(c.favSymbol).trim())}; }`);
    if (c.favPulse !== false) out.push("html.lrt-on.lrt-drawer-cards #rm_print_characters_block > .entity_block.is_fav::after { animation: lrt-fav-pulse 2.4s ease-in-out infinite; }");
    out.push(`html.lrt-on.lrt-drawer-cards #rm_print_characters_block .ch_name::before { content: none; }`);
  }
  return out.join("\n");
}

// src/features/menubutton.js
var btn2 = null;
var list = null;
var on = () => document.documentElement.classList.contains("lrt-on") && document.documentElement.classList.contains("lrt-menu-button");
var drawers2 = () => [...document.querySelectorAll("#top-settings-holder > .drawer")].filter((d) => d.id !== "lrt-quick" && d.querySelector(".drawer-toggle") && getComputedStyle(d).display !== "none");
function labelOf(drawer) {
  const el2 = drawer.querySelector(".drawer-toggle [title], .drawer-toggle[title]");
  return el2?.getAttribute("title") || drawer.id.replace(/-button$|Holder$/, "").replace(/[-_]/g, " ");
}
function iconOf3(drawer) {
  const icon = drawer.querySelector(".drawer-icon");
  return icon ? [...icon.classList].filter((c) => /^fa-/.test(c)).join(" ") : "fa-solid fa-circle";
}
function ensure() {
  if (btn2) return;
  btn2 = document.createElement("button");
  btn2.type = "button";
  btn2.id = "lrt-mbtn";
  btn2.title = "Menu";
  btn2.setAttribute("aria-label", "Menu");
  btn2.setAttribute("aria-haspopup", "menu");
  btn2.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  btn2.addEventListener("click", (e) => {
    e.stopPropagation();
    list.hidden ? open() : close();
  });
  list = document.createElement("div");
  list.id = "lrt-mlist";
  list.className = "lrt-ui";
  list.hidden = true;
  list.setAttribute("role", "menu");
  for (const ev of ["mousedown", "touchstart"]) list.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  list.addEventListener("click", (e) => {
    const item = e.target.closest(".lrt-mlist-item");
    if (!item) return;
    e.stopPropagation();
    close();
    if (item.dataset.drawer === "yggdrasil") {
      toggleYggdrasil();
      return;
    }
    if (item.dataset.sc) {
      runShortcut(Number(item.dataset.sc), store().ui?.shortcuts);
      return;
    }
    const d = document.getElementById(item.dataset.drawer);
    const open2 = d?.querySelector(".drawer-content.openDrawer");
    if (!open2) setTimeout(() => d?.querySelector(".drawer-toggle")?.click(), 0);
  });
  document.body.append(btn2, list);
  document.addEventListener("click", (e) => {
    if (!list.hidden && !list.contains(e.target) && e.target !== btn2) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !list.hidden) {
      e.stopPropagation();
      close();
      btn2.focus();
    }
  }, true);
}
function render() {
  const rows = drawers2().map((d) => {
    const isOpen = !!d.querySelector(".drawer-content.openDrawer");
    return `<button type="button" class="lrt-mlist-item${isOpen ? " is-open" : ""}" role="menuitem" data-drawer="${d.id}">
            <i class="${iconOf3(d)}" aria-hidden="true"></i><span>${labelOf(d).replace(/[<>&"]/g, "")}</span></button>`;
  });
  (store().ui?.shortcuts || []).forEach((sc, i) => {
    if (sc.kind === "ygg") return;
    const name = (sc.kind === "settings" ? `${sc.label} settings` : sc.label).replace(/[<>&"]/g, "");
    rows.push(`<button type="button" class="lrt-mlist-item lrt-mlist-sc" role="menuitem" data-sc="${i}">${iconHtml(sc.set, sc.name, sc.fa || "puzzle-piece").replace("drawer-icon", "lrt-mlist-ic")}<span>${name}</span></button>`);
  });
  rows.push('<button type="button" class="lrt-mlist-item" role="menuitem" data-drawer="yggdrasil"><i class="fa-solid fa-tree" aria-hidden="true"></i><span>Yggdrasil</span></button>');
  list.innerHTML = `<div class="lrt-mlist-head"><span>Menu</span><button type="button" class="lrt-mlist-close" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button></div><div class="lrt-mlist-rows">${rows.join("")}</div>`;
  list.querySelector(".lrt-mlist-close").addEventListener("click", (e) => {
    e.stopPropagation();
    close();
  });
}
function open() {
  const panel2 = document.querySelector("#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen)");
  if (panel2) panel2.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
  render();
  list.hidden = false;
  btn2.setAttribute("aria-expanded", "true");
  list.querySelector(".lrt-mlist-item")?.focus({ preventScroll: true });
}
function close() {
  if (!list || list.hidden) return;
  list.hidden = true;
  btn2.setAttribute("aria-expanded", "false");
}
function updateMenuButton() {
  ensure();
  btn2.hidden = !on();
  if (!on()) close();
  dock();
}
var phone = window.matchMedia("(max-width: 1000px)");
var docked = false;
var dockWatch = null;
function dock() {
  const bar2 = document.getElementById("extensionTopBar");
  const want = on() && phone.matches && !!bar2 && document.documentElement.classList.contains("lrt-ph-dockmenu");
  if (want && btn2.parentElement !== bar2) bar2.prepend(btn2);
  if (!want && btn2.parentElement !== document.body) document.body.append(btn2);
  docked = want;
  document.documentElement.classList.toggle("lrt-mbtn-docked", want);
  if (!dockWatch) {
    dockWatch = true;
    phone.addEventListener?.("change", dock);
    let n = 0;
    const t = setInterval(() => {
      if (document.getElementById("extensionTopBar") || ++n > 20) {
        clearInterval(t);
        dock();
      }
    }, 500);
  }
}

// src/features/phonebars.js
var phone2 = window.matchMedia("(max-width: 1000px)");
var root = document.documentElement;
var BARS = ["#extensionConnectionProfiles", "#extensionTopBar", "#tks-banner"];
var STEP = 40;
var QUIET = 350;
var kb = false;
var kbEdit = false;
var away = false;
var last = 0;
var handle = null;
var started = false;
var touched = 0;
var quietUntil = 0;
var ro = null;
var mo = null;
var measureQueued = false;
var watched = /* @__PURE__ */ new Set();
var has = (c) => root.classList.contains(c);
var floating = () => phone2.matches && (has("lrt-ph-kbhide") || has("lrt-ph-scrollhide"));
var panelOpen = () => !!document.querySelector("#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen), #lrt-mlist:not([hidden])");
var typingIn = (el2) => el2 && el2.matches?.('textarea, input:not([type]), input[type="text"], input[type="search"], [contenteditable="true"]') && !!el2.closest("#sheld") && !el2.closest("#extensionTopBar");
function measure2() {
  measureQueued = false;
  const sheld = document.getElementById("sheld");
  if (!sheld || !has("lrt-bars-float")) return;
  let y = 0;
  for (const el2 of sheld.children) {
    if (!BARS.some((s) => el2.matches(s))) continue;
    if (ro && !watched.has(el2)) {
      ro.observe(el2);
      watched.add(el2);
    }
    const cs = getComputedStyle(el2), z = parseFloat(cs.zoom) || 1;
    el2.style.setProperty("--lrt-fb-o", y + "px");
    el2.style.setProperty("--lrt-fb-z", String(z));
    if (cs.display !== "none") y += el2.getBoundingClientRect().height;
  }
  const tb = document.getElementById("top-bar");
  if (tb) {
    unsolid();
    const m = getComputedStyle(tb).backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
    const a = m ? m[4] === void 0 ? 1 : +m[4] : 1;
    if (m && a >= 0.85 && a < 1) {
      tb.style.setProperty("background-color", `rgb(${m[1]}, ${m[2]}, ${m[3]})`, "important");
      tb.dataset.lrtFbSolid = "1";
    }
  }
  const h = Math.round(y) + "px";
  if (root.style.getPropertyValue("--lrt-fb-h") !== h) {
    const chat = document.getElementById("chat");
    const nearEnd = chat && chat.scrollHeight - chat.scrollTop - chat.clientHeight < 40;
    const before = chat?.scrollTop;
    const old = parseFloat(root.style.getPropertyValue("--lrt-fb-h")) || 0;
    root.style.setProperty("--lrt-fb-h", h);
    if (chat && !nearEnd && before > 0) chat.scrollTop = before + (Math.round(y) - old);
  }
}
function unsolid() {
  const tb = document.getElementById("top-bar");
  if (tb?.dataset.lrtFbSolid) {
    tb.style.removeProperty("background-color");
    delete tb.dataset.lrtFbSolid;
  }
}
var queueMeasure = () => {
  if (!measureQueued) {
    measureQueued = true;
    requestAnimationFrame(measure2);
  }
};
function watchBars() {
  if (ro) return;
  ro = new ResizeObserver(queueMeasure);
  mo = new MutationObserver(queueMeasure);
  const sheld = document.getElementById("sheld");
  if (sheld) mo.observe(sheld, { childList: true });
}
function paint2() {
  const float = floating();
  root.classList.toggle("lrt-bars-float", float);
  if (float) {
    watchBars();
    queueMeasure();
  } else unsolid();
  const hideKb = has("lrt-ph-kbhide") && kb;
  const hideAway = has("lrt-ph-scrollhide") && away && !hideKb;
  const on2 = phone2.matches && (hideKb || hideAway) && !panelOpen();
  if (on2 !== has("lrt-bars-hide")) quietUntil = Date.now() + QUIET;
  root.classList.toggle("lrt-bars-hide", on2);
  root.classList.toggle("lrt-bars-away", on2 && hideAway);
  root.classList.toggle("lrt-kb-edit", phone2.matches && hideKb && kbEdit);
}
function onFocus() {
  const el2 = document.activeElement;
  kb = typingIn(el2);
  kbEdit = kb && !!el2.closest("#chat");
  const mes = kbEdit ? el2.closest(".mes") : null;
  for (const m of document.querySelectorAll("#chat .mes.lrt-editing")) if (m !== mes) m.classList.remove("lrt-editing");
  const chat = document.getElementById("chat");
  const anchor2 = mes || document.querySelector("#chat .mes.lrt-editing");
  const before = anchor2?.getBoundingClientRect().top;
  mes?.classList.add("lrt-editing");
  const wasEdit = has("lrt-kb-edit");
  paint2();
  if (chat && anchor2 && wasEdit !== has("lrt-kb-edit") && anchor2.isConnected) {
    chat.scrollTop += anchor2.getBoundingClientRect().top - before;
    last = chat.scrollTop;
  }
}
function onScroll(e) {
  const chat = e.target;
  if (chat?.id !== "chat" || !has("lrt-ph-scrollhide") || !phone2.matches) return;
  const top = chat.scrollTop, d = top - last;
  if (Date.now() - touched > 900 || Date.now() < quietUntil || Math.abs(d) > chat.clientHeight * 1.5) {
    last = top;
    return;
  }
  const nearEnd = chat.scrollHeight - top - chat.clientHeight < 40;
  if (nearEnd || d > STEP) {
    if (away) {
      away = false;
      paint2();
    }
  } else if (d < -STEP) {
    if (!away) {
      away = true;
      paint2();
    }
  }
  if (Math.abs(d) > STEP || nearEnd) last = top;
}
function ensureHandle() {
  if (handle) return;
  handle = document.createElement("button");
  handle.type = "button";
  handle.id = "lrt-bars-tab";
  handle.title = "Show the bars";
  handle.setAttribute("aria-label", "Show the bars");
  handle.innerHTML = '<i class="fa-solid fa-chevron-down" aria-hidden="true"></i>';
  handle.addEventListener("click", (e) => {
    e.stopPropagation();
    away = false;
    paint2();
  });
  document.body.append(handle);
}
function updatePhoneBars() {
  if (!started) {
    started = true;
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", () => setTimeout(onFocus, 60));
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    for (const ev of ["touchstart", "touchmove", "wheel"]) document.addEventListener(ev, (e) => {
      if (e.target.closest?.("#chat")) touched = Date.now();
    }, { capture: true, passive: true });
    phone2.addEventListener?.("change", paint2);
    document.addEventListener("click", () => setTimeout(paint2, 0), true);
  }
  ensureHandle();
  if (!has("lrt-ph-scrollhide")) away = false;
  paint2();
}

// src/features/meta.js
import { timestampToMoment } from "../../../../../utils.js";
var PLACES = ["avatar", "name", "under", "footer", "fade"];
var LABEL = { num: "Message", time: "Sent", gen: "Reply took", tok: "Tokens" };
var ICON = { num: "fa-hashtag", time: "fa-clock", gen: "fa-stopwatch", tok: "fa-coins" };
var esc2 = (s) => String(s ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
var cfg2 = null;
var sig = "";
var watcher = null;
var relTimer = 0;
function placeNow() {
  if (cfg2?.place !== "fade") return cfg2?.place;
  const h = document.documentElement.classList;
  return h.contains("lrt-pcd") && h.contains("lrt-pcd-flat") ? "flat" : "fade";
}
var NUM = { hash: (n) => `#${n}`, plain: (n) => `${n}`, no: (n) => `No. ${n}`, word: (n) => `Message ${n}` };
var TOK = { t: (n) => `${n}t`, tk: (n) => `${n} tk`, word: (n) => `${n} token${n === 1 ? "" : "s"}` };
function timeText(m, mes, fmt2) {
  if (fmt2 === "st" || !m?.send_date) return { text: mes.querySelector(".timestamp")?.textContent?.trim() || "", rel: false };
  const mo3 = timestampToMoment(m.send_date);
  if (!mo3?.isValid?.()) return { text: mes.querySelector(".timestamp")?.textContent?.trim() || "", rel: false };
  if (fmt2 === "time") return { text: mo3.format("LT"), rel: false };
  if (fmt2 === "short") return { text: mo3.format("MMM D, LT"), rel: false };
  return { text: mo3.fromNow(), rel: true };
}
function genText(m, mes) {
  const a = m?.gen_started && Date.parse(m.gen_started), b = m?.gen_finished && Date.parse(m.gen_finished);
  if (a && b && b >= a) return `${((b - a) / 1e3).toFixed(1)}s`;
  return mes.querySelector(".mes_timer")?.textContent?.trim() || "";
}
function tokCount(m, mes) {
  const n = Number(m?.extra?.token_count);
  if (Number.isFinite(n) && n > 0) return n;
  const t = parseInt(mes.querySelector(".tokenCounterDisplay")?.textContent || "", 10);
  return Number.isFinite(t) && t > 0 ? t : 0;
}
function stripHtml(mes) {
  const id = Number(mes.getAttribute("mesid"));
  const m = ctx().chat?.[id];
  const c = cfg2, parts = [];
  const add2 = (k, text3, title, extra = "") => {
    if (text3) parts.push(`<span class="lrt-md-i lrt-md-${k}" title="${esc2(title)}"${extra}><i class="fa-solid ${ICON[k]}" aria-hidden="true"></i><span class="lrt-md-l">${LABEL[k]}</span><span class="lrt-md-v">${esc2(text3)}</span></span>`);
  };
  if (c.num && Number.isFinite(id)) add2("num", (NUM[c.numFmt] || NUM.hash)(id), "Message number");
  if (c.time) {
    const t = timeText(m, mes, c.timeFmt);
    add2("time", t.text, m?.send_date ? String(timestampToMoment(m.send_date)?.format?.("LLLL") || "") : "Sent", t.rel ? ' data-rel="1"' : "");
  }
  if (c.gen && !m?.is_user) add2("gen", genText(m, mes), mes.querySelector(".mes_timer")?.title || "How long the reply took");
  if (c.tok) {
    const n = tokCount(m, mes);
    if (n) add2("tok", (TOK[c.tokFmt] || TOK.t)(n), "Tokens");
  }
  return parts.join("");
}
function paint3(mes) {
  if (!cfg2 || !mes || mes.getAttribute("is_system") === "true") return;
  let el2 = mes.querySelector(":scope .lrt-md");
  let place2 = placeNow();
  const hc = document.documentElement.classList;
  if (hc.contains("lrt-pnl") && ["avatar", "fade"].includes(place2)) place2 = mes.getAttribute("is_user") === "true" && hc.contains("lrt-pnl-us") ? "name" : "fade";
  const host = place2 === "avatar" ? mes.querySelector(".mesAvatarWrapper") : place2 === "fade" ? mes.querySelector(".mesAvatarWrapper .lrt-pcd-foot") || mes.querySelector(".mesAvatarWrapper") : place2 === "name" ? mes.querySelector(".ch_name .alignItemsBaseline") || mes.querySelector(".ch_name") : place2 === "flat" ? mes.querySelector(".ch_name > .flex1") || mes.querySelector(".ch_name") : mes.querySelector(".mes_block");
  if (!host) return;
  if (!el2) {
    el2 = document.createElement("div");
    el2.className = "lrt-md";
    el2.setAttribute("aria-label", "Message details");
  }
  if (el2.parentElement !== host || place2 === "under" && el2.previousElementSibling !== mes.querySelector(".mes_block > .ch_name")) {
    if (place2 === "under") {
      const name = mes.querySelector(".mes_block > .ch_name");
      name ? name.after(el2) : host.prepend(el2);
    } else if (place2 === "footer") {
      const after = mes.querySelector(".mes_block > .mes_text");
      after ? after.after(el2) : host.append(el2);
    } else host.append(el2);
  }
  const html = stripHtml(mes);
  if (el2.innerHTML !== html) el2.innerHTML = html;
  el2.hidden = !html;
  watch(mes);
}
function watch(mes) {
  if (!watcher) watcher = new MutationObserver((recs) => {
    const seen = /* @__PURE__ */ new Set();
    for (const r of recs) {
      const m = r.target.parentElement?.closest?.(".mes") || r.target.closest?.(".mes");
      if (m && !seen.has(m)) {
        seen.add(m);
        paint3(m);
      }
    }
  });
  if (mes.dataset.lrtMdWatched) return;
  mes.dataset.lrtMdWatched = "1";
  for (const sel of [".mesIDDisplay", ".mes_timer", ".tokenCounterDisplay", ".timestamp"]) {
    const n = mes.querySelector(sel);
    if (n) watcher.observe(n, { childList: true, characterData: true, subtree: true });
  }
}
function paintMeta(mes) {
  if (cfg2) paint3(mes);
}
function paintAll() {
  if (!cfg2) return;
  document.querySelectorAll("#chat > .mes").forEach(paint3);
}
function clearAll() {
  document.querySelectorAll("#chat .lrt-md").forEach((el2) => el2.remove());
  document.querySelectorAll("#chat .mes[data-lrt-md-watched]").forEach((m) => delete m.dataset.lrtMdWatched);
  watcher?.disconnect();
}
var ROOT_CLASSES = () => [...document.documentElement.classList].filter((c) => c.startsWith("lrt-md-"));
function updateMeta(p) {
  let m = p?.meta;
  const h = document.documentElement.classList;
  if (m && h.contains("lrt-av-none") && !h.contains("lrt-pcd") && ["look", "avatar", "fade"].includes(m.place || "look")) m = { ...m, place: "name" };
  else if (m && h.contains("lrt-pnl") && (m.place || "look") === "look") m = { ...m, place: "fade" };
  const on2 = !!m && PLACES.includes(m.place);
  const root2 = document.documentElement;
  const pick2 = (v, list2, d) => list2.includes(v) ? v : d;
  const arr = pick2(m?.arrange, ["auto", "inline", "stack", "list"], "auto");
  const stacked = arr === "stack" || arr === "auto" && ["avatar", "fade"].includes(m?.place);
  const want = on2 ? [
    "lrt-md-on",
    `lrt-md-at-${m.place}`,
    arr === "list" ? "lrt-md-list" : stacked ? "lrt-md-stack" : "lrt-md-row",
    `lrt-md-sh-${pick2(m.shape, ["plain", "pill", "box", "bar", "group"], "plain")}`,
    `lrt-md-sep-${pick2(m.sep, ["dot", "bar", "slash", "none"], "dot")}`,
    m.icons ? "lrt-md-icons" : "",
    m.time ? "lrt-md-has-time" : "",
    ["footer", "under"].includes(m.place) ? `lrt-md-align-${pick2(m.align, ["left", "right", "speaker"], "right")}` : ""
  ].filter(Boolean) : [];
  for (const c of ROOT_CLASSES()) if (!want.includes(c)) root2.classList.remove(c);
  for (const c of want) root2.classList.add(c);
  if (on2) {
    root2.style.setProperty("--lrt-md-size", `${Number(m.size) || 0.8}em`);
    root2.style.setProperty("--lrt-md-font", { chat: "var(--lrt-font-chat, inherit)", head: "var(--lrt-font-head, inherit)", mono: "var(--lrt-font-mono, ui-monospace, Menlo, Consolas, monospace)" }[m.font] || "var(--lrt-font-ui, inherit)");
    if (m.color) root2.style.setProperty("--lrt-md-color", m.color);
    else root2.style.removeProperty("--lrt-md-color");
    root2.style.setProperty("--lrt-md-c", m.color ? "var(--lrt-md-color)" : "var(--lrt-muted, var(--SmartThemeEmColor, #999))");
    const ok = (c) => /^#[0-9a-f]{3,8}$|^(rgb|hsl)a?\([^;{}]*\)$/i.test(String(c || "").trim()) ? String(c).trim() : "";
    const fill = { tint: "color-mix(in srgb, var(--lrt-md-c) 14%, transparent)", surface: "var(--lrt-surface-2)", custom: ok(m.fillHex) }[m.fill] || "transparent";
    const line = { line: "color-mix(in srgb, var(--lrt-md-c) 40%, transparent)", accent: "var(--lrt-accent)", custom: ok(m.borderHex) }[m.border] || "";
    root2.style.setProperty("--lrt-md-fill", fill);
    if (line) root2.style.setProperty("--lrt-md-line", `1px solid ${line}`);
    else root2.style.removeProperty("--lrt-md-line");
    root2.style.setProperty("--lrt-md-pad", `${Math.max(0, Math.min(16, Number(m.pad) || 0))}px`);
  } else for (const v of ["--lrt-md-size", "--lrt-md-font", "--lrt-md-color", "--lrt-md-c", "--lrt-md-fill", "--lrt-md-line", "--lrt-md-pad"]) root2.style.removeProperty(v);
  const next = on2 ? JSON.stringify(m) : "";
  if (next === sig) return;
  sig = next;
  cfg2 = on2 ? { ...m } : null;
  clearAll();
  if (on2) {
    ensureCss();
    paintAll();
  }
  clearInterval(relTimer);
  if (on2 && m.time && m.timeFmt === "relative") relTimer = setInterval(() => document.querySelectorAll("#chat .lrt-md [data-rel]").forEach((el2) => paint3(el2.closest(".mes"))), 6e4);
}
var cssDone = false;
function ensureCss() {
  if (cssDone || document.getElementById("lrt-css-meta")) {
    cssDone = true;
    return;
  }
  const l = document.createElement("link");
  l.id = "lrt-css-meta";
  l.rel = "stylesheet";
  l.href = assetUrl("css/meta.css");
  document.head.append(l);
  cssDone = true;
}
function initMeta() {
  const c = ctx(), ev = c.eventTypes;
  const one = (id) => {
    const mes = document.querySelector(`#chat > .mes[mesid="${id}"]`);
    if (mes) paint3(mes);
  };
  for (const name of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_UPDATED", "MESSAGE_SWIPED", "MESSAGE_EDITED"]) {
    if (ev[name]) c.eventSource.on(ev[name], (id) => queueMicrotask(() => Number.isFinite(Number(id)) ? one(id) : paintAll()));
  }
  for (const name of ["CHAT_CHANGED", "MORE_MESSAGES_LOADED", "MESSAGE_DELETED", "GENERATION_ENDED"]) {
    if (ev[name]) c.eventSource.on(ev[name], () => setTimeout(paintAll, 0));
  }
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver((recs) => {
    if (!cfg2) return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) paint3(n);
  }).observe(chat, { childList: true });
}

// src/features/swcount.js
var fmt = "own";
var watcher2 = null;
var RE = /(\d+|\?)\s*[​]?\s*(?:\/|of)\s*[​]?\s*(\d+|\?)/;
var FORMAT = {
  slash: (a, b) => `${a}​/​${b}`,
  spaced: (a, b) => `${a} / ${b}`,
  of: (a, b) => `${a} of ${b}`,
  current: (a) => `${a}`,
  word: (a, b) => `Reply ${a} of ${b}`
};
function fix(el2) {
  if (!el2) return;
  const raw = el2.dataset.lrtSwRaw && el2.textContent === el2.dataset.lrtSwOut ? el2.dataset.lrtSwRaw : el2.textContent;
  if (fmt === "own" || !FORMAT[fmt]) {
    if (el2.dataset.lrtSwRaw && el2.textContent === el2.dataset.lrtSwOut) el2.textContent = el2.dataset.lrtSwRaw;
    delete el2.dataset.lrtSwRaw;
    delete el2.dataset.lrtSwOut;
    return;
  }
  const m = RE.exec(raw);
  if (!m) return;
  const out = FORMAT[fmt](m[1], m[2]);
  el2.dataset.lrtSwRaw = `${m[1]}​/​${m[2]}`;
  el2.dataset.lrtSwOut = out;
  if (el2.textContent !== out) el2.textContent = out;
  if (fmt === "current") el2.title ||= `${m[1]} of ${m[2]}`;
}
function watch2(el2) {
  if (!watcher2) watcher2 = new MutationObserver((recs) => {
    const seen = /* @__PURE__ */ new Set();
    for (const r of recs) {
      const el22 = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      const c = el22?.closest?.(".swipes-counter");
      if (c && !seen.has(c)) {
        seen.add(c);
        fix(c);
      }
    }
  });
  if (el2.dataset.lrtSwWatched) return;
  el2.dataset.lrtSwWatched = "1";
  watcher2.observe(el2, { childList: true, characterData: true, subtree: true });
}
function all() {
  document.querySelectorAll("#chat .mes .swipes-counter").forEach((el2) => {
    if (fmt !== "own") watch2(el2);
    fix(el2);
  });
}
function updateSwipeCount(p) {
  const next = p?.swc?.format || "own";
  if (next === fmt) return;
  fmt = next;
  all();
}
function initSwipeCount() {
  const c = ctx(), ev = c.eventTypes;
  for (const name of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_SWIPED", "MESSAGE_UPDATED", "CHAT_CHANGED", "MORE_MESSAGES_LOADED", "MESSAGE_DELETED", "GENERATION_ENDED"]) {
    if (ev[name]) c.eventSource.on(ev[name], () => {
      if (fmt !== "own") setTimeout(all, 0);
    });
  }
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver((recs) => {
    if (fmt === "own") return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) {
      const el2 = n.querySelector(".swipes-counter");
      if (el2) {
        watch2(el2);
        fix(el2);
      }
    }
  }).observe(chat, { childList: true });
}

// src/features/swipes.js
var PARTS = [".swipe_left", ".swipeRightBlock"];
var rowLayout = () => document.documentElement.classList.contains("lrt-swl-row");
function tuck(mes) {
  if (!(mes instanceof HTMLElement) || !mes.classList.contains("mes")) return;
  const block = mes.querySelector(":scope > .mes_block");
  if (!block) return;
  for (const sel of PARTS) {
    const el2 = mes.querySelector(`:scope > ${sel}`);
    if (el2) block.appendChild(el2);
  }
  const left = mes.querySelector(".swipe_left"), right = block.querySelector(":scope > .swipeRightBlock");
  if (!left || !right) return;
  if (rowLayout()) {
    if (left.parentElement !== right) right.prepend(left);
  } else if (left.parentElement !== block) block.insertBefore(left, right);
}
function placeSwipes() {
  document.querySelectorAll("#chat > .mes").forEach(tuck);
}
function tuckAllSwipes() {
  document.querySelectorAll("#chat > .mes").forEach(tuck);
}
function watchSwipes() {
  const chat = document.getElementById("chat");
  if (!chat) return;
  tuckAllSwipes();
  new MutationObserver((list2) => {
    for (const m of list2) m.addedNodes.forEach(tuck);
  }).observe(chat, { childList: true });
}

// src/features/boxdeco.js
var orn = false;
var tab = false;
var later = 0;
var later2 = 0;
var shape = null;
var NS = "http://www.w3.org/2000/svg";
var sizes = new ResizeObserver((list2) => {
  for (const e of list2) drawShape(e.target);
});
function outline(kind, x0, y0, x1, y1, D, H) {
  const cy = (y0 + y1) / 2, k = (y1 - y0) / H;
  if (kind === "banner") {
    const d = D * k;
    return `M${x0 + d} ${y0}H${x1 - d}L${x1} ${cy}L${x1 - d} ${y1}H${x0 + d}L${x0} ${cy}Z`;
  }
  if (kind === "chamfer") return `M${x0 + D} ${y0}H${x1 - D}L${x1} ${y0 + D}V${y1 - D}L${x1 - D} ${y1}H${x0 + D}L${x0} ${y1 - D}V${y0 + D}Z`;
  if (kind === "notch") {
    const n1 = (x0 + x1) * 0.4, i = y0;
    return `M${x0 + D} ${i}H${n1}L${n1 + 6} ${i + 6}H${n1 + 84}L${n1 + 90} ${i}H${x1}V${y1 - D}L${x1 - D} ${y1}H${x0}V${y0 + D}Z`;
  }
  if (kind === "pixel") {
    const u = D / 2;
    return `M${x0 + D} ${y0}H${x1 - D}V${y0 + u}H${x1 - u}V${y0 + D}H${x1}V${y1 - D}H${x1 - u}V${y1 - u}H${x1 - D}V${y1}H${x0 + D}V${y1 - u}H${x0 + u}V${y1 - D}H${x0}V${y0 + D}H${x0 + u}V${y0 + u}H${x0 + D}Z`;
  }
  if (kind === "deco") return `M${x0 + D} ${y0}H${x1 - D}V${y0 + D}H${x1}V${y1 - D}H${x1 - D}V${y1}H${x0 + D}V${y1 - D}H${x0}V${y0 + D}H${x0 + D}Z`;
  if (kind === "ticket") {
    const r = 10 + x0;
    return `M${x0} ${y0}H${x1}V${cy - r}A${r} ${r} 0 0 0 ${x1} ${cy + r}V${y1}H${x0}V${cy + r}A${r} ${r} 0 0 0 ${x0} ${cy - r}Z`;
  }
  return "";
}
function drawShape(box) {
  const svg2 = box.querySelector(":scope > .lrt-shape");
  if (!svg2 || !shape) return;
  const W = box.offsetWidth, H = box.offsetHeight;
  if (!W || !H) return;
  svg2.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const w = shape.width, h = w / 2, paths2 = [];
  if (shape.line !== "none") paths2.push(outline(shape.kind, h, h, W - h, H - h, shape.depth, H));
  if (shape.line === "double") {
    const g = w + 3.5;
    paths2.push(outline(shape.kind, g + h, g + h, W - g - h, H - g - h, Math.max(2, shape.depth - g * 0.6), H));
  }
  svg2.innerHTML = paths2.map((d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="miter"/>`).join("");
}
var fam = () => document.documentElement.classList.contains("lrt-famlay");
var boxOf = (mes) => fam() ? mes : mes.querySelector(":scope > .mes_block");
function paint4(mes) {
  if (!(mes instanceof HTMLElement) || !mes.classList.contains("mes")) return;
  const box = boxOf(mes);
  const have = mes.querySelector(":scope .lrt-orn");
  if (orn && box) {
    if (!have || have.parentElement !== box) {
      have?.remove();
      const el2 = document.createElement("div");
      el2.className = "lrt-orn";
      el2.setAttribute("aria-hidden", "true");
      box.append(el2);
    }
    if (getComputedStyle(box).position === "static") box.style.position = "relative";
  } else have?.remove();
  const sv = mes.querySelector(":scope .lrt-shape");
  if (shape && box) {
    let el2 = sv;
    if (!el2 || el2.parentElement !== box) {
      sv?.remove();
      el2 = document.createElementNS(NS, "svg");
      el2.setAttribute("class", "lrt-shape");
      el2.setAttribute("aria-hidden", "true");
      el2.setAttribute("preserveAspectRatio", "none");
      box.append(el2);
    }
    if (getComputedStyle(box).position === "static") box.style.position = "relative";
    sizes.observe(box);
    drawShape(box);
  } else if (sv) {
    sizes.unobserve(sv.parentElement);
    sv.remove();
  }
  if (tab && box) {
    const name = mes.querySelector(".mes_block .ch_name .name_text") || mes.querySelector(".ch_name .name_text");
    const cb = name?.offsetParent;
    if (cb && cb !== box) {
      const a = box.getBoundingClientRect(), b = cb.getBoundingClientRect();
      mes.style.setProperty("--lrt-tab-dy", `${Math.round(a.top - b.top)}px`);
      mes.style.setProperty("--lrt-tab-dx", `${Math.round(a.left - b.left)}px`);
      mes.style.setProperty("--lrt-tab-dxr", `${Math.round(b.right - a.right)}px`);
      mes.style.setProperty("--lrt-tab-w", `${Math.round(a.width)}px`);
    } else if (box) {
      for (const v of ["--lrt-tab-dy", "--lrt-tab-dx", "--lrt-tab-dxr"]) mes.style.removeProperty(v);
      mes.style.setProperty("--lrt-tab-w", `${Math.round(box.getBoundingClientRect().width)}px`);
    }
  } else for (const v of ["--lrt-tab-dy", "--lrt-tab-dx", "--lrt-tab-dxr", "--lrt-tab-w"]) mes.style.removeProperty(v);
}
function paintAll2() {
  document.querySelectorAll("#chat > .mes").forEach(paint4);
}
function updateBoxDeco(p) {
  const o = p?.onbox || {};
  orn = !!p && !!o.orn && o.orn !== "none";
  tab = !!p && (o.tab === "edge" || o.tab === "above");
  const kind = ["banner", "chamfer", "notch", "ticket", "pixel", "deco"].includes(o.shape) ? o.shape : null;
  shape = p && kind ? { kind, depth: Math.max(4, Math.min(60, Number(o.shapeDepth) || 18)), line: ["none", "single", "double"].includes(o.shapeLine) ? o.shapeLine : "single", width: Math.max(0.5, Math.min(6, Number(o.shapeWidth) || 1.5)) } : null;
  requestAnimationFrame(paintAll2);
  clearTimeout(later);
  later = setTimeout(paintAll2, 450);
  clearTimeout(later2);
  later2 = setTimeout(paintAll2, 1500);
}
function initBoxDeco() {
  const c = ctx(), ev = c.eventTypes;
  for (const name of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_UPDATED", "MESSAGE_SWIPED", "CHAT_CHANGED", "MORE_MESSAGES_LOADED"]) {
    if (ev[name]) c.eventSource.on(ev[name], () => {
      if (orn || tab || shape) requestAnimationFrame(paintAll2);
    });
  }
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver((recs) => {
    if (!orn && !tab && !shape) return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) paint4(n);
  }).observe(chat, { childList: true });
  let t = 0;
  window.addEventListener("resize", () => {
    if (!tab) return;
    clearTimeout(t);
    t = setTimeout(paintAll2, 150);
  });
}

// src/features/lorecard.js
var books = /* @__PURE__ */ new Map();
async function bookData(name) {
  const c = books.get(name);
  if (c && Date.now() - c.at < 2e4) return c.data;
  const data = await ctx().loadWorldInfo(name);
  books.set(name, { at: Date.now(), data });
  return data;
}
var LOGIC = { 0: "and any of", 1: "and not all of", 2: "and none of", 3: "and all of" };
var pop2 = null;
var anchor = null;
var offs = [];
function closeLoreCard({ refocus = false } = {}) {
  offs.forEach((f) => f());
  offs = [];
  pop2?.remove();
  pop2 = null;
  const a = anchor;
  anchor = null;
  a?.setAttribute("aria-expanded", "false");
  if (refocus) a?.focus();
}
function place() {
  if (!pop2 || !anchor) return;
  if (!anchor.isConnected) {
    closeLoreCard();
    return;
  }
  if (isPhone()) {
    pop2.classList.add("is-sheet");
    const vv = window.visualViewport, vh = vv?.height || innerHeight, vt = vv?.offsetTop || 0;
    pop2.style.left = "8px";
    pop2.style.width = `${Math.max(200, innerWidth - 16)}px`;
    pop2.style.top = `${Math.max(8, vt + vh - pop2.offsetHeight - 8)}px`;
    return;
  }
  pop2.style.width = "";
  pop2.classList.remove("is-sheet");
  const r = anchor.getBoundingClientRect(), w = pop2.offsetWidth, h = pop2.offsetHeight, m = 8;
  let left = Math.min(Math.max(m, r.left), innerWidth - w - m);
  let top = r.bottom + 6;
  if (top + h > innerHeight - m) top = Math.max(m, r.top - h - 6);
  pop2.style.left = `${left}px`;
  pop2.style.top = `${top}px`;
}
var keyChip = (k, hit) => `<span class="lrt-lp-key${hit ? " is-hit" : ""}"${hit ? ' title="This one matched"' : ""}>${esc(k)}</span>`;
var same7 = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
function whyLine(x) {
  if (x.constant) return "Always on: goes into every reply";
  if (x.why?.by) return `Brought in by “${esc(x.why.key)}” in the text of <b>${esc(x.why.by)}</b>`;
  if (x.why?.key) return `Brought in by “${esc(x.why.key)}”${x.why.also ? ` with “${esc(x.why.also)}”` : ""}`;
  return "";
}
function bodyHtml(x, e) {
  const why = whyLine(x);
  if (!e) return `${why ? `<p class="lrt-lp-why">${why}</p>` : ""}<p class="lrt-lp-note">This entry is no longer in the lorebook${x.uid < 0 ? " (a sample in the preview)" : ""}.</p>`;
  const keys = (e.key || []).filter((k) => String(k).trim());
  const second = (e.keysecondary || []).filter((k) => String(k).trim());
  const hitKey = x.why?.key;
  const primaryHit = (k) => same7(k, hitKey) || /^\/.+\/[a-z]*$/s.test(String(k).trim()) && !keys.some((y) => same7(y, hitKey)) && !!hitKey;
  const rows = [];
  if (keys.length) rows.push(`<div class="lrt-lp-keys"><span class="lrt-lp-lab">Keywords</span>${keys.map((k) => keyChip(k, primaryHit(k))).join("")}</div>`);
  if (e.selective && second.length) rows.push(`<div class="lrt-lp-keys"><span class="lrt-lp-lab">${LOGIC[e.selectiveLogic ?? 0] || "and any of"}</span>${second.map((k) => keyChip(k, same7(k, x.why?.also))).join("")}</div>`);
  const flags = [e.constant && "Always on", e.disable && "Turned off", e.vectorized && "Vector"].filter(Boolean);
  const text3 = String(e.content ?? "").trim();
  return `${why ? `<p class="lrt-lp-why">${why}</p>` : ""}${rows.join("")}
        <div class="lrt-lp-body" tabindex="0">${text3 ? esc(text3) : '<span class="lrt-lp-note">No text.</span>'}</div>
        ${flags.length ? `<div class="lrt-lp-flags">${flags.map((f) => `<span>${esc(f)}</span>`).join("")}</div>` : ""}`;
}
async function openLoreCard(btn3, x) {
  if (anchor === btn3) {
    closeLoreCard({ refocus: true });
    return;
  }
  closeLoreCard();
  anchor = btn3;
  btn3.setAttribute("aria-expanded", "true");
  const lk = window.Lorekeeper;
  pop2 = document.createElement("div");
  pop2.className = "lrt-lorepop";
  pop2.setAttribute("role", "dialog");
  pop2.setAttribute("aria-label", `Lore entry: ${x.title}`);
  pop2.innerHTML = `
        <div class="lrt-lp-head">
          <div class="lrt-lp-titles"><span class="lrt-lp-book"><i class="fa-solid fa-book" aria-hidden="true"></i>${esc(x.world)}</span><span class="lrt-lp-title">${esc(x.title)}</span></div>
          <button type="button" class="lrt-lp-x" aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
        <div class="lrt-lp-main"><p class="lrt-lp-note">Reading the entry…</p></div>
        ${lk?.openEntry || lk?.openWorkspace ? '<div class="lrt-lp-foot"><button type="button" class="lrt-lp-open"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>Open in Lorekeeper</button></div>' : ""}`;
  document.body.append(pop2);
  place();
  pop2.querySelector(".lrt-lp-x").addEventListener("click", () => closeLoreCard({ refocus: true }));
  pop2.querySelector(".lrt-lp-open")?.addEventListener("click", async () => {
    closeLoreCard();
    try {
      if (lk.openEntry) await lk.openEntry(x.world, Number(x.uid));
      else await lk.openWorkspace(x.world);
    } catch (err) {
      console.warn("[Yggdrasil] lore card:", err);
    }
  });
  const onKey3 = (ev) => {
    if (ev.key === "Escape") {
      ev.stopPropagation();
      closeLoreCard({ refocus: true });
    }
  };
  const onDown = (ev) => {
    if (pop2 && !pop2.contains(ev.target) && !anchor?.contains(ev.target)) closeLoreCard();
  };
  const onScroll2 = (ev) => {
    if (!pop2?.contains(ev.target)) isPhone() ? null : closeLoreCard();
  };
  const onResize = () => place();
  document.addEventListener("keydown", onKey3, true);
  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("scroll", onScroll2, true);
  addEventListener("resize", onResize);
  const { eventSource, eventTypes } = ctx();
  const onChat = () => closeLoreCard();
  eventSource?.on?.(eventTypes.CHAT_CHANGED, onChat);
  offs = [
    () => document.removeEventListener("keydown", onKey3, true),
    () => document.removeEventListener("pointerdown", onDown, true),
    () => document.removeEventListener("scroll", onScroll2, true),
    () => removeEventListener("resize", onResize),
    () => eventSource?.removeListener?.(eventTypes.CHAT_CHANGED, onChat)
  ];
  pop2.querySelector(".lrt-lp-x").focus({ preventScroll: true });
  const mine = pop2;
  let e = null;
  try {
    if (x.uid >= 0 || x.uid === 0) {
      const data = await bookData(x.world);
      e = Object.values(data?.entries ?? {}).find((v) => Number(v.uid) === Number(x.uid)) || null;
    }
  } catch (err) {
    console.warn("[Yggdrasil] lore card:", err);
  }
  if (pop2 !== mine) return;
  pop2.querySelector(".lrt-lp-main").innerHTML = bodyHtml(x, e);
  place();
}

// src/util/lore.js
function loreList(extra) {
  const p = extra?.lore_log;
  if (p?.v !== 1 || !Array.isArray(p.e)) return Array.isArray(extra?.lore_used) ? extra.lore_used : null;
  return p.e.map(([i, uid, title, w]) => {
    const x = { world: p.b[i], uid, title, constant: w === 1 };
    if (Array.isArray(w)) x.why = w[2] !== void 0 ? { key: w[0], also: w[2] } : w[1] !== void 0 ? { key: w[0], by: w[1] } : { key: w[0] };
    return x;
  });
}

// src/features/pcard.js
var esc3 = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
var cssUrl3 = (u) => `url("${String(u).replace(/["\\\n\r]/g, encodeURIComponent)}")`;
var fullSize2 = (src) => {
  const m = String(src).match(/\/thumbnail\?type=(avatar|persona)&file=([^&]+)/);
  return m ? (m[1] === "avatar" ? "/characters/" : "/User Avatars/") + m[2] : src;
};
var cfg3 = null;
var sig2 = "";
var watcher3 = null;
var phoneMq = null;
var PAGE = 5;
var DIRECT = [
  [".mes_edit", "Edit", "fa-pencil"],
  [".mes_create_branch", "Branch", "fa-code-branch"],
  [".mes_copy", "Copy", "fa-copy"]
];
function nameOf(mes) {
  return (mes.querySelector(".mes_block .ch_name .name_text")?.textContent || mes.getAttribute("ch_name") || "").trim();
}
function footOf(mes) {
  const wrap = mes.querySelector(":scope > .mesAvatarWrapper");
  if (!wrap) return null;
  const host = wrap.querySelector(":scope > .avatar") || wrap;
  let foot = wrap.querySelector(".lrt-pcd-foot");
  if (foot && foot.parentElement !== host) host.append(foot);
  if (!foot) {
    foot = document.createElement("div");
    foot.className = "lrt-pcd-foot";
    foot.innerHTML = '<div class="ch_name lrt-pcd-name"><span class="name_text"></span></div><span class="lrt-pcd-rule" aria-hidden="true"></span>';
    host.append(foot);
  }
  const n = foot.querySelector(".lrt-pcd-name > .name_text"), name = nameOf(mes);
  if (n.textContent !== name) n.textContent = name;
  return foot;
}
function swipeHtml(mes, m) {
  if (cfg3.swipes !== "numbers" || !m || m.is_user || m.is_system) return "";
  const shown = mes.classList.contains("swipes_visible") || mes.classList.contains("last_swipe");
  if (!shown || document.body.classList.contains("hideAllSwipeButtons")) return "";
  const n = Math.max(1, Array.isArray(m.swipes) ? m.swipes.length : 1);
  const cur = Math.min(n, Math.max(1, Number(m.swipe_id ?? 0) + 1));
  const canNew = mes.classList.contains("last_swipe") || mes.classList.contains("last_mes");
  const pill = (i) => `<button type="button" class="lrt-pcd-sw${i === cur ? " is-on" : ""}" data-pcd="swipe" data-n="${i}" aria-label="Swipe ${i}${i === cur ? ", shown" : ""}"${i === cur ? ' aria-current="true"' : ""}>${i}</button>`;
  const gap = '<span class="lrt-pcd-gap" aria-hidden="true"></span>';
  let seq2 = [];
  if (n <= PAGE) for (let i = 1; i <= n; i++) seq2.push(i);
  else {
    const lo = Math.max(2, Math.min(cur - 1, n - 3)), hi = Math.min(n - 1, Math.max(cur + 1, 4));
    seq2.push(1);
    if (lo > 2) seq2.push("gap");
    for (let i = lo; i <= hi; i++) seq2.push(i);
    if (hi < n - 1) seq2.push("gap");
    seq2.push(n);
  }
  const parts = [
    `<button type="button" class="lrt-pcd-arrow" data-pcd="prev" aria-label="Previous swipe"${cur <= 1 ? " disabled" : ""}><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>`,
    ...seq2.map((i) => i === "gap" ? gap : pill(i)),
    `<button type="button" class="lrt-pcd-arrow" data-pcd="next" aria-label="Next swipe"${cur >= n && !canNew ? " disabled" : ""}><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>`
  ];
  if (canNew) parts.push('<button type="button" class="lrt-pcd-sw lrt-pcd-new" data-pcd="new" aria-label="New swipe" title="Write another reply">+</button>');
  if (n > PAGE || n > 1 && flatNow()) parts.push(`<button type="button" class="lrt-pcd-count" data-pcd="all" aria-label="All ${n} swipes" aria-haspopup="true" title="All ${n} swipes"><b>${cur}</b>/${n}</button>`);
  return `<div class="lrt-pcd-swipes" role="group" aria-label="Swipes">${parts.join("")}</div>`;
}
function mactPlaces() {
  const a = ctx().extensionSettings?.messageActions;
  return a?.enabled && document.documentElement.classList.contains("mact-on") ? a.place || {} : null;
}
var placeOf = (b, places) => {
  if (!places || !b) return null;
  for (const c of b.classList) if (places[c]) return places[c];
  return null;
};
function probing(fn) {
  const root2 = document.documentElement, had = root2.classList.contains("mact-probe");
  if (!had) root2.classList.add("mact-probe");
  try {
    return fn();
  } finally {
    if (!had) root2.classList.remove("mact-probe");
  }
}
function buttonsHtml(mes) {
  const out = [], places = mactPlaces();
  const proxy = (sel, label, icons) => `<button type="button" class="lrt-pcd-btn" data-pcd="proxy" data-sel="${esc3(sel)}" aria-label="${esc3(label)}" title="${esc3(label)}"><i class="${esc3(icons)}" aria-hidden="true"></i></button>`;
  if (places) for (const x of shownByMact(mes, places)) out.push(proxy(x.sel, x.label, x.icons));
  else for (const [sel, label, icon] of DIRECT) {
    const b = mes.querySelector(`.mes_buttons ${sel}`);
    if (!b || b.style.display === "none") continue;
    out.push(proxy(sel, label, `fa-solid ${icon}`));
  }
  out.push('<button type="button" class="lrt-pcd-btn" data-pcd="more" aria-label="More actions" aria-haspopup="true" title="More"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>');
  return `<div class="lrt-pcd-btns">${out.join("")}</div>`;
}
var ROW_BUTTONS = ".mes_buttons .mes_button, .mes_buttons .extraMesButtons > div";
function shownByMact(mes, places) {
  const direct = new Map(DIRECT.map(([s, l, i]) => [s.slice(1), [l, i]]));
  const rank = mactRank(), seen = /* @__PURE__ */ new Set(), out = [];
  for (const b of mes.querySelectorAll(ROW_BUTTONS)) {
    if (b.classList.contains("extraMesButtonsHint")) continue;
    const key = [...b.classList].find((c) => places[c]) || [...b.classList].find((c) => direct.has(c));
    if (!key || seen.has(key)) continue;
    if ((places[key] || (direct.has(key) ? "inline" : null)) !== "inline") continue;
    if (b.style.display === "none" || getComputedStyle(b).display === "none") continue;
    seen.add(key);
    const d = direct.get(key);
    const label = d ? d[0] : (b.getAttribute("title") || b.dataset.tooltip || b.getAttribute("aria-label") || key).split("\n")[0].trim();
    out.push({ key, sel: "." + CSS.escape(key), label, icons: d ? `fa-solid ${d[1]}` : iconsOf(b) || "fa-solid fa-circle" });
  }
  return out.sort((x, y) => rank(x.key) - rank(y.key));
}
function mactRank() {
  const order = ctx().extensionSettings?.messageActions?.order;
  const at = new Map((Array.isArray(order) ? order : []).map((k, i) => [k, i]));
  return (key) => at.has(key) ? at.get(key) : 1e6;
}
function editing(mes) {
  const eb = mes.querySelector(".mes_edit_buttons");
  return !!eb && !!eb.style.display && eb.style.display !== "none";
}
var iconsOf = (b) => [...b.classList].filter((c) => /^fa-/.test(c) || ["fa", "fa-solid", "fa-regular"].includes(c)).join(" ");
function editHtml(mes) {
  const out = [];
  for (const b of mes.querySelectorAll(".mes_edit_buttons > .menu_button")) {
    if (b.style.display === "none" || getComputedStyle(b).display === "none") continue;
    const sel = [...b.classList].find((c) => c.startsWith("mes_edit_"));
    if (!sel) continue;
    const label = (b.getAttribute("title") || "").trim() || sel.replace("mes_edit_", "");
    const off = b.classList.contains("disabled");
    out.push(`<button type="button" class="lrt-pcd-btn${sel === "mes_edit_done" ? " is-primary" : ""}" data-pcd="edit" data-sel=".${sel}" aria-label="${esc3(label)}" title="${esc3(label)}"${off ? " disabled" : ""}><i class="${esc3(iconsOf(b))}" aria-hidden="true"></i></button>`);
  }
  return `<div class="lrt-pcd-btns lrt-pcd-editbtns" role="group" aria-label="Editing">${out.join("")}</div>`;
}
function actsOf(mes, m) {
  const host = cfg3.open ? footOf(mes) : mes;
  let acts = mes.querySelector(".lrt-pcd-acts");
  if (cfg3.actions === "st" || !host) {
    acts?.remove();
    return;
  }
  if (acts && acts.parentElement !== host) {
    acts.remove();
    acts = null;
  }
  if (!acts) {
    acts = document.createElement("div");
    acts.className = "lrt-pcd-acts";
    acts.setAttribute("role", "toolbar");
    acts.setAttribute("aria-label", "Message actions");
    host.append(acts);
  }
  const ed = editing(mes);
  const html = ed ? editHtml(mes) : swipeHtml(mes, m) + buttonsHtml(mes);
  acts.classList.toggle("is-editing", ed);
  if (acts.dataset.html !== html) {
    acts.dataset.html = html;
    acts.innerHTML = html;
  }
  acts.classList.toggle("has-swipes", html.includes("lrt-pcd-swipes"));
}
function artOf(mes) {
  const src = mes.querySelector(".mesAvatarWrapper .avatar img")?.src;
  if (!cfg3.art || !src) {
    mes.style.removeProperty("--lrt-pcd-art");
    return;
  }
  const url = cssUrl3(fullSize2(src));
  if (mes.style.getPropertyValue("--lrt-pcd-art") !== url) mes.style.setProperty("--lrt-pcd-art", url);
}
var whyText = (x) => x.constant ? "always on" : x.why?.by ? `“${x.why.key}” in ${x.why.by}` : x.why?.key ? `“${x.why.key}”${x.why.also ? ` + “${x.why.also}”` : ""}` : "";
function loreOf(mes, m) {
  const block = mes.querySelector(":scope > .mes_block");
  let row = block?.querySelector(":scope > .lrt-lore");
  const raw = cfg3.lore && m && !m.is_user ? loreList(m.extra) : null;
  const list2 = raw ? raw.filter((x) => !cfg3.loreHide.has(x.world)) : null;
  const always = list2 ? list2.filter((x) => x.constant) : [];
  const picked = list2 ? list2.filter((x) => !x.constant) : [];
  const chip = (x) => {
    const why = whyText(x), tip = `${x.world} · ${x.title}${why ? `
Brought in by ${why}` : ""}`;
    const small = cfg3.loreWhy === "chip" && x.why?.key ? `<small class="lrt-lore-why">${esc3(x.why.by ? `via ${x.why.by}` : x.why.key)}</small>` : "";
    return `<button type="button" class="lrt-lore-chip" data-pcd="lore"${cfg3.loreClick === "card" ? ' aria-haspopup="dialog" aria-expanded="false"' : ""} data-book="${esc3(x.world)}" data-uid="${esc3(x.uid)}" title="${esc3(cfg3.loreWhy === "off" ? `${x.world} · ${x.title}` : tip)}">${esc3(x.title)}${small}</button>`;
  };
  let all2 = cfg3.loreAlways === "show" ? picked.concat(always) : picked;
  if (cfg3.loreGroup === "book") {
    const order = [...new Set(all2.map((x) => x.world))];
    all2 = order.flatMap((w) => all2.filter((x) => x.world === w));
  }
  const open2 = mes.dataset.lrtLoreOpen === "1";
  const cut = cfg3.loreMax > 0 && all2.length > cfg3.loreMax && !open2 ? cfg3.loreMax : all2.length;
  let chips = [], book = null;
  for (const x of all2.slice(0, cut)) {
    if (cfg3.loreGroup === "book" && x.world !== book) {
      if (book !== null) chips.push('<span class="lrt-lore-br" aria-hidden="true"></span>');
      book = x.world;
      chips.push(`<span class="lrt-lore-book">${esc3(book)}</span>`);
    }
    chips.push(chip(x));
  }
  if (cut < all2.length) chips.push(`<button type="button" class="lrt-lore-chip lrt-lore-more" data-pcd="lore-more" aria-expanded="false" title="${esc3(all2.slice(cut).map((x) => x.title).join(", "))}">+${all2.length - cut} more</button>`);
  else if (open2 && cfg3.loreMax > 0 && all2.length > cfg3.loreMax) chips.push('<button type="button" class="lrt-lore-chip lrt-lore-more" data-pcd="lore-more" aria-expanded="true">Show fewer</button>');
  if (cfg3.loreAlways === "fold" && always.length) chips.push(`<span class="lrt-lore-chip lrt-lore-fold" tabindex="0" title="${esc3(always.map((x) => `${x.world} · ${x.title}`).join("\n"))}">+${always.length} always on</span>`);
  if (!chips.length) {
    row?.remove();
    return;
  }
  if (!row) {
    row = document.createElement("div");
    row.className = "lrt-lore";
    row.setAttribute("aria-label", "Lore used");
    const after = block.querySelector(":scope > .mes_text");
    after ? after.after(row) : block.append(row);
  }
  row.classList.toggle("is-grouped", cfg3.loreGroup === "book");
  const html = `<span class="lrt-lore-h"><i class="fa-solid fa-book-open" aria-hidden="true"></i>Lore used</span>${chips.join("")}`;
  if (row.dataset.html !== html) {
    row.dataset.html = html;
    row.innerHTML = html;
  }
}
function paint5(mes) {
  if (!cfg3 || !mes?.classList?.contains("mes")) return;
  const id = Number(mes.getAttribute("mesid"));
  const m = Number.isFinite(id) ? ctx().chat?.[id] : null;
  if (cfg3.card) {
    const had = !!mes.querySelector(":scope > .mesAvatarWrapper .lrt-pcd-foot");
    footOf(mes);
    if (!had) paintMeta(mes);
    actsOf(mes, m);
    artOf(mes);
  }
  loreOf(mes, m);
  watch3(mes);
}
function previewParts(el2, m) {
  if (!el2) return;
  if (!cfg3) {
    el2.querySelectorAll(":scope .lrt-pcd-foot, :scope > .lrt-pcd-acts, :scope .lrt-lore").forEach((x) => x.remove());
    return;
  }
  if (cfg3.card) {
    footOf(el2);
    actsOf(el2, m);
    artOf(el2);
  } else el2.querySelectorAll(":scope .lrt-pcd-foot, :scope > .lrt-pcd-acts").forEach((x) => x.remove());
  if (cfg3.lore) loreOf(el2, m);
  else el2.querySelector(":scope > .mes_block > .lrt-lore")?.remove();
}
function paintAll3() {
  if (!cfg3) return;
  document.querySelectorAll("#chat > .mes").forEach(paint5);
}
function clearAll2() {
  closePop2();
  document.querySelectorAll("#chat .lrt-pcd-foot, #chat .lrt-pcd-acts, #chat .lrt-lore").forEach((el2) => el2.remove());
  document.querySelectorAll("#chat > .mes").forEach((m) => {
    m.style.removeProperty("--lrt-pcd-art");
    delete m.dataset.lrtPcdWatched;
  });
  watcher3?.disconnect();
  paintAll();
}
function watch3(mes) {
  if (!watcher3) watcher3 = new MutationObserver((recs) => {
    const seen = /* @__PURE__ */ new Set();
    for (const r of recs) {
      const m = r.target.closest?.("#chat > .mes");
      if (m && !seen.has(m)) {
        seen.add(m);
        paint5(m);
      }
    }
  });
  if (mes.dataset.lrtPcdWatched) return;
  mes.dataset.lrtPcdWatched = "1";
  watcher3.observe(mes, { attributes: true, attributeFilter: ["class"] });
  const eb = mes.querySelector(".mes_edit_buttons");
  if (eb) watcher3.observe(eb, { attributes: true, subtree: true, attributeFilter: ["style", "class"] });
}
var pop3 = null;
function closePop2() {
  if (!pop3) return;
  pop3.el.remove();
  pop3.btn?.setAttribute("aria-expanded", "false");
  document.removeEventListener("pointerdown", onOutside, true);
  document.removeEventListener("keydown", onPopKey, true);
  pop3 = null;
}
function onOutside(e) {
  if (pop3 && !pop3.el.contains(e.target) && e.target !== pop3.btn && !pop3.btn?.contains(e.target)) closePop2();
}
function onPopKey(e) {
  if (e.key === "Escape" && pop3) {
    const b = pop3.btn;
    closePop2();
    b?.focus();
    e.stopPropagation();
  }
}
function openPop2(btn3, html, cls) {
  const same8 = pop3?.btn === btn3;
  closePop2();
  if (same8) return;
  const el2 = document.createElement("div");
  el2.className = `lrt-pcd-pop ${cls}`;
  el2.setAttribute("role", "menu");
  el2.innerHTML = html;
  const acts = btn3.closest(".lrt-pcd-acts");
  acts.append(el2);
  el2.style.setProperty("--lrt-pop-y", `${Math.max(6, Math.min(btn3.offsetTop - 6, acts.clientHeight - el2.offsetHeight - 6))}px`);
  btn3.setAttribute("aria-expanded", "true");
  pop3 = { el: el2, btn: btn3 };
  document.addEventListener("pointerdown", onOutside, true);
  document.addEventListener("keydown", onPopKey, true);
  el2.querySelector("button")?.focus();
}
function moreButtons(mes) {
  const places = mactPlaces();
  return places ? probing(() => collectMore(mes, places)) : collectMore(mes, null);
}
function collectMore(mes, places) {
  const direct = new Set(DIRECT.map(([s]) => s.slice(1)));
  const out = [];
  for (const b of mes.querySelectorAll(ROW_BUTTONS)) {
    if (b.classList.contains("extraMesButtonsHint")) continue;
    const place2 = placeOf(b, places);
    if (place2 === "hidden") continue;
    const isDirect = [...b.classList].some((c) => direct.has(c));
    if (isDirect && place2 !== "menu") continue;
    if (!isDirect && place2 === "inline") continue;
    if (b.style.display === "none" || getComputedStyle(b).display === "none") continue;
    const label = (b.getAttribute("title") || b.dataset.tooltip || b.getAttribute("aria-label") || b.textContent || "").split("\n")[0].trim();
    if (!label) continue;
    const icons = [...b.classList].filter((c) => /^fa-/.test(c) || ["fa", "fa-solid", "fa-regular"].includes(c)).join(" ");
    out.push({ b, label, icons, key: places ? [...b.classList].find((c) => places[c]) : null });
  }
  if (places) {
    const rank = mactRank();
    out.sort((x, y) => rank(x.key) - rank(y.key));
  }
  const rd = mes.classList.contains("reasoning") && mes.querySelector('.mes_reasoning_details[data-has-content="true"]');
  if (rd) for (const [sel, label, icons] of REASONING_BUTTONS) {
    const b = rd.querySelector(sel);
    if (b) out.push({ b, label, icons, open: sel === ".mes_reasoning_edit" ? rd : null });
  }
  return out;
}
var REASONING_BUTTONS = [
  [".mes_reasoning_edit", "Edit reasoning", "fa-solid fa-pencil"],
  [".mes_reasoning_copy", "Copy reasoning", "fa-solid fa-copy"],
  [".mes_reasoning_close_all", "Fold every reasoning block", "fa-solid fa-minimize"]
];
function press(el2) {
  if (!el2) return;
  try {
    el2.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerType: "mouse", isPrimary: true }));
  } catch {
  }
  el2.click();
}
async function toSwipe(mes, target2) {
  const c = ctx(), id = Number(mes.getAttribute("mesid")), m = c.chat?.[id];
  if (!m || !c.swipe?.to) return;
  const cur = Number(m.swipe_id ?? 0);
  if (target2 === cur) return;
  await c.swipe.to(null, target2 > cur ? "right" : "left", { forceMesId: id, forceSwipeId: target2, message: m });
}
async function onClick(e) {
  const btn3 = e.target.closest?.("[data-pcd]");
  if (!btn3 || !cfg3) return;
  const mes = btn3.closest(".mes");
  if (!mes) return;
  e.preventDefault();
  e.stopPropagation();
  const kind = btn3.dataset.pcd;
  const m = ctx().chat?.[Number(mes.getAttribute("mesid"))];
  try {
    if (kind === "proxy") {
      closePop2();
      press(mes.querySelector(`.mes_buttons ${btn3.dataset.sel}`));
    } else if (kind === "edit") {
      closePop2();
      press(mes.querySelector(`.mes_edit_buttons ${btn3.dataset.sel}`));
    } else if (kind === "more") {
      const list2 = moreButtons(mes);
      mes._lrtMore = list2;
      openPop2(btn3, list2.length ? list2.map((x, i) => `<button type="button" role="menuitem" data-pcd="item" data-i="${i}"><i class="${esc3(x.icons)}" aria-hidden="true"></i><span>${esc3(x.label)}</span></button>`).join("") : '<p class="lrt-pcd-none">No other actions</p>', "lrt-pcd-menu");
    } else if (kind === "item") {
      const x = mes._lrtMore?.[Number(btn3.dataset.i)];
      closePop2();
      if (x?.open) x.open.open = true;
      press(x?.b);
    } else if (kind === "swipe") {
      closePop2();
      await toSwipe(mes, Number(btn3.dataset.n) - 1);
    } else if (kind === "prev") {
      closePop2();
      const left = mes.querySelector(".swipe_left");
      if (left) left.click();
      else await toSwipe(mes, Number(m?.swipe_id ?? 0) - 1);
    } else if (kind === "next") {
      closePop2();
      const right = mes.querySelector(".swipeRightBlock > .swipe_right") || mes.querySelector(".swipe_right");
      if (right) right.click();
      else await toSwipe(mes, Number(m?.swipe_id ?? 0) + 1);
    } else if (kind === "new" && m) {
      closePop2();
      const c = ctx(), n = Array.isArray(m.swipes) ? m.swipes.length : 1;
      await c.swipe?.to?.(null, "right", { forceMesId: Number(mes.getAttribute("mesid")), forceSwipeId: n, message: m });
    } else if (kind === "all") {
      const n = Array.isArray(m?.swipes) ? m.swipes.length : 1, cur = Number(m?.swipe_id ?? 0) + 1;
      let html = "";
      for (let i = 1; i <= n; i++) html += `<button type="button" role="menuitem" class="lrt-pcd-sw${i === cur ? " is-on" : ""}" data-pcd="swipe" data-n="${i}" aria-label="Swipe ${i}">${i}</button>`;
      openPop2(btn3, html, "lrt-pcd-grid");
    } else if (kind === "lore-more") {
      mes.dataset.lrtLoreOpen = mes.dataset.lrtLoreOpen === "1" ? "" : "1";
      loreOf(mes, m);
      mes.querySelector(".lrt-lore .lrt-lore-more")?.focus();
    } else if (kind === "lore") {
      const book = btn3.dataset.book, uid = Number(btn3.dataset.uid);
      const lk = window.Lorekeeper;
      if (cfg3.loreClick === "card") {
        const m3 = ctx().chat?.[Number(mes.getAttribute("mesid"))];
        const x = (loreList(m3?.extra) || []).find((i) => i.world === book && Number(i.uid) === uid) || { world: book, uid, title: btn3.firstChild?.textContent || "" };
        await openLoreCard(btn3, x);
        return;
      }
      if (lk?.openEntry) await lk.openEntry(book, uid);
      else if (lk?.openWorkspace) await lk.openWorkspace(book);
      else toastr.info(`${book}: ${btn3.textContent}`, "Lore used");
    }
  } catch (err) {
    console.warn("[Yggdrasil] portrait card:", err);
  }
}
var ROOT = () => [...document.documentElement.classList].filter((c) => c === "lrt-pcd" || c.startsWith("lrt-pcd-") || c === "lrt-lore-on" || c === "lrt-pnl" || c.startsWith("lrt-pnl-"));
function flatNow() {
  return !!cfg3?.card && cfg3.phone === "flat" && !!phoneMq?.matches;
}
function updatePcard(p, famLayout = false, shared = null) {
  const v = p ? { ...p.pcard || {}, ...shared || {} } : null;
  if (!v?.lore) closeLoreCard();
  const open2 = !famLayout && !!p && document.documentElement.classList.contains("lrt-cl-panel");
  const card = open2 || !!v?.on && !famLayout;
  const lore = !!v?.lore;
  const pc = p?.chat || {};
  const root2 = document.documentElement;
  const pick2 = (x, list2, d) => list2.includes(x) ? x : d;
  const next = card || lore ? {
    card,
    lore,
    open: open2,
    actions: open2 ? pc.pnBtns === "st" ? "st" : "panel" : pick2(v.actions, ["side", "bar", "between", "st"], "side"),
    swipes: open2 ? "st" : pick2(v.swipes, ["numbers", "st"], "numbers"),
    art: open2 ? pc.pnArt !== false : v.art !== false,
    latest: !open2 && v.latest !== false,
    travel: !open2 && v.travel !== false,
    phone: open2 ? "card" : pick2(v.phone, ["flat", "card"], "flat"),
    user: open2 && pc.pnUser === "small" ? "small" : "panel",
    pn: open2 ? {
      w: Math.max(120, Math.min(400, Number(pc.pnW) || 210)),
      h: Math.max(120, Math.min(640, Number(pc.pnH) || 320)),
      fade: Math.max(0, Math.min(80, Number.isFinite(Number(pc.pnFade)) ? Number(pc.pnFade) : 30)),
      r: Math.max(0, Math.min(40, Number.isFinite(Number(pc.pnRadius)) ? Number(pc.pnRadius) : 14)),
      band: typeof pc.pnBand === "string" && /^#[0-9a-f]{3,8}$|^rgba?\(/i.test(pc.pnBand.trim()) ? pc.pnBand.trim() : ""
    } : null,
    loreAlways: pick2(v.loreAlways, ["fold", "show", "hide"], "fold"),
    loreMax: Math.max(0, Math.min(30, Number.isFinite(Number(v.loreMax)) ? Number(v.loreMax) : 6)),
    loreWhy: pick2(v.loreWhy, ["chip", "tip", "off"], "chip"),
    loreGroup: pick2(v.loreGroup, ["none", "book"], "none"),
    loreHide: new Set(Array.isArray(v.loreHide) ? v.loreHide : []),
    loreClick: pick2(v.loreClick, ["card", "open"], "card"),
    width: Math.max(120, Math.min(400, Number(v.width) || 230)),
    fade: Math.max(10, Math.min(90, Number(v.fade) || 42)),
    shapeK: PCARD_SHAPE_K[v.shape] || 1.5
  } : null;
  cfg3 = next;
  if (!phoneMq) {
    phoneMq = matchMedia(`(max-width: ${PHONE_MAX}px)`);
    phoneMq.addEventListener?.("change", () => {
      if (!cfg3) return;
      setRoot();
      paintAll();
    });
  }
  setRoot();
  const pv = {
    "--lrt-pnl-w": next?.pn && `${next.pn.w}px`,
    "--lrt-pnl-h": next?.pn && `${next.pn.h}px`,
    "--lrt-pnl-fade": next?.pn && `${Math.round(next.pn.h * next.pn.fade / 100)}px`,
    "--lrt-pnl-r": next?.pn && `${next.pn.r}px`,
    "--lrt-pnl-band-set": next?.pn?.band || null
  };
  for (const [k, val] of Object.entries(pv)) {
    if (val) root2.style.setProperty(k, val);
    else root2.style.removeProperty(k);
  }
  if (next) {
    root2.style.setProperty("--lrt-pcd-w-set", `${next.width}px`);
    root2.style.setProperty("--lrt-pcd-fade", `${next.fade}%`);
    root2.style.setProperty("--lrt-pcd-k", String(+next.shapeK.toFixed(4)));
  } else {
    root2.style.removeProperty("--lrt-pcd-w-set");
    root2.style.removeProperty("--lrt-pcd-fade");
    root2.style.removeProperty("--lrt-pcd-k");
  }
  const s = next ? JSON.stringify(next, (k, v2) => v2 instanceof Set ? [...v2].sort() : v2) : "";
  if (s === sig2) return;
  sig2 = s;
  clearAll2();
  if (next) {
    ensureCss2();
    paintAll3();
  }
}
function setRoot() {
  const root2 = document.documentElement, c = cfg3;
  const box = c?.card && !c.open;
  const want = c ? [
    c.open ? "lrt-pnl" : "",
    c.open && c.actions === "st" ? "lrt-pnl-btn-st" : "",
    c.open && c.art ? "lrt-pnl-art" : "",
    c.open && c.user === "small" ? "lrt-pnl-us" : "",
    box ? "lrt-pcd" : "",
    box ? `lrt-pcd-act-${c.actions}` : "",
    box ? `lrt-pcd-sw-${c.swipes}` : "",
    box && c.latest ? "lrt-pcd-latest" : "",
    box && c.art ? "lrt-pcd-art" : "",
    box && c.travel ? "lrt-pcd-travel" : "",
    flatNow() ? "lrt-pcd-flat" : "",
    c.lore ? "lrt-lore-on" : ""
  ].filter(Boolean) : [];
  for (const x of ROOT()) if (!want.includes(x)) root2.classList.remove(x);
  for (const x of want) root2.classList.add(x);
}
var cssDone2 = false;
function ensureCss2() {
  if (cssDone2 || document.getElementById("lrt-css-pcard")) {
    cssDone2 = true;
    return;
  }
  const l = document.createElement("link");
  l.id = "lrt-css-pcard";
  l.rel = "stylesheet";
  l.href = assetUrl("css/pcard.css");
  document.head.append(l);
  cssDone2 = true;
}
function initPcard() {
  const c = ctx(), ev = c.eventTypes;
  const one = (id) => {
    const mes = document.querySelector(`#chat > .mes[mesid="${id}"]`);
    if (mes) paint5(mes);
  };
  document.addEventListener("mact:changed", () => paintAll3());
  for (const name of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_UPDATED", "MESSAGE_SWIPED", "MESSAGE_EDITED"]) {
    if (ev[name]) c.eventSource.on(ev[name], (id) => queueMicrotask(() => Number.isFinite(Number(id)) ? one(id) : paintAll3()));
  }
  for (const name of ["CHAT_CHANGED", "MORE_MESSAGES_LOADED", "MESSAGE_DELETED", "GENERATION_ENDED", "GENERATION_STOPPED"]) {
    if (ev[name]) c.eventSource.on(ev[name], () => setTimeout(paintAll3, 0));
  }
  document.addEventListener("lorekeeper:lore-used", (e) => one(e.detail?.id));
  const chat = document.getElementById("chat");
  if (!chat) return;
  chat.addEventListener("click", onClick, true);
  new MutationObserver((recs) => {
    if (!cfg3) return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) paint5(n);
  }).observe(chat, { childList: true });
}

// src/fonts/catalog.js
var FONT_CATALOG = [
  // ── System / Web-Safe ──
  { name: "Georgia", family: "Georgia", category: "system", source: "system", weights: [400, 700], fallback: "serif" },
  { name: "Palatino", family: "'Palatino Linotype', 'Book Antiqua', Palatino", category: "system", source: "system", weights: [400, 700], fallback: "serif" },
  { name: "Garamond", family: "Garamond", category: "system", source: "system", weights: [400, 700], fallback: "serif" },
  { name: "Consolas", family: "Consolas", category: "system", source: "system", weights: [400, 700], fallback: "monospace" },
  { name: "Trebuchet MS", family: "'Trebuchet MS'", category: "system", source: "system", weights: [400, 700], fallback: "sans-serif" },
  // ── Display / Dramatic ──
  { name: "Cinzel", family: "'Cinzel'", category: "display", source: "google", weights: [400, 700, 900], fallback: "serif" },
  { name: "Cinzel Decorative", family: "'Cinzel Decorative'", category: "display", source: "google", weights: [400, 700, 900], fallback: "serif" },
  { name: "Playfair Display", family: "'Playfair Display'", category: "display", source: "google", weights: [400, 700, 900], fallback: "serif" },
  { name: "Abril Fatface", family: "'Abril Fatface'", category: "display", source: "google", weights: [400], fallback: "serif" },
  { name: "Berkshire Swash", family: "'Berkshire Swash'", category: "display", source: "google", weights: [400], fallback: "serif" },
  { name: "Righteous", family: "'Righteous'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Bungee", family: "'Bungee'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Monoton", family: "'Monoton'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rubik Moonrocks", family: "'Rubik Moonrocks'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Orbitron", family: "'Orbitron'", category: "display", source: "google", weights: [400, 700, 900], fallback: "sans-serif" },
  { name: "Audiowide", family: "'Audiowide'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rajdhani", family: "'Rajdhani'", category: "display", source: "google", weights: [400, 600, 700], fallback: "sans-serif" },
  { name: "Poiret One", family: "'Poiret One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Megrim", family: "'Megrim'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Julius Sans One", family: "'Julius Sans One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  // ── Fantasy / Medieval / Gothic ──
  { name: "MedievalSharp", family: "'MedievalSharp'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Almendra", family: "'Almendra'", category: "fantasy", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "Pirata One", family: "'Pirata One'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "UnifrakturMaguntia", family: "'UnifrakturMaguntia'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Caesar Dressing", family: "'Caesar Dressing'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Uncial Antiqua", family: "'Uncial Antiqua'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Eagle Lake", family: "'Eagle Lake'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Grenze Gotisch", family: "'Grenze Gotisch'", category: "fantasy", source: "google", weights: [400, 700, 900], fallback: "serif" },
  // ── Horror / Edgy ──
  { name: "Creepster", family: "'Creepster'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Nosifer", family: "'Nosifer'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Metal Mania", family: "'Metal Mania'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Eater", family: "'Eater'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Butcherman", family: "'Butcherman'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  // ── Retro / Pixel ──
  { name: "Press Start 2P", family: "'Press Start 2P'", category: "retro", source: "google", weights: [400], fallback: "monospace" },
  { name: "Silkscreen", family: "'Silkscreen'", category: "retro", source: "google", weights: [400, 700], fallback: "monospace" },
  { name: "VT323", family: "'VT323'", category: "retro", source: "google", weights: [400], fallback: "monospace" },
  { name: "DotGothic16", family: "'DotGothic16'", category: "retro", source: "google", weights: [400], fallback: "monospace" },
  // ── Elegant Serif ──
  { name: "Cormorant Garamond", family: "'Cormorant Garamond'", category: "serif", source: "google", weights: [300, 400, 600, 700], fallback: "serif" },
  { name: "Spectral", family: "'Spectral'", category: "serif", source: "google", weights: [300, 400, 600, 700], fallback: "serif" },
  { name: "Lora", family: "'Lora'", category: "serif", source: "google", weights: [400, 600, 700], fallback: "serif" },
  { name: "Merriweather", family: "'Merriweather'", category: "serif", source: "google", weights: [300, 400, 700, 900], fallback: "serif" },
  { name: "Crimson Text", family: "'Crimson Text'", category: "serif", source: "google", weights: [400, 600, 700], fallback: "serif" },
  { name: "Libre Baskerville", family: "'Libre Baskerville'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "EB Garamond", family: "'EB Garamond'", category: "serif", source: "google", weights: [400, 600, 700], fallback: "serif" },
  { name: "Noto Serif", family: "'Noto Serif'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  // ── Modern Sans ──
  { name: "Inter", family: "'Inter'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Montserrat", family: "'Montserrat'", category: "sans", source: "google", weights: [300, 400, 600, 700, 900], fallback: "sans-serif" },
  { name: "Poppins", family: "'Poppins'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Raleway", family: "'Raleway'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Outfit", family: "'Outfit'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Josefin Sans", family: "'Josefin Sans'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Nunito", family: "'Nunito'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Source Sans 3", family: "'Source Sans 3'", category: "sans", source: "google", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "IBM Plex Sans", family: "'IBM Plex Sans'", category: "sans", source: "google", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Space Grotesk", family: "'Space Grotesk'", category: "sans", source: "google", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Exo 2", family: "'Exo 2'", category: "sans", source: "google", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Alegreya Sans", family: "'Alegreya Sans'", category: "sans", source: "google", weights: [400, 500, 700], fallback: "sans-serif" },
  // ── Handwriting / Script ──
  { name: "Dancing Script", family: "'Dancing Script'", category: "script", source: "google", weights: [400, 700], fallback: "cursive" },
  { name: "Great Vibes", family: "'Great Vibes'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Pacifico", family: "'Pacifico'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Sacramento", family: "'Sacramento'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Caveat", family: "'Caveat'", category: "script", source: "google", weights: [400, 700], fallback: "cursive" },
  { name: "Indie Flower", family: "'Indie Flower'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Satisfy", family: "'Satisfy'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Kalam", family: "'Kalam'", category: "script", source: "google", weights: [300, 400, 700], fallback: "cursive" },
  // ── Added from Bunny/Google Fonts (user picks) ──
  // Sans-Serif
  { name: "Abel", family: "'Abel'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Advent Pro", family: "'Advent Pro'", category: "sans", source: "google", weights: [300, 400, 500, 700], fallback: "sans-serif" },
  { name: "Alumni Sans", family: "'Alumni Sans'", category: "sans", source: "google", weights: [400, 600, 700], fallback: "sans-serif" },
  { name: "Armata", family: "'Armata'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Exo", family: "'Exo'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Genos", family: "'Genos'", category: "sans", source: "google", weights: [400, 700], fallback: "sans-serif" },
  { name: "Geo", family: "'Geo'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Gidole", family: "'Gidole'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Imprima", family: "'Imprima'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Inder", family: "'Inder'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Kosugi", family: "'Kosugi'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Quicksand", family: "'Quicksand'", category: "sans", source: "google", weights: [300, 400, 500, 700], fallback: "sans-serif" },
  { name: "Savate", family: "'Savate'", category: "sans", source: "google", weights: [400, 600, 700], fallback: "sans-serif" },
  { name: "Spinnaker", family: "'Spinnaker'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  // Serif
  { name: "Caladea", family: "'Caladea'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "Cherry Swash", family: "'Cherry Swash'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "Diphylleia", family: "'Diphylleia'", category: "serif", source: "google", weights: [400], fallback: "serif" },
  { name: "Imbue", family: "'Imbue'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "Marcellus SC", family: "'Marcellus SC'", category: "serif", source: "google", weights: [400], fallback: "serif" },
  { name: "Source Serif 4", family: "'Source Serif 4'", category: "serif", source: "google", weights: [400, 600, 700], fallback: "serif" },
  { name: "Crimson Pro", family: "'Crimson Pro'", category: "serif", source: "google", weights: [400, 500, 600], fallback: "serif" },
  { name: "Alegreya", family: "'Alegreya'", category: "serif", source: "google", weights: [400, 500, 700], fallback: "serif" },
  { name: "Alegreya SC", family: "'Alegreya SC'", category: "serif", source: "google", weights: [400, 500, 700], fallback: "serif" },
  { name: "Newsreader", family: "'Newsreader'", category: "serif", source: "google", weights: [400, 500, 600], fallback: "serif" },
  // Display
  { name: "Asimovian", family: "'Asimovian'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Bangers", family: "'Bangers'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Barrio", family: "'Barrio'", category: "display", source: "google", weights: [400], fallback: "cursive" },
  { name: "Baumans", family: "'Baumans'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Black Ops One", family: "'Black Ops One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Diplomata", family: "'Diplomata'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Faster One", family: "'Faster One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Frijole", family: "'Frijole'", category: "display", source: "google", weights: [400], fallback: "cursive" },
  { name: "Iceland", family: "'Iceland'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Medula One", family: "'Medula One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Monofett", family: "'Monofett'", category: "display", source: "google", weights: [400], fallback: "monospace" },
  { name: "Nabla", family: "'Nabla'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rubik 80s Fade", family: "'Rubik 80s Fade'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rubik Glitch", family: "'Rubik Glitch'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rye", family: "'Rye'", category: "display", source: "google", weights: [400], fallback: "serif" },
  { name: "Sekuya", family: "'Sekuya'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Taprom", family: "'Taprom'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Tourney", family: "'Tourney'", category: "display", source: "google", weights: [400, 700], fallback: "sans-serif" },
  { name: "Trade Winds", family: "'Trade Winds'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Train One", family: "'Train One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Vast Shadow", family: "'Vast Shadow'", category: "display", source: "google", weights: [400], fallback: "serif" },
  // Retro & Pixel
  { name: "Sixtyfour", family: "'Sixtyfour'", category: "retro", source: "google", weights: [400], fallback: "monospace" },
  // Script & Handwriting
  { name: "Annie Use Your Telescope", family: "'Annie Use Your Telescope'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Beau Rivage", family: "'Beau Rivage'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Borel", family: "'Borel'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Charm", family: "'Charm'", category: "script", source: "google", weights: [400, 700], fallback: "cursive" },
  { name: "Covered By Your Grace", family: "'Covered By Your Grace'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Dr Sugiyama", family: "'Dr Sugiyama'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Finger Paint", family: "'Finger Paint'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Fleur De Leah", family: "'Fleur De Leah'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Homemade Apple", family: "'Homemade Apple'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Ma Shan Zheng", family: "'Ma Shan Zheng'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Meddon", family: "'Meddon'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Montez", family: "'Montez'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Permanent Marker", family: "'Permanent Marker'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Rock Salt", family: "'Rock Salt'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Sedgwick Ave Display", family: "'Sedgwick Ave Display'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Splash", family: "'Splash'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Walter Turncoat", family: "'Walter Turncoat'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Yeon Sung", family: "'Yeon Sung'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  // Cute & Playful
  { name: "Bellota", family: "'Bellota'", category: "cute", source: "google", weights: [300, 400, 700], fallback: "sans-serif" },
  { name: "Bubblegum Sans", family: "'Bubblegum Sans'", category: "cute", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Carter One", family: "'Carter One'", category: "cute", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Chelsea Market", family: "'Chelsea Market'", category: "cute", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Hachi Maru Pop", family: "'Hachi Maru Pop'", category: "cute", source: "google", weights: [400], fallback: "cursive" },
  { name: "Henny Penny", family: "'Henny Penny'", category: "cute", source: "google", weights: [400], fallback: "cursive" },
  // Monospace
  { name: "Courier Prime", family: "'Courier Prime'", category: "mono", source: "google", weights: [400, 700], fallback: "monospace" },
  { name: "Special Elite", family: "'Special Elite'", category: "mono", source: "google", weights: [400], fallback: "monospace" },
  { name: "Fira Code", family: "'Fira Code'", category: "mono", source: "google", weights: [300, 400, 500, 700], fallback: "monospace" },
  // ── Fontshare ──
  { name: "Clash Display", family: "'Clash Display'", category: "display", source: "fontshare", slug: "clash-display", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Cabinet Grotesk", family: "'Cabinet Grotesk'", category: "sans", source: "fontshare", slug: "cabinet-grotesk", weights: [400, 500, 700, 800], fallback: "sans-serif" },
  { name: "Satoshi", family: "'Satoshi'", category: "sans", source: "fontshare", slug: "satoshi", weights: [400, 500, 700], fallback: "sans-serif" },
  { name: "General Sans", family: "'General Sans'", category: "sans", source: "fontshare", slug: "general-sans", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Boska", family: "'Boska'", category: "display", source: "fontshare", slug: "boska", weights: [400, 500, 700], fallback: "serif" },
  { name: "Zodiak", family: "'Zodiak'", category: "display", source: "fontshare", slug: "zodiak", weights: [400, 700], fallback: "serif" },
  { name: "Erode", family: "'Erode'", category: "serif", source: "fontshare", slug: "erode", weights: [400, 600, 700], fallback: "serif" },
  { name: "Chillax", family: "'Chillax'", category: "display", source: "fontshare", slug: "chillax", weights: [400, 600, 700], fallback: "sans-serif" },
  { name: "Gambetta", family: "'Gambetta'", category: "display", source: "fontshare", slug: "gambetta", weights: [400, 600, 700], fallback: "serif" },
  { name: "Panchang", family: "'Panchang'", category: "display", source: "fontshare", slug: "panchang", weights: [400, 600, 700, 800], fallback: "sans-serif" },
  { name: "Switzer", family: "'Switzer'", category: "sans", source: "fontshare", slug: "switzer", weights: [400, 500, 600, 700], fallback: "sans-serif" }
];
var FONT_CATEGORIES = [
  { id: "system", label: "System" },
  { id: "display", label: "Display" },
  { id: "fantasy", label: "Fantasy & Gothic" },
  { id: "horror", label: "Horror" },
  { id: "retro", label: "Retro & Pixel" },
  { id: "serif", label: "Serif" },
  { id: "sans", label: "Sans-Serif" },
  { id: "script", label: "Script & Handwriting" },
  { id: "cute", label: "Cute & Playful" },
  { id: "mono", label: "Monospace" }
];
var unquote = (s) => String(s || "").trim().replace(/^['"]|['"]$/g, "");
var BY_NAME = new Map(FONT_CATALOG.map((f) => [f.name.toLowerCase(), f]));
function findFont(family) {
  const first = unquote(String(family || "").split(",")[0]);
  return first ? BY_NAME.get(first.toLowerCase()) || null : null;
}
function familyValue(font) {
  const fam2 = font.source === "system" ? font.family : `"${font.name}"`;
  return font.fallback ? `${fam2}, ${font.fallback}` : fam2;
}
function fontUrl(font) {
  if (font.source === "google") return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font.name).replace(/%20/g, "+")}:wght@${font.weights.join(";")}&display=swap`;
  if (font.source === "fontshare") return `https://api.fontshare.com/v2/css?f[]=${font.slug}@${font.weights.join(",")}&display=swap`;
  return "";
}
function loadFont(font) {
  if (!font || font.source === "system") return;
  const id = "lrt-font-" + font.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = fontUrl(font);
  document.head.appendChild(link);
}

// src/theme/apply.js
var updateLibrary = () => window.CharacterWorkspace?.updateLibrary?.();
var updateVersionBar = () => window.CharacterWorkspace?.updateVersionBar?.();
var CSS_FILES = [
  ["lrt-css-panelui", "css/panel.css"],
  // 3.24: SillyTavern loads this from the manifest with no version on it; this copy can't be stale
  ["lrt-css-core", "css/core.css"],
  ["lrt-css-chatlayouts", "css/chatlayouts.css"],
  // chat layouts: structure only, under the finishes
  ["lrt-css-modern", "css/looks/modern.css"],
  // shared by every look but Parchment
  // 3.23: the look's own sheet (css/looks/<look>.css) is loaded by lookSheets(), just before layouts.css
  ["lrt-css-layouts", "css/layouts.css"],
  // chat layouts, text, glass, phones: over the looks
  ["lrt-css-panels", "css/panels.css"],
  ["lrt-css-thinking", "css/thinking.css"],
  // 3.11: the thinking block
  ["lrt-css-pieces", "css/pieces.css"],
  ["lrt-css-decor", "css/decor.css"],
  // 3.40.1: decorations on any style
  ["lrt-css-iface", "css/iface.css"],
  ["lrt-css-backdrop", "css/backdrop.css"],
  ["lrt-css-avsize", "css/avsize.css"],
  // 3.19: one avatar size for every kind and design   // 3.16: wallpaper treatment and moving-effect layers         // 3.15: interface pieces (composer, controls, panels, lists, small details)       // 3.12: Yggdrasil's own piece options, and motion and glow by section
  ["lrt-css-integrations", "css/integrations.css"],
  ["lrt-css-rail", "css/rail.css"],
  // settles the rail's side and the panels
  ["lrt-css-wsp", "css/wsp.css"]
  // 3.77: panel looks (Wide, Workspace), after the rail's placing
];
var LOOK_CLASSES = [...LOOKS.map(([id]) => "lrt-look-" + id), ...OWN_LOOKS.flatMap((id) => ["lrt-own-" + id, ...FINISH_AREAS.map(([a]) => `lrt-fin-${a}-${id}`)]), ...PORT_LOOKS.flatMap((id) => ["lrt-own-" + id, "lrt-fin-chrome-" + id])];
var STATE_CLASSES = ["lrt-noblur", "lrt-frost-mes", "lrt-drawer-cards", "lrt-panel-cards", ...MOTION_SECTIONS.flatMap(([k]) => ["lrt-still-" + k, "lrt-noglow-" + k]), "lrt-port", "lrt-port-chrome", "lrt-still", "lrt-on", "lrt-modern", "lrt-panels", "lrt-has-bg", "lrt-hide-stbg", "lrt-ornate", "lrt-bars", "lrt-no-torn", "lrt-no-seals", "lrt-dec-corners", "lrt-dec-names", "lrt-dec-seals", "lrt-fx", "lrt-pcenter", "lrt-panel-open", "lrt-roomy", "lrt-split-bg", ...WSP_STATE_CLASSES];
function ensureStylesheets() {
  for (const [id, path] of CSS_FILES) {
    if (document.getElementById(id)) continue;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = assetUrl(path);
    document.head.appendChild(link);
  }
}
var LOOK_SHEETS = Array.from({ length: 2 * OWN_LOOKS.length + 1 }, (_, i) => i ? `lrt-css-look-${i}` : "lrt-css-look");
var finishesOf = (p, look) => partsOf(p, look);
function lookSheets(look, used) {
  const ids2 = [...new Set([OWN_LOOKS.includes(look) && look, ...OWN_LOOKS.filter((id) => used.has(id))].filter(Boolean))];
  const files = ids2.flatMap((id) => id === "asgard" ? ["css/looks/asgard.css", "css/looks/asgard-extras.css"] : [`css/looks/${id}.css`]);
  LOOK_SHEETS.forEach((id, i) => {
    const path = files[i];
    const old = document.getElementById(id);
    if (!path) {
      old?.remove();
      return;
    }
    const href = assetUrl(path);
    if (old && old.getAttribute("href") === href) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = href;
    if (old) {
      old.id = id + "-old";
      link.addEventListener("load", () => old.remove(), { once: true });
      link.addEventListener("error", () => old.remove(), { once: true });
    }
    const before = document.getElementById("lrt-css-layouts");
    if (before?.parentNode === document.head) document.head.insertBefore(link, before);
    else document.head.appendChild(link);
  });
}
function lazySheet(id, path) {
  const old = document.getElementById(id);
  if (!path) {
    old?.remove();
    return;
  }
  const href = assetUrl(path);
  if (old && old.getAttribute("href") === href) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = href;
  if (old) {
    old.id = id + "-old";
    link.addEventListener("load", () => old.remove(), { once: true });
    link.addEventListener("error", () => old.remove(), { once: true });
  }
  const order = LAZY_ORDER.indexOf(id);
  const next = LAZY_ORDER.slice(order + 1).map((k) => document.getElementById(k)).find(Boolean) || document.getElementById("lrt-style-vars");
  if (next?.parentNode === document.head) document.head.insertBefore(link, next);
  else document.head.appendChild(link);
}
var EARLY_PIECES = ["panels", "icons"];
var LAZY_ORDER = [
  ...EARLY_PIECES.map((pc) => "lrt-css-pc-" + pc),
  "lrt-css-port",
  "lrt-css-scene",
  "lrt-css-amb",
  ...Object.keys(PIECES).filter((pc) => !EARLY_PIECES.includes(pc)).map((pc) => "lrt-css-pc-" + pc),
  "lrt-css-icondraw",
  "lrt-css-icons"
];
var ICON_SET_IDS = ICON_SETS.map(([id]) => id).filter((id) => id !== "fa");
function motionOf() {
  const u = store().ui || {};
  const m = (isPhone() ? u.phoneMotion : u.motion) || {};
  const level = ["full", "reduced", "still"].includes(m.level) ? m.level : "full";
  const still = /* @__PURE__ */ new Set(), noGlow = /* @__PURE__ */ new Set();
  for (const [k] of MOTION_SECTIONS) {
    if (level === "still" || level === "reduced" && ["scene", "text", "names", "interface"].includes(k) || m.move?.[k] === false) still.add(k);
    if (m.glow?.[k] === false) noGlow.add(k);
  }
  return { level, still, noGlow, noBlur: !!m.noBlur };
}
function portSheets(p, mo3 = motionOf()) {
  const look = p.look;
  const still = mo3.level === "still";
  const port = finishesOf(p, look).chrome;
  lazySheet("lrt-css-port", PORT_LOOKS.includes(port) ? `css/ports/${port}${still && PORT_LITE.includes(port) ? "-lite" : ""}.css` : null);
  const scene = sceneOf(p);
  lazySheet("lrt-css-scene", scene ? `css/scenes/${scene}.css` : null);
  const replaced = applyCharPieces(p.charPieces, (pc) => pieceOf(p, pc), still);
  for (const pc of Object.keys(PIECES)) lazySheet("lrt-css-pc-" + pc, replaced.has(pc) ? null : pieceSheet(pc, pieceOf(p, pc), still));
  const g = p.glass || {};
  backdropLayer("lrt-wallfx", WALL_IDS.includes(g.wall));
  const amb = AMB_IDS.includes(g.ambient) ? g.ambient : null;
  backdropLayer("lrt-ambient", !!amb);
  lazySheet("lrt-css-amb", amb ? `css/ambient/${amb}.css` : null);
  const ic = p.icons?.set;
  lazySheet("lrt-css-icons", ICON_SET_IDS.includes(ic) ? `css/icons/${ic}.css` : null);
  lazySheet("lrt-css-icondraw", ICON_SET_IDS.includes(ic) ? "css/icons/draw.css" : null);
  setPageIcons(p.icons?.top !== false ? ic : null, p.icons?.railFollow);
  const sw = [swapsCss(p.icons?.swaps), railIconsCss(p.icons?.rail)].filter(Boolean).join("\n");
  let el2 = document.getElementById("lrt-style-iconswaps");
  if (!sw) el2?.remove();
  else {
    if (!el2) {
      el2 = document.createElement("style");
      el2.id = "lrt-style-iconswaps";
    }
    if (el2.textContent !== sw) el2.textContent = sw;
    if (el2 !== document.head.lastElementChild) document.head.append(el2);
  }
}
function backdropLayer(id, on2) {
  const cur = document.getElementById(id);
  if (!on2) {
    cur?.remove();
    return;
  }
  if (cur) return;
  const d = document.createElement("div");
  d.id = id;
  d.setAttribute("aria-hidden", "true");
  const bg = document.getElementById("bg_custom") || document.getElementById("bg1");
  if (bg?.parentNode) bg.after(d);
  else document.body.prepend(d);
}
function removeAll() {
  for (const [id] of CSS_FILES) removeEl(id);
  for (const id of [...LAZY_ORDER, ...LOOK_SHEETS]) {
    removeEl(id);
    removeEl(id + "-old");
  }
  removeEl("lrt-style-vars");
  removeEl("lrt-font");
  removeEl("lrt-style-user");
  document.documentElement.classList.remove(...STATE_CLASSES, ...LOOK_CLASSES, ...SEAL_POSITIONS.map(([k]) => "lrt-seal-" + k), ...LAYOUT_CLASSES);
  document.getElementById("lrt-quick")?.remove();
  renderShortcuts([]);
  removeEl("lrt-style-railfollow");
  removeEl("lrt-portrait");
  removeEl("lrt-rail-tab");
  removeEl("lrt-wallfx");
  removeEl("lrt-ambient");
  removeCharPieces();
  document.getElementById("lrt-mbtn")?.setAttribute("hidden", "");
  document.getElementById("lrt-mlist")?.setAttribute("hidden", "");
  document.documentElement.classList.remove("lrt-menu-rail", "lrt-menu-button", ...BTN_POSITIONS.map((k) => "lrt-mbtn-" + k), "lrt-pinned", "lrt-spk-name", "lrt-spk-edge", ...EXTRA_CLASSES);
}
var phoneMq2 = null;
function watchPhone() {
  if (phoneMq2) return;
  phoneMq2 = matchMedia(`(max-width: ${PHONE_MAX}px)`);
  phoneMq2.addEventListener("change", () => apply());
}
function phoneColours(theme) {
  const id = theme?.phonePalette;
  const pal2 = id && { ...BUILTIN_PALETTES, ...store().palettes || {} }[id];
  if (!pal2?.colors) return null;
  const own = theme.colors || {};
  const kept = Object.fromEntries(["paper", "head", "chatText", "userText", "userQuote", "userEm"].filter((k) => own[k] && !pal2.colors[k]).map((k) => [k, own[k]]));
  return { ...completePalette(structuredClone(pal2.colors)), ...kept };
}
function measureOutsideNow() {
  const root2 = document.documentElement;
  if (!root2.classList.contains("lrt-avout") && !root2.classList.contains("lrt-avover")) return;
  requestAnimationFrame(() => {
    const a = document.querySelector("#chat .mes .mesAvatarWrapper");
    if (a?.offsetWidth) root2.style.setProperty("--lrt-out-w", a.offsetWidth + "px");
    const u = document.querySelector('#chat .mes[is_user="true"]');
    if (u) root2.classList.toggle("lrt-avout-ur", getComputedStyle(u).flexDirection === "row-reverse");
  });
}
var mo1 = 0;
var mo2 = 0;
function measureOutside() {
  measureOutsideNow();
  clearTimeout(mo1);
  mo1 = setTimeout(measureOutsideNow, 450);
  clearTimeout(mo2);
  mo2 = setTimeout(measureOutsideNow, 1500);
}
var iconsHooked = false;
function apply() {
  forgetShowing();
  if (!iconsHooked) {
    iconsHooked = true;
    window.addEventListener("lrt-icons-ready", () => apply());
  }
  const s = store();
  if (!s.enabled) {
    removeAll();
    schedulePaint();
    scheduleArt();
    updateGrip();
    updateLibrary();
    updateVersionBar();
    updateMeta(null);
    updateSwipeCount(null);
    placeSwipes();
    updateBoxDeco(null);
    updatePcard(null);
    updateWsp();
    return;
  }
  const theme = active();
  const u = s.ui || {};
  const p = {
    ...theme,
    phone: u.phone || theme.phone,
    glass: { ...theme.glass, noAnim: !!u.noAnim, noSpinners: u.noSpinners !== false, compactWI: !!u.compactWI },
    chat: { ...theme.chat, favSymbol: u.favSymbol || "", favPulse: u.favPulse !== false },
    icons: { ...ICON_DEFAULTS, ...u.icons || {} },
    // 3.15: one icon set for every theme
    charPieces: store().charPieces || {}
    // 3.18: per-character overrides
  };
  const phoneCols = isPhone() ? phoneColours(theme) : null;
  if (phoneCols) p.colors = phoneCols;
  const look = FINISHES.some(([id]) => id === p.look) ? p.look : "asgard";
  const root2 = document.documentElement;
  ensureStylesheets();
  const fin = finishesOf(p, look), used = new Set(Object.values(fin));
  lookSheets(look, used);
  const fontHref = okUrl(p.urls.fontCss);
  if (fontHref) {
    const f = el("lrt-font", "link");
    f.rel = "stylesheet";
    if (f.getAttribute("href") !== fontHref) f.setAttribute("href", fontHref);
  } else removeEl("lrt-font");
  for (const fam2 of [p.urls.headingFont, p.urls.chatFont, p.urls.uiFont, p.names?.font]) loadFont(findFont(fam2));
  const nf = p.names?.font;
  if (nf && !findFont(nf)) {
    const set = Object.entries(BUILTIN_FONT_SETS).find(([, f]) => f.headingFont === nf);
    const href = okUrl(set?.[1].fontCss);
    if (href) {
      const l2 = el("lrt-font-names", "link");
      l2.rel = "stylesheet";
      if (l2.getAttribute("href") !== href) l2.setAttribute("href", href);
    }
  } else removeEl("lrt-font-names");
  const vars = el("lrt-style-vars", "style");
  vars.textContent = [buildVars(p), buildLayoutCss(), sheetWidthCss(), wspCss(), nameCss(p), fontCss(p), breakCss(p, PORT_LOOKS.includes(pieceOf(p, "hr")) ? pieceOf(p, "hr") : ""), speechCss(p), extrasCss(p), textColourCss(p)].join("\n");
  document.head.appendChild(vars);
  const user = el("lrt-style-user", "style");
  user.textContent = p.css || "";
  document.head.appendChild(user);
  const cls = (name, on2) => root2.classList.toggle(name, !!on2);
  cls("lrt-on", true);
  for (const id of LOOKS.map(([k]) => k)) cls("lrt-look-" + id, look === id);
  for (const id of OWN_LOOKS) {
    cls("lrt-own-" + id, used.has(id) || look === id);
    for (const [a] of FINISH_AREAS) cls(`lrt-fin-${a}-${id}`, fin[a] === id);
  }
  for (const id of PORT_LOOKS) {
    cls("lrt-own-" + id, fin.chrome === id || look === id);
    cls("lrt-fin-chrome-" + id, fin.chrome === id);
  }
  cls("lrt-modern", isModern(look));
  const mo3 = motionOf();
  cls("lrt-fx", (FX_LOOKS.includes(look) || [...used].some((id) => FX_LOOKS.includes(id))) && mo3.level !== "still");
  cls("lrt-port", PORT_LOOKS.includes(look));
  cls("lrt-port-chrome", PORT_LOOKS.includes(fin.chrome));
  cls("lrt-still", mo3.level === "still" || mo3.still.has("scene"));
  for (const [k] of MOTION_SECTIONS) {
    cls("lrt-still-" + k, mo3.still.has(k));
    cls("lrt-noglow-" + k, mo3.noGlow.has(k));
  }
  cls("lrt-noblur", mo3.noBlur);
  cls("lrt-drawer-cards", u.library?.drawerCards !== false);
  cls("lrt-panel-cards", u.library?.panelCards !== false);
  cls("lrt-frost-mes", !!u.frostMes && !mo3.noBlur && !isPhone());
  watchPhone();
  portSheets(p, mo3);
  cls("lrt-panels", s.tidyMenus !== false);
  const hasBg = !!okUrl(p.urls.bg);
  cls("lrt-has-bg", hasBg);
  cls("lrt-split-bg", !!paperSplit(p));
  cls("lrt-hide-stbg", hasBg && p.urls.hideStBg);
  const asgard = !isModern(look) || used.has("asgard");
  const ornate = p.ornate !== false, sealsOn = p.seals?.show !== false;
  const quiet2 = ["flat", "chatapp", "log"].includes(messageLook(p));
  const parchMes = fin.messages === "asgard", edgeBox = fin.messages === "halcyon" || p.chat?.speakers === "edge";
  cls("lrt-ornate", ornate);
  cls("lrt-bars", p.bars === true);
  cls("lrt-no-torn", parchMes && !!p.chat?.mesEdge && p.chat.mesEdge !== "look");
  cls("lrt-no-seals", !parchMes || quiet2 || !sealsOn);
  cls("lrt-dec-corners", p.onbox?.orn === "filigree" && !parchMes && !quiet2 && !edgeBox);
  cls("lrt-dec-names", p.decor?.fleurons === true && fin.names !== "asgard");
  cls("lrt-dec-seals", sealsOn && !parchMes && !quiet2 && fin.messages !== "halcyon");
  for (const [k] of SEAL_POSITIONS) cls("lrt-seal-" + k, sealsOn && (p.seals?.position || "left") === k);
  cls("lrt-menu-rail", menuMode() === "rail");
  cls("lrt-menu-button", menuMode() === "button");
  const bp = BTN_POSITIONS.includes(layout().btnPos) ? layout().btnPos : "tr";
  for (const k of BTN_POSITIONS) cls("lrt-mbtn-" + k, menuMode() === "button" && bp === k);
  const l = layout();
  const side = ["left", "right", "top", "bottom"].includes(l.railSide) ? l.railSide : "left";
  for (const k of ["left", "right", "top", "bottom"]) cls("lrt-rail-" + k, side === k);
  cls("lrt-rail-h", side === "top" || side === "bottom");
  for (const m of ["always", "hover", "toggle"]) cls("lrt-rail-" + m, l.railShow === m);
  cls("lrt-rail-flip", railFlip);
  cls("lrt-pcenter", l.panelStyle === "centre" || menuMode() === "button");
  cls("lrt-roomy", l.panelStyle === "centre" || menuMode() === "button" || (p.glass?.roomy === "on" || p.glass?.roomy !== "off" && look === "glass"));
  cls("lrt-chat-left", l.chatPos === "left");
  cls("lrt-chat-right", l.chatPos === "right");
  const extra = extraClasses(p);
  for (const k of EXTRA_CLASSES) cls(k, extra.has(k));
  document.getElementById("lrt-quick")?.remove();
  renderShortcuts(store().ui?.shortcuts);
  ensureRailTab();
  updateMenuButton();
  updatePhoneBars();
  updateLibrary();
  updateVersionBar();
  updatePcard(p, isFamily("layout", pieceOf(p, "layout")), { ...s.ui?.lore || {}, lore: p.pcard?.loreShow ?? s.ui?.lore?.lore });
  updateMeta(p);
  updateSwipeCount(p);
  placeSwipes();
  updateBoxDeco(p);
  measureOutside();
  schedulePaint();
  scheduleArt();
  updateWsp();
  requestAnimationFrame(() => {
    updatePortrait();
    updateGrip();
  });
}

// src/features/conflicts.js
var sheetLoaded = (part) => [...document.querySelectorAll('link[rel="stylesheet"], style')].some((n) => !n.disabled && (n.getAttribute("href") || n.dataset?.source || "").includes(part));
var CONFLICTS = [
  [() => document.body.classList.contains("yodayo-tavern"), "Yodayo Tavern Theme"],
  [() => sheetLoaded("SillyTavern-MoonlitEchoesTheme/style.css"), "Moonlit Echoes"]
];
function checkConflicts(toast = false) {
  if (!store().enabled) {
    $("#lrt-conflict").prop("hidden", true);
    return;
  }
  const on2 = CONFLICTS.filter(([test]) => {
    try {
      return test();
    } catch {
      return false;
    }
  }).map(([, name]) => name);
  const msg = on2.length ? `${on2.join(" and ")} ${on2.length > 1 ? "are" : "is"} also switched on. ${on2.length > 1 ? "They restyle" : "It restyles"} the same rail, chat and menus, so parts of Yggdrasil (like the rail's green and gold) won't show. Turn ${on2.length > 1 ? "them" : "it"} off in ${on2.length > 1 ? "their" : "its"} own settings or in Manage Extensions.` : "";
  $("#lrt-conflict").text(msg).prop("hidden", !on2.length);
  if (toast && on2.length) {
    const key = "lrt-conflict-told", what = on2.join("|");
    let told = "";
    try {
      told = sessionStorage.getItem(key) || "";
    } catch {
    }
    if (told === what) return;
    try {
      sessionStorage.setItem(key, what);
    } catch {
    }
    const { Popup } = SillyTavern.getContext();
    if (Popup?.show?.text) Popup.show.text("Another theme is switched on", msg);
    else toastr.warning(msg, "Yggdrasil", { timeOut: 12e3 });
  }
}

// src/features/chardesigns.js
import { ensureSettings } from "../../expanded/settings.js";
var KEYS5 = ["nameColor", "dialogueColor", "boxColor", "bannerMode", "nameGradient", "dialogueGradient", "boxGradient", "nameOutlineWidth", "dialogueOutlineWidth"];
function hasCharDesigns() {
  const chars = SillyTavern.getContext().characters || [];
  return chars.some((c) => typeof c?.json_data === "string" && KEYS5.some((k) => c.json_data.includes(`"${k}"`)));
}
async function keepCharDesigns() {
  try {
    const s = ensureSettings();
    if (!s.charDrawerExpanded && !s.charDrawerTakeover) return;
    for (let i = 0; i < 20 && !(SillyTavern.getContext().characters || []).length; i++) await new Promise((r) => setTimeout(r, 500));
    if (!hasCharDesigns()) return;
    s.charDrawerTakeover = false;
    (await import("../../expanded/charDrawer/index.js")).initCharDrawer();
    console.info("[Yggdrasil] character designs from the old character editor are still drawn");
  } catch (e) {
    console.warn("[Yggdrasil] character designs", e);
  }
}

// src/features/around.js
var ON = ["lrt-pc-around-tape", "lrt-pc-around-pin", "lrt-pc-around-clip", "lrt-pc-around-goldring", "lrt-pc-around-hudring", "lrt-pc-around-decoframe", "lrt-pc-around-runering"];
var wanted = () => ON.some((c) => document.documentElement.classList.contains(c));
function add(mes) {
  const col = mes?.querySelector?.(":scope > .mesAvatarWrapper");
  if (!col || col.querySelector(":scope > .lrt-around")) return;
  const i = document.createElement("i");
  i.className = "lrt-around";
  i.setAttribute("aria-hidden", "true");
  col.append(i);
}
var addAll = () => {
  if (wanted()) {
    document.querySelectorAll("#chat > .mes").forEach(add);
    measureAround();
  }
};
var m1 = 0;
var m2 = 0;
function measureNow() {
  const root2 = document.documentElement, av = document.querySelector("#chat .mes .mesAvatarWrapper .avatar");
  const col = av?.closest(".mesAvatarWrapper");
  if (!av || !col || !av.offsetWidth) return;
  const a = av.getBoundingClientRect(), c = col.getBoundingClientRect();
  root2.style.setProperty("--lrt-av-box", `${Math.round(a.width)}px`);
  root2.style.setProperty("--lrt-av-cy", `${Math.round(a.top - c.top + a.height / 2)}px`);
  root2.style.setProperty("--lrt-av-cx", `${Math.round(a.left - c.left + a.width / 2)}px`);
}
function measureAround() {
  if (!wanted()) return;
  requestAnimationFrame(measureNow);
  clearTimeout(m1);
  m1 = setTimeout(measureNow, 450);
  clearTimeout(m2);
  m2 = setTimeout(measureNow, 1500);
}
function initAround() {
  const c = ctx();
  for (const name of ["CHAT_CHANGED", "MORE_MESSAGES_LOADED"]) if (c.eventTypes[name]) c.eventSource.on(c.eventTypes[name], () => setTimeout(() => {
    addAll();
    measureOutside();
  }, 0));
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver((recs) => {
    if (!wanted()) return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) add(n);
  }).observe(chat, { childList: true });
  new MutationObserver(addAll).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  addAll();
}

// src/features/stzfix.js
var BODY_RULE = /^body:has\(\.drawer-content\.maximized\)\s*#top-settings-holder/;
var CSS2 = "html.lrt-stz.lrt-stz #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)) { z-index: 4005; }";
function swapRule() {
  for (const ss of document.styleSheets) {
    if (!/\/style\.css(\?|$)/.test(ss.href || "")) continue;
    let rules;
    try {
      rules = ss.cssRules;
    } catch {
      continue;
    }
    for (let i = rules.length - 1; i >= 0; i--) {
      if (BODY_RULE.test(rules[i].selectorText || "")) {
        ss.deleteRule(i);
        return true;
      }
    }
  }
  return false;
}
var drawers3 = document.getElementsByClassName("drawer-content");
var lifted = () => {
  for (const d of drawers3) if (d.classList.contains("maximized") || d.classList.contains("open")) return true;
  return !!document.getElementById("character_popup")?.classList.contains("open");
};
function initStzFix() {
  if (!swapRule()) return;
  const style = document.createElement("style");
  style.id = "lrt-stz-css";
  style.textContent = CSS2;
  document.head.append(style);
  const root2 = document.documentElement;
  let queued3 = false;
  const check = () => {
    queued3 = false;
    const on2 = lifted();
    if (root2.classList.contains("lrt-stz") !== on2) root2.classList.toggle("lrt-stz", on2);
  };
  const counts2 = (n) => n.nodeType === 1 && (n.classList.contains("drawer-content") || n.id === "character_popup" || !!n.getElementsByClassName("drawer-content").length);
  new MutationObserver((recs) => {
    if (queued3) return;
    for (const r of recs) {
      if (r.type === "attributes" ? r.target.classList.contains("drawer-content") || r.target.id === "character_popup" : [...r.addedNodes, ...r.removedNodes].some(counts2)) {
        queued3 = true;
        requestAnimationFrame(check);
        return;
      }
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true });
  check();
}

// src/features/mobilepanels.js
var bar = null;
var current = null;
var raf = 0;
function ensureBar() {
  if (bar) return bar;
  bar = document.createElement("div");
  bar.id = "lrt-mback";
  bar.hidden = true;
  bar.innerHTML = '<button type="button" class="lrt-mback-btn"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i><span>Back</span></button><span class="lrt-mback-title"></span>';
  bar.querySelector("button").addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    current?.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
    schedule();
  });
  for (const ev of ["mousedown", "touchstart"]) bar.addEventListener(ev, (e) => e.stopPropagation());
  document.body.appendChild(bar);
  return bar;
}
function titleOf(panel2) {
  const drawer = panel2.closest(".drawer");
  const icon = drawer?.querySelector(".drawer-toggle [title], .drawer-toggle[title]");
  return icon?.getAttribute("title") || panel2.querySelector("h3, h4")?.textContent?.trim() || "Menu";
}
function update() {
  raf = 0;
  const html = document.documentElement;
  const on2 = isPhone() && html.classList.contains("lrt-on") && html.classList.contains("lrt-ph-full");
  const open2 = on2 ? document.querySelector("#top-settings-holder .drawer-content.openDrawer") : null;
  ensureBar();
  current = open2;
  bar.hidden = !open2;
  html.classList.toggle("lrt-mpanel-open", !!open2);
  if (open2) bar.querySelector(".lrt-mback-title").textContent = titleOf(open2);
}
var schedule = () => {
  if (!raf) raf = requestAnimationFrame(update);
};
function watchMobilePanels() {
  const holder = document.getElementById("top-settings-holder");
  if (holder) new MutationObserver(schedule).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class"] });
  new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", schedule);
  schedule();
}

// src/features/panelmode.js
var scrim = null;
var raf2 = 0;
var openPanel = () => document.querySelector("#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen)");
var centred = () => document.documentElement.classList.contains("lrt-on") && document.documentElement.classList.contains("lrt-pcenter") && !isPhone();
function update2() {
  raf2 = 0;
  if (!scrim) {
    scrim = document.createElement("div");
    scrim.id = "lrt-scrim";
    scrim.setAttribute("aria-hidden", "true");
    document.body.appendChild(scrim);
  }
  document.documentElement.classList.toggle("lrt-panel-open", centred() && !!openPanel());
}
var schedule2 = () => {
  if (!raf2) raf2 = requestAnimationFrame(update2);
};
function onKey2(e) {
  if (e.key !== "Escape" || !document.documentElement.classList.contains("lrt-panel-open")) return;
  if (document.querySelector('dialog[open], .popup[open], #shadow_popup[style*="display: block"], .select2-container--open, #lrt-fp-pop:not([hidden])')) return;
  const panel2 = openPanel();
  if (!panel2) return;
  e.preventDefault();
  panel2.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
}
function watchPanelMode() {
  const holder = document.getElementById("top-settings-holder");
  if (holder) new MutationObserver(schedule2).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class"] });
  new MutationObserver(schedule2).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", schedule2);
  document.addEventListener("keydown", onKey2);
  schedule2();
}

// src/features/breaks.js
var BREAK_LINE = /^[ \t]*(?:([-*_])(?:[ \t]*\1){2,}|⁂|[*•◆◇❖✦][ \t]+[*•◆◇❖✦][ \t]+[*•◆◇❖✦])[ \t]*$/;
var FENCE = /^[ \t]*(```|~~~)/;
function markBreaks(mes) {
  if (typeof mes !== "string" || !mes) return mes;
  if (!/[-*_⁂•◆◇❖✦]/.test(mes)) return mes;
  const lines = mes.split("\n");
  let fence = null, changed = false;
  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].match(FENCE);
    if (f) {
      fence = fence ? fence === f[1] ? null : fence : f[1];
      continue;
    }
    if (fence) continue;
    if (BREAK_LINE.test(lines[i])) {
      lines[i] = "\n---\n";
      changed = true;
    }
  }
  return changed ? lines.join("\n") : mes;
}
var hooked = false;
function watchBreaks() {
  if (hooked) return;
  const mf = ctx().messageFormatter;
  if (!mf?.addHook) {
    console.warn("[Yggdrasil] this SillyTavern has no message-formatting hooks; scene breaks are left to Markdown");
    return;
  }
  mf.addHook((mes, info) => {
    if (info?.isReasoning) return mes;
    try {
      return store().enabled ? markBreaks(mes) : mes;
    } catch {
      return mes;
    }
  }, { stage: mf.stage?.AFTER_REGEX ?? "afterRegex" });
  hooked = true;
}

// src/features/thinking.js
var BTN2 = "lrt-think-btn";
function addButton(mes) {
  if (!(mes instanceof HTMLElement) || !mes.classList.contains("mes")) return;
  const row = mes.querySelector(".mes_buttons");
  if (!row || row.querySelector("." + BTN2)) return;
  const b = document.createElement("div");
  b.className = `mes_button ${BTN2} fa-solid fa-lightbulb`;
  b.title = "Show thinking";
  b.setAttribute("role", "button");
  b.tabIndex = 0;
  const edit = row.querySelector(":scope > .mes_edit");
  row.insertBefore(b, edit || null);
}
function toggle(btn3) {
  const mes = btn3.closest(".mes");
  if (!mes) return;
  const on2 = !mes.classList.contains("lrt-think-shown");
  mes.classList.toggle("lrt-think-shown", on2);
  btn3.title = on2 ? "Hide thinking" : "Show thinking";
  const details = mes.querySelector(".mes_reasoning_details");
  if (details && on2) details.open = true;
}
function watchThinking() {
  const chat = document.getElementById("chat");
  if (!chat) return;
  chat.querySelectorAll(":scope > .mes").forEach(addButton);
  new MutationObserver((list2) => {
    for (const m of list2) m.addedNodes.forEach(addButton);
  }).observe(chat, { childList: true });
  chat.addEventListener("click", (e) => {
    const b = e.target instanceof Element && e.target.closest("." + BTN2);
    if (!b) return;
    e.stopPropagation();
    toggle(b);
  });
  chat.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target instanceof Element && e.target.classList.contains(BTN2)) {
      e.preventDefault();
      toggle(e.target);
    }
  });
}

// src/features/saved.js
var FILE = "yggdrasil-saved-themes.json";
var URL_PATH = "/user/files/" + FILE;
var SKIP = /* @__PURE__ */ new Set(["builtin"]);
var fileReady = false;
function hideSaved(s, v) {
  Object.defineProperty(s, "saved", { value: v, writable: true, enumerable: false, configurable: true });
}
var saved = () => {
  const s = store();
  if (!s.savedInFile) return s.saved ??= {};
  if (!Object.prototype.hasOwnProperty.call(s, "saved")) hideSaved(s, {});
  else if (Object.prototype.propertyIsEnumerable.call(s, "saved")) hideSaved(s, s.saved || {});
  return s.saved;
};
var savedAt = () => store().savedAt ??= {};
var savedOf = (id) => saved()[id];
function differs(savedVal, liveVal) {
  if (savedVal && typeof savedVal === "object" && !Array.isArray(savedVal)) {
    if (!liveVal || typeof liveVal !== "object") return true;
    return Object.keys(savedVal).some((k) => !SKIP.has(k) && differs(savedVal[k], liveVal[k]));
  }
  if (liveVal === void 0) return false;
  if (Array.isArray(savedVal)) return JSON.stringify(savedVal) !== JSON.stringify(liveVal);
  return String(savedVal ?? "").toLowerCase() !== String(liveVal ?? "").toLowerCase();
}
var memo = /* @__PURE__ */ new Map();
var forgetUnsaved = () => memo.clear();
function isUnsaved(id) {
  if (memo.has(id)) return memo.get(id);
  if (!memo.size) queueMicrotask(() => memo.clear());
  const v = isUnsavedNow(id);
  memo.set(id, v);
  return v;
}
function isUnsavedNow(id) {
  const sv = savedOf(id), live = store().profiles[id];
  if (!sv || !live) return false;
  return differs(restoreInto(structuredClone(live), sv.theme), live);
}
function deepAssign(target2, src) {
  for (const [k, v] of Object.entries(src)) {
    if (SKIP.has(k)) continue;
    if (v && typeof v === "object" && !Array.isArray(v)) deepAssign(target2[k] && typeof target2[k] === "object" ? target2[k] : target2[k] = {}, v);
    else target2[k] = structuredClone(v);
  }
  return target2;
}
function toBase64(text3) {
  const bytes = new TextEncoder().encode(text3);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(bin);
}
var writing = Promise.resolve();
function writeFile() {
  if (store().savedInFile && !fileReady) return writing;
  const body = JSON.stringify({ yggdrasilSaved: 1, at: Date.now(), saved: saved() });
  writing = writing.then(async () => {
    try {
      const r = await fetch("/api/files/upload", {
        method: "POST",
        headers: ctx().getRequestHeaders(),
        body: JSON.stringify({ name: FILE, data: toBase64(body) })
      });
      if (!r.ok) throw new Error(r.status + " " + await r.text());
    } catch (e) {
      console.warn("[Yggdrasil] could not write saved themes file", e);
      toastr.warning("The theme was saved in your settings, but the backup file couldn't be written.", "Yggdrasil");
    }
  });
  return writing;
}
async function readFile() {
  try {
    const r = await fetch(URL_PATH, { cache: "no-store" });
    if (!r.ok) return null;
    const data = await r.json();
    return data?.yggdrasilSaved && data.saved && typeof data.saved === "object" ? data : null;
  } catch {
    return null;
  }
}
function saveTheme(id) {
  const p = store().profiles[id];
  if (!p) return;
  if (store().savedInFile && !fileReady) {
    toastr.warning("Saved themes aren't loaded (their file could not be read). Reload and try again.", "Yggdrasil");
    return;
  }
  const copy = structuredClone(p);
  for (const k of SKIP) delete copy[k];
  const at = Date.now();
  saved()[id] = { at, theme: copy };
  savedAt()[id] = at;
  save();
  return writeFile();
}
function restoreInto(p, t) {
  deepAssign(p, t);
  if (!t.av) p.av = migrateAv(p);
  p.av = { ...AV_DEFAULTS, ...p.av };
  if (!p.av.from) p.av.from = p.look || "asgard";
  if (t.decorV !== 1) migrateDecor(p);
  if (t.decor?.v !== 2) migrateDecor2(p);
  if (t.names?.v !== 2 && t.names?.v !== 3) {
    p.names = { ...t.names || {} };
    p.names = migrateNames(p);
  }
  if (p.names?.v === 2) migrateNames3(p);
  if (!t.comp) p.comp = migrateComp(p);
  if (!t.pan) p.pan = migratePan(p);
  if (!t.bar) p.bar = migrateBar(p);
  if (!t.box) p.box = migrateBox(p);
  for (const k of ["ctl", "scr", "typ", "swc", "onbox", "pcard"]) if (!t[k]) delete p[k];
  if (!t.v353frame) {
    delete p.v353frame;
    migrate353(p, store().layout);
  }
  migrateCtl(p);
  migrateSwc(p);
  migrateOnbox(p);
  migratePcard(p, store().ui?.lore?.lore);
  if (p.meta) {
    if (!t.meta?.v) delete p.meta.v;
    migrateMeta(p);
  }
  p.box = { ...BOX_DEFAULTS, ...p.box };
  if (!p.box.from) p.box.from = p.look || "asgard";
  return p;
}
function revertTheme(id) {
  const sv = savedOf(id), p = store().profiles[id];
  if (!sv || !p) return false;
  restoreInto(p, sv.theme);
  save();
  return true;
}
function forgetTheme(id) {
  if (!saved()[id]) return;
  delete saved()[id];
  delete savedAt()[id];
  save();
  writeFile();
}
var dropping = (id) => (store().dropSaved || []).includes(id);
function dropRetired() {
  const s = store(), ids2 = s.dropSaved;
  if (!ids2?.length) return false;
  for (const id of ids2) {
    delete saved()[id];
    delete savedAt()[id];
  }
  delete s.dropSaved;
  save();
  return true;
}
function forgetAll() {
  const s = store();
  if (s.savedInFile) hideSaved(s, {});
  else s.saved = {};
  s.savedAt = {};
  save();
  writeFile();
}
function saveAllOnce() {
  const s = store();
  if (s.savedSeeded) return false;
  for (const id of Object.keys(s.profiles)) {
    const copy = structuredClone(s.profiles[id]);
    for (const k of SKIP) delete copy[k];
    const at = Date.now();
    saved()[id] = { at, theme: copy };
    savedAt()[id] = at;
  }
  s.savedSeeded = true;
  save();
  writeFile();
  return true;
}
async function restoreFromFile() {
  const file = await readFile();
  const s = store();
  if (s.savedInFile) return restoreFileOnly(file);
  fileReady = true;
  if (!file) {
    dropRetired();
    if (s.savedSeeded && Object.keys(saved()).length) {
      await writeFile();
      await moveToFile();
    }
    return [];
  }
  const back = [];
  for (const [id, entry] of Object.entries(file.saved)) {
    if (!entry?.theme || !entry.at || dropping(id)) continue;
    const mine = saved()[id];
    if (mine && mine.at >= entry.at) continue;
    saved()[id] = entry;
    if (s.profiles[id]) deepAssign(s.profiles[id], entry.theme);
    else s.profiles[id] = { ...structuredClone(entry.theme), builtin: false };
    back.push(entry.theme.name || id);
  }
  const dropped = dropRetired();
  const newer = dropped || Object.entries(saved()).some(([id, e]) => !file.saved[id] || e.at > file.saved[id].at);
  if (back.length) save();
  if (newer) await writeFile();
  await moveToFile();
  return back;
}
async function moveToFile() {
  const s = store(), mine = saved();
  if (s.savedInFile || !Object.keys(mine).length) return;
  const back = await readFile();
  const ok = back && Object.entries(mine).every(([id, e]) => back.saved[id]?.at === e.at && JSON.stringify(back.saved[id].theme) === JSON.stringify(e.theme));
  if (!ok) {
    console.warn("[Yggdrasil] saved themes stay in the settings for now: the file did not read back the same");
    return;
  }
  s.savedAt = Object.fromEntries(Object.entries(mine).map(([id, e]) => [id, e.at]));
  s.savedInFile = true;
  hideSaved(s, mine);
  save();
  console.log("[Yggdrasil] saved themes now live in user/files/" + FILE + " only");
}
function restoreFileOnly(file) {
  const s = store();
  if (!file) {
    console.warn("[Yggdrasil] " + FILE + " could not be read: saved themes are not loaded, and the file is left alone");
    toastr.warning("Your saved themes file (" + FILE + ") could not be read, so Save and Revert are unavailable until a reload reads it. Nothing was changed.", "Yggdrasil", { timeOut: 12e3 });
    return [];
  }
  hideSaved(s, {});
  const back = [], at = savedAt();
  for (const [id, entry] of Object.entries(file.saved)) {
    if (!entry?.theme || !entry.at || dropping(id)) continue;
    s.saved[id] = entry;
    if ((at[id] || 0) < entry.at) {
      if (s.profiles[id]) deepAssign(s.profiles[id], entry.theme);
      else s.profiles[id] = { ...structuredClone(entry.theme), builtin: false };
      at[id] = entry.at;
      back.push(entry.theme.name || id);
    }
  }
  for (const id of Object.keys(at)) if (!file.saved[id]) delete at[id];
  fileReady = true;
  if (back.length) save();
  if (store().dropSaved?.length) {
    dropRetired();
    writeFile();
  }
  return back;
}
function watchTabs() {
  if (typeof BroadcastChannel === "undefined") return;
  const me = Date.now() + Math.random();
  const ch = new BroadcastChannel("yggdrasil-tabs");
  let warned = false;
  ch.onmessage = (e) => {
    if (e.data?.type !== "hello" || !(e.data.at > me) || warned) return;
    warned = true;
    toastr.warning("SillyTavern was opened in another tab. Reload or close this one: if it saves, it can put old settings back over your changes.", "Yggdrasil: old tab", { timeOut: 0, extendedTimeOut: 0, closeButton: true, tapToDismiss: false });
  };
  ch.postMessage({ type: "hello", at: me });
}

// src/features/tidy.js
var FILE2 = "settings-archive-removed-extensions.json";
var GONE = [
  "modern_tavern_ui",
  "UIBedazzler",
  "EchoText",
  "echotext",
  "st_copilot",
  "charMemory",
  "Megumin-Suite",
  "third-party/rpg-companion-sillytavern",
  "third-party/Dooms-Enhancement-Suite",
  "WorldTracker",
  "SillyTavernCharacterGallery",
  "scenepulse",
  "yodayoTavernTheme",
  "simpleStatTracker",
  "BotBrowser",
  "deeplore",
  "npc_tracker",
  "openvault",
  "SillyTavern-TypefaceR",
  "Guinevere-UI-Extension",
  "seeker",
  "CharacterVaultExport",
  "npcNames",
  "stNicknames"
];
function toBase642(text3) {
  const bytes = new TextEncoder().encode(text3);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(bin);
}
async function tidyRemovedExtensions() {
  const s = store();
  if (s.tidiedRemoved) return 0;
  const E = ctx().extensionSettings || {};
  const here = GONE.filter((k) => k in E);
  if (!here.length) {
    s.tidiedRemoved = Date.now();
    return 0;
  }
  const data = Object.fromEntries(here.map((k) => [k, E[k]]));
  try {
    let old = null;
    try {
      const r = await fetch("/user/files/" + FILE2, { cache: "no-store" });
      if (r.ok) old = await r.json();
    } catch {
    }
    const body = JSON.stringify({ yggdrasilArchive: 1, at: Date.now(), note: "Settings of extensions that were no longer installed, moved out of settings.json by Yggdrasil 3.64.7", data: { ...old?.data || {}, ...data } });
    const up = await fetch("/api/files/upload", { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: FILE2, data: toBase642(body) }) });
    if (!up.ok) throw new Error("upload " + up.status);
    const back = await (await fetch("/user/files/" + FILE2, { cache: "no-store" })).json();
    if (here.some((k) => JSON.stringify(back?.data?.[k]) !== JSON.stringify(data[k]))) throw new Error("the archive did not read back the same");
  } catch (e) {
    console.warn("[Yggdrasil] settings of removed extensions stay for now", e);
    return 0;
  }
  for (const k of here) delete E[k];
  s.tidiedRemoved = Date.now();
  ctx().saveSettingsDebounced();
  const kb2 = Math.round(JSON.stringify(data).length / 1024);
  console.log(`[Yggdrasil] moved the settings of ${here.length} removed extensions (${kb2} KB) to user/files/${FILE2}`);
  return kb2;
}

// src/features/splash.js
var ELDER = Array.from("ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ");
var FUTHORC = Array.from("ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠᛢᛣᚸᛤ");
var SPLASH_RUNES = [["24", "24: Elder Futhark"], ["33", "33: Anglo-Saxon futhorc"], ["48", "48: Elder Futhark, twice round"]];
var SPLASH_HOLDS = [["0", "No pause"], ["400", "A moment (0.4 s)"], ["800", "Longer (0.8 s)"], ["1500", "Savour it (1.5 s)"]];
var START = 34;
var STEPS = [
  ["/api/avatars/get", 46, "Gathering personas", "Gathering the threads"],
  ["/api/characters/all", 70, "Loading characters", "Gathering the threads"],
  ["/api/backgrounds/all", 84, "Hanging backgrounds", "The branches spread"],
  [null, 100, "Opening world info", "The branches spread"]
  // the rest of start-up, until APP_INITIALIZED
];
var EARLY = [[17, "Waking extensions"], [START, "Reading settings"]];
var SEAL_URL = EXT_ROOT + "assets/seal.svg";
var FONT_URL = EXT_ROOT + "assets/NotoSansRunic.woff2";
var paths = null;
function loadPaths() {
  paths ??= fetch(SEAL_URL).then((r) => r.ok ? r.text() : Promise.reject(r.status)).then((txt) => {
    const doc = new DOMParser().parseFromString(txt, "image/svg+xml");
    const d = (id) => doc.getElementById(id)?.getAttribute("d") || "";
    const out = { knot: d("ygg-seal-knot"), tree: d("ygg-seal-tree") };
    if (!out.knot || !out.tree) throw new Error("seal.svg has no knot/tree paths");
    return out;
  }).catch((e) => {
    paths = null;
    throw e;
  });
  return paths;
}
function css() {
  if (document.getElementById("ygg-splash-css")) return;
  const st = document.createElement("style");
  st.id = "ygg-splash-css";
  st.textContent = `
@font-face { font-family: 'Ygg Runic'; src: url("${FONT_URL}") format('woff2'); font-display: block; unicode-range: U+16A0-16FF; }
#loader.splash-screen.ygg-live { gap: 0; }
dialog.popup.ygg-splash-pop, dialog.popup.ygg-splash-pop .popup-body, dialog.popup.ygg-splash-pop .popup-content {
  background: transparent !important; border-color: transparent !important; box-shadow: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
dialog.popup.ygg-splash-pop::before, dialog.popup.ygg-splash-pop::after { display: none !important; }
#loader.splash-screen.ygg-live::before, #loader.splash-screen.ygg-live::after,
#loader.splash-screen.ygg-live > :not(#ygg-splash) { display: none !important; }
#ygg-splash { --ys: min(68vmin, 460px); --ygg-p: 0; display: flex; flex-direction: column; align-items: center; gap: calc(var(--ys) * .035);
  color: var(--lrt-accent, var(--ygg-splash-colour, #d9b46a)); text-align: center; pointer-events: none; user-select: none; }
#ygg-splash .ygg-ss-seal { position: relative; width: var(--ys); height: var(--ys); flex: none; }
#ygg-splash svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
#ygg-splash .ygg-ss-ring { fill: none; stroke: currentColor; opacity: calc(.3 + .7 * var(--ygg-p)); }
#ygg-splash .ygg-ss-dim { fill: currentColor; opacity: .2; }
#ygg-splash .ygg-ss-lit { fill: currentColor; }
#ygg-splash .ygg-ss-tree { fill: currentColor; opacity: calc(.25 + .75 * var(--ygg-p)); }
#ygg-splash .ygg-ss-rune { position: absolute; left: 50%; top: 50%; font: 400 calc(var(--ys) * var(--ygg-rf, .038)) / 1 'Ygg Runic', 'Segoe UI Historic', 'Noto Sans Runic', serif;
  opacity: 0; transition: opacity .35s ease; }
#ygg-splash.ghost .ygg-ss-rune { opacity: .12; }
#ygg-splash .ygg-ss-rune.on { opacity: 1; text-shadow: 0 0 calc(var(--ys) * .011) currentColor, 0 0 calc(var(--ys) * .035) currentColor; }
#ygg-splash .ygg-ss-rune > span { display: inline-block; }
#ygg-splash .ygg-ss-rune.new > span { animation: ygg-ss-flare .7s ease-out both; }
#ygg-splash .ygg-ss-title { font: 600 calc(var(--ys) * .068) / 1.1 var(--lrt-font-head, 'Cinzel', Georgia, serif); letter-spacing: .32em; margin: calc(var(--ys) * .03) 0 0 .32em; }
#ygg-splash .ygg-ss-line { font: italic 400 calc(var(--ys) * .046) / 1.3 var(--lrt-font-chat, Georgia, serif); color: var(--lrt-text, #ece4d3); opacity: .8; }
#ygg-splash .ygg-ss-status { display: flex; align-items: center; gap: .9em; font: 500 calc(var(--ys) * .028) / 1 var(--lrt-font-ui, Georgia, serif);
  letter-spacing: .22em; text-transform: uppercase; color: var(--lrt-muted, #a99f8c); }
#ygg-splash .ygg-ss-status i { width: 1px; height: 1.1em; background: currentColor; opacity: .5; }
#ygg-splash .ygg-ss-pct { color: var(--lrt-accent, #d9b46a); min-width: 3.2em; text-align: left; font-variant-numeric: tabular-nums; }
#ygg-splash.done .ygg-ss-seal { animation: ygg-ss-ready 1.4s ease-in-out infinite; }
#ygg-splash.done .ygg-ss-art { filter: drop-shadow(0 0 calc(var(--ys) * .012) currentColor); }
@keyframes ygg-ss-flare { 0% { transform: scale(1.9); filter: brightness(2.4); } 100% { transform: none; filter: none; } }
@keyframes ygg-ss-ready { 0%, 100% { filter: brightness(1); } 40% { filter: brightness(1.45); } }
@media (prefers-reduced-motion: reduce) { #ygg-splash .ygg-ss-rune.new > span, #ygg-splash.done .ygg-ss-seal { animation: none; } }
html.lrt-still #ygg-splash .ygg-ss-rune.new > span, html.lrt-still #ygg-splash.done .ygg-ss-seal { animation: none; }
#ygg-splash-try { position: fixed; inset: 0; z-index: 100000; display: grid; place-items: center; cursor: pointer;
  background: radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--lrt-bg, #0d0b14) 90%, var(--lrt-accent, #d9b46a) 10%), var(--lrt-bg, #0d0b14) 65%);
  transition: opacity .45s ease, filter .45s ease; }
#ygg-splash-try.out { opacity: 0; filter: blur(15px); }`;
  document.head.append(st);
}
function build2(p0, opts) {
  const n = opts.runes === "24" ? 24 : opts.runes === "33" ? 33 : 48;
  const glyphs = n === 24 ? ELDER : n === 33 ? FUTHORC : ELDER.concat(ELDER);
  const rf = n === 24 ? 0.052 : n === 33 ? 0.0457 : 0.038;
  const el2 = document.createElement("div");
  el2.id = "ygg-splash";
  el2.setAttribute("role", "progressbar");
  el2.setAttribute("aria-label", "SillyTavern is loading");
  el2.setAttribute("aria-valuemin", "0");
  el2.setAttribute("aria-valuemax", "100");
  el2.classList.toggle("ghost", !!opts.ghost);
  el2.style.setProperty("--ygg-rf", String(rf));
  const runes = glyphs.map((g, i) => `<span class="ygg-ss-rune" style="transform: translate(-50%, -50%) rotate(${(i * 360 / n).toFixed(2)}deg) translateY(calc(var(--ys) * -.4413))"><span>${g}</span></span>`).join("");
  el2.innerHTML = `<div class="ygg-ss-seal">
<svg viewBox="0 0 460 460" aria-hidden="true">
<circle class="ygg-ss-ring" cx="230" cy="230" r="225" stroke-width="1.6"></circle>
<circle class="ygg-ss-ring" cx="230" cy="230" r="186" stroke-width="1"></circle>
<svg class="ygg-ss-art" x="50.2" y="50.2" width="359.6" height="359.6" viewBox="0 0 1000 1000" overflow="visible">
<defs><path id="ygg-ss-knot" fill-rule="evenodd" d="${p0.knot}"></path><clipPath id="ygg-ss-clip"><path d="M500 500Z"></path></clipPath></defs>
<use class="ygg-ss-dim" href="#ygg-ss-knot"></use>
<use class="ygg-ss-lit" href="#ygg-ss-knot" clip-path="url(#ygg-ss-clip)"></use>
<path class="ygg-ss-tree" fill-rule="evenodd" d="${p0.tree}"></path>
</svg></svg>${runes}</div>
<div class="ygg-ss-title">YGGDRASIL</div>
<div class="ygg-ss-line"></div>
<div class="ygg-ss-status"><span class="ygg-ss-stage"></span><i></i><span class="ygg-ss-pct"></span></div>`;
  const spans = [...el2.querySelectorAll(".ygg-ss-rune")];
  const wedge = el2.querySelector("#ygg-ss-clip path");
  const line = el2.querySelector(".ygg-ss-line"), stage = el2.querySelector(".ygg-ss-stage"), pct = el2.querySelector(".ygg-ss-pct");
  let lit = 0, shown = -1;
  function paint6(p, label, text3) {
    const f = Math.max(0, Math.min(1, p / 100)), whole = Math.floor(f * 100);
    el2.style.setProperty("--ygg-p", f.toFixed(3));
    const want = Math.floor(f * n + 1e-9);
    if (want !== lit) {
      for (let i = 0; i < n; i++) spans[i].classList.toggle("on", i < want);
      spans[lit - 1]?.classList.remove("new");
      if (want > lit && want < n) spans[want - 1].classList.add("new");
      lit = want;
    }
    if (f >= 1) wedge.setAttribute("d", "M-60 -60H1060V1060H-60Z");
    else if (f <= 0) wedge.setAttribute("d", "M500 500Z");
    else {
      const a = f * 2 * Math.PI, x = 500 + 600 * Math.sin(a), y = 500 - 600 * Math.cos(a);
      wedge.setAttribute("d", `M500 500L500 -100A600 600 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}Z`);
    }
    if (whole !== shown) {
      shown = whole;
      pct.textContent = whole + "%";
      el2.setAttribute("aria-valuenow", String(whole));
    }
    if (stage.textContent !== label) stage.textContent = label;
    if (line.textContent !== text3) line.textContent = text3;
    el2.classList.toggle("done", f >= 1);
  }
  return { el: el2, paint: paint6 };
}
function words(p, step) {
  if (p >= 100) return ["Ready", "The World Tree wakes"];
  if (p < START) {
    const e = EARLY.find(([to]) => p < to) || EARLY[EARLY.length - 1];
    return [e[1], "The roots stir"];
  }
  const s = STEPS[Math.min(step, STEPS.length - 1)];
  return [s[2], s[3]];
}
var running = false;
function startSplash() {
  const o = ui().splash || {};
  const host = document.querySelector("#loader.splash-screen");
  if (running || o.on === false || !host) return;
  running = true;
  css();
  const ended = /* @__PURE__ */ new Set();
  let obs = null;
  try {
    obs = new PerformanceObserver((list2) => {
      for (const e of list2.getEntries()) ended.add(new URL(e.name, location.href).pathname);
    });
    obs.observe({ type: "resource", buffered: true });
  } catch {
  }
  let p = 0, step = 0, ready = false, seal = null, raf3 = 0, last2 = performance.now();
  let finish = null;
  const hold = Math.max(0, Math.min(3e3, Number(o.hold ?? 400) || 0));
  function frame(now) {
    if (seal ? !seal.el.isConnected : !document.querySelector("#loader.splash-screen")) {
      obs?.disconnect();
      return;
    }
    const dt = Math.min(100, now - last2) / 16.7;
    last2 = now;
    while (step < STEPS.length - 1 && ended.has(STEPS[step][0])) step++;
    const done = step > 0 ? STEPS[step - 1][1] : START;
    let goal;
    if (ready) goal = 100;
    else if (p < done - 0.5) goal = done;
    else goal = null;
    if (goal !== null) p += Math.max((goal - p) * (ready ? 0.3 : 0.14), ready ? 2.5 : 0.35) * dt;
    else p += Math.max(0, (STEPS[step][1] - 4 - p) * 6e-3) * dt;
    p = Math.min(ready ? 100 : 99, p);
    if (seal) seal.paint(p, ...words(p, step));
    if (ready && p >= 100) {
      if (finish) {
        const f = finish;
        finish = null;
        setTimeout(f, hold);
      }
      obs?.disconnect();
      return;
    }
    raf3 = requestAnimationFrame(frame);
  }
  loadPaths().then((d) => {
    const box = document.querySelector("#loader.splash-screen");
    if (!box || !box.isConnected) return;
    const t = performance.now();
    seal = build2(d, o);
    seal.paint(p, ...words(p, step));
    box.prepend(seal.el);
    box.classList.add("ygg-live");
    box.closest("dialog")?.classList.add("ygg-splash-pop");
    console.debug(`[Yggdrasil] loading screen: live seal drawn in ${Math.round(performance.now() - t)} ms`);
  }).catch((e) => console.warn("[Yggdrasil] loading screen: seal artwork not loaded", e));
  raf3 = requestAnimationFrame(frame);
  const { eventSource, event_types } = SillyTavern.getContext();
  const onInit = () => {
    eventSource.removeListener(event_types.APP_INITIALIZED, onInit);
    if (!seal || !document.querySelector("#loader.splash-screen")) {
      cancelAnimationFrame(raf3);
      obs?.disconnect();
      return;
    }
    ready = true;
    return new Promise((res) => {
      finish = res;
      setTimeout(() => {
        if (finish) {
          finish = null;
          res();
        }
      }, 1600 + hold);
    });
  };
  (eventSource.makeLast ? eventSource.makeLast.bind(eventSource) : eventSource.on.bind(eventSource))(event_types.APP_INITIALIZED, onInit);
}
async function playSplash() {
  if (document.getElementById("ygg-splash-try")) return;
  css();
  let d;
  try {
    d = await loadPaths();
  } catch {
    toastr.warning("The seal artwork (assets/seal.svg) could not be loaded.", "Yggdrasil");
    return;
  }
  const o = ui().splash || {};
  const hold = Math.max(0, Math.min(3e3, Number(o.hold ?? 400) || 0));
  const wrap = document.createElement("div");
  wrap.id = "ygg-splash-try";
  wrap.title = "Click to close";
  const seal = build2(d, o);
  wrap.append(seal.el);
  document.body.append(wrap);
  const marks = [700, 1500, 2300, 3e3];
  const t0 = performance.now();
  let p = 0, last2 = t0, closed = false;
  const close2 = () => {
    if (closed) return;
    closed = true;
    wrap.classList.add("out");
    setTimeout(() => wrap.remove(), 480);
  };
  wrap.addEventListener("click", close2);
  function frame(now) {
    if (closed) return;
    const t = now - t0, dt = Math.min(100, now - last2) / 16.7;
    last2 = now;
    const step = marks.slice(0, 3).filter((m) => t >= m).length;
    const ready = t >= marks[3];
    const done = step > 0 ? STEPS[step - 1][1] : START;
    const early = t < 500;
    const goal = ready ? 100 : early ? START * (t / 500) : p < done - 0.5 ? done : null;
    if (goal !== null) p += Math.max((goal - p) * 0.14, ready ? 1.1 : 0.35) * dt;
    else p += Math.max(0, (STEPS[step][1] - 4 - p) * 6e-3) * dt;
    p = Math.min(ready ? 100 : early ? START : 99, p);
    seal.paint(p, ...words(p, step));
    if (ready && p >= 100) {
      setTimeout(close2, hold + 300);
      return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// index.js
var started2 = false;
function init() {
  if (started2) return;
  started2 = true;
  adoptOldSettings();
  if (oldStillOn()) {
    toastr.warning('Asgard Rail is now Yggdrasil, and the old copy is still switched on. Turn off "Asgard Rail" in Manage Extensions (or delete its folder) and reload.', "Yggdrasil", { timeOut: 0, extendedTimeOut: 0, closeButton: true });
  }
  store();
  startSplash();
  $("#extensions_settings2").append(panelShell());
  watchPanel();
  addWandEntry();
  onGlyphDrawn(apply);
  apply();
  document.addEventListener("keydown", onRailKey, true);
  let raf3 = 0;
  let wasPhone = isPhone();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(raf3);
    raf3 = requestAnimationFrame(() => {
      if (isPhone() !== wasPhone) {
        wasPhone = isPhone();
        snapPhoneShared();
        apply();
        if (customizeOpen() || document.getElementById("lrt-drawer")?.getClientRects().length) syncPanel();
      }
      positionPortrait();
    });
  });
  restorePin();
  watchSheets();
  watchSwipes();
  watchSpeakers();
  watchArt();
  keepCharDesigns();
  initMeta();
  initPcard();
  initSwipeCount();
  initBoxDeco();
  initAround();
  initStzFix();
  watchMobilePanels();
  watchPanelMode();
  watchSections();
  watchWsp();
  watchBreaks();
  watchThinking();
  setTimeout(checkFresh, 1500);
  setTimeout(() => checkConflicts(true), 2500);
  setTimeout(offerBaseTheme, 3e3);
  watchTabs();
  restoreFromFile().then((back) => {
    saveAllOnce();
    tidyRemovedExtensions().catch(() => {
    });
    snapPhoneShared();
    if (back.length) {
      apply();
      syncPanel();
      toastr.info(`Put back your saved version of ${back.join(", ")}. Your settings had been overwritten by an older copy.`, "Yggdrasil", { timeOut: 12e3 });
    } else syncPanel();
  });
}
jQuery(() => {
  const { eventSource, event_types } = SillyTavern.getContext();
  if (document.getElementById("extensions_settings2")) init();
  eventSource.on(event_types.APP_READY, init);
  const panelShowing = () => customizeOpen() || !!document.getElementById("lrt-drawer")?.getClientRects().length;
  const syncIfShowing = () => {
    if (panelShowing()) syncPanel();
  };
  if (event_types.CHAT_CHANGED) eventSource.on(event_types.CHAT_CHANGED, () => {
    if (started2) {
      apply();
      syncIfShowing();
      setTimeout(syncIfShowing, 900);
    }
  });
  let lastShown = "";
  const recheck = () => {
    if (!started2) return;
    forgetShowing();
    const id = effectiveId();
    if (lastShown && id !== lastShown) {
      apply();
      syncIfShowing();
    }
    lastShown = id;
  };
  try {
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recheck);
  } catch {
  }
  setInterval(recheck, 6e4);
  if (event_types.CHAT_CHANGED) eventSource.on(event_types.CHAT_CHANGED, () => {
    lastShown = "";
    setTimeout(recheck, 0);
  });
  $(document).on("click", "#lrt-panel > .inline-drawer-toggle, #extensions-settings-button", () => setTimeout(syncIfShowing, 60));
});
export {
  letterFor as features_art__letterFor,
  scheduleArt as features_art__scheduleArt,
  baseThemeActive as features_basetheme__baseThemeActive,
  baseThemeInstalled as features_basetheme__baseThemeInstalled,
  useBaseTheme as features_basetheme__useBaseTheme,
  checkConflicts as features_conflicts__checkConflicts,
  previewParts as features_pcard__previewParts,
  comboFromEvent as features_rail__comboFromEvent,
  ensureRailTab as features_rail__ensureRailTab,
  resetRailFlip as features_rail__resetRailFlip,
  MARK as features_railicons__MARK,
  emblemNow as features_railicons__emblemNow,
  followOf as features_railicons__followOf,
  railButtons as features_railicons__railButtons,
  forgetAll as features_saved__forgetAll,
  forgetTheme as features_saved__forgetTheme,
  forgetUnsaved as features_saved__forgetUnsaved,
  isUnsaved as features_saved__isUnsaved,
  revertTheme as features_saved__revertTheme,
  saveTheme as features_saved__saveTheme,
  savedOf as features_saved__savedOf,
  writeFile as features_saved__writeFile,
  updateSections as features_sections__updateSections,
  updateGrip as features_sheets__updateGrip,
  iconHtml as features_shortcuts__iconHtml,
  shortcutTargets as features_shortcuts__shortcutTargets,
  chatSpeakers as features_speakers__chatSpeakers,
  onSpeakersMeasured as features_speakers__onSpeakersMeasured,
  schedulePaint as features_speakers__schedulePaint,
  speakerKey as features_speakers__speakerKey,
  loadSpeed as features_speedgate__loadSpeed,
  speedCheckOn as features_speedgate__speedCheckOn,
  SPLASH_HOLDS as features_splash__SPLASH_HOLDS,
  SPLASH_RUNES as features_splash__SPLASH_RUNES,
  playSplash as features_splash__playSplash,
  FONT_CATALOG as fonts_catalog__FONT_CATALOG,
  FONT_CATEGORIES as fonts_catalog__FONT_CATEGORIES,
  familyValue as fonts_catalog__familyValue,
  findFont as fonts_catalog__findFont,
  loadFont as fonts_catalog__loadFont,
  SEAL_ICONS as ornaments__SEAL_ICONS,
  faClasses as ornaments__faClasses,
  AV_COLORS as settings_avatar__AV_COLORS,
  AV_GLOWS as settings_avatar__AV_GLOWS,
  AV_KINDS as settings_avatar__AV_KINDS,
  AV_LINES as settings_avatar__AV_LINES,
  AV_LINES_PLAIN as settings_avatar__AV_LINES_PLAIN,
  changedPaths6 as settings_avatar__changedPaths,
  frameOf as settings_avatar__frameOf,
  lineChoices as settings_avatar__lineChoices,
  parseNote as settings_avatar__parseNote,
  presetOf6 as settings_avatar__presetOf,
  presetValue6 as settings_avatar__presetValue,
  readPath6 as settings_avatar__readPath,
  reasons6 as settings_avatar__reasons,
  setFrame as settings_avatar__setFrame,
  settle as settings_avatar__settle,
  startFrom6 as settings_avatar__startFrom,
  valuesOf6 as settings_avatar__valuesOf,
  writePath6 as settings_avatar__writePath,
  BAR_COLORS as settings_bar__BAR_COLORS,
  BAR_EDGES as settings_bar__BAR_EDGES,
  BAR_FILLS as settings_bar__BAR_FILLS,
  BAR_HOVERS as settings_bar__BAR_HOVERS,
  BAR_HOVER_ICONS as settings_bar__BAR_HOVER_ICONS,
  BAR_HOVER_SHAPES as settings_bar__BAR_HOVER_SHAPES,
  BAR_ICONS as settings_bar__BAR_ICONS,
  BAR_SHADOWS as settings_bar__BAR_SHADOWS,
  changedPaths5 as settings_bar__changedPaths,
  fromOf5 as settings_bar__fromOf,
  presetOf5 as settings_bar__presetOf,
  presetValue5 as settings_bar__presetValue,
  readPath5 as settings_bar__readPath,
  reasons5 as settings_bar__reasons,
  startFrom5 as settings_bar__startFrom,
  valuesOf5 as settings_bar__valuesOf,
  writePath5 as settings_bar__writePath,
  BOX_BORDER_ART as settings_box__BOX_BORDER_ART,
  BOX_COLORS as settings_box__BOX_COLORS,
  BOX_LINES as settings_box__BOX_LINES,
  BOX_SHADOWS as settings_box__BOX_SHADOWS,
  BOX_SHADOW_ART as settings_box__BOX_SHADOW_ART,
  BOX_SIDES as settings_box__BOX_SIDES,
  BOX_STYLES as settings_box__BOX_STYLES,
  LINE_DESIGNS as settings_box__LINE_DESIGNS,
  STARTER_BOX as settings_box__STARTER_BOX,
  changedPaths as settings_box__changedPaths,
  fromOf as settings_box__fromOf,
  presetOf as settings_box__presetOf,
  presetValue as settings_box__presetValue,
  readPath as settings_box__readPath,
  reasons as settings_box__reasons,
  startFrom as settings_box__startFrom,
  starterBox as settings_box__starterBox,
  valuesOf as settings_box__valuesOf,
  writePath as settings_box__writePath,
  COMP_ART as settings_comp__COMP_ART,
  COMP_BLURS as settings_comp__COMP_BLURS,
  COMP_COLORS as settings_comp__COMP_COLORS,
  COMP_DFONTS as settings_comp__COMP_DFONTS,
  COMP_FILLS as settings_comp__COMP_FILLS,
  COMP_FOCUS as settings_comp__COMP_FOCUS,
  COMP_FONTS as settings_comp__COMP_FONTS,
  COMP_LINES as settings_comp__COMP_LINES,
  COMP_PROMPTS as settings_comp__COMP_PROMPTS,
  COMP_ROUND as settings_comp__COMP_ROUND,
  COMP_ROUNDING as settings_comp__COMP_ROUNDING,
  COMP_SHADOWS as settings_comp__COMP_SHADOWS,
  COMP_SIDES as settings_comp__COMP_SIDES,
  changedPaths3 as settings_comp__changedPaths,
  fromOf3 as settings_comp__fromOf,
  presetOf3 as settings_comp__presetOf,
  presetValue3 as settings_comp__presetValue,
  readPath3 as settings_comp__readPath,
  reasons3 as settings_comp__reasons,
  startFrom3 as settings_comp__startFrom,
  valuesOf3 as settings_comp__valuesOf,
  writePath3 as settings_comp__writePath,
  CTL_BORDERS as settings_ctl__CTL_BORDERS,
  CTL_BSHAPES as settings_ctl__CTL_BSHAPES,
  CTL_CASES as settings_ctl__CTL_CASES,
  CTL_COLORS as settings_ctl__CTL_COLORS,
  CTL_CORNERS as settings_ctl__CTL_CORNERS,
  CTL_FILLS as settings_ctl__CTL_FILLS,
  CTL_FOCUS as settings_ctl__CTL_FOCUS,
  CTL_FONTS as settings_ctl__CTL_FONTS,
  CTL_HOVERS as settings_ctl__CTL_HOVERS,
  CTL_INKS as settings_ctl__CTL_INKS,
  CTL_SHADOWS as settings_ctl__CTL_SHADOWS,
  CTL_TICKS as settings_ctl__CTL_TICKS,
  SCR_COLORS as settings_ctl__SCR_COLORS,
  SCR_CORNERS as settings_ctl__SCR_CORNERS,
  SCR_SHOWS as settings_ctl__SCR_SHOWS,
  SCR_TRACKS as settings_ctl__SCR_TRACKS,
  SCR_WIDTHS as settings_ctl__SCR_WIDTHS,
  TYP_COLORS as settings_ctl__TYP_COLORS,
  TYP_CURSORS as settings_ctl__TYP_CURSORS,
  TYP_FONTS as settings_ctl__TYP_FONTS,
  TYP_SHAPES as settings_ctl__TYP_SHAPES,
  TYP_SIZES as settings_ctl__TYP_SIZES,
  TYP_TYPES as settings_ctl__TYP_TYPES,
  ALIGNS as settings_defaults__ALIGNS,
  AMBIENTS as settings_defaults__AMBIENTS,
  ART_STYLES as settings_defaults__ART_STYLES,
  AUTO_COLOR_KEYS as settings_defaults__AUTO_COLOR_KEYS,
  AVATAR_SHAPES as settings_defaults__AVATAR_SHAPES,
  AV_FOCUS_X as settings_defaults__AV_FOCUS_X,
  AV_FOCUS_Y as settings_defaults__AV_FOCUS_Y,
  AV_TILT_ALTS as settings_defaults__AV_TILT_ALTS,
  BG_PATTERNS as settings_defaults__BG_PATTERNS,
  BG_SCENES as settings_defaults__BG_SCENES,
  BREAK_GLYPHS as settings_defaults__BREAK_GLYPHS,
  BREAK_LENGTHS as settings_defaults__BREAK_LENGTHS,
  BREAK_LINES as settings_defaults__BREAK_LINES,
  BREAK_ORNS as settings_defaults__BREAK_ORNS,
  BREAK_STYLES as settings_defaults__BREAK_STYLES,
  CHAT_STYLES as settings_defaults__CHAT_STYLES,
  COLOR_FIELDS as settings_defaults__COLOR_FIELDS,
  COLOR_GROUPS as settings_defaults__COLOR_GROUPS,
  CTX_STYLES as settings_defaults__CTX_STYLES,
  DEFAULTS as settings_defaults__DEFAULTS,
  DEFAULT_PROFILES as settings_defaults__DEFAULT_PROFILES,
  DRAW_LEVELS as settings_defaults__DRAW_LEVELS,
  DRAW_PRESETS as settings_defaults__DRAW_PRESETS,
  DROP_CAPS as settings_defaults__DROP_CAPS,
  FONT_CASES as settings_defaults__FONT_CASES,
  FONT_STYLES as settings_defaults__FONT_STYLES,
  FONT_WEIGHTS as settings_defaults__FONT_WEIGHTS,
  GLASS_BLURS as settings_defaults__GLASS_BLURS,
  GLASS_SEES as settings_defaults__GLASS_SEES,
  ICON_AREAS as settings_defaults__ICON_AREAS,
  ICON_DEFAULTS as settings_defaults__ICON_DEFAULTS,
  ICON_SETS as settings_defaults__ICON_SETS,
  IF_FOCUS as settings_defaults__IF_FOCUS,
  IF_LISTS as settings_defaults__IF_LISTS,
  IF_POPUPS as settings_defaults__IF_POPUPS,
  IF_SELECT as settings_defaults__IF_SELECT,
  INDENTS as settings_defaults__INDENTS,
  INKS as settings_defaults__INKS,
  LAYOUT_DEFAULTS as settings_defaults__LAYOUT_DEFAULTS,
  MES_BUTTONS as settings_defaults__MES_BUTTONS,
  MES_EDGES as settings_defaults__MES_EDGES,
  MES_IMAGES as settings_defaults__MES_IMAGES,
  MES_SURFACES as settings_defaults__MES_SURFACES,
  META_ALIGNS as settings_defaults__META_ALIGNS,
  META_ARRANGES as settings_defaults__META_ARRANGES,
  META_BORDERS as settings_defaults__META_BORDERS,
  META_FILLS as settings_defaults__META_FILLS,
  META_FONTS as settings_defaults__META_FONTS,
  META_NUM_FMTS as settings_defaults__META_NUM_FMTS,
  META_PLACES as settings_defaults__META_PLACES,
  META_SEPS as settings_defaults__META_SEPS,
  META_SHAPES as settings_defaults__META_SHAPES,
  META_TIME_FMTS as settings_defaults__META_TIME_FMTS,
  META_TOK_FMTS as settings_defaults__META_TOK_FMTS,
  MODULE as settings_defaults__MODULE,
  MOTION_LEVELS as settings_defaults__MOTION_LEVELS,
  MOTION_SECTIONS as settings_defaults__MOTION_SECTIONS,
  NAME_CASES as settings_defaults__NAME_CASES,
  NAME_WEIGHTS as settings_defaults__NAME_WEIGHTS,
  OWN_LOOKS as settings_defaults__OWN_LOOKS,
  PAPER_LOOKS as settings_defaults__PAPER_LOOKS,
  PT_TOPS as settings_defaults__PT_TOPS,
  QR_ROWS as settings_defaults__QR_ROWS,
  ROOMY as settings_defaults__ROOMY,
  SEAL_COLOR_KEYS as settings_defaults__SEAL_COLOR_KEYS,
  SEAL_POSITIONS as settings_defaults__SEAL_POSITIONS,
  SPEAKER_MARKS as settings_defaults__SPEAKER_MARKS,
  SPEECH_MARKS as settings_defaults__SPEECH_MARKS,
  STRIPES as settings_defaults__STRIPES,
  STRIPE_EDGES as settings_defaults__STRIPE_EDGES,
  SWIPE_STYLES as settings_defaults__SWIPE_STYLES,
  THINKING_STYLES as settings_defaults__THINKING_STYLES,
  THINK_COLORS as settings_defaults__THINK_COLORS,
  THINK_DFONTS as settings_defaults__THINK_DFONTS,
  THINK_DITALICS as settings_defaults__THINK_DITALICS,
  THINK_FONTS as settings_defaults__THINK_FONTS,
  THINK_HEADERS as settings_defaults__THINK_HEADERS,
  THINK_LINES as settings_defaults__THINK_LINES,
  THINK_MARKERS as settings_defaults__THINK_MARKERS,
  THINK_SHOWS as settings_defaults__THINK_SHOWS,
  THOUGHT_MARKS as settings_defaults__THOUGHT_MARKS,
  THOUGHT_SOURCES as settings_defaults__THOUGHT_SOURCES,
  UI_DEFAULTS as settings_defaults__UI_DEFAULTS,
  URL_FIELDS as settings_defaults__URL_FIELDS,
  USER_SIDES as settings_defaults__USER_SIDES,
  VERSION as settings_defaults__VERSION,
  WALL_FX as settings_defaults__WALL_FX,
  colorFieldsFor as settings_defaults__colorFieldsFor,
  isModern as settings_defaults__isModern,
  isPhone as settings_device__isPhone,
  menuMode as settings_device__menuMode,
  setMenuMode as settings_device__setMenuMode,
  NAME_GLOWS as settings_names__NAME_GLOWS,
  NAME_ULS as settings_names__NAME_ULS,
  changedPaths2 as settings_names__changedPaths,
  fromOf2 as settings_names__fromOf,
  presetOf2 as settings_names__presetOf,
  presetValue2 as settings_names__presetValue,
  readPath2 as settings_names__readPath,
  reasons2 as settings_names__reasons,
  startFrom2 as settings_names__startFrom,
  valuesOf2 as settings_names__valuesOf,
  writePath2 as settings_names__writePath,
  BOX_SHAPES as settings_onbox__BOX_SHAPES,
  ORN_COLORS as settings_onbox__ORN_COLORS,
  ORN_KINDS as settings_onbox__ORN_KINDS,
  SHAPE_LINES as settings_onbox__SHAPE_LINES,
  TAB_BORDERS as settings_onbox__TAB_BORDERS,
  TAB_FILLS as settings_onbox__TAB_FILLS,
  TAB_INKS as settings_onbox__TAB_INKS,
  TAB_PLACES as settings_onbox__TAB_PLACES,
  TAB_SHAPES as settings_onbox__TAB_SHAPES,
  TAB_SIDES as settings_onbox__TAB_SIDES,
  PAN_BLURS as settings_pan__PAN_BLURS,
  PAN_BORDERS as settings_pan__PAN_BORDERS,
  PAN_COLORS as settings_pan__PAN_COLORS,
  PAN_FILLS as settings_pan__PAN_FILLS,
  PAN_HCASES as settings_pan__PAN_HCASES,
  PAN_HCOLORS as settings_pan__PAN_HCOLORS,
  PAN_HFONTS as settings_pan__PAN_HFONTS,
  PAN_HRULES as settings_pan__PAN_HRULES,
  PAN_HSIZES as settings_pan__PAN_HSIZES,
  PAN_HSPACES as settings_pan__PAN_HSPACES,
  PAN_LINES as settings_pan__PAN_LINES,
  PAN_SHADOWS as settings_pan__PAN_SHADOWS,
  PAN_TEXTURES as settings_pan__PAN_TEXTURES,
  changedPaths4 as settings_pan__changedPaths,
  fromOf4 as settings_pan__fromOf,
  presetOf4 as settings_pan__presetOf,
  presetValue4 as settings_pan__presetValue,
  readPath4 as settings_pan__readPath,
  reasons4 as settings_pan__reasons,
  startFrom4 as settings_pan__startFrom,
  valuesOf4 as settings_pan__valuesOf,
  writePath4 as settings_pan__writePath,
  keepPaper as settings_paper__keepPaper,
  keepProse as settings_paper__keepProse,
  LORE_ALWAYS as settings_pcard__LORE_ALWAYS,
  LORE_CLICK as settings_pcard__LORE_CLICK,
  LORE_GROUP as settings_pcard__LORE_GROUP,
  LORE_WHY as settings_pcard__LORE_WHY,
  PCARD_ACTIONS as settings_pcard__PCARD_ACTIONS,
  PCARD_PHONES as settings_pcard__PCARD_PHONES,
  PCARD_SHAPES as settings_pcard__PCARD_SHAPES,
  PCARD_SWIPES as settings_pcard__PCARD_SWIPES,
  ROW_PARTS as settings_picks__ROW_PARTS,
  adoptStyles as settings_picks__adoptStyles,
  listable as settings_picks__listable,
  stylesFor as settings_picks__stylesFor,
  syncAllPicks as settings_picks__syncAllPicks,
  BUILTIN_FONT_SETS as settings_pieces__BUILTIN_FONT_SETS,
  BUILTIN_PALETTES as settings_pieces__BUILTIN_PALETTES,
  FINISHES as settings_pieces__FINISHES,
  FONT_SET_KEYS as settings_pieces__FONT_SET_KEYS,
  LOOK_FONT_SET as settings_pieces__LOOK_FONT_SET,
  avatarLook as settings_pieces__avatarLook,
  completePalette as settings_pieces__completePalette,
  messageLook as settings_pieces__messageLook,
  PORT_LOOKS as settings_ports__PORT_LOOKS,
  EARLIER as settings_registry__EARLIER,
  SAME_AS_OWN as settings_registry__SAME_AS_OWN,
  familyOptions as settings_registry__familyOptions,
  isFamily as settings_registry__isFamily,
  lookName as settings_registry__lookName,
  meetNeeds as settings_registry__meetNeeds,
  optionLabel as settings_registry__optionLabel,
  partChoices as settings_registry__partChoices,
  partsOf as settings_registry__partsOf,
  pieceOf as settings_registry__pieceOf,
  pieceOptions as settings_registry__pieceOptions,
  recipe as settings_registry__recipe,
  sortChoices as settings_registry__sortChoices,
  unlisted as settings_registry__unlisted,
  active as settings_store__active,
  effectiveId as settings_store__effectiveId,
  forgetShowing as settings_store__forgetShowing,
  layout as settings_store__layout,
  migrate as settings_store__migrate,
  pinKeys as settings_store__pinKeys,
  remigrate as settings_store__remigrate,
  showing as settings_store__showing,
  store as settings_store__store,
  ui as settings_store__ui,
  SWC_ASHAPES as settings_swc__SWC_ASHAPES,
  SWC_BOLDS as settings_swc__SWC_BOLDS,
  SWC_BORDERS as settings_swc__SWC_BORDERS,
  SWC_FILLS as settings_swc__SWC_FILLS,
  SWC_FONTS as settings_swc__SWC_FONTS,
  SWC_FORMATS as settings_swc__SWC_FORMATS,
  SWC_GLYPHS as settings_swc__SWC_GLYPHS,
  SWC_INKS as settings_swc__SWC_INKS,
  SWC_LAYOUTS as settings_swc__SWC_LAYOUTS,
  SWC_SHAPES as settings_swc__SWC_SHAPES,
  SWC_SIDES as settings_swc__SWC_SIDES,
  ctx as st__ctx,
  save as st__save,
  apply as theme_apply__apply,
  ICON_SET_CHOICES as theme_icons__ICON_SET_CHOICES,
  faContent as theme_icons__faContent,
  faNames as theme_icons__faNames,
  faStyle as theme_icons__faStyle,
  followSet as theme_icons__followSet,
  iconName as theme_icons__iconName,
  libraryNames as theme_icons__libraryNames,
  setIcon as theme_icons__setIcon,
  setLoaded as theme_icons__setLoaded,
  setNames as theme_icons__setNames,
  setTags as theme_icons__setTags,
  BREAK_ALIGNS as theme_text__BREAK_ALIGNS,
  dividerCss as theme_text__dividerCss,
  drawingTakesColour as theme_text__drawingTakesColour,
  drawingTakesSize as theme_text__drawingTakesSize,
  helperColor as theme_vars__helperColor,
  parseHex as util_color__parseHex,
  readable as util_color__readable,
  esc as util_dom__esc,
  assetUrl as util_fresh__assetUrl,
  loreList as util_lore__loreList,
  okColor as util_sanitize__okColor,
  okFont as util_sanitize__okFont,
  okUrl as util_sanitize__okUrl
};
