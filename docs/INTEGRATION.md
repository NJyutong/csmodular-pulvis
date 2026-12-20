# Pulvis 0.0.7: CsModular Integration and Acceptance Status

Pulvis loads through the stock CsModular user library. Desktop packages write to the signed-in user's `Documents/CsModular/libraries/pulvis`.

**Acceptance status:** the user-library runtime now supplies the Sample WAV loader. It writes WAV bytes into the stock Csound virtual filesystem and injects the Sample tables into generated orchestra code. Browser tests load the pinned Csound 7.0.0-beta33 WASM module on both 0.2.2 snapshots. Clean Tauri file-picker, OLED, and full desktop-audio acceptance are still pending. The runtime also starts importing the host's pinned Csound browser module in the background as soon as Pulvis attaches, so the initial network load can overlap with editing.

For user-facing instructions, see the [English manual](../README.md). Localized user manuals remain at the repository root; technical documents in docs are English only.

## 1. Integration model

CsModular modules have a JavaScript definition for the editor and a Csound UDO wrapper for audio generation. The host loads module definitions from its library index, builds the patch from modules and cables, and asks CsoundGenerator to emit orchestra code.

The Pulvis library follows that model:

- modules/GrainFreeze.js and modules/GrainFreeze.txt — live-recording module; desktop package destination is `Documents/CsModular/libraries/pulvis/modules/`.
- modules/GrainSample.js and modules/GrainSample.txt — WAV-backed module; desktop package destination is `Documents/CsModular/libraries/pulvis/modules/`.
- modules/GrainOsc.js and modules/GrainOsc.txt — oscillator-backed module; desktop package destination is `Documents/CsModular/libraries/pulvis/modules/`.
- _index.json and _meta.json — module and library metadata; desktop package destination is `Documents/CsModular/libraries/pulvis/`.
- runtime/PulvisRuntime.js — bundled Pulvis panel/OLED and context-menu integration; desktop package destination is `Documents/CsModular/libraries/pulvis/runtime/`.
- _manifest.sha256.json — SHA-256 integrity manifest verified before installation; regenerated via `node scripts/write-manifest.mjs`.
- csound/GrainCore.txt — canonical shared grain source; generated desktop module text includes it behind a Csound preprocessor guard.
- `examples/pulvis-demo.json` is a project you can open in the host.
- `scripts/install.mjs` checks the version and stages an isolated Documents library for tests.

The JavaScript files describe controls, ports, and editor presentation. Grain scheduling and audio processing do not run in JavaScript or Rust.

The module definitions carry a bootstrap expression. When CsModular loads a Pulvis module, it reads `runtime/PulvisRuntime.js` through the Tauri filesystem plugin from the current user's Documents library. The runtime attaches the existing `PulvisPanel` renderer, adds display tables and host scope registration, and wraps the stock module context menu's content update. It keeps the host menu instance and its actions, then appends Pulvis **About**, **Language**, and source/spectrum controls. It also adds the Sample loader to the live CsoundEngine object and wraps orchestra generation for the Sample function tables. A module appearing in the browser is not visual acceptance; test panel rendering and display frames in a clean official desktop build.

Grain Osc provides separate `Phase warp` and `Phase jitter` controls. `Phase warp` changes the wave within each oscillator cycle; `Phase jitter` randomizes the starting phase of each grain. Both controls start at 0. Grain Osc and Grain Sample have no audio input or Wet mix control. Grain Freeze is the only module with an audio input and Wet mix control (and displays concise `Capture` / `捕捉快照` / `Снимок` on its momentary capture button while preserving `Capture snapshot` in module metadata).

Right-clicking a Pulvis title bar keeps the CsModular module context menu and appends the existing Pulvis controls from `ModuleContextMenu.js` (`src/ui/module-menu.css`):

- **About** opens a centered dialog with the project website, version, copyright, and the GPL-3.0 license.
- **Language** provides a rounded dropdown (`Default (English)`, `简体中文`, `Русский`, `English`) persisted in `localStorage`, updating all open Pulvis panels and module context menus immediately. The default is English because the host UI only supports English. The host's main module browser (`src/ui/ContextMenu.js`, `Space` / empty right-click) also stays in English (`Pulvis`, `Pulvis Grain Freeze`, `Pulvis Grain Osc`, `Pulvis Grain Sample`).
- **Panel color** tints the matte panel chassis and accent color across the 32 color swatches (`ColorPicker.js`, parsing `#hex`, `rgb/rgba`, and `hsl/hsla`), and **↺ Follow theme** immediately clears the custom override and restores the default matte graphite palette.

The browser tests serve a separate copy of the same library to the stock web loader. The extra library entry exists only for requests made by the test browser.

