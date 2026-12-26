# Provenance and license decisions

## Pulvis license

Copyright © 2026 Zhang Shengwei

Pulvis is distributed under the [MIT + No Capture License (MITNC-1.1)](LICENSE). See the [upstream template](https://github.com/the-shop/mitnc/tree/v1.1).
The following notices apply to the identified components.
Distribute this file alongside `LICENSE` with the plugin.

## MIT notices for included components

### Earlier Pulvis code

MIT License

Copyright (c) 2026 CsModular granular library contributors
Copyright (c) 2026 Zhang Shengwei

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### CsModular components

The notice below covers the original CsModular UI files listed under
“User-library UI runtime” and the original installer code from the staging
repository described under “P2 desktop installer integration”.

```text
MIT License

Copyright (c) 2026 Gleb Rogozinski (CsModular UI files)
Copyright (c) 2026 Zhang Shengwei (original installer code)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Download button artwork

The Windows, macOS and Linux download buttons were drawn for the Pulvis manuals. The Apple and Linux silhouettes are rasterized from Font Awesome Free 6.7.2 by Fonticons, Inc. Their size and color were adapted to the buttons. Font Awesome licenses its icon artwork under CC BY 4.0. [Font Awesome source and license](https://github.com/FortAwesome/Font-Awesome/blob/6.7.2/LICENSE.txt) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

The CsModular repository button uses the application icon shipped in the upstream desktop bundle, scaled to fit the button. [CsModular icon source](https://github.com/gleb812/csmodular/blob/main/src-tauri/icons/128x128.png)

## Pulvis application icon (2026-11-19)

The user supplied `深色粒子波纹应用图标.webp` from the local Downloads folder for
the 0.0.5 product icon. The original WebP is retained at
`assets/pulvis-source.webp`. The repository's `scripts/build-icons.py` uses the
pinned Pillow 12.3.0 release tool in `requirements-release.txt` to derive the
512 px PNG used by the README, installer interface, and Linux bundle, plus the
Windows ICO and macOS ICNS bundles. Regenerate with
`python -m pip install -r requirements-release.txt` followed by
`python scripts/build-icons.py`. The installer workflows reference only the
generated repository assets; no external image is fetched.
The user supplied the image directly, and no separate third-party license is
asserted for it.

Reviewed on 2026-11-12. Reference trees were supplied locally; nothing was cloned,
downloaded into them, modified or redistributed. `references/granular/` was
absent, but all four alternative directories supplied by the user existed.
These extracted trees do not establish upstream Git revisions; exact file
SHA-256 values are recorded in `reference-files.json` in the standalone plugin.

## P2 desktop installer integration (2026-11-19)

The cross-platform Tauri installer UI, icons, Rust package, and build workflow were
integrated from the local `csmodular-granular-upload-stage` repository at commit
`c6e003d`. That repository declares MIT in its root `LICENSE` and lists Zhang
Shengwei as the Cargo package author. The notice above covers that code. The
installer bundles the original granular files from this repository; it does not
bundle the CsModular host or any third-party DSP source. Dependencies remain
external Cargo/npm packages with their own license terms. The current plugin
loads as a self-contained user library on stock CsModular.

## Studio UI & host integration updates (2026-11-20)

Original matte graphite widescreen (`500 × 300`) canvas panel rendering (`src/ui/PulvisPanel.js`),
read-only rendering of Csound source, grain activity, oscilloscope and left-output FFT tables (`giScope_*` / `giSpectrum_*`),
HiDPI canvas alignment (`main.js`), rounded Pulvis language menu (`src/ui/module-menu.css`),
and HSL/RGB/hex panel color tinting with theme reset (`src/ui/ModuleContextMenu.js`) were
authored for the original Pulvis integration. They now ship in the plugin runtime.
No third-party UI assets, fonts, audio files, or demo WAV files are bundled.

## User-library UI runtime (2026-11-28)

The installer runtime packages the existing Pulvis UI implementation from the local
`E:/paper/csmodular-main` source tree: `src/ui/PulvisPanel.js`,
`src/ui/ModuleContextMenu.js`, `src/ui/ColorPicker.js`,
`src/ui/positionContextMenu.js`, `src/ui/module-menu.css`, and
`src/utils/locale.js`. The Pulvis panel, its OLED rendering, and shared menu styles
were copied unchanged. The About dialog in `ModuleContextMenu.js` uses the
embedded Pulvis icon and links to the Pulvis MITNC-1.1 license. The original
CsModular UI files retain Gleb Rogozinski’s MIT notice above. The Pulvis
runtime bootstrap and compatibility bridge are Pulvis integration code; they wrap
the stock module menu instead of replacing it. No CsModular host files were changed.

## Project introduction video for the site (2026-11-22)

The site loads the user-provided Bilibili embed for `BV1MGyVzmEwb` only after a
visitor clicks the hero button. Closing the dialog resets the iframe and stops
playback. The site does not load or offer a download of the local MP4 source.

## Pulvis 0.0.6 backend DSP engine upgrade (2026-11-24)

The 0.0.6 backend engine rewrite in `csound/GrainCore.txt` (`CMGrainCoreExtended`) is an original Csound implementation authored directly for Pulvis: unified 128-slot branchless voice pool (`0..63` persistent active voices + `64..127` block-local expiring snapshots), precomputed 4097-point Hann and Blackman window lookup tables (`tablei` at `ksmps > 1` with exact analytic parity at `ksmps == 1`), instantaneous envelope-weight overlap normalization, piecewise $C^1$ zero-THD soft-knee feedback saturator, unified target-note pitch quantizer (Relative interval and Lock to key with carrier phase alignment), host BPM tempo sync (`chnget "bpm"`), wet-only Wet Tone spectral tilt filter for Grain Freeze, and 3-tier CPU modes (`Eco` / `Balanced` / `Studio HQ`). No Csound built-in granular opcodes and no third-party DSP code or audio assets are used.

## Host

Pulvis 0.0.7 targets upstream [CsModular v0.2.2](https://github.com/gleb812/csmodular/releases/tag/v0.2.2), commit `c690665`. The [host interface notes](docs/CSMODULAR-0.2.2.md) identify the separate 0.2.2 revision with project tables.

The original supplied CsModular tree reported version 0.1.5. Its README says MIT and refers
to `LICENSE`, but that file was absent in the supplied tree. The original tree
was recorded in local Git commit `10136ca` before implementation. No substitute
upstream copyright notice was invented. The plugin LICENSE covers original
granular additions. The host retains its own license.

The actual runtime constant is `@csound/browser@7.0.0-beta33`, overriding an old
6.18.7 comment. The test-only pinned npm package has its own Apache-2.0 LICENSE
and THIRD_PARTY notices; Csound and bundled dependencies keep their own terms.
No dependency binaries are committed or copied into the plugin distribution.

## QB Nebulae V2

- Local: `E:/paper/QB_Nebulae_V2-master/Instruments/Granular Looper/a_granular_looper.instr`.
- Upstream: [Qu-Bit Electronix QB_Nebulae_V2](https://github.com/Qu-Bit-Electronix/QB_Nebulae_V2).
- Header: Stephen Hensley / Qu-bit Electronix, 2017. No explicit license grant
  was found in the relevant file or a root LICENSE/COPYING file.
- The file explicitly attributes its buffer UDOs to the Csound FLOSS Manual,
  without establishing a precise manual version or per-example grant.
- Inspected control organization, separate live/file sources, buffer recording
  and Freeze workflow. The primary DSP calls `partikkel` and `partikkelsync`
  around lines 762–817; those are not usable under this task's requirements.
- **No code copied or translated**, including `CopyPartialBuffer`, `CplxBufRec1`
  and `CplxBufRec2`. The modern FLOSS license cannot retroactively establish
  the license of their historical source. Only the source-selection/control
  workflow informed this implementation.

## Mutable Instruments Clouds

- Local: `E:/paper/eurorack-master/clouds/dsp/`.
- Upstream: [pichenettes/eurorack](https://github.com/pichenettes/eurorack).
- Inspected `granular_processor.cc`, `granular_sample_player.h`, `grain.h`,
  and `audio_buffer.h`. Their file headers carry Emilie Gillet, 2014, and an
  MIT permission notice; this statement is scoped to these DSP files, not the
  entire eurorack tree or hardware design.
- Ideas used: separate recorder and reader state; Freeze stops recording while
  playback continues; bounded voice pool; per-grain captured parameters;
  history reserved for both reader and writer trajectories; smoothed overlap gain.
- **No C++ code copied or translated.** The Csound implementation uses its own
  scheduler, sample-count lifetime arrays, analytic Hann/triangle functions,
  explicit linear interpolation and mathematical equal-power pan. It does not
  reuse Clouds' fixed-point phase format, lookup tables, envelope approximations,
  resamplers or gain-normalization implementation.
- Should actual MIT source be ported later, retain the corresponding complete
  copyright and permission notices. Architectural acknowledgment here does
  not stand in for that requirement.

## Csound FLOSS manual

- Local: `E:/paper/csound-floss-develop/book/`.
- Upstream: [csound-flossmanual/csound-floss](https://github.com/csound-flossmanual/csound-floss).
- Read `04-f-granular-synthesis.md`, specifically `04F02_GranSynth_basic.csd`
  (`schedkwhen` → separate grain instrument), and the self-made granulator
  section of `05-g-granular-synthesis.md` (`schedulek`, sound table, grain player).
- In this supplied snapshot, `14-g-credits.md` says copyright 2011–2023 Joachim
  Heintz and contributors, with book content under **CC-BY 4.0**. No separate
  permissive code grant was found in the inspected examples. This is not a
  claim about earlier manual releases or unrelated files.
- Ideas used: separating grain scheduling from grain lifecycle, and capturing
  position/rate/duration when a grain starts. **No example code copied or
  translated.** This project uses a fixed pool to avoid instrument scheduling
  and Zak ordering issues, not the manual's event-instrument implementation.

## B.Harvestr

- Local: `E:/paper/BHarvestr-master/src/Grain.hpp` and `Voice.hpp`.
- Upstream: [sjaehn/BHarvestr](https://github.com/sjaehn/BHarvestr).
- Both headers declare Sven Jähnichen, 2018, **GPL-3.0-or-later**. Licenses of
  bundled UI libraries are not evidence for relicensing its DSP files.
- Only the functional separation of grain lifetime, playback speed, level and
  pan was considered. **No source, source translation, layouts or audio assets
  were copied.** In particular the supplied `sine440.wav` was not used.

## Original implementation and sample material

The implementation was written for the existing CsModular UDO interfaces.
Park–Miller state arithmetic, Hann/triangle equations, linear interpolation and
equal-power panning are mathematical constructions implemented directly here,
not extracted from any reference source. The tests create small synthetic
signals; no third-party sample material ships with the library.

Generic opcode behavior was checked against the official manual and, more
importantly, actually compiled/rendered using the exact production WASM build.
`setksmps 1` is used only by the test-only per-sample reference engine and an
isolated opcode probe; the production block renderer does not use it:
[setksmps](https://csound.com/docs/manual/setksmps.html),
[xout](https://csound.com/docs/manual/xout.html),
[ftgentmp](https://csound.com/docs/manual/ftgentmp.html), and
[function tables](https://csound.com/docs/manual/TableTop.html).

Reference source trees remain outside both project Git repositories.
