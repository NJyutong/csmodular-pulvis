# Testing and acceptance

## Pulvis 0.0.7 host interfaces

Run `npm run test:unit` for the Csound test that switches a secondary oscillator voice between 2048- and 4096-point project tables, an empty slot and a built-in wave. It checks pitch and harmonic ratios.

Use a clean [CsModular 0.2.2 checkout](CSMODULAR-0.2.2.md) with its locked dependencies installed. Install the plugin dependencies too. Set `CSMODULAR_UI_HOST_ROOT` to that checkout and `CHROME_PATH` to Chrome or Edge. On PowerShell run

```powershell
npm run test:host-interfaces
```

The test stages an isolated Documents library and serves its files plus the pinned Csound browser module to a headless browser. `CSOUND_BROWSER_JS` may point to a local copy. Both 0.2.2 snapshots must load the demo, display real buffers and handle 48 parameter round trips, named connections, WAV replacement on Stop and spectrum cleanup. With native `ft` the test checks table creation, selection without replacing Csound, return to Wave, cold reload and missing tables. Desktop file pickers, hardware audio and native package installation still need platform acceptance.

## First-play startup timing

On 2026-11-29, a headless browser run against the `E:\paper\csmodular-main` host checkout loaded the real Pulvis demo orchestra (215,061 characters) and imported the official CsModular 0.2.0 Csound browser module from its pinned unpkg URL. A cold import took about 2.7 s and the engine reached `start()` about 3.2 s after initialization began. Orchestra compilation took about 0.1 s, so Pulvis DSP generation was not the main delay. With the same Csound module preloaded while the user-library runtime attached, the import phase was 0 ms and the engine reached `start()` in about 0.4 s; full initialization, including Pulvis channel resync, took about 0.8 s.

The runtime now starts that same pinned module import in the background after Pulvis attaches. This overlaps the download with patch editing. These are browser timings, not a physical audio-device/Tauri measurement; a slow or blocked connection can still delay playback if the user presses Play before preloading finishes. Host audio-device setup and audible output still need clean desktop acceptance.

Run checks from the repository root. Results are written to a unique directory under `test-results/checks/` unless `CSMODULAR_TEST_RESULTS_DIR` is set.

## License and distribution checks

Run `npm run test:license` to check the GPL-3.0-only metadata, manuals, About link, installer file lists and SHA-256 manifest. The source installation test also upgrades an existing Pulvis menu and verifies the installed copies of `LICENSE` and `SOURCES.md`.

## Quick checks

```sh
npm run check:quick
```

This regenerates and fingerprints the public module files, runs package/source smoke checks, validates build cleanup behavior, then runs module contracts and the oscillator carrier regression. The clean-install checks (including SHA-256 tamper-rejection tests in `tests/install.mjs`) run when `CSMODULAR_HOST_ROOT` points to an isolated host checkout.

The quick suite also runs `tests/runtime-menu.mjs` and `tests/runtime-samples.mjs`. The latter mocks the stock CsModular 0.2.2 engine surface and verifies that a WAV is added to the Csound VFS and orchestra tables through the user-library runtime, including replacement with a fresh Csound instance. `tests/dsp.mjs` renders the actual Pulvis wrappers and can target the pinned Csound runtime with `CSOUND_BROWSER_JS`.

## Full acceptance

Use `npm ci` in the clean CsModular 0.2.2 checkout. The browser test supplies the matching Csound module locally.

`tests/integration.mjs` opens malformed projects through the file picker and checks the current patch and undo history. It also exercises malformed RIFF chunks and nonfinite float samples with the engine stopped and running, and checks that a valid float WAV produces a signal with the Csound CDN blocked.

On Windows, run `node tests/tauri-critical.mjs <path-to-CsModular.exe>` against a Tauri build with its frontend embedded. The test uses a fresh WebView2 profile, blocks external HTTP requests, verifies the bundled runtime hash, and writes measurements under `test-results/tauri-critical-*/report.json`. An optional second argument accepts a Windows audio-session meter executable that takes the host PID and prints JSON with `peak` and `active`.

```sh
npm run check:full
```

Set `CSMODULAR_HOST_ROOT` and `CSMODULAR_UI_HOST_ROOT` to isolated stock CsModular 0.2.2 checkouts. The compatibility suite exercises the host with a separate Pulvis library. Both variables may point to the same checkout.

The full run covers host compatibility, module contracts, browser workflows, WAV import and persistence, spectral and performance regressions, Csound WASM output, production builds and desktop package source checks. Interactive runtime checks launch from the CsModular host itself (`npm run dev` or `node dev-server.mjs` in `csmodular-main`).

## Live display and output routing

With a host running, execute `node tests/pulvis-display-routing.mjs http://127.0.0.1:4177/` from the plugin checkout. It measures both final output channels during playback, after unplugging Outs2, after reconnecting one channel, and with the output module removed. It also checks oscillator pitch against the FFT, known WAV peak values, freeze capture and the module’s right-click display commands.

## DSP & low-end device benchmarks

