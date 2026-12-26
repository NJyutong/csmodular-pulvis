import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const mode = process.argv[2];
const stageMode = mode === '--stage';
const archiveMode = mode === '--archive';
const candidateArgument = process.argv[stageMode || archiveMode ? 3 : 2];
const reportArgument = process.argv[stageMode || archiveMode ? 4 : 3];
const root = resolve(candidateArgument || resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const read = path => readFile(resolve(root, path), 'utf8');
const digest = contents => createHash('sha256').update(contents).digest('hex');
const packageJson = JSON.parse(await read('package.json'));
const metadata = JSON.parse(await read('_meta.json'));
const installPackage = JSON.parse(await read('installer/package.json'));
const lock = JSON.parse(await read('installer/package-lock.json'));
const tauri = JSON.parse(await read('installer/src-tauri/tauri.conf.json'));
const index = JSON.parse(await read('_index.json'));
const version = packageJson.version;
const payloadManifest = JSON.parse(await read('_manifest.sha256.json'));
const grainCore = (await read('csound/GrainCore.txt')).trim();
const guardedGrainCore = grainCore.startsWith('#ifndef PULVIS_GRAIN_CORE_INCLUDED')
    ? `${grainCore}\n`
    : `#ifndef PULVIS_GRAIN_CORE_INCLUDED\n#define PULVIS_GRAIN_CORE_INCLUDED #1#\n${grainCore}\n#endif\n`;

assert.match(version, /^\d+\.\d+\.\d+$/, 'Candidate package version uses semantic x.y.z format');
assert.equal(payloadManifest.version, version, '_manifest version matches package');
assert.equal(payloadManifest.algorithm, 'sha256', '_manifest uses SHA-256');
assert(payloadManifest.files && Object.keys(payloadManifest.files).length > 0, '_manifest has payload entries');
assert(!Object.hasOwn(payloadManifest.files, 'tests/reference/GrainCoreReference.txt'),
    'The acoustic reference fixture is test-only and is not an installed payload');
for (const [path, expectedHash] of Object.entries(payloadManifest.files)) {
    assert.match(expectedHash, /^[0-9a-f]{64}$/i, `_manifest has a SHA-256 digest for ${path}`);
    assert.equal(digest(await readFile(resolve(root, path))), expectedHash.toLowerCase(),
        `_manifest digest matches the current payload file ${path}`);
}
assert.equal(metadata.version, version, '_meta version matches package');
for (const name of ['GrainOsc', 'GrainSample', 'GrainFreeze']) {
    const definition = await read('modules/' + name + '.js');
    assert(definition.includes('"pulvisVersion": ' + JSON.stringify(version)), name + ' version matches package');
}
assert.equal(packageJson.license, 'SEE LICENSE IN LICENSE', 'Pulvis npm license');
assert.equal(metadata.license, 'LicenseRef-MITNC-1.1', 'Installed library license matches Pulvis');
assert.equal(installPackage.license, 'SEE LICENSE IN ../LICENSE', 'Installer license matches Pulvis');
assert.equal(lock.packages[''].license, installPackage.license, 'Installer lockfile license matches Pulvis');
assert.equal(tauri.bundle.license, metadata.license, 'Tauri bundle license matches Pulvis');
assert.match(await read('LICENSE'), /^MIT \+ No Capture License \(MITNC-1\.1\)/);
assert.match(await read('SOURCES.md'), /Copyright \(c\) 2026 Gleb Rogozinski[\s\S]+Permission is hereby granted/);
assert.match(packageJson.csmodularVersion || '', /^\d+\.\d+\.\d+$/, 'package.json declares the required CsModular version');
assert.equal(metadata.csmodularVersion, '0.2.2', 'Pulvis 0.0.7 requires exactly CsModular 0.2.2');
assert.equal(metadata.csmodularVersion, packageJson.csmodularVersion,
    '_meta must carry the same required CsModular version that installer managers validate');
assert.equal(metadata.name, 'pulvis', 'The internal library ID is Pulvis');
assert.equal(metadata.displayName, 'Pulvis', 'The host display-name field uses the standard string interface');
assert.deepEqual(metadata.displayNameI18n, { en: 'Pulvis', zh: '微粒', ru: 'Пульвис' }, 'Localized library names');
assert.equal(packageJson.name, 'pulvis', 'The source package uses the Pulvis name');
assert.equal(installPackage.name, 'pulvis-installer', 'Tauri npm package uses the Pulvis installer name');
assert.equal(installPackage.version, version, 'Tauri npm package version matches');
assert.equal(lock.packages[''].version, version, 'Tauri npm lock version matches');
assert.equal(tauri.version, version, 'Tauri bundle version matches');
assert.match(await read('installer/src-tauri/Cargo.toml'), new RegExp(`^version = "${version.replaceAll('.', '\\.') }"\\r?$`, 'm'));
const cargoLock = await read('installer/src-tauri/Cargo.lock');
assert.match(cargoLock, new RegExp(`name = "pulvis-installer"\\r?\\nversion = "${version.replaceAll('.', '\\.') }"`));
assert.match(await read('installer/ui/version.js'), new RegExp(`INSTALLER_VERSION = "${version}"`));
assert.deepEqual(tauri.bundle.icon, ['icons/icon.ico', 'icons/icon.png', 'icons/icon.icns'], 'Tauri uses repository-owned platform icons');
assert(!JSON.stringify(tauri.bundle).toLowerCase().includes('appimage'), 'Linux release packaging does not create an AppImage');
assert.equal(tauri.productName, 'Pulvis Installer', 'Tauri application product name');
assert(index.modules.length === 3 && index.modules.every(module => ['stable', 'passable'].includes(module.status)),
    'The public index contains exactly the three publishable modules');
assert.deepEqual(index.modules.map(module => module.name), ['GrainFreeze', 'GrainSample', 'GrainOsc'], 'Csound module identifiers stay unchanged');
assert.deepEqual(index.modules.map(module => module.displayName), ['Pulvis Grain Freeze', 'Pulvis Grain Sample', 'Pulvis Grain Osc']);
for (const name of ['GrainFreeze', 'GrainSample', 'GrainOsc']) {
    const moduleJs = await read(`modules/${name}.js`);
    const moduleText = await read(`modules/${name}.txt`);
    assert.match(moduleJs, /pulvisRuntimeBootstrap/,
        `${name} loads the installed Pulvis UI/OLED runtime from the user library`);
    assert.match(moduleJs, /CsModular\/libraries\/pulvis\/runtime\/PulvisRuntime\.js/,
        `${name} resolves the installed runtime at the documented user-library path`);
    assert.match(moduleText, /^#ifndef PULVIS_GRAIN_CORE_INCLUDED\s*$/m,
        `${name} ships the shared core behind a Csound preprocessor guard`);
    assert.match(moduleText, /^opcode CMGrainCoreExtended,/m,
        `${name} payload contains the shared grain implementation`);
    assert(moduleText.includes(guardedGrainCore),
        `${name} embeds the exact currently packaged GrainCore source behind its guard`);
    assert.match(moduleText, new RegExp(`^opcode ${name},`, 'm'),
        `${name} payload contains its module wrapper`);
}

const expectedFiles = [
    'package.json', '_meta.json', '_index.json', '_manifest.sha256.json', 'csound/GrainCore.txt',
    'modules/GrainFreeze.js', 'modules/GrainFreeze.txt',
    'modules/GrainSample.js', 'modules/GrainSample.txt',
    'modules/GrainOsc.js', 'modules/GrainOsc.txt',
    'runtime/PulvisRuntime.js',
    'examples/pulvis-demo.json',
    'README.md', 'README.zh-CN.md', 'README.ru.md', 'LICENSE',
    'assets/pulvis-icon.png', 'requirements-release.txt',
    'installer/ui/pulvis-icon.png', 'installer/ui/version.js',
    'installer/src-tauri/icons/icon.png', 'installer/src-tauri/icons/icon.ico', 'installer/src-tauri/icons/icon.icns',
    'installer/package.json', 'installer/package-lock.json', 'installer/src-tauri/Cargo.toml',
    'installer/src-tauri/Cargo.lock', 'installer/src-tauri/tauri.conf.json', 'installer/src-tauri/src/lib.rs',
    'installer/windows/pulvis.iss', 'installer/windows/registration.ps1', 'installer/windows/wizard-image.png', 'installer/windows/wizard-small.png',
    'installer/macos/pulvis-manage.jxa', 'installer/macos/scripts/postinstall', 'installer/macos/distribution.xml.in',
    'installer/macos/resources/en.lproj/conclusion.html', 'installer/macos/resources/zh_CN.lproj/conclusion.html',
    'installer/macos/resources/ru.lproj/conclusion.html',
    'installer/linux/pulvis-manage.py',
    'scripts/build-windows-installer.mjs', 'scripts/build-macos-pkg.mjs', 'scripts/build-macos-pkg.sh', 'scripts/build-linux-deb.mjs', 'scripts/build-linux-deb.sh',
    'installer/ui/app.js', 'installer/ui/index.html',
    'scripts/sync-version.mjs', 'scripts/build-icons.py', 'scripts/verify-icons.mjs', 'scripts/check-readmes.mjs',
    'scripts/build-artifacts.mjs', 'scripts/cleanup-build-task.mjs', 'scripts/package-source.mjs',
    'scripts/write-release-checksums.mjs', 'scripts/package-smoke.mjs',
    'docs/BUILDING.md', 'docs/TESTING.md', 'docs/GITHUB-SETUP.md', `release-notes/${version}.md`,
    'assets/pulvis-social-preview.png',
];
expectedFiles.push('SOURCES.md', 'assets/pulvis-header-en.png', 'assets/pulvis-header-zh-CN.png', 'assets/pulvis-header-ru.png');
if (!archiveMode) expectedFiles.push('.github/workflows/build-installers.yml');
if (!stageMode) expectedFiles.push(
    'scripts/build-modules.mjs', 'scripts/build-runtime.mjs', 'scripts/install.mjs',
    'runtime-src/index.js', 'runtime-src/integrate.js', 'runtime-src/restore.js', 'runtime-src/audio/GrainSamples.js',
    'runtime-src/api/index.js', 'runtime-src/theme/currentTheme.js',
    'runtime-src/ui/ColorPicker.js', 'runtime-src/ui/ModuleContextMenu.js',
    'runtime-src/ui/PulvisPanel.js', 'runtime-src/ui/module-menu.css',
    'runtime-src/ui/positionContextMenu.js', 'runtime-src/utils/locale.js',
);
if (!archiveMode && !stageMode) expectedFiles.push('scripts/check.mjs', 'scripts/check-suite.mjs', 'scripts/inventory-artifacts.mjs');
const hashes = {};
for (const path of expectedFiles) hashes[path] = digest(await readFile(resolve(root, path)));
assert.match(await read('requirements-release.txt'), /^Pillow==12\.3\.0\s*$/,
    'Icon regeneration uses the pinned release-only Pillow dependency');

const rust = await read('installer/src-tauri/src/lib.rs');
assert(rust.includes('app.path().document_dir()')
    && /fn plugin_directory\(documents: &Path, name: &str\)[\s\S]*?\.join\("CsModular"\)\.join\("libraries"\)/.test(rust),
    'The Tauri installer resolves the current user Documents directory and targets its CsModular library');
assert.match(rust, /fn installed_host_version\(\)/,
    'The Tauri installer checks the installed CsModular application version');
assert(rust.includes('host_compatibility_version(installed_host_version())'),
    'The Tauri installer requires the actual installed host version');
assert(!rust.includes('BUNDLED_CORE') && !rust.includes('update_host_library_registration'),
    'The Tauri installer does not deploy a shared core or edit the host global library registry');
assert(rust.includes('fn system_locale() -> String') && rust.includes('LC_ALL') && rust.includes('LANGUAGE'),
    'The native installer can detect the OS locale when WebKit reports only its fallback language');
assert((await read('installer/ui/app.js')).includes("invoke('system_locale')")
    && (await read('installer/ui/app.js')).includes('languageManuallySelected'),
    'OS auto-detection respects a saved or newly chosen installer language');
const bundledFiles = rust.match(/const BUNDLED_FILES:[\s\S]*?= &\[[\s\S]*?\];/m)?.[0] ?? '';
assert(bundledFiles && !bundledFiles.includes('GrainCore.txt'), 'The standalone shared core is not copied separately; each module TXT carries its guarded core');
assert(bundledFiles.includes('assets/pulvis-icon.png'), 'The README icon is bundled by the desktop installer');
assert(bundledFiles.includes('runtime/PulvisRuntime.js'),
    'The desktop installer includes the existing Pulvis panel, OLED and menu runtime');
const installerUi = await read('installer/ui/app.js');
assert(!installerUi.includes("invoke('select_libraries_directory'")
    && !(await read('installer/ui/index.html')).includes('id="choose"'),
    'The installer cannot redirect files outside the current user Documents library');
if (!stageMode) assert.doesNotMatch(await read('scripts/install.mjs'), /git.+apply|\.patch\b|public\/libraries|public\/csound/,
    'Development installs must leave the stock host untouched');

for (const [path, text] of [
    ['README.md', 'Pulvis'], ['README.zh-CN.md', '微粒'], ['README.ru.md', 'Пульвис'],
]) {
    assert((await read(path)).includes(text), `${path} contains the localized library name`);
}
const ui = await read('installer/ui/app.js');
for (const label of ['Pulvis', '微粒', 'Пульвис']) assert(ui.includes(label), `Installer UI contains ${label}`);
const iconCheck = spawnSync(process.execPath, [resolve(root, 'scripts/verify-icons.mjs'), root], { encoding: 'utf8' });
assert.equal(iconCheck.status, 0, `Icon assets pass structural checks: ${iconCheck.stderr || iconCheck.stdout}`);
const windowsInstaller = (await read('installer/windows/pulvis.iss')).replace(/\r\n/g, '\n');
for (const file of ['SOURCES.md', '_manifest.sha256.json']) {
    assert(windowsInstaller.includes(`Source: "..\\..\\${file}"`), `Windows installer embeds ${file}`);
}
const windowsRegistration = await read('installer/windows/registration.ps1');
assert(windowsRegistration.includes("'SOURCES.md'")
    && windowsRegistration.includes('Get-InstalledHost')
    && windowsRegistration.includes("@('app.exe','CsModular.exe')")
    && windowsRegistration.includes("'csmodular'")
    && windowsRegistration.includes('[System.Management.Automation.Language.NullString]::Value')
    && windowsRegistration.includes('installer.log')
    && windowsRegistration.includes("GetFolderPath('MyDocuments')")
    && windowsRegistration.includes("'CsModular\\libraries\\pulvis'")
    && windowsRegistration.includes('_manifest.sha256.json is missing.')
    && windowsRegistration.includes("Write-Compatibility $required $detected 'ok'"),
    'Windows checks the installed host, verifies the package manifest, and targets the user library');
for (const [builder, label] of [
    ['scripts/build-linux-deb.mjs', 'Linux Debian'],
    ['scripts/build-macos-pkg.mjs', 'macOS package'],
]) {
    const source = await read(builder);
    assert(source.includes("'_manifest.sha256.json'") && source.includes("'SOURCES.md'"),
        `${label} embeds the integrity manifest and source record`);
}
for (const [builder, label] of [
    ['scripts/build-linux-deb.mjs', 'Linux Debian'],
    ['scripts/build-macos-pkg.mjs', 'macOS package'],
    ['scripts/build-windows-installer.mjs', 'Windows package'],
]) {
    const source = await read(builder);
    assert(source.includes("sourceMetadata.csmodularVersion, packageJson.csmodularVersion"),
        `${label} refuses metadata with a missing or mismatched host version`);
}
for (const [manager, label] of [
    ['installer/linux/pulvis-manage.py', 'Linux'],
    ['installer/macos/pulvis-manage.jxa', 'macOS'],
]) assert((await read(manager)).includes('SOURCES.md'), `${label} installs SOURCES.md`);
const macManager = await read('installer/macos/pulvis-manage.jxa');
assert(macManager.includes('verifyPayloadIntegrity') && macManager.includes('REQUIRED_HASHED_PAYLOAD')
    && macManager.includes('sha256File(target) === expected'),
    'macOS verifies required payload hashes and preserves unverified files during uninstall');
assert(macManager.includes('installedHostVersion') && macManager.includes('CFBundleShortVersionString')
    && macManager.includes('userPluginDirectory') && !macManager.includes('hostIndexPath'),
    'macOS checks the installed app version and writes only to the current user library');
const macPostinstall = await read('installer/macos/scripts/postinstall');
assert.match(macPostinstall, /"\$MANAGE" auto-install/);
assert(macPostinstall.includes('PULVIS_TARGET_HOME') && macPostinstall.includes('chown -R'),
    'macOS resolves the logged-in user and assigns the installed module files to that user');
assert.doesNotMatch(macPostinstall, /auto-install\s*\|\|\s*true/,
    'macOS postinstall reports manager failures instead of hiding them');
const linuxManager = await read('installer/linux/pulvis-manage.py');
assert(linuxManager.includes('def user_plugin_directory') && linuxManager.includes('def installed_host_version')
    && linuxManager.includes('dpkg-query') && !linuxManager.includes('host_index_path'),
    'Linux checks the installed package version and targets the active user Documents library');
const linuxBuilder = await read('scripts/build-linux-deb.mjs');
assert.doesNotMatch(linuxBuilder, /pulvis-install auto-(?:install|uninstall)\s*\|\|\s*true/,
    'Debian install and uninstall report manager failures instead of hiding them');
for (const item of ['WizardStyle=modern dynamic polar includetitlebar', 'WizardImageFile=wizard-image.png',
    'WizardSmallImageFile=wizard-small.png', 'WizardImageFileDynamicDark=wizard-image.png',
    'WizardSmallImageFileDynamicDark=wizard-small.png', 'UsePreviousAppDir=no', 'DisableDirPage=yes', 'Flags: dontcopy', 'function PrepareToInstall', 'GetSHA256OfFile',
    '#if TargetArch == "arm64"', '#define AllowedArch "arm64"', '#define AllowedArch "x64os"', 'ArchitecturesAllowed={#AllowedArch}']) {
    assert(windowsInstaller.includes(item), `Native Windows installer preserves ${item}`);
}
for (const item of [
    'DefaultDirName={code:GetDefaultPluginDir}',
    'ShowLanguageDialog=no', 'LanguageDetectionMethod=uilanguage',
]) assert(windowsInstaller.includes(item), `Native Windows installer preserves ${item}`);
for (const item of [
    "ExpandConstant('{userdocs}')",
    "'CsModular\\libraries\\pulvis'",
    "UpdateRegistration('uninstall', ExpandConstant('{app}')",
]) assert(windowsInstaller.includes(item), `Native Windows installer uses the user Documents library with ${item}`);
const locationCopy = windowsInstaller.split(/\r?\n/)
    .filter(line => /^(english|chinesesimp|russian)\.SelectDir(Text|Desc)=/.test(line)).join('\n');
assert(locationCopy && !/granular|rename|migrat|shared Csound core|library index/i.test(locationCopy),
    'The location page copy describes only what is installed');
assert(!windowsInstaller.includes('function NextButtonClick'), 'Windows does not accept an arbitrary host library folder');
assert(!/DefaultDirName=.*0\.0\.5/i.test(windowsInstaller), 'The plugin install directory is stable across versions');
assert(!windowsInstaller.includes('WebView2'), 'The Windows setup does not install or launch WebView2');
const readmeCheck = spawnSync(process.execPath, [resolve(root, 'scripts/check-readmes.mjs')], { encoding: 'utf8' });
assert.equal(readmeCheck.status, 0, `README links and anchors pass: ${readmeCheck.stderr || readmeCheck.stdout}`);
let archiveRules = '';
try { archiveRules = await read('.gitattributes'); } catch {}
if (archiveRules.includes('P*-CROSS-PLATFORM-ACCEPTANCE')) {
    assert(archiveRules.includes('P*-CROSS-PLATFORM-ACCEPTANCE.md export-ignore')
        && archiveRules.includes('P*-CROSS-PLATFORM-ACCEPTANCE.json export-ignore'),
        'The source archive leaves post-build acceptance records as separate release evidence');
}
if (!archiveMode) {
    const workflow = await read('.github/workflows/build-installers.yml');
    const versionOutput = '${{ needs.version.outputs.version }}';
    assert(workflow.includes('name: Resolve package version')
        && workflow.includes('package.json version must be semantic x.y.z')
        && workflow.includes('GITHUB_REF_NAME!=="v"+version'),
    'CI derives a semantic version from package.json and rejects mismatched release tags');
    for (const expectedName of [
        `pulvis-windows-x64-v${versionOutput}`,
        `pulvis-windows-arm64-v${versionOutput}`,
        `pulvis-macos-arm64-v${versionOutput}`,
        `pulvis-macos-x64-v${versionOutput}`,
        `pulvis-linux-x64-v${versionOutput}`,
        `pulvis-source-v${versionOutput}`,
    ]) {
        assert(workflow.includes(expectedName), `CI publishes a versioned artifact: ${expectedName}`);
    }
    assert(workflow.includes(`pulvis-release-v${versionOutput}`), 'CI bundles the current package release');
    assert(workflow.includes('JRSoftware.InnoSetup.7'), 'Windows CI installs Inno Setup 7');
    assert(workflow.includes('node scripts/build-windows-installer.mjs --arch=x64')
        && workflow.includes('node scripts/build-windows-installer.mjs --arch=arm64'),
        'Windows CI builds separate x64 and ARM64 installers');
    assert(workflow.includes('node scripts/build-macos-pkg.mjs --arch=arm64')
        && workflow.includes('node scripts/build-macos-pkg.mjs --arch=x64')
        && (await read('scripts/build-macos-pkg.mjs')).includes('Pulvis-${version}-macos-${arch}.pkg'),
        'macOS CI builds and verifies separate native Apple Silicon (arm64) and Intel (x64) .pkg installers');
    assert(workflow.includes('node scripts/build-linux-deb.mjs')
        && workflow.includes('Build, verify and stage Debian package plus SHA-256')
        && (await read('scripts/build-linux-deb.mjs')).includes('Pulvis-${version}-linux-x64.deb'),
        'Linux CI builds and verifies the native Debian package and its checksum');
    assert(!workflow.toLowerCase().includes('webkit') && !workflow.toLowerCase().includes('webview'),
        'CI desktop installers do not require WebKit or WebView');
    assert(workflow.includes('PULVIS_TASK_ROOT') && workflow.includes('cleanup-build-task.mjs')
        && workflow.includes('Upload Windows x64 build diagnostics') && workflow.includes('Upload Windows ARM64 build diagnostics')
        && workflow.includes('Upload Linux build diagnostics')
        && workflow.includes('Upload macOS Apple Silicon build diagnostics') && workflow.includes('Upload macOS Intel build diagnostics'),
        'CI keeps per-run work until upload, exports failure diagnostics and cleans only the task directory');
    assert(!workflow.toLowerCase().includes('appimage'),
        'CI does not create an AppImage package');
    for (const stale of ['CsModular-Granular', '1.1.1']) assert(!workflow.includes(stale), `CI does not retain stale release name ${stale}`);
}

const coreAndWrappers = [await read('csound/GrainCore.txt'), ...await Promise.all(
    ['GrainFreeze', 'GrainSample', 'GrainOsc'].map(name => read(`modules/${name}.txt`)))].join('\n');
assert(!/\b(partikkel|partikkelsync|grain|grain2|grain3|syncgrain|granule|diskgrain|fof|fof2|fog|sndwarp|sndwarpst|mincer|temposcal)\b/i
    .test(coreAndWrappers.replace(/;.*/g, '')), 'No prohibited built-in granular opcode is used');

const cargo = spawnSync('cargo', ['--version'], { encoding: 'utf8', windowsHide: true });
const nativeBuild = cargo.status === 0 ? 'available, not run by source smoke' : 'unavailable on PATH; no native build performed by source smoke';
const report = {
    version,
    candidateRoot: root,
    nativeBuild,
    files: Object.fromEntries(Object.entries(hashes).map(([path, sha256]) => [relative(root, resolve(root, path)).replaceAll('\\', '/'), sha256])),
};
const reportPath = resolve(reportArgument || resolve(root, 'test-results', archiveMode
    ? 'desktop-package-smoke-archive.json'
    : (stageMode ? 'desktop-package-smoke-stage.json' : 'desktop-package-smoke.json')));
await mkdir(dirname(reportPath), { recursive: true });
await writeFile(reportPath,
    JSON.stringify(report, null, 2) + '\n');
const label = archiveMode ? 'Extracted source archive' : (stageMode ? 'Staged release' : 'Desktop package source');
console.log(`${label} smoke passed for ${version}; native build ${nativeBuild}.`);