## 2. Signal flow and host routing

In CsModular 0.2.2, Voice runs in instruments 100 and above, one per host voice. Each voice uses its own routed Zak buses. Voice zero receives the positive display table ID and supplies the panel display. Other voices receive its negative ID and read the same module control channels. FX runs once in instrument 2. After each compile, the host writes the module channels and global quality setting using the newly allocated display map. Patch JSON stores module options in `pulvisSettings`, including WAV roots and cents for each slot. Patches connect module ports through the host's Zak cable buses. The plugin does not add another instrument or a private inter-module audio bus.

Each Pulvis wrapper:

1. Grain Freeze reads its audio input with Zak at the host's configured block size; Grain Sample and Grain Osc have no audio input.
2. Reads control-rate inputs with zkr.
3. Calls the shared CMGrainCoreExtended UDO.
4. Writes its left and right outputs to the Zak buses allocated by the host.

Grain Sample and Grain Osc have stereo outputs and no audio inputs. Grain Freeze is the only module with a mono audio input; it records that signal into its private live ring buffer and mixes the dry signal with the granular output. All outputs remain patchable through ordinary host cables; connect them to an output module such as Outs2 to reach the sound device.

The wrappers must keep Zak reads and writes at the host block size. Do not move Zak I/O into a local-block-size core: Zak buses are allocated by the host's orchestra.

## 3. Shared DSP and dependency loading

`csound/GrainCore.txt` is the canonical source of the shared grain algorithm. Generated desktop module `.txt` files include this core behind a preprocessor guard before their wrappers. This supports the stock 0.2.2 generator, which concatenates user module text without resolving external `requires` files, and avoids duplicate UDO definitions when multiple Pulvis modules are used together.

    ;@ requires GrainCore.txt

The `;@ requires GrainCore.txt` comment remains for hosts that implement that convention; the desktop package does not rely on the original host resolving it. `scripts/build-modules.mjs` embeds the canonical core and applies `PULVIS_GRAIN_CORE_INCLUDED`.

The shared core (`CMGrainCoreExtended` in `csound/GrainCore.txt`) is a ground-up upgrade of the original Csound granular engine:

- **Unified 128-slot branchless voice pool:** Slots `0..63` hold persistent active voices while slots `64..127` hold block-local expiring snapshots, keeping grain starts and ends sample-accurate across arbitrary host `ksmps` without voice stealing (when all 64 persistent slots are full, new triggers are dropped).
- **Precomputed 4097-point Hann & Blackman window LUTs:** Replaces per-sample `cos()` evaluation in the hot render loop with linear-interpolated table lookups (`tablei`) at `ksmps > 1`, retaining exact analytic formulas at `ksmps == 1` for bit-exact reference parity.
- **Instantaneous envelope-weight overlap normalization:** Divides the wet sum by the square root of smoothed overlap weight. Coherent grains still add in phase, so their output level rises with density.
- **Piecewise $C^1$ zero-THD soft-knee feedback saturator:** Remains bit-exact linear for `|x| <= 0.7` and transitions smoothly into `±1` without hard-clipping artifacts in Grain Freeze feedback loops.
- **Unified Target-Note Quantizer:** Supports both **Relative interval** (`Free`, `Octaves`, `Octaves + 5ths`, `Maj Pent`, `Min Pent`) and **Lock to key** (`C`–`B` + `Major`, `Natural Minor`, `Maj Pent`, `Min Pent`, `Dorian`). `GrainOsc` quantizes from its known `A3` root with phase-coherent carrier alignment; `GrainSample` applies per-slot `Sample root + fine detune (±50 c)`; `GrainFreeze` stays in Relative interval mode.
- **Host BPM Tempo Sync:** Reads CsModular's `bpm` channel (`1/1`–`1/32`, including triplets) with instant subdivision switching (`kNextTrigger` clamping) while preserving `TimeJitter` humanization.
- **Grain Freeze Wet Tone:** Constant-loudness wet-only spectral tilt filter placed strictly after the feedback tap and before the Dry/Wet mix so dry audio stays crisp and feedback never compounds tonal tilt.
- **3-tier CPU Mode (`Balanced` / `Eco` / `Studio HQ`):** Defaults to frontend `Auto` hardware detection. `Eco` mode caps active voices at 16, switches `GrainOsc` to a `tableikt` fast path, caps sinc interpolation at 32 taps, and evaluates interior envelopes at k-rate midpoint (up to `3.88×` faster on extreme `+48 st` workloads).

