# Pulvis release guide

Public repository [NJyutong/csmodular-pulvis](https://github.com/NJyutong/csmodular-pulvis). Keep the legacy repository history separate.

## Actions

The repository contains two workflows:

- **Build and verify Pulvis packages**: run manually (or automatically on `main` / `v*` tag push) to build separate Windows x64, Windows ARM64, macOS Apple Silicon (`arm64` `.pkg`), macOS Intel (`x64` `.pkg`), Linux Debian (`x64` `.deb`), and source archive artifacts. Each uploaded artifact includes its package and `.sha256` file. Build failure logs upload separately.
- Use clean `v0.2.2` checkouts for both host refs in the compatibility workflow. To check project tables, use the [0.2.2 revision with wavetable support](CSMODULAR-0.2.2.md) for the UI ref. For a private repository, add `HOST_CHECKOUT_TOKEN` with read access.

## Pulvis 0.0.7

- Tag: `v0.0.7`
- Use the first heading of [the release notes](../release-notes/0.0.7.md) as the title and copy all three language sections into the release body.
- Attach packages only after rebuilding them from the accepted source revision and passing the platform checks. The installers now carry the existing Pulvis OLED/context-menu runtime in the user library; keep clean official CsModular 0.2.2 visual acceptance, per-instance display, Sample WAV import, and audio checks as release gates.

Include the source ZIP and SHA256SUMS.txt. Verify every package against the checksum list. The manuals and website link to the release list so users can check host compatibility. Publish only with explicit authorization.
