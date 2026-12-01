// Bundles Yggdrasil's index.js into dist/bundle/ygg.js (same folder depth as src/<x>/, so
// import.meta.url-relative paths still reach the extension root). SillyTavern's own scripts and
// the expanded/ editors stay separate files, imported by paths worked out from the bundle.
import * as esbuild from 'esbuild';
import path from 'node:path';
const root = process.argv[2];
const outdir = path.join(root, 'dist/bundle');
const ext = {
    name: 'external-outside',
    setup(b) {
        // worked out on a deep made-up path: the real folder may be a link outside SillyTavern
        const V = '/v1/v2/v3/v4/v5/v6/v7/v8/ext';
        b.onResolve({ filter: /^\.\.?\// }, args => {
            const from = path.posix.join(V, path.relative(root, args.resolveDir).split(path.sep).join('/'));
            const abs = path.posix.resolve(from, args.path);
            if (abs.startsWith(V + '/src/') || abs === V + '/index.js') return null;
            let rel = path.posix.relative(V + '/dist/bundle', abs);
            if (!rel.startsWith('.')) rel = './' + rel;
            return { path: rel, external: true };
        });
    },
};
await esbuild.build({ entryPoints: [path.join(root, 'index.js')], bundle: true, format: 'esm', outfile: path.join(outdir, 'ygg.js'),
    plugins: [ext], target: 'es2022', charset: 'utf8', legalComments: 'inline', logLevel: 'warning',
    banner: { js: '// Yggdrasil: built from index.js and src/ by one bundler pass (one file to load instead of ~60). Edit the sources, not this file.' } });
console.log('built');
