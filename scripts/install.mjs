// Verify the host version and prepare a standalone Pulvis user library.
import { createHash } from 'node:crypto';
import { lstat, realpath, mkdir, mkdtemp, readFile, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Strict SHA-256 tamper verification before staging any files.
async function verifyInstallIntegrity() {
    const manifestPath = resolve(root, '_manifest.sha256.json');
    let manifest;
    try {
        manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    } catch {
        throw new Error('Integrity check failed: missing or unreadable _manifest.sha256.json. Installation aborted.');
    }
    if (manifest?.algorithm !== 'sha256' || !manifest.files || typeof manifest.files !== 'object' || Object.keys(manifest.files).length === 0) {
        throw new Error('Integrity check failed: invalid _manifest.sha256.json format. Installation aborted.');
    }
    for (const [relPath, expectedHash] of Object.entries(manifest.files)) {
        let bytes;
        try {
            bytes = await readFile(resolve(root, relPath));
        } catch {
            throw new Error(`Integrity check failed: required file "${relPath}" is missing. Installation aborted.`);
        }
        const actualHash = createHash('sha256').update(bytes).digest('hex');
        if (actualHash !== expectedHash) {
            throw new Error(`Integrity check failed: "${relPath}" has been modified (expected ${expectedHash.slice(0, 12)}…, got ${actualHash.slice(0, 12)}…). Installation aborted to prevent tampered or malicious files.`);
        }
    }
}
await verifyInstallIntegrity();
const host = resolve(process.argv[2] || process.env.CSMODULAR_HOST_ROOT || resolve(root, '../csmodular-main'));
const metadata = JSON.parse(await readFile(join(root, '_meta.json'), 'utf8'));
const requiredVersion = metadata.csmodularVersion;
let hostVersion;
try {
    const hostPackage = JSON.parse(await readFile(join(host, 'package.json'), 'utf8'));
    if (hostPackage.name === 'csmodular') hostVersion = hostPackage.version;
} catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
}
if (!requiredVersion || hostVersion !== requiredVersion) {
    const locale = process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale;
    const language = locale.toLowerCase().split(/[-_.]/)[0];
    const versionParts = version => /^(\d+)\.(\d+)\.(\d+)$/.exec(version)?.slice(1).map(Number);
    const detected = versionParts(hostVersion);
    const required = versionParts(requiredVersion);
    const difference = required && detected?.map((part, index) => part - required[index]).find(Boolean);
    const messages = {
        en: hostVersion ? `Detected CsModular ${hostVersion}.` : 'Could not read the CsModular version.',
        zh: hostVersion ? `检测到 CsModular ${hostVersion}。` : '无法读取 CsModular 版本。',
        ru: hostVersion ? `Обнаружен CsModular ${hostVersion}.` : 'Не удалось определить версию CsModular.',
    };
    const action = {
        en: `Pulvis ${metadata.version} supports CsModular ${requiredVersion}.`,
        zh: `Pulvis ${metadata.version} 支持 CsModular ${requiredVersion}。`,
        ru: `Pulvis ${metadata.version} поддерживает CsModular ${requiredVersion}.`,
    };
    const target = difference > 0 ? 'https://github.com/NJyutong/csmodular-pulvis/releases' : 'https://github.com/gleb812/csmodular/releases';
    throw new Error(`${messages[language] ?? messages.en} ${action[language] ?? action.en} ${target}`);
}
async function stat(path) {
    try { return await lstat(path); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
}
async function directory(path) {
    const info = await stat(path);
    if (info && !info.isDirectory()) throw new Error(`Expected a directory: ${path}`);
    return !!info;
}

// Stage an isolated Documents library for development. The host is read-only.
const output = resolve(process.env.CSMODULAR_TEST_RESULTS_DIR || join(root, 'test-results'));
const libraries = join(output, 'Documents', 'CsModular', 'libraries');
const target = join(libraries, 'pulvis');
const lock = join(libraries, '.pulvis-install-lock');
async function ensureOutsideHost(path) {
    const source = await realpath(host);
    let ancestor = path;
    while (!await stat(ancestor)) ancestor = dirname(ancestor);
    const resolved = resolve(await realpath(ancestor), relative(ancestor, path));
    const rel = relative(source, resolved);
    if (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep)) {
        throw new Error('Choose a test results directory outside the CsModular host.');
    }
}
await ensureOutsideHost(output);
await mkdir(output, { recursive: true });
for (const path of [join(output, 'Documents'), dirname(libraries), libraries]) {
    if (!await directory(path)) await mkdir(path);
}
await mkdir(lock);
let staging;
const undo = [];
const created = [];
let preserveBackup = false;
try {
    await directory(target);
    const files = new Map();
    const modules = JSON.parse(await readFile(join(root, '_index.json'), 'utf8'));
    const ids = new Set(modules.modules.map(item => item.name));
    for (const id of ids) for (const ext of ['js', 'txt']) {
        const path = `modules/${id}.${ext}`;
        files.set(join(target, path), await readFile(join(root, path)));
    }
    const indexPath = join(target, '_index.json');
    let index = modules;
    const existingIndex = await stat(indexPath);
    if (existingIndex) {
        if (!existingIndex.isFile()) throw new Error('Expected a regular library index.');
        index = JSON.parse(await readFile(indexPath, 'utf8'));
        if (!Array.isArray(index.modules)) throw new Error('Invalid module index.');
        index.modules = [...index.modules.filter(m => !ids.has(typeof m === 'string' ? m : m?.name)), ...modules.modules];
    }
    for (const path of [
        '_meta.json', 'runtime/PulvisRuntime.js', 'examples/pulvis-demo.json',
        'README.md', 'README.zh-CN.md', 'README.ru.md', 'SOURCES.md', 'LICENSE',
        'assets/pulvis-icon.png', 'assets/pulvis-header-en.png', 'assets/pulvis-header-zh-CN.png', 'assets/pulvis-header-ru.png',
    ]) files.set(join(target, path), await readFile(join(root, path)));
    files.set(indexPath, JSON.stringify(index, null, 2) + '\n');

    staging = await mkdtemp(join(libraries, '.pulvis-stage-'));
    let n = 0;
    for (const contents of files.values()) await writeFile(join(staging, String(n++)), contents);
    async function ensureDir(path) {
        if (path === libraries) return;
        await ensureDir(dirname(path));
        if (!await directory(path)) { await mkdir(path); created.push(path); }
    }
    n = 0;
    for (const path of files.keys()) {
        await ensureDir(dirname(path));
        const existing = await stat(path);
        if (existing && !existing.isFile()) throw new Error(`Expected a regular file: ${path}`);
        const backup = existing && join(staging, `old-${n}`);
        if (backup) await rename(path, backup);
        const entry = { path, backup, installed: false };
        undo.push(entry);
        await rename(join(staging, String(n++)), path);
        entry.installed = true;
    }
    console.log(`Staged Pulvis for CsModular ${hostVersion} in ${target}`);
} catch (error) {
    try {
        for (const {path, backup, installed} of undo.reverse()) {
            if (installed) await rm(path);
            if (backup) await rename(backup, path);
        }
        for (const path of created.reverse()) await rmdir(path);
    } catch (recovery) {
        preserveBackup = true;
        throw new AggregateError([error, recovery], `Install rollback failed. Backups: ${staging}`);
    }
    throw error;
} finally {
    if (staging && !preserveBackup) await rm(staging, { recursive: true, force: true });
    await rmdir(lock);
}
