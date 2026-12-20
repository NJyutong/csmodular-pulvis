import { localizePulvis } from '../utils/locale.js';
import { PulvisSampleStore, sha256Hex } from './SampleStore.js';

const MAX_FILE_BYTES = 256 * 1024 * 1024;
const MAX_SESSION_BYTES = 512 * 1024 * 1024;
const MAX_FILE_SECONDS = 300;
const MAX_SESSION_FRAMES = 48_000_000;

const MESSAGES = {
    slot: { en: 'Sample slot must be 1 to 8.', zh: '采样槽必须是 1 到 8。', ru: 'Номер слота должен быть от 1 до 8.' },
    file: { en: 'Choose a valid WAV file.', zh: '请选择有效的 WAV 文件。', ru: 'Выберите корректный файл WAV.' },
    fileSize: { en: 'Each WAV file must be no larger than 256 MiB.', zh: '单个 WAV 文件不能超过 256 MiB。', ru: 'Размер одного WAV не должен превышать 256 МиБ.' },
    sessionSize: { en: 'This session supports up to 512 MiB of WAV files. Reload the app to clear samples.', zh: '当前会话最多可载入 512 MiB 的 WAV 文件，请关闭应用后重新选择文件。', ru: 'В одном сеансе можно загрузить до 512 МиБ WAV. Перезапустите приложение, чтобы очистить сэмплы.' },
    read: { en: 'Could not read the complete file. Retry or choose a smaller WAV.', zh: '无法完整读取文件，请重试或选择较小的 WAV 文件。', ru: 'Не удалось прочитать файл полностью. Повторите попытку или выберите WAV меньшего размера.' },
    riff: { en: 'Expected RIFF/WAVE. RF64 and big-endian WAV are not supported.', zh: '文件必须是 RIFF/WAVE 格式；暂不支持 RF64 和大端 WAV。', ru: 'Требуется RIFF/WAVE. RF64 и WAV с обратным порядком байтов не поддерживаются.' },
    damaged: { en: 'WAV data is incomplete; the file may be damaged.', zh: 'WAV 数据不完整，文件可能已损坏。', ru: 'Данные WAV неполны; возможно, файл повреждён.' },
    extensible: { en: 'This WAV uses an unsupported extended audio encoding.', zh: '该 WAV 使用了不支持的扩展音频编码。', ru: 'Этот WAV использует неподдерживаемый расширенный формат аудио.' },
    hash: { en: 'This is not the original WAV for this slot. Choose the matching file or explicitly replace the sample.', zh: '该文件与此采样槽记录的原 WAV 不匹配。请选择正确文件，或明确替换采样。', ru: 'Этот WAV не совпадает с исходным файлом слота. Выберите верный файл или подтвердите замену сэмпла.' },
    format: { en: 'Use mono/stereo WAV, 8–192 kHz, PCM 8/16/24/32-bit or IEEE float32/64, with at least 2 audio frames.', zh: '请使用 8–192 kHz、单声道或立体声 WAV，PCM 8/16/24/32 位或 IEEE float32/64，且至少包含 2 帧音频。', ru: 'Используйте моно/стерео WAV, 8–192 кГц, PCM 8/16/24/32 бит или IEEE float32/64, не менее 2 кадров.' },
    duration: { en: 'Each WAV may be up to 5 minutes long.', zh: '单个 WAV 最长支持 5 分钟。', ru: 'Длительность одного WAV не должна превышать 5 минут.' },
    frames: { en: 'Decoded samples exceed 48 million mono frames. Reload the app and load fewer or shorter samples.', zh: '采样解码总量超过 4800 万单声道帧，请重启应用并减少采样数量或时长。', ru: 'Объём декодированных сэмплов превышает 48 млн монофонических кадров. Перезапустите приложение и загрузите меньше или короче сэмплы.' },
    nonfinite: { en: 'This WAV contains NaN or infinite samples. Export it again with finite levels.', zh: '该 WAV 含有 NaN 或无穷大的采样值，请重新导出有效电平的文件。', ru: 'WAV содержит значения NaN или бесконечность. Экспортируйте его с конечными уровнями.' },
    vfs: { en: 'This CsModular Csound runtime does not expose its virtual file system, so the WAV cannot be loaded.', zh: '当前 CsModular Csound 运行时未开放虚拟文件系统，无法载入 WAV。', ru: 'В этой версии Csound не открыт доступ к виртуальной файловой системе, поэтому WAV загрузить нельзя.' },
};

function fail(key) {
    throw new Error(localizePulvis(MESSAGES[key]));
}

