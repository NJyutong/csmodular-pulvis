# Pulvis project structure

Pulvis is a standalone granular synthesis plugin library for the CsModular host. This repository contains module definitions, the shared Csound engine, desktop installers, an example patch and three user manuals. Desktop packages install only to the current user's Documents library.

## Main files

```text
csmodular-pulvis-pro/
├── README.md                         English user manual
├── README.zh-CN.md                   Simplified Chinese user manual
├── README.ru.md                      Russian user manual
├── release-notes/0.0.7.md            Release text in Chinese, English and Russian
├── LICENSE                           GNU GPL version 3 only (GPL-3.0-only)
├── SOURCES.md                        Component origins, copyrights and license notices
├── _index.json / _meta.json          Library metadata
├── _manifest.sha256.json             Install-time SHA-256 integrity manifest
├── runtime/                           Bundled Pulvis UI/OLED runtime loaded from the user library
├── runtime-src/                       UI runtime, IndexedDB sample store and portable-project source
│   └── audio/                          WAV validation, persistence and portable package handling
├── csound/GrainCore.txt              Shared Csound grain engine
├── modules/                          Paired JavaScript UI and Csound UDO files
├── assets/                           Product icon source, PNG/ICO/ICNS icons and social preview
├── scripts/write-manifest.mjs        Regenerate _manifest.sha256.json for tracked payload files
├── scripts/install.mjs               Verify payload and stage a test user library
├── scripts/build-artifacts.mjs       Isolated package staging and cleanup
├── installer/                        Windows Inno and Linux Tauri installers
├── release-notes/                    Versioned multilingual release notes
├── .github/workflows/                Package and host-check workflows
├── tests/                            Contracts, DSP, v2.0 benchmarks, host, UI and package checks
├── examples/pulvis-demo.json         Example patch
└── docs/                             Integration, build, test and setup guides
```

## Runtime flow

The JavaScript definitions describe controls and ports and load the bundled runtime from the user's Documents library. That runtime attaches the existing Pulvis panel/OLED, extends the stock module context menu, and preloads the pinned Csound browser module while the user is working. Grain Sample stores validated WAV bytes by SHA-256 in browser IndexedDB when available. Patch metadata records each slot's hash and format, and portable `.pulvispack` files contain the patch plus deduplicated WAV assets. WAV replacement during playback is staged until Stop so it does not restart Csound or clear Freeze buffers. The generated module `.txt` files embed the canonical `csound/GrainCore.txt` behind a Csound preprocessor guard so stock CsModular 0.2.2 can compile them without resolving an external UDO dependency. Audio still routes through the host's Zak cable buses. Official desktop audio, sample recovery and portable-project acceptance remain release gates.

Grain Sample's interface selects a WAV file (via the empty-slot **Open WAV…** button or right-click menu; no demo WAV is bundled), validates its header, and transfers the bytes to Csound's virtual file system. Csound performs file decoding and all grain audio processing.

## Editing and installation

When a module's controls, ports or DSP arguments change, update its JavaScript definition and Csound wrapper together. Keep the shared core, library metadata, example patch and all three user manuals aligned.

Pulvis 0.0.7 requires exactly CsModular 0.2.2. Desktop installers deploy to `Documents/CsModular/libraries/pulvis`. The development script creates the same layout under the test results directory. See [host integration](CSMODULAR-0.2.2.md).

```powershell
node scripts/install.mjs <stock-csmodular-0.2.2-checkout>
```

Use `npm run check:quick` for fast regressions and package checks, and `npm run check:full` for complete host, browser, DSP and package acceptance. See [TESTING.md](TESTING.md) for isolated host requirements and [BUILDING.md](BUILDING.md) for package builds, checksums, logs and temporary-file cleanup. Native Tauri builds require Rust and platform system dependencies.
