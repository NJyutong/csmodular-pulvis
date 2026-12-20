import { PulvisGrainSamples } from './GrainSamples.js';
import { sha256Hex } from './SampleStore.js';

const MAGIC = new TextEncoder().encode('PULVIS01');
const MAX_PACKAGE_BYTES = 512 * 1024 * 1024 + 1024 * 1024;

function projectManifest(patch) {
    const manifests = (patch?.modules || [])
        .filter(module => module?.name === 'GrainSample'
            && ['pulvis', 'granular'].includes(module.library)
            && module.pulvisSettings?.sampleManifest)
        .map(module => module.pulvisSettings.sampleManifest);
    if (!manifests.length) return { schemaVersion: 1, slots: [] };
    const unique = new Set(manifests.map(manifest => JSON.stringify(manifest)));
    if (unique.size !== 1) throw new Error('The project contains conflicting Pulvis sample manifests.');
    return manifests[0];
}

export async function createPortableProject(system) {
    const patch = system.exportPatchToJson?.();
    if (!patch || !Array.isArray(patch.modules)) throw new Error('Save the current project before exporting it.');
    const manifest = projectManifest(patch);
    const bank = system.csoundEngine?.grainSamples;
    if (!bank?.sampleStore?.load) throw new Error('Pulvis sample storage is unavailable.');

    const assets = [];
    const byHash = new Map();
    let offset = 0;
    for (const slot of manifest.slots) {
        if (byHash.has(slot.sha256)) continue;
        const liveEntry = bank.pendingSlots?.get(slot.slot) || bank.slots.get(slot.slot);
        const bytes = liveEntry?.hash === slot.sha256
            ? liveEntry.bytes
            : await bank.sampleStore.load(slot.sha256);
        if (!bytes || await sha256Hex(bytes) !== slot.sha256) {
            throw new Error(`Cannot export slot ${slot.slot} (${slot.name}). Its WAV is missing from this device.`);
        }
        assets.push({ sha256: slot.sha256, name: slot.name, offset, size: bytes.byteLength, bytes });
        byHash.set(slot.sha256, assets.at(-1));
        offset += bytes.byteLength;
    }

    const header = new TextEncoder().encode(JSON.stringify({ schemaVersion: 1, patch, assets: assets.map(({ bytes, ...asset }) => asset) }));
    const prefix = new Uint8Array(MAGIC.length + 4 + header.length);
    prefix.set(MAGIC);
    new DataView(prefix.buffer).setUint32(MAGIC.length, header.length, true);
    prefix.set(header, MAGIC.length + 4);
    const blob = new Blob([prefix, ...assets.map(asset => asset.bytes)], { type: 'application/vnd.pulvis.project' });
    if (blob.size > MAX_PACKAGE_BYTES) throw new Error('The portable project exceeds the 512 MiB session limit.');
    return blob;
}

export async function openPortableProject(system, file) {
    if (!file || file.size < 12 || file.size > MAX_PACKAGE_BYTES) throw new Error('The portable project file is invalid or exceeds 512 MiB.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!MAGIC.every((byte, index) => bytes[index] === byte)) throw new Error('This is not a Pulvis portable project.');
    const headerSize = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(MAGIC.length, true);
    const payloadStart = MAGIC.length + 4 + headerSize;
    if (!headerSize || headerSize > 1024 * 1024 || payloadStart > bytes.length) throw new Error('The portable project header is invalid.');
    let packageData;
    try { packageData = JSON.parse(new TextDecoder().decode(bytes.subarray(MAGIC.length + 4, payloadStart))); }
    catch { throw new Error('The portable project metadata is damaged.'); }
    if (packageData?.schemaVersion !== 1 || !Array.isArray(packageData.assets)
        || !packageData.patch || !Array.isArray(packageData.patch.modules)) {
        throw new Error('This portable project version is unsupported.');
    }
    const manifest = projectManifest(packageData.patch);
    const bank = system.csoundEngine?.grainSamples;
    if (!bank?.sampleStore?.save) throw new Error('Pulvis sample storage is unavailable.');
    const assetHashes = new Set();
    const checkedWavs = new Map();
    const validator = new PulvisGrainSamples({
        async save(hash, wav) { checkedWavs.set(hash, Uint8Array.from(wav)); },
        async load(hash) { return checkedWavs.get(hash) || null; },
    });
    let assetSlot = 1;
    for (const asset of packageData.assets) {
        if (!/^[a-f0-9]{64}$/.test(asset?.sha256) || assetHashes.has(asset.sha256)
            || !Number.isSafeInteger(asset.offset) || asset.offset < 0
            || !Number.isSafeInteger(asset.size) || asset.size < 44
            || asset.offset + asset.size > bytes.length - payloadStart
            || typeof asset.name !== 'string' || assetSlot > 8) {
            throw new Error('The portable project contains an invalid WAV entry.');
        }
        const wav = bytes.subarray(payloadStart + asset.offset, payloadStart + asset.offset + asset.size);
        if (await sha256Hex(wav) !== asset.sha256) throw new Error(`The WAV ${asset.name} failed its SHA-256 check.`);
        const checked = await validator.prepare(assetSlot++, {
            name: asset.name, size: wav.byteLength,
            arrayBuffer: async () => wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength),
        });
        if (checked.hash !== asset.sha256) throw new Error(`The WAV ${asset.name} failed validation.`);
        assetHashes.add(asset.sha256);
    }
    for (const slot of manifest.slots) {
        if (!assetHashes.has(slot.sha256)) throw new Error(`The portable project is missing slot ${slot.slot} (${slot.name}).`);
    }
    if (assetHashes.size !== new Set(manifest.slots.map(slot => slot.sha256)).size
        || (await validator.restoreManifest(manifest)).length) {
        throw new Error('The portable project sample manifest does not match its WAV files.');
    }
    for (const asset of packageData.assets) {
        const wav = bytes.subarray(payloadStart + asset.offset, payloadStart + asset.offset + asset.size);
        await bank.sampleStore.save(asset.sha256, wav);
    }
    return system.patchLoader.loadPatch(packageData.patch);
}
