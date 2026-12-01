// 3.56: button shapes shared by the swipe arrows, the swipe number and the buttons in panels:
// a plaque (pointed ends), slanted (a parallelogram) and pixel (stepped 8-bit corners). They are cut
// with clip-path, so a plain border only shows along the straight sides; pixel draws its own edge.

const PIX = 'polygon(0 4px, 2px 4px, 2px 2px, 4px 2px, 4px 0, calc(100% - 4px) 0, calc(100% - 4px) 2px, calc(100% - 2px) 2px, calc(100% - 2px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 2px) calc(100% - 4px), calc(100% - 2px) calc(100% - 2px), calc(100% - 4px) calc(100% - 2px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 2px), 2px calc(100% - 2px), 2px calc(100% - 4px), 0 calc(100% - 4px))';

/** The declarations for a button shape (plaque, slant, pixel), or [] for any other value */
export function buttonShape(shape, edge = 'var(--lrt-line-strong, var(--lrt-line))') {
    if (shape === 'plaque') return ['border-radius: 0', 'clip-path: polygon(0 50%, .55em 0, calc(100% - .55em) 0, 100% 50%, calc(100% - .55em) 100%, .55em 100%)', 'padding-inline: .9em'];
    if (shape === 'slant') return ['border-radius: 0', 'clip-path: polygon(.4em 0, 100% 0, calc(100% - .4em) 100%, 0 100%)', 'padding-inline: .75em'];
    if (shape === 'pixel') return ['border-radius: 0', `clip-path: ${PIX}`, `box-shadow: inset 0 0 0 2px ${edge}`, 'border-color: transparent', 'image-rendering: pixelated'];
    return [];
}
export const BUTTON_SHAPES = ['plaque', 'slant', 'pixel'];
