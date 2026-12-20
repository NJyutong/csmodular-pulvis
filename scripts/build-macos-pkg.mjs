import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chmod, copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    createBuildRun,
    formatBuildLog,
    persistBuildFailure,
    removeBuildRun,
    stageVerifiedArtifact,
} from './build-artifacts.mjs';

assert.equal(process.platform, 'darwin', 'The native macOS .pkg installer must be built on macOS.');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packageJson = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
const sourceMetadata = JSON.parse(await readFile(resolve(root, '_meta.json'), 'utf8'));
const version = packageJson.version;
assert.match(packageJson.csmodularVersion || '', /^\d+\.\d+\.\d+$/, 'The package must declare its required CsModular version.');
assert.equal(sourceMetadata.version, version, '_meta.json must match the Pulvis package version.');
assert.equal(sourceMetadata.csmodularVersion, packageJson.csmodularVersion,
    '_meta.json must declare the same required CsModular version as package.json.');

const ARCH_CONFIG = {
    arm64: {
        hostArch: 'arm64',
        label: 'Apple Silicon',
    },
    x64: {
        hostArch: 'x86_64',
        label: 'Intel',
    },
};

const PAYLOAD_FILES = [
    'runtime/PulvisRuntime.js',
    'modules/GrainFreeze.js',
    'modules/GrainFreeze.txt',
    'modules/GrainSample.js',
    'modules/GrainSample.txt',
    'modules/GrainOsc.js',
    'modules/GrainOsc.txt',
    '_index.json',
    '_manifest.sha256.json',
    '_meta.json',
    'README.md',
    'README.zh-CN.md',
    'README.ru.md',
    'SOURCES.md',
    'LICENSE',
    'assets/pulvis-icon.png',
    'assets/pulvis-header-en.png',
    'assets/pulvis-social-preview.png',
    'assets/pulvis-header-zh-CN.png',
    'assets/pulvis-header-ru.png',
    'examples/pulvis-demo.json',
    'csound/GrainCore.txt',
];
const HASHED_PAYLOAD_FILES = [
    'runtime/PulvisRuntime.js',
    'modules/GrainFreeze.js', 'modules/GrainFreeze.txt',
    'modules/GrainSample.js', 'modules/GrainSample.txt',
    'modules/GrainOsc.js', 'modules/GrainOsc.txt',
    '_index.json', '_meta.json',
    'examples/pulvis-demo.json', 'csound/GrainCore.txt',
];

function parseArgs(argv) {
    let arch = null;
    let outputArgument = null;
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg.startsWith('--arch=')) {
            arch = arg.slice('--arch='.length);
        } else if (arg === '--arch' && argv[i + 1]) {
            arch = argv[++i];
        } else if (!arg.startsWith('--') && !outputArgument) {
            outputArgument = arg;
        }
    }
    const arches = !arch || arch === 'all' ? ['arm64', 'x64'] : [arch];
    for (const item of arches) {
        assert(Object.hasOwn(ARCH_CONFIG, item),
            `Unsupported macOS architecture "${item}". Use --arch=arm64, --arch=x64, or --arch=all.`);
    }
    const outputDirectory = resolve(outputArgument || resolve(root, 'release-assets', version));
    return { arches, outputDirectory };
}

