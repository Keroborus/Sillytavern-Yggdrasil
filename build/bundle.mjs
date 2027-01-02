// Builds Yggdrasil into dist/bundle/ (same folder depth as src/<x>/, so import.meta.url-relative
// paths still reach the extension root). SillyTavern's own scripts and the expanded/ editors stay
// separate files, imported by paths worked out from the bundle.
//   ygg.js    index.js and everything it needs: what SillyTavern loads
//   panel.js  the settings (src/panel/entry.js), loaded on first use (3.87)
//   speed.js  the speed check, loaded only when it's on or asked for (3.87)
// panel.js shares ygg.js's modules instead of having copies (two copies of the settings store would
// overwrite each other): what it needs from them, ygg.js exports, and panel.js imports from './ygg.js'.
import * as esbuild from 'esbuild';
import path from 'node:path';
import fs from 'node:fs';
const root = path.resolve(process.argv[2]);
const outdir = path.join(root, 'dist/bundle');
const slash = p => p.split(path.sep).join('/');
const relOf = p => slash(path.relative(root, p));
const flat = (mod, name) => `${mod.replace(/^src\/|\.js$/g, '').replace(/[^\w]/g, '_')}__${name}`;

/** Files outside src/ stay outside. shared: modules that live in ygg.js. */
const outside = (shared = null) => ({
    name: 'external-outside',
    setup(b) {
        // worked out on a deep made-up path: the real folder may be a link outside SillyTavern
        const V = '/v1/v2/v3/v4/v5/v6/v7/v8/ext';
        b.onResolve({ filter: /^\.\.?\// }, args => {
            if (args.namespace === 'shared' || args.kind === 'dynamic-import') return { path: args.path, external: true };
            const from = path.posix.join(V, relOf(args.resolveDir));
            const abs = path.posix.resolve(from, args.path);
            if (abs.startsWith(V + '/src/') || abs === V + '/index.js') {
                const mod = abs.slice(V.length + 1);
                return shared?.has(mod) ? { path: mod, namespace: 'shared', sideEffects: false } : null;
            }
            let rel = path.posix.relative(V + '/dist/bundle', abs);
            if (!rel.startsWith('.')) rel = './' + rel;
            return { path: rel, external: true };
        });
        if (shared) b.onLoad({ filter: /.*/, namespace: 'shared' }, args => ({
            contents: shared.get(args.path).map(n => `export { ${flat(args.path, n)} as ${n} } from './ygg.js';`).join('\n'), loader: 'js', resolveDir: outdir }));
    },
});
const banner = from => ({ js: `// Yggdrasil: built from ${from}. Edit the sources, not this file (node build/bundle.mjs <this folder>).` });
const common = { absWorkingDir: root, bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', legalComments: 'inline', logLevel: 'warning' };

// 1. which modules ygg.js has, and what each one exports
const scan = await esbuild.build({ ...common, entryPoints: ['index.js'], write: false, metafile: true, outdir, plugins: [outside()] });
const mods = Object.keys(scan.metafile.inputs).map(slash).filter(p => p.startsWith('src/'));
const names = await esbuild.build({ ...common, entryPoints: mods, write: false, metafile: true, outdir, outbase: root, plugins: [outside()] });
const shared = new Map(Object.values(names.metafile.outputs).filter(o => o.entryPoint).map(o => [slash(o.entryPoint), o.exports]));

// 2. the settings, and what they really use of those
const panel = path.join(outdir, 'panel.js');
await esbuild.build({ ...common, entryPoints: ['src/panel/entry.js'], outfile: panel, plugins: [outside(shared)], banner: banner('src/panel/') });
// (esbuild keeps every import from an outside file, used or not: the unused ones are taken out here)
const used = new Set();
{
    const src = fs.readFileSync(panel, 'utf8'), LINE = /^import \{ (\w+)(?: as ([\w$]+))? \} from "\.\/ygg\.js";\n/gm;
    const count = new Map();
    for (const [w] of src.matchAll(/[\w$]+/g)) count.set(w, (count.get(w) || 0) + 1);
    fs.writeFileSync(panel, src.replace(LINE, (line, name, local) => (count.get(local || name) > 1 ? (used.add(name), line) : '')).replace(/^\/\/ shared:.*\n(?=\n)/gm, ''));
}

// 3. what SillyTavern loads: index.js, plus those exports
const lines = [...shared].flatMap(([mod, list]) => list.filter(n => used.has(flat(mod, n))).map(n => `export { ${n} as ${flat(mod, n)} } from './${mod}';`));
await esbuild.build({ ...common, stdin: { contents: `import './index.js';\n${lines.join('\n')}`, resolveDir: root, sourcefile: 'exports-for-panel.js' }, outfile: path.join(outdir, 'ygg.js'),
    plugins: [outside()], banner: banner('index.js and src/') });

// 4. the speed check
await esbuild.build({ ...common, entryPoints: ['src/features/speedcheck.js'], outfile: path.join(outdir, 'speed.js'), plugins: [outside()], banner: banner('src/features/speedcheck.js') });
if (lines.length !== used.size) throw new Error(`panel.js needs ${used.size} exports, ygg.js gives ${lines.length}`);
for (const f of ['ygg.js', 'panel.js', 'speed.js']) console.log(f.padEnd(9), Math.round(fs.statSync(path.join(outdir, f)).size / 1024), 'KB');
console.log('shared exports:', used.size);