function readWav(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const tag = offset => String.fromCharCode(...bytes.subarray(offset, offset + 4));
    if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') fail('riff');

    const riffEnd = 8 + view.getUint32(4, true);
    if (riffEnd < 12 || riffEnd > bytes.length) fail('damaged');
    let format = null;
    let dataBytes = 0;
    const dataChunks = [];

    for (let offset = 12; offset + 8 <= riffEnd;) {
        const size = view.getUint32(offset + 4, true);
        const start = offset + 8;
        const end = start + size;
        if (end > riffEnd || end > bytes.length) fail('damaged');

        if (tag(offset) === 'fmt ' && size >= 16) {
            let code = view.getUint16(start, true);
            if (code === 0xfffe) {
                if (size < 40) fail('extensible');
                const extensionSize = view.getUint16(start + 16, true);
                const guidTail = [0x80, 0x00, 0x00, 0xaa, 0x00, 0x38, 0x9b, 0x71];
                const standardGuid = extensionSize >= 22 && extensionSize <= size - 18
                    && view.getUint16(start + 28, true) === 0
                    && view.getUint16(start + 30, true) === 0x0010
                    && guidTail.every((value, index) => bytes[start + 32 + index] === value);
                if (!standardGuid) fail('extensible');
                code = view.getUint32(start + 24, true);
            }
            format = {
                code,
                channels: view.getUint16(start + 2, true),
                rate: view.getUint32(start + 4, true),
                align: view.getUint16(start + 12, true),
                bits: view.getUint16(start + 14, true),
            };
        }
        if (tag(offset) === 'data') {
            dataBytes += size;
            dataChunks.push({ start, size });
        }
        offset = end + (size & 1);
        if (offset > riffEnd) fail('damaged');
    }

    if (!format || ![1, 3].includes(format.code) || ![1, 2].includes(format.channels)
        || ![8, 16, 24, 32, 64].includes(format.bits)
        || (format.code === 3 && ![32, 64].includes(format.bits))
        || (format.code === 1 && format.bits === 64)
        || format.align !== format.channels * format.bits / 8
        || format.rate < 8000 || format.rate > 192000
        || dataBytes % format.align !== 0 || dataChunks.some(chunk => chunk.size % format.align !== 0)
        || dataBytes / format.align < 2) {
        fail('format');
    }

    if (format.code === 3) {
        for (const { start, size } of dataChunks) {
            for (let offset = start, end = start + size; offset < end; offset += format.bits / 8) {
                const sample = format.bits === 32 ? view.getFloat32(offset, true) : view.getFloat64(offset, true);
                if (!Number.isFinite(sample)) fail('nonfinite');
            }
        }
    }

    const frames = dataBytes / format.align;
    const seconds = frames / format.rate;
    if (seconds > MAX_FILE_SECONDS) fail('duration');
    return { ...format, frames, seconds };
}

export class PulvisGrainSamples {
    constructor(sampleStore = new PulvisSampleStore()) {
        this.pulvisRuntime = true;
        this.slots = new Map();
        this.revision = 0;
        this.uploaded = new WeakMap();
        this.sampleStore = sampleStore;
        this.missingSlots = [];
        this.pendingSlots = new Map();
    }

    async load(slot, file, activate = true, expectedHash = null) {
        if (!Number.isInteger(slot) || slot < 1 || slot > 8) fail('slot');
        if (!file || typeof file.arrayBuffer !== 'function' || !Number.isFinite(file.size) || file.size < 44) fail('file');
        if (file.size > MAX_FILE_BYTES) fail('fileSize');

        const effectiveSlots = new Map(this.slots);
        for (const [pendingSlot, entry] of this.pendingSlots) effectiveSlots.set(pendingSlot, entry);
        const previous = effectiveSlots.get(slot);
        const sessionBytes = [...effectiveSlots.values()].reduce((sum, entry) => sum + entry.bytes.length, 0)
            - (previous?.bytes.length ?? 0);
        if (sessionBytes + file.size > MAX_SESSION_BYTES) fail('sessionSize');

        const bytes = new Uint8Array(await file.arrayBuffer());
        if (bytes.length !== file.size) fail('read');
        const format = readWav(bytes);
        const hash = await sha256Hex(bytes);
        if (expectedHash && hash !== expectedHash) fail('hash');
        const sessionFrames = [...effectiveSlots.values()].reduce((sum, entry) => sum + entry.frames, 0)
            - (previous?.frames ?? 0);
        if (sessionFrames + format.frames > MAX_SESSION_FRAMES) fail('frames');

        const entry = {
            bytes,
            hash,
            sourceSize: file.size,
            frames: format.frames,
            rate: format.rate,
            channels: format.channels,
            seconds: format.seconds,
            name: String(file.name || `sample-${slot}.wav`),
            path: `pulvis-sample-${slot}-${++this.revision}.wav`,
        };
        try {
            await this.sampleStore.save(hash, bytes);
            entry.persisted = true;
        } catch (error) {
            entry.persisted = false;
            entry.persistenceError = error;
        }
        if (activate) this.slots.set(slot, entry);
        return entry;
    }

