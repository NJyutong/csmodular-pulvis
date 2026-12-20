// Bundle the existing Pulvis panel and module menu so the user-library bootstrap can
// load them in stock CsModular 0.2.2 without changing the host app bundle.
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'runtime/PulvisRuntime.js');
const cssPath = resolve(root, 'runtime-src/ui/module-menu.css');
const cssPlugin = {
    name: 'pulvis-menu-css',
    setup(builder) {
        builder.onLoad({ filter: /module-menu\.css$/ }, async () => {
            // Keep the embedded CSS and installer checksum identical across checkouts.
            const css = (await readFile(cssPath, 'utf8')).replace(/\r\n/g, '\n');
            const contents = `if (!document.getElementById('pulvis-module-menu-runtime-css')) { const style = document.createElement('style'); style.id = 'pulvis-module-menu-runtime-css'; style.textContent = ${JSON.stringify(css)}; document.head.appendChild(style); }`;
            return { contents, loader: 'js' };
        });
    },
};

await mkdir(dirname(output), { recursive: true });
await build({
    absWorkingDir: root,
    entryPoints: ['runtime-src/index.js'],
    outfile: output,
    bundle: true,
    platform: 'browser',
    format: 'iife',
    target: ['es2020'],
    external: ['@tauri-apps/api/*'],
    define: {
        'import.meta.env.DEV': 'false',
        'import.meta.env.BASE_URL': '"/"',
    },
    loader: { '.png': 'dataurl' },
    plugins: [cssPlugin],
    legalComments: 'none',
});

const bytes = await readFile(output);
if (!bytes.includes(Buffer.from('__PULVIS_RUNTIME_STATUS__'))
        || !bytes.includes(Buffer.from('configurePulvisPanel'))
        || !bytes.includes(Buffer.from('module-context-menu'))) {
    throw new Error('The bundled Pulvis runtime is missing its bootstrap or panel/menu source.');
}
console.log(`Bundled existing Pulvis UI into ${output} (${bytes.length} bytes).`);