Run `node tests/benchmark-v2.mjs` to verify the shared Csound features and low-end device performance tiers:
- Relative interval quantization (`+59.8 dB` octave vs tritone), Grain Osc target-note key lock (`+44.4 dB`), and Grain Sample per-slot root + fine detune key lock (`+28.5 dB`).
- Host BPM tempo sync (`12000.0 samples` exact at 120 BPM `1/8`) and instant subdivision switching (`1/1 → 1/16`).
- Grain Freeze wet-only Wet Tone tilt EQ and Grain Sample independent `Scan` CV (`id: 118`).
- Studio HQ vs. Balanced vs. Eco (low-CPU) realtime render percentages across `@ksmps=4` and `@ksmps=64`.

The granular workflow regression compares every seeded onset of a 30-second, 120 BPM eighth-note pattern to the equivalent free 4 Hz pattern. It checks both the display-owning voice and a secondary voice. Browser integration runs against the patched development host; it is not evidence for the official desktop build. Installer checks cover the source installer and package managers, including rejection of other host versions before the Pulvis user-library destination is changed.

On Windows, `node tests/install.mjs` also runs `tests/windows-installer-regression.mjs`. It uses a temporary Documents tree and generated PE fixtures carrying CsModular version resources to check `app.exe` discovery from the default install path, custom Start Menu targets, identity/version rejection, repeated replacement, partial-write rollback, and uninstall preservation. The harness does not write temporary registry entries; registered-install discovery still needs confirmation against a clean official MSI install. This avoids touching the real user library and does not replace the original-icon desktop acceptance below.

## Package smoke

```sh
npm run package:smoke
```

This checks package versions, module metadata, installer resources and icons, README links, integration assets, and the source package file list. It does not compile the native Windows or Linux installer. Native package builds use `docs/BUILDING.md`.

## Desktop acceptance history

Earlier desktop observations do not establish acceptance for Pulvis 0.0.7. Record the installer, platform, host revision and results separately for each platform.

Keep generated Csound renders separate from package-manager checks and official desktop testing. Only a clean official desktop app can verify library discovery, module UI wiring, cable routing, save/reopen behavior, and sound-device output.

The Windows source checks exercise the generated module bootstrap, Pulvis panel/OLED renderer, display-table routing, and retention of the stock module context menu. The user-library WAV adapter is checked against the engine lifecycle; `tests/dsp.mjs` also rendered a synthetic 44.1 kHz WAV through Grain Sample with both Csound 6.18.7 and 7.0.0-beta33. Package smoke and installer payload checks confirm the runtime is included for Windows, macOS, Linux and Tauri installers. Native Tauri file-picker, hardware audio, and visual OLED acceptance still require an official desktop session.

On macOS 13.7.8 (Intel), the Pulvis 0.0.6 package was installed into the current user's Documents library and its runtime/module hashes matched the package manifest. Interactive acceptance was attempted against the installed official CsModular 0.2.0 app, but macOS TCC denied screen capture from the SSH-launched `screencapture` process (`kTCCServiceScreenCapture`). Captures therefore contained only the desktop wallpaper; Freeze dragging, rendered locale, OLED behavior, audio-device output, and save/reopen are not marked as passed. Repeat these checks in a GUI session where the screen-capture process has permission. Automated drag, localization, DSP and save/reopen checks do not substitute for this desktop acceptance.

Follow-up: the user later confirmed that Freeze can be dragged with a physical trackpad in a fresh CsModular 0.2.0 process. A separate English/Chinese mismatch was traced to an already-rendered panel taking the runtime-attachment fast path without refreshing its localized definition; runtime attachment now updates the panel language, title, OLED text, and selector labels together. The rebuilt macOS Intel package was installed on 2026-11-29, the installed runtime SHA-256 matches the rebuilt artifact, and a fresh host process was launched. The user manually selected English and confirmed Freeze's OLED language then matched the rest of the interface. Pulvis now defaults to English to match the host; Chinese and Russian remain manual choices. SSH screen capture remains blocked by macOS TCC, so no screenshot is attached. Audio-device output and save/reopen desktop acceptance remain unverified.

## Sample persistence and release checks

The user-library runtime stores WAV files in browser IndexedDB by SHA-256 when available. Project JSON stores a versioned slot manifest. `tests/runtime-samples.mjs` checks manifest restoration, missing assets, same-session sharing and that importing or replacing a WAV during playback does not stop or reinitialize Csound. Staged WAVs are applied after Stop. `tests/portable-project.mjs` checks one-copy-per-hash packaging and rejects corrupted audio before loading a patch. Both tests run in `npm run check:quick`.

Run the quick suite to cover these checks. For an actual desktop release, additionally reopen two projects that use different same-named files in the same slot, move the original WAVs, and verify each project resolves the correct local content. Transfer a `.pulvispack` to a clean user profile and verify playback. While a captured Freeze snapshot is playing, replace a Sample WAV and verify audio continuity and snapshot retention.

The release workflow signs Windows packages when the signing certificate secrets are present and signs, notarizes and staples macOS packages when the Apple signing identity and notary profile are present. Tagged releases require those credentials. The release bundle is checked against the complete expected package list and SHA-256 manifest before upload. Run the official-desktop installation, audio-device, project-reopen and long-playback checks on each architecture before describing it as supported. CI package validation does not substitute for that acceptance.

The published example path is `Documents/CsModular/libraries/pulvis/examples/pulvis-demo.json`. Verify this location in each platform installer as part of the clean-profile workflow.
