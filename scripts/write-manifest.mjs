// Generate SHA-256 integrity manifest (_manifest.sha256.json) for install-time tamper verification.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));

const trackedFiles = [
    'csound/GrainCore.txt',
    'modules/GrainFreeze.js',
    'modules/GrainFreeze.txt',
    'modules/GrainSample.js',
    'modules/GrainSample.txt',
    'modules/GrainOsc.js',
    'modules/GrainOsc.txt',
    'runtime/PulvisRuntime.js',
    '_index.json',
    '_meta.json',
    'examples/pulvis-demo.json',
];

const files = {};
for (const rel of trackedFiles) {
    const bytes = await readFile(resolve(root, rel));
    files[rel] = createHash('sha256').update(bytes).digest('hex');
}

const manifest = {
    version: pkg.version,
    algorithm: 'sha256',
    files,
};

await writeFile(resolve(root, '_manifest.sha256.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`Wrote _manifest.sha256.json (${Object.keys(files).length} files, v${pkg.version}).`);