    async prepare(slot, file, expectedHash = null) {
        return this.load(slot, file, false, expectedHash);
    }

    manifest() {
        const slots = new Map(this.slots);
        for (const [slot, entry] of this.pendingSlots) slots.set(slot, entry);
        return {
            schemaVersion: 1,
            slots: Array.from(slots, ([slot, entry]) => ({
                slot,
                name: entry.name,
                sha256: entry.hash,
                sampleRate: entry.rate,
                channels: entry.channels,
                frames: entry.frames,
            })).sort((a, b) => a.slot - b.slot),
        };
    }

    async restoreManifest(manifest) {
        if (!manifest || manifest.schemaVersion !== 1 || !Array.isArray(manifest.slots)) {
            throw new Error('The Pulvis sample manifest is invalid or unsupported.');
        }
        const entries = new Map();
        const missing = [];
        const seen = new Set();
        let totalBytes = 0;
        let totalFrames = 0;
        for (const item of manifest.slots) {
            if (!Number.isInteger(item?.slot) || item.slot < 1 || item.slot > 8
                || seen.has(item.slot) || !/^[a-f0-9]{64}$/.test(item.sha256)
                || typeof item.name !== 'string') {
                throw new Error('The Pulvis sample manifest contains an invalid slot entry.');
            }
            seen.add(item.slot);
            const bytes = await this.sampleStore.load(item.sha256).catch(() => null);
            if (!bytes || await sha256Hex(bytes) !== item.sha256) {
                missing.push({ slot: item.slot, name: item.name, sha256: item.sha256 });
                continue;
            }
            const format = readWav(bytes);
            if (format.rate !== item.sampleRate || format.channels !== item.channels || format.frames !== item.frames) {
                missing.push({ slot: item.slot, name: item.name, sha256: item.sha256 });
                continue;
            }
            totalBytes += bytes.byteLength;
            totalFrames += format.frames;
            if (totalBytes > MAX_SESSION_BYTES) fail('sessionSize');
            if (totalFrames > MAX_SESSION_FRAMES) fail('frames');
            entries.set(item.slot, {
                bytes, hash: item.sha256, sourceSize: bytes.byteLength,
                frames: format.frames, rate: format.rate, channels: format.channels,
                seconds: format.seconds, name: item.name,
                path: `pulvis-sample-${item.slot}-${++this.revision}.wav`, persisted: true,
            });
        }
        this.slots.clear();
        for (const [slot, entry] of entries) this.slots.set(slot, entry);
        this.pendingSlots.clear();
        this.missingSlots = missing;
        return missing;
    }

    clear() {
        this.slots.clear();
        this.pendingSlots.clear();
        this.missingSlots = [];
        this.revision++;
    }

    async upload(csound) {
        const fs = csound?.fs || csound?.constructor?.fs;
        if (!fs || typeof fs.writeFile !== 'function') fail('vfs');

        let paths = this.uploaded.get(csound);
        if (!paths) {
            paths = new Set();
            this.uploaded.set(csound, paths);
        }
        const activePaths = new Set(Array.from(this.slots.values(), entry => entry.path));
        for (const path of paths) {
            if (activePaths.has(path)) continue;
            try { await fs.unlink?.(path); } catch { /* A fresh Csound instance has no old paths. */ }
            paths.delete(path);
        }
        for (const { path, bytes } of this.slots.values()) {
            if (paths.has(path)) continue;
            await fs.writeFile(path, bytes);
            paths.add(path);
        }
    }

    orchestra() {
        const tables = [];
        for (let slot = 1; slot <= 8; slot++) {
            const entry = this.slots.get(slot);
            tables.push(entry
                ? `giGrainSample${slot} ftgen 0, 0, 0, -1, "${entry.path}", 0, 0, 1`
                : `giGrainSample${slot} ftgen 0, 0, 2, -2, 0`);
        }
        tables.push(`giGrainSampleTables[] fillarray ${Array.from({ length: 8 }, (_, i) => `giGrainSample${i + 1}`).join(', ')}`);
        tables.push(`giGrainSampleFrames[] fillarray ${Array.from({ length: 8 }, (_, i) => `ftlen(giGrainSample${i + 1})`).join(', ')}`);
        tables.push(`giGrainSampleRates[] fillarray ${Array.from({ length: 8 }, (_, i) => this.slots.get(i + 1)?.rate ?? 'sr').join(', ')}`);
        return tables.join('\n');
    }
}
