# Pulvis — Granular Synthesis Plugin for CsModular

<div align="center">

**English** · [简体中文](README.zh-CN.md) · [Русский](README.ru.md)

</div>

<p align="center"><a href="https://pulvis.cnquake.xyz/"><img src="assets/pulvis-header-en.png" width="760" alt="Pulvis granular instruments with a circular oscillator trace"></a></p>

<p align="center"><strong>Freeze time. Let tones climb.</strong></p>

<p align="center"><strong>Three original Csound granular synthesis modules for CsModular.</strong></p>

## Installation

[Pulvis 0.0.7](release-notes/0.0.7.md) is in development exclusively for [CsModular 0.2.2](https://github.com/gleb812/csmodular/releases/tag/v0.2.2). The published Pulvis 0.0.6 downloads below require CsModular 0.2.0. Neither version requires a host patch.

First download and install the official CsModular 0.2.0 desktop host. Click the image to open its release page.

<p align="center"><a href="https://github.com/gleb812/csmodular/releases/tag/v0.2.0"><img src="assets/downloads/csmodular-host.png" width="231" alt="CsModular 0.2.0 desktop release"></a></p>

Close CsModular after installing the host, then choose the Pulvis 0.0.6 installer for your system and processor.

<p align="center">
  <a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-windows-x64.exe"><img src="assets/downloads/windows-x64.png" width="231" alt="Download Pulvis 0.0.6 for Windows x64"></a>
  <a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-windows-arm64.exe"><img src="assets/downloads/windows-arm64.png" width="231" alt="Download Pulvis 0.0.6 for Windows ARM64"></a>
</p>

On Windows, double-click the downloaded `.exe` and follow the installer. It finds the current user's Documents library automatically. Choose x64 for Intel or AMD PCs, or ARM64 for Windows on Arm.

<p align="center">
  <a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-macos-arm64.pkg"><img src="assets/downloads/macos-arm64.png" width="231" alt="Download Pulvis 0.0.6 for macOS Apple Silicon"></a>
  <a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-macos-x64.pkg"><img src="assets/downloads/macos-x64.png" width="231" alt="Download Pulvis 0.0.6 for macOS Intel"></a>
</p>

On macOS, double-click the downloaded `.pkg` and follow the installer. Choose Apple Silicon for an M-series Mac or Intel for an Intel Mac.

<p align="center"><a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-linux-x64.deb"><img src="assets/downloads/linux-x64.png" width="231" alt="Download Pulvis 0.0.6 for Linux amd64"></a></p>

On Linux, double-click the downloaded `.deb` to open your desktop's software installer, then choose **Install**. If your desktop does not support opening local `.deb` files, Debian or Ubuntu users can run `sudo apt install ./Pulvis-0.0.6-linux-x64.deb` from the download folder.

Pulvis 0.0.6 installers accept CsModular 0.2.0 only and install the panel, OLED, module-menu runtime, and Sample WAV loader in the signed-in user's system-resolved `Documents/CsModular/libraries/pulvis`. They do not modify the CsModular app bundle, source, or global library index. If the host version does not match, the installer offers a download button for CsModular or Pulvis. The runtime preloads the host's pinned Csound module to reduce first-play delay; a slow or restricted network can still affect a cold start.

On a compatible installation, reopen CsModular and press **Space**. The module browser should list the three modules under **Pulvis**. Loading a module attaches its Pulvis panel and OLED and adds Pulvis display controls to the host's module context menu.

Pulvis 0.0.6 · [Source archive](https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-source.zip) · [SHA256SUMS.txt](https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/SHA256SUMS.txt) · [Release history](https://github.com/NJyutong/csmodular-pulvis/releases)

<details>
<summary>Removal</summary>

To uninstall, use **Installed apps** on Windows, run `sudo pulvis-install auto-uninstall` in macOS Terminal, or run `sudo apt remove pulvis` on Debian/Ubuntu.

</details>

## Modules

- **Pulvis Grain Freeze** — Live audio granular processor and texture freezer. Records up to 8 seconds of live input, lets you freeze and scrub back in time, blend feedback, or capture a private snapshot while recording continues.
- **Pulvis Grain Sample** — Standalone WAV granular instrument with 8 sample slots. Import your own WAV files, scan forward or backward, shift pitch, and shape clouds from percussive slices to lush pads.
- **Pulvis Grain Osc** — Standalone granular synthesizer built on four band-limited waveforms (sine, triangle, saw, square) with phase warp, phase jitter, and stereo grain clouds. No audio input required.

All three modules share an original 64-voice Csound granular engine with live oscilloscope and frequency spectrum displays, per-parameter CV modulation inputs, and three interface languages (English, Simplified Chinese, and Russian).

During playback, Grain Osc shows its carrier and output waveform, Grain Freeze shows its recording or captured snapshot, and Grain Sample shows the selected WAV. The left plot marks the position and source range of each active grain. Grain Osc shows active grain durations in the strip below its waveform.

## Quick Start

1. Open **CsModular**. Press `Space` (or right-click empty canvas) to open the module browser — **Pulvis** is automatically listed with `Pulvis Grain Freeze`, `Pulvis Grain Sample`, and `Pulvis Grain Osc`.
2. **Instant sound:** Add **Pulvis Grain Osc** and connect its `L` / `R` outputs to **Outs2** `L` / `R`. Lower the output volume and press **▶** to play.
3. **Demo patch:** Load `pulvis-demo.json` from `Documents/CsModular/libraries/pulvis/examples/` to explore **Grain Osc → Grain Freeze → Outs2** alongside a ready-to-load **Grain Sample**.
4. **Freezing live audio (Grain Freeze):** Connect any audio source to `Audio in`, let it record, switch `Freeze` from **Record** to **Freeze**, then click **Capture** and switch `Source` to **Snapshot** to play the captured texture. Switch back to **Record** to resume recording while the snapshot plays.
5. **Using your own WAV files (Grain Sample):** Choose a slot (`#1`–`#8` on the display or the `Slot` knob), click **Open WAV…** on an empty slot, and connect `L` / `R` to **Outs2**. To replace a loaded sample, right-click the module and choose **Replace WAV in slot…**.

### Panel Menu (Right-Click Title Bar)

- Right-click the module title and choose **Show left-channel spectrum**. Choose **Show source** to return to the oscillator waveform, the Freeze recording or snapshot, or the selected WAV. This changes only that module’s display.
- The right side of the OLED uses a fixed 500 ms scale. Density sets the gap between grain starts, Size sets the width of each window, and the two numbers show the interval and length in milliseconds. During playback the display uses the effective Csound values, including CV and tempo sync. Osc pitch changes the number of cycles shown in the same time span.
- **Language:** Switch all Pulvis panels and module menus between **English**, **简体中文**, **Русский**, or **Default (English)** (saved on your device). The default matches CsModular's English-only host UI; the main module browser also stays in English.
- **Panel color:** Tint any Pulvis module with 32 color presets, or click **↺ Follow theme** to restore the default matte graphite look.
- **Portable projects:** Use **Export portable project…** to include the patch and its WAV files in one `.pulvispack` file. Use **Open portable project…** on another computer to restore them.
- **About:** View Pulvis version, website, copyright, and the GPL-3.0 license.
- **0.0.6 Upgraded Engine & Options:** Fully upgraded Csound granular DSP core (unified 128-slot branchless voice pool, precomputed Hann/Blackman window tables, instantaneous envelope overlap normalization, soft-knee feedback saturation, and up to `3.88×` faster Eco CPU tier). Right-click to configure pitch quantization (**Relative interval** or **Lock to key** with root & scale; per-slot **Sample root + fine detune** on Grain Sample), **Tempo sync** to host BPM (`1/1`–`1/32`), **Wet tone** (Grain Freeze wet-only tilt), and **CPU mode** (**Auto** by device, or manual Balanced / Eco / Studio HQ). Hold `Alt` and click any knob or readout to type an exact value.

### Using Pulvis 0.0.7 with CsModular 0.2.2

In the demo, enter `get 1:*` to list Grain Osc parameters, `set 1:1 24` to set Density, or `lsio 1` to see port names. Replace 1 with the module ID in your patch.

**Custom wavetables.** Only builds with the host's `ft` and `ftls` commands offer **Project table**. The official v0.2.2 release keeps the four built-in waves. On a compatible build, stop playback and use a free slot. For example, `ft 3 0 2048 10 1 0.5` creates table 1003 in slot 3. Right-click the Grain Osc title and select **Project table → WT 1003**. The patch saves the selection. Turn **Wave** to return to the built-in waves.

Switching between existing tables keeps audio running. Create or edit tables before recording with Grain Freeze because the host can restart Csound and clear the recording and snapshots.

## Controls

Small jacks beside knobs and selectors accept additive control-rate CV modulation. All modules work in both Voice and FX layers (keep connected cables within the same layer). Double-click a knob to restore its default. Hold **Shift** while dragging for fine adjustment.

| Control | Range / Function | CV = 1 adds |
|---|---|---|
| **Grains/s** | Grain rate: `0–24` grains/s (Freeze/Sample), `0–48` (Osc). `0` lets active grains finish | Full range (`+24` or `+48`) |
| **Size ms** | Grain duration (`2–400 ms`) | `+200 ms` |
| **Lookback / Position / Phase warp** | Freeze: scrub up to 8 s back in live history · Sample: read position in WAV · Osc: wave-cycle phase warp (`0` = pure wave) | Full span / full warp |
| **Lookback jit. / Pos. jitter / Phase jitter** | Random start-position offset per grain (Osc: random start phase) | Full span / 1 cycle |
| **Pitch st / Pitch (0=A3)** | Transposition (`−48` to `+48` semitones; `0 = 220 Hz` on Osc) | `+12` semitones |
| **Pitch jitter** | Symmetric random pitch spread (`0–24` semitones) | `+12` semitones |
| **Window** | Grain envelope shape: **Hann**, **Triangle**, or **Blackman** | `+2` |
| **Direction** *(Freeze / Sample)* | **Forward** or **Reverse** grain playback | Reverse |
| **Pan / Pan spread** | Stereo placement (`L–R`) and random stereo width (`±0.5`) | Full span |
| **Freeze / Hold pos. / Hold warp** | Freeze: **Record / Freeze** live buffer · Sample: **Follow / Hold** position & scan · Osc: **Follow / Hold** warp depth | Hold / Freeze |
| **Time jitter %** | Irregular trigger timing (`0–100%`, up to `±45%` interval scatter at constant mean rate) | `+100%` |
| **Seed** | Repeatable random sequence (`0–65534`, per module) | — |
| **Output dB** | Output level (`−24` to `+12 dB`; default `−3 dB` on Freeze, `−12 dB` on Sample/Osc) | `+12 dB` |
| **Wet mix** *(Freeze)* | Dry-to-wet blend (`0–127`) | Full wet |
| **Source** *(Freeze)* | Play from **Live** ring buffer or captured **Snapshot** | — |
| **Capture** *(Freeze)* | Copies current live ring into a private Freeze snapshot | — |
| **Feedback** *(Freeze)* | Feeds wet grains back into recording (`0–0.95`, peak-limited to `±1`) | `+0.25` |
| **Slot** *(Sample)* | Selects one of 8 session WAV slots (`#1`–`#8`) | — |
| **Scan %/s** *(Sample)* | Automatic file traversal speed (`−100%` to `+100%` per second) | `+100%/s` |
| **Wave** *(Osc)* | Waveform selector: **Sine**, **Triangle**, **Saw**, **Square** | — |

## WAV Support & Good to Know

- If the display moves but you hear nothing, start playback, enable **Outs2**, and follow the cables to its left and right inputs. Each connected channel plays independently. For Grain Sample, select a slot containing a WAV. For a Freeze snapshot, record some input and press **Capture** first.
- **Supported WAV formats:** 8–192 kHz, mono or stereo (stereo uses the left channel), PCM 8/16/24/32-bit, IEEE float 32/64-bit, and standard `WAVE_FORMAT_EXTENSIBLE`. RF64 and big-endian RIFX are not supported.
- **Limits:** Up to **256 MiB** and **5 minutes** per file; up to **512 MiB** of source files and **48,000,000** decoded mono frames per session.
- **Session data:** Imported WAVs are shared across Grain Sample instances and saved in local browser storage when available. Patches keep a content-hash manifest and restore matching files when reopened on the same device. If a WAV is missing, choose **Locate original WAV…** to verify a file by hash, or **Replace missing WAV…** to select a different source. WAV audio is not embedded in ordinary patch JSON. Use **Export portable project…** to carry a patch and its WAV files to another device. No demo WAV is bundled; empty slots are silent.
- **Replacing samples & snapshots:** A WAV loaded during playback is checked and applied after you stop playback. Freeze snapshots remain available during the current playback and reset when the host audio engine is restarted.
- **CPU tip:** If playback crackles on heavy patches, reduce **Grains/s**, **Size ms**, or the number of active granular modules.

## License

Copyright © 2026 Zhang Shengwei

Pulvis is distributed under the **[GNU General Public License, version 3 only](LICENSE)** (`GPL-3.0-only`). The 0.0.6 downloads above predate this change. See the `LICENSE` file in each package for its terms.

The granular engine is an original Csound implementation. It contains no third-party DSP code or audio samples. [SOURCES.md](SOURCES.md) includes the copyright and license notices for Gleb Rogozinski’s CsModular UI code, the original installer, and other components.
