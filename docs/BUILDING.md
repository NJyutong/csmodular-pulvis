# Build and cleanup

This page describes how Pulvis installers and the source archive are built, checked and cleaned up.

## License files

Include [LICENSE](../LICENSE) (GNU GPL version 3 only) and [SOURCES.md](../SOURCES.md) (component notices) with each installation. Build the source archive from the same commit as the installers and publish it alongside them. Check that the archive contains the sources and build scripts needed to reproduce that release.

## Source-checkout installation

Pulvis 0.0.7 requires exactly CsModular 0.2.2. The package and library metadata share one `csmodularVersion` value.

Use `npm ci` to install the locked dependencies in the plugin and in a clean CsModular 0.2.2 checkout.

From the plugin checkout, prepare a separate test library.

```sh
node scripts/build-modules.mjs
node scripts/write-manifest.mjs
node scripts/install.mjs <path-to-compatible-csmodular-host>
```

`scripts/install.mjs` verifies the payload hashes and reads the host version. It stages the library in `Documents/CsModular/libraries/pulvis` under `CSMODULAR_TEST_RESULTS_DIR` (default `test-results`). Running `npm run test:host-interfaces` stages its own copy. Desktop installers use the signed-in user’s Documents directory.

## Local builds

Run commands from the repository root:

When `csound/GrainCore.txt` changes, regenerate the three module TXT wrappers and the
install-time integrity manifest before building packages. The wrapper files embed the
guarded shared core, and all platform installers verify the manifest against the exact
payload bytes. The acoustic `tests/reference/GrainCoreReference.txt` is a test fixture,
not an installed file; `node tests/dsp-node.mjs` records both DSP input SHA-256 values
in `test-results/dsp-node-report.json` so an acoustic run is tied to the exact core and
reference used.

```sh
node scripts/build-modules.mjs
node scripts/write-manifest.mjs
node scripts/package-smoke.mjs
node tests/dsp-node.mjs
```

```powershell
npm run build:windows-x64         # Windows x64 installer
npm run build:windows-arm64       # Windows ARM64 installer
npm run build:windows-installer   # builds both x64 and ARM64 installers
npm run release:checksums
```

```sh
# macOS (built-in pkgbuild + productbuild, no WebView/Tauri/Rust required)
npm run build:macos-arm64    # Apple Silicon (hostArchitectures="arm64")
npm run build:macos-x64      # Intel (hostArchitectures="x86_64")
# or build both .pkg installers in one run:
npm run build:macos-all
```

```sh
# Linux (standard dpkg-deb, no WebView/GTK/WebKit/Rust required)
npm run build:linux-deb
npm run release:checksums
```

The Windows commands require Inno Setup 7.1.1 and build separate native installers for Windows x64 (`ArchitecturesAllowed=x64os`) and Windows ARM64 (`ArchitecturesAllowed=arm64`). The macOS commands run on macOS (or GitHub Actions `macos-14`) using Apple's built-in `pkgbuild` and `productbuild` tools to produce native `.pkg` installers with no WebView or Rust runtime. The Debian command runs on Linux using `dpkg-deb` directly with no GTK, WebKit, or Tauri dependencies. The resulting package requires Python 3.10 or newer because its installed manager uses Python 3.10 type syntax. The source archive is built from a committed revision with:

```sh
node scripts/package-source.mjs <commit> release-assets/<version>
```

By default, verified packages are written to `release-assets/<version>/`:

- `Pulvis-<version>-windows-x64.exe`
- `Pulvis-<version>-windows-arm64.exe`
- `Pulvis-<version>-macos-arm64.pkg` (Apple Silicon)
- `Pulvis-<version>-macos-x64.pkg` (Intel)
- `Pulvis-<version>-linux-x64.deb`
- `Pulvis-<version>-source.zip`
- A matching `<filename>.sha256` file for each package
- `SHA256SUMS.txt`, generated after all six package files and sidecars are present

The Windows and Debian builders use a unique run directory under `D:\csmodular-tools\pulvis-builds`. WSL uses `/mnt/d/csmodular-tools/pulvis-builds`; native Linux uses the system temporary directory. The Debian build keeps its Cargo target and temporary Tauri CLI installation inside that run directory. The source packager writes its Git archive there as well.

Before publishing, each builder copies the package into a unique staging directory beside the final output, reads the staged bytes back, checks the package format where applicable, and verifies the SHA-256 sidecar. A per-filename lock prevents two tasks from publishing the same output name simultaneously. The previous output is restored if a publish step fails.

Each native builder checks that `_meta.json` contains the same required CsModular version as `package.json`. Packages target the signed-in user's system-resolved Documents library and reject a missing host or any version other than 0.2.2 before changing the Pulvis library. Windows uses the current user's Documents Known Folder; macOS resolves the logged-in console user; Debian uses the active local session and its XDG Documents setting. Each package carries `runtime/PulvisRuntime.js` and the module bootstrap that attaches the existing Pulvis panel/OLED and extends the host menu. The runtime also preloads the host’s pinned Csound browser module while a Pulvis module is being used, reducing cold first-play latency. Build checks confirm payload coverage, not visual desktop acceptance or Sample WAV import; those remain release gates.

After a successful verification, the local command removes only its own run directory. It does not clean the output directory or another build's temporary path. On failure, command output and diagnostics are written to `test-results/build-logs/`; the current run's recoverable intermediate files are then removed.

## CI builds

The workflow reads the semantic version from `package.json` once and uses that output for all artifact names and the release bundle. A pushed tag must match the package version (`v<version>`), so a mismatched tag fails before any platform builds start. Each Windows, Linux and source-archive job gets a directory named with its workflow run ID, attempt and artifact kind. Packages and `.sha256` sidecars are uploaded before the final cleanup step removes that exact directory. If a build fails, the job uploads logs from the task's `logs/` directory first, then removes the task directory. CI cleanup validates the directory name and confirms it is a direct child of `RUNNER_TEMP`; it cannot target another run or a final package.

The uploaded workflow artifacts are retained for 30 days. For a GitHub release, attach the three verified packages and `SHA256SUMS.txt`; compare each downloaded package hash with its `.sha256` sidecar or the aggregate list.

## Проверка и очистка

Локальные пакеты сохраняются в `release-assets/<version>/`, а для каждого пакета создаётся файл `.sha256`. Команда `npm run release:checksums` сверяет три файла и их sidecar, затем создаёт `SHA256SUMS.txt`.

Каждая сборка получает отдельный временный каталог. В Windows он находится в `D:\csmodular-tools\pulvis-builds`, в WSL — в `/mnt/d/csmodular-tools/pulvis-builds`, в нативном Linux — в системном каталоге временных файлов. После проверки удаляется только каталог текущей сборки. При ошибке журнал сохраняется в `test-results/build-logs/`, а восстанавливаемые промежуточные файлы удаляются.

В CI пакет и SHA-файл загружаются до очистки каталога задачи. При ошибке сначала загружаются журналы, затем заключительный шаг удаляет только каталог текущего запуска внутри `RUNNER_TEMP`.