async function buildArch(arch, outputDirectory) {
    const config = ARCH_CONFIG[arch];
    const run = await createBuildRun({ platform: `macos-${arch}`, version });
    const keepRun = process.env.PULVIS_KEEP_BUILD_TEMP === '1';
    const logParts = [];

    function runCommand(command, args, options = {}) {
        const result = spawnSync(command, args, {
            cwd: options.cwd || root,
            env: options.env || process.env,
            encoding: 'utf8',
            maxBuffer: 64 * 1024 * 1024,
        });
        const formatted = formatBuildLog({
            command: [command, ...args].join(' '),
            stdout: result.stdout || '',
            stderr: result.stderr || '',
            error: result.error,
            status: result.status,
        });
        logParts.push(formatted);
        if (result.stdout) process.stdout.write(result.stdout);
        if (result.stderr) process.stderr.write(result.stderr);
        if (result.error) throw result.error;
        return result;
    }

    try {
        const pkgRoot = resolve(run.workDirectory, 'pkg-root');
        const supportDir = resolve(pkgRoot, 'Library/Application Support/Pulvis');
        const payloadDir = resolve(supportDir, 'payload');
        const scriptsDir = resolve(run.workDirectory, 'pkg-scripts');
        const resourcesDir = resolve(run.workDirectory, 'pkg-resources');
        const componentPkg = resolve(run.workDirectory, 'pulvis-component.pkg');
        const distributionXml = resolve(run.workDirectory, 'distribution.xml');
        const outputName = `Pulvis-${version}-macos-${arch}.pkg`;
        const finalPkg = resolve(run.workDirectory, outputName);
        const verifyDir = resolve(run.workDirectory, 'verify-expand');

        await mkdir(payloadDir, { recursive: true });
        await mkdir(scriptsDir, { recursive: true });
        await mkdir(resourcesDir, { recursive: true });

        for (const rel of PAYLOAD_FILES) {
            const src = resolve(root, rel);
            const dst = resolve(payloadDir, rel);
            await mkdir(dirname(dst), { recursive: true });
            await copyFile(src, dst);
        }

        const payloadManifest = JSON.parse(await readFile(resolve(payloadDir, '_manifest.sha256.json'), 'utf8'));
        for (const rel of HASHED_PAYLOAD_FILES) {
            const expected = payloadManifest.files?.[rel];
            assert.match(expected || '', /^[0-9a-f]{64}$/i, `macOS payload manifest must include ${rel}.`);
            const digest = createHash('sha256').update(await readFile(resolve(payloadDir, rel))).digest('hex');
            assert.equal(digest, expected.toLowerCase(), `macOS package payload changed bytes for ${rel}.`);
        }

        const manageDst = resolve(supportDir, 'pulvis-manage');
        const manageSource = await readFile(resolve(root, 'installer/macos/pulvis-manage.jxa'), 'utf8');
        await writeFile(manageDst, manageSource.replace(/\r\n?/g, '\n'), 'utf8');
        await chmod(manageDst, 0o755);

        const postinstallDst = resolve(scriptsDir, 'postinstall');
        const postinstallSource = await readFile(resolve(root, 'installer/macos/scripts/postinstall'), 'utf8');
        await writeFile(postinstallDst, postinstallSource.replace(/\r\n?/g, '\n'), 'utf8');
        await chmod(postinstallDst, 0o755);

        for (const scriptPath of [manageDst, postinstallDst]) {
            const script = await readFile(scriptPath);
            assert(!script.includes(0x0d), `macOS package script ${scriptPath} must use LF line endings.`);
        }

        await cp(resolve(root, 'installer/macos/resources'), resourcesDir, { recursive: true });
        await copyFile(resolve(root, 'LICENSE'), resolve(resourcesDir, 'LICENSE'));

        const template = await readFile(resolve(root, 'installer/macos/distribution.xml.in'), 'utf8');
        const rendered = template
            .replaceAll('__APP_VERSION__', version)
            .replaceAll('__HOST_ARCH__', config.hostArch)
            .replaceAll('__ARCH_LABEL__', config.label);
        await writeFile(distributionXml, rendered, 'utf8');

        const pkgBuild = runCommand('pkgbuild', [
            '--root', pkgRoot,
            '--scripts', scriptsDir,
            '--identifier', 'com.csmodular.pulvis.pkg',
            '--version', version,
            '--install-location', '/',
            componentPkg,
        ]);
        assert.equal(pkgBuild.status, 0, `pkgbuild (${arch}) failed with exit code ${pkgBuild.status}.`);

        const signingIdentity = process.env.PULVIS_MACOS_SIGN_IDENTITY;
        const notaryProfile = process.env.PULVIS_NOTARY_PROFILE;
        if (process.env.GITHUB_REF_TYPE === 'tag') {
            assert(signingIdentity && notaryProfile,
                'Tagged macOS releases require PULVIS_MACOS_SIGN_IDENTITY and PULVIS_NOTARY_PROFILE secrets.');
        }
        const productBuildArgs = [
            '--distribution', distributionXml,
            '--resources', resourcesDir,
            '--package-path', run.workDirectory,
        ];
        if (signingIdentity) productBuildArgs.push('--sign', signingIdentity);
        productBuildArgs.push(finalPkg);
        const productBuild = runCommand('productbuild', productBuildArgs);
        assert.equal(productBuild.status, 0, `productbuild (${arch}) failed with exit code ${productBuild.status}.`);
        if (signingIdentity && notaryProfile) {
            const notarized = runCommand('xcrun', ['notarytool', 'submit', finalPkg, '--keychain-profile', notaryProfile, '--wait']);
            assert.equal(notarized.status, 0, `Apple notarization failed for ${outputName}.`);
            const stapled = runCommand('xcrun', ['stapler', 'staple', finalPkg]);
            assert.equal(stapled.status, 0, `Could not staple notarization ticket to ${outputName}.`);
            const validated = runCommand('xcrun', ['stapler', 'validate', finalPkg]);
            assert.equal(validated.status, 0, `Notarization ticket validation failed for ${outputName}.`);
        }

        const expand = runCommand('pkgutil', ['--expand', finalPkg, verifyDir]);
        assert.equal(expand.status, 0, `pkgutil --expand verification failed for ${outputName}.`);
        const expandedDist = await readFile(resolve(verifyDir, 'Distribution'), 'utf8');
        assert(expandedDist.includes(`hostArchitectures="${config.hostArch}"`),
            `Built macOS package must declare hostArchitectures="${config.hostArch}".`);

        const payloadArchive = resolve(verifyDir, 'pulvis-component.pkg', 'Payload');
        const extractedPayloadDir = resolve(run.workDirectory, 'verify-payload');
        await mkdir(extractedPayloadDir, { recursive: true });
        const decompressed = spawnSync('gzip', ['-dc', payloadArchive], {
            encoding: null,
            maxBuffer: 128 * 1024 * 1024,
        });
        assert.equal(decompressed.status, 0,
            `Could not decompress the generated macOS package payload: ${decompressed.stderr?.toString('utf8') || ''}`);
        const unpacked = spawnSync('cpio', ['-i', '-d'], {
            cwd: extractedPayloadDir,
            input: decompressed.stdout,
            encoding: 'utf8',
            maxBuffer: 8 * 1024 * 1024,
        });
        assert.equal(unpacked.status, 0,
            `Could not inspect the generated macOS package payload: ${unpacked.stderr || ''}`);
        const embeddedPayload = resolve(extractedPayloadDir, 'Library/Application Support/Pulvis/payload');
        const embeddedMetadata = JSON.parse(await readFile(resolve(embeddedPayload, '_meta.json'), 'utf8'));
        assert.equal(embeddedMetadata.version, version, 'macOS payload metadata matches the package version.');
        assert.equal(embeddedMetadata.csmodularVersion, packageJson.csmodularVersion,
            'macOS payload preserves the required CsModular version.');
        assert.deepEqual(
            await readFile(resolve(extractedPayloadDir, 'Library/Application Support/Pulvis/pulvis-manage')),
            await readFile(resolve(root, 'installer/macos/pulvis-manage.jxa')),
            'macOS package embeds the manager source used for this build.',
        );
        assert.deepEqual(
            await readFile(resolve(verifyDir, 'pulvis-component.pkg', 'Scripts', 'postinstall')),
            await readFile(resolve(root, 'installer/macos/scripts/postinstall')),
            'macOS package embeds the postinstall script used for this build.',
        );

        const artifact = await stageVerifiedArtifact({
            sourcePath: finalPkg,
            outputDirectory,
            outputName,
            validate: async bytes => assert.equal(bytes.toString('ascii', 0, 4), 'xar!',
                'The macOS installer output is a valid xar-based .pkg archive.'),
        });
        console.log(`${artifact.output}\t${artifact.bytes}\t${artifact.sha256}`);
        console.log(`Build intermediates (${arch}): ${keepRun ? run.runDirectory : 'removed after package verification'}`);
    } catch (error) {
        const log = [...logParts, formatBuildLog({ command: `Native macOS ${arch} .pkg build`, error })].join('\n\n');
        const failureLog = await persistBuildFailure(run, log, {
            keepRun,
            failureDirectory: resolve(root, 'test-results/build-logs'),
        });
        console.error(`macOS ${arch} .pkg build failed; diagnostic log: ${failureLog}`);
        throw error;
    } finally {
        if (!keepRun) await removeBuildRun(run);
    }
}

const { arches, outputDirectory } = parseArgs(process.argv.slice(2));
for (const arch of arches) {
    await buildArch(arch, outputDirectory);
}
