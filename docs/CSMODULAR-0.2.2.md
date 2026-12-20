# Pulvis 0.0.7 on CsModular 0.2.2

Pulvis 0.0.7 requires exactly CsModular 0.2.2. The two 0.2.2 snapshots expose different capabilities. The installer checks the version and the runtime checks the available interfaces. The Project table menu requires both `ft` and `ftls`. See the [release notes](../release-notes/0.0.7.md).

| Host source | Parameter commands and named jacks | Scope updates | Grain Osc sources |
| --- | --- | --- | --- |
| [v0.2.2](https://github.com/gleb812/csmodular/tree/v0.2.2) | Host command bus | Scope version | Four built-in waves |
| [0.2.2 main at a4cacb9](https://github.com/gleb812/csmodular/tree/a4cacb9b84044f2187ec1e3447a97053d861b994) | Host command bus | Scope version | Built-ins and project tables |

## Controls, routing and displays

The [command bus](https://github.com/gleb812/csmodular/blob/v0.2.2/src/commands/CommandBus.js) addresses a module by its project ID. The demo has 14 controls on Grain Osc (1), 18 on Grain Freeze (2) and 16 on Grain Sample (4). Inspect the oscillator and set its density with these commands.

```text
get 1:*
set 1:1 24
get 1:1
lsio 1
```

[PulvisPanel](../runtime-src/ui/PulvisPanel.js) routes numeric edits and interactive display changes through the host's `set` command when available. The [module generator](../scripts/build-modules.mjs) supplies `alias` and `isDefault` while keeping the original port indices and parameter IDs. The host resolves these [connector fields](https://github.com/gleb812/csmodular/blob/v0.2.2/src/ModuleFactory.js).

The [runtime](../runtime-src/integrate.js) registers the display, source and optional spectrum tables through the [engine](https://github.com/gleb812/csmodular/blob/v0.2.2/src/csound/CsoundEngine.js#L483-L533). The host reads the samples. Pulvis checks `getScopeVersion` where available and deregisters only its own tables. State notifications apply pending WAV changes after Stop. The runtime also restores channels after recompilation, which can keep the engine in the running state. The eight Sample slots, WAV validation and Csound filesystem transfer remain part of Pulvis.

## Project tables

Use a free slot in a stopped project on a host with [wavetable commands](https://github.com/gleb812/csmodular/blob/a4cacb9b84044f2187ec1e3447a97053d861b994/src/commands/CommandBus.js#L494-L524).

```text
ft 3 0 2048 10 1 0.5
ftls
```

Right-click the Grain Osc title and select **Project table → WT 1003**. The host owns the [table definitions](https://github.com/gleb812/csmodular/blob/a4cacb9b84044f2187ec1e3447a97053d861b994/main.js#L1530-L1603) and their serialization. Pulvis saves the selected number in the module's `pulvisSettings.wavetable`. The control channel selects among existing tables without recompiling. Turning **Wave** returns to the built-in oscillator.

The host reserves table numbers 1000–1127. A missing selection or a two-point placeholder falls back to the current built-in wave. The wrapper reads the table length at control rate. [GrainCore](../csound/GrainCore.txt) keeps the source and length of each active grain, rescales carrier phase when the length changes and uses its rate-aware sample reader for project tables. Custom waveforms may contain more high harmonics than the built-in band-limited banks.

Define tables before recording with Grain Freeze. The host's `ft` command can [reset Csound during recompilation](https://github.com/gleb812/csmodular/blob/a4cacb9b84044f2187ec1e3447a97053d861b994/src/csound/CsoundEngine.js#L201-L239), discarding temporary recordings and snapshots.

## Installation and verification

Both desktop installation and [source tests](BUILDING.md) use the standard library layout. The test installer reads the host version and writes to a separate Documents directory. The test browser serves that library in memory. See [testing](TESTING.md) for automated checks and native acceptance.