The plugin must implement scheduling, voice lifetime, table reads, interpolation, playback phase, windows, random state, overlap mixing, and live-ring-buffer behavior in its own Csound source. Do not call or wrap Csound's built-in granular opcodes, including partikkel, partikkelsync, grain, grain2, grain3, syncgrain, granule, diskgrain, fof, fof2, fog, sndwarp, sndwarpst, mincer, or temposcal.

The shared core renders active grains in audio-rate vectors within the host block. Module wrappers perform Zak I/O at the host block size.

## 4. WAV import path

The Sample panel and its **Open WAV…** control are part of the bundled Pulvis UI. CsModular 0.2.2 does not expose a sample-loading API, so the user-library runtime supplies that API on the live CsoundEngine instance:

1. The user selects one of eight sample slots (`#1`–`#8` in the OLED slot strip or the `Slot` knob) and chooses a WAV file either by clicking the centered **Open WAV…** button on an empty slot or from the module context menu (**Load WAV → slot…**). No demo WAV file is bundled with the plugin.
2. JavaScript checks the WAV container and metadata, retains the original bytes for the current app session, and writes them into Csound's virtual file system. It does not decode, resample, or process audio.
3. Before Csound compiles the generated orchestra, the runtime declares the eight sample tables only when Grain Sample is present in the orchestra.
4. Csound's GEN01 loads the source and the granular core reads it during synthesis. JavaScript does not decode, resample, or process grain audio.

Current import limits are:

- One file: at most 256 MiB and 5 minutes.
- Per app session: at most 512 MiB of source files and 48,000,000 decoded mono frames.
- Sample rates: 8–192 kHz.
- Mono or stereo; stereo input uses the left channel.
- PCM 8/16/24/32-bit, IEEE float32/64, and standard WAVE_FORMAT_EXTENSIBLE.
- RF64, RIFX, and more than two channels are unsupported.

Sample bytes persist through Stop/Start within the current app session. Patch JSON stores a manifest. When IndexedDB is available, Pulvis saves WAV files locally by content hash and restores matches on reopen. Export a portable project (.pulvispack) to include the audio on another device. During playback, Pulvis validates incoming WAVs and queues slot changes until playback stops. `tests/runtime-samples.mjs` checks the host lifecycle, while `tests/dsp.mjs` confirms nonzero sample output and silence for an empty slot with Csound 6.18.7 and 7.0.0-beta33. Actual Tauri file-picker and device-output acceptance remain pending. See the [user manual](../README.md) for the complete sample workflow and limitations.

## 5. Install

Pulvis 0.0.7 requires exactly CsModular 0.2.2. Use a stock checkout to verify the version and prepare the test user library.

    node scripts/install.mjs <isolated-csmodular-checkout>

The installer checks the package version and manifest and writes under the test output directory, outside the host. See [host capabilities and tests](CSMODULAR-0.2.2.md).

### Desktop application packages

Pulvis 0.0.7 includes build scripts for Windows x64 and ARM64 packages, macOS Apple Silicon and Intel `.pkg` files, and a Debian amd64 `.deb`. Each checks the installed host version and requires exactly 0.2.2 before writing to the signed-in user's system-resolved Documents library at `CsModular/libraries/pulvis`. The user library's `_index.json` is merged. Module `.txt` files carry the guarded core. A mismatch is rejected before the Pulvis destination is changed.

The Tauri and Windows interfaces support English, Simplified Chinese, and Russian. Windows and Tauri show a download action when the detected host version is incompatible. macOS package scripts resolve the logged-in console user; Debian scripts resolve the active local desktop user and XDG Documents path. Linux installation requires the official `csmodular` Debian package and an active local session. Package checks verify that the UI runtime is included and installed; they do not replace visual OLED or Sample WAV acceptance in the official host.

The package version is shared by the library metadata, root package, Tauri configuration, Rust crate, localized manuals, and CI artifact names. `npm run package:smoke` checks those values, the installer resource manifest and the shared-core destination without compiling the native application.

## 6. Common integration issues

- **A required UDO is missing:** verify that the installed module `.txt` contains the guarded `CMGrainCoreExtended` definition before the module wrapper, then recompile the patch.
- **A module does not appear in the library:** check that its entry in _index.json is stable or passable; release builds filter out development and broken modules.
- **A sample slot is silent:** empty slots produce silence. For a missing file, locate the original WAV or choose a replacement.
- **The module has no sound-device output:** route its Zak outputs through the patch to a host output module such as Outs2.

## 7. License

Copyright © 2026 Zhang Shengwei. Pulvis is distributed under the [GNU General Public License, version 3 only](../LICENSE) (`GPL-3.0-only`). Ship [SOURCES.md](../SOURCES.md) with the license to preserve the notices for the original CsModular UI and installer code.
