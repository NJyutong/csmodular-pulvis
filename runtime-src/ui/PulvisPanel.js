import { getCurrentTheme } from '../theme/currentTheme.js';
import { localize, localizePulvis, getPulvisLanguage, localizeDefinition, setPulvisPreference } from '../utils/locale.js';

const UI_FONT = '"Microsoft YaHei UI", "PingFang SC", "Segoe UI", system-ui, Arial, sans-serif';
const MONO_FONT = '"JetBrains Mono", "Cascadia Mono", "Consolas", "Segoe UI", monospace';
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const OSC_SCOPE_SECONDS = 0.018;
const GRAIN_WINDOW_MS = 500;
const TEMPO_DIVISIONS = [0, 0.25, 0.5, 1, 2, 3, 4, 6, 8];
const QUALITY_STORAGE_KEY = 'pulvis.quality';
const SAMPLE_ROOT_MIN = 24;
const SAMPLE_ROOT_MAX = 96;
const PULVIS_SYNCS = [
    { en: 'Free (Hz)', zh: '自由（Hz）', ru: 'Свободно (Гц)', tag: '' },
    { en: '1/1', zh: '1/1 全音符', ru: '1/1', tag: '1/1' },
    { en: '1/2', zh: '1/2 二分音符', ru: '1/2', tag: '1/2' },
    { en: '1/4', zh: '1/4 四分音符', ru: '1/4', tag: '1/4' },
    { en: '1/8', zh: '1/8 八分音符', ru: '1/8', tag: '1/8' },
    { en: '1/8T', zh: '1/8T 三连音', ru: '1/8T', tag: '1/8T' },
    { en: '1/16', zh: '1/16 十六分', ru: '1/16', tag: '1/16' },
    { en: '1/16T', zh: '1/16T 三连音', ru: '1/16T', tag: '1/16T' },
    { en: '1/32', zh: '1/32 三十二分', ru: '1/32', tag: '1/32' },
];
const REL_INTERVALS = [
    { idx: 0, en: 'Off (Free)', zh: '关闭（自由）', ru: 'Выкл. (своб.)' },
    { idx: 1, en: 'Octaves', zh: '八度', ru: 'Октавы' },
    { idx: 2, en: 'Octaves + 5ths', zh: '八度 + 纯五度', ru: 'Октавы + квинты' },
    { idx: 3, en: 'Major Pentatonic', zh: '大调五声音程', ru: 'Маж. пентатоника' },
    { idx: 4, en: 'Minor Pentatonic', zh: '小调五声音程', ru: 'Мин. пентатоника' },
];
const KEY_SCALES = [
    { idx: 5, en: 'Major', zh: '自然大调', ru: 'Мажор' },
    { idx: 6, en: 'Natural Minor', zh: '自然小调', ru: 'Минор' },
    { idx: 3, en: 'Major Pentatonic', zh: '大调五声', ru: 'Маж. пентат.' },
    { idx: 4, en: 'Minor Pentatonic', zh: '小调五声', ru: 'Мин. пентат.' },
    { idx: 7, en: 'Dorian', zh: '多利亚调式', ru: 'Дорийский' },
];

let pulvisShiftPressed = false;
let pulvisAltPressed = false;

globalThis.window?.addEventListener?.('keydown', event => {
    if (event.key === 'Shift') pulvisShiftPressed = true;
    if (event.key === 'Alt') pulvisAltPressed = true;
});
globalThis.window?.addEventListener?.('keyup', event => {
    if (event.key === 'Shift') pulvisShiftPressed = false;
    if (event.key === 'Alt') pulvisAltPressed = false;
});
globalThis.window?.addEventListener?.('blur', () => {
    pulvisShiftPressed = false;
    pulvisAltPressed = false;
});

export function detectHardwareQuality() {
    const cores = Number(globalThis.navigator?.hardwareConcurrency) || 0;
    const memory = Number(globalThis.navigator?.deviceMemory) || 0;
    if ((cores > 0 && cores <= 4) || (memory > 0 && memory <= 4)) return 1;
    if (cores >= 12 && (!memory || memory >= 8)) return 2;
    return 0;
}

export function getPulvisQualityPreference() {
    try {
        const value = globalThis.localStorage?.getItem(QUALITY_STORAGE_KEY);
        return ['auto', '0', '1', '2'].includes(value) ? value : 'auto';
    } catch {
        return 'auto';
    }
}

export function getPulvisQuality() {
    const preference = getPulvisQualityPreference();
    return preference === 'auto' ? detectHardwareQuality() : Number(preference);
}

function activeSampleRoot(panel) {
    if (panel?.jsonName !== 'GrainSample') return 0;
    const slot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
    const root = Number(panel.pulvisSlotRoots?.[slot]) || 0;
    return root > 0 ? root + (Number(panel.pulvisSlotDetunes?.[slot]) || 0) / 100 : 0;
}

function effectivePitchSettings(panel) {
    const sourceRoot = activeSampleRoot(panel);
    const scaleMode = panel.pulvisScaleMode === 1 && (panel.jsonName === 'GrainOsc' || sourceRoot > 0) ? 1 : 0;
    const choices = scaleMode ? KEY_SCALES : REL_INTERVALS;
    const scale = choices.some(item => item.idx === panel.pulvisScale)
        ? panel.pulvisScale : (scaleMode ? 5 : 0);
    return { sourceRoot, scaleMode, scale };
}

// The v0.2.2 tag and later builds share a version string. Only the latter
// own a project wavetable map and generate its Csound tables.
function projectWaves(system) {
    return system?.wavetables instanceof Map && typeof system.addWavetable === 'function'
        ? system.wavetables : null;
}

function validTableId(id) {
    return Number.isInteger(id) && id >= 1000 && id <= 1127;
}

function selectedWave(panel) {
    const id = panel?.pulvisWavetable;
    return validTableId(id) && projectWaves(panel.parentSystem)?.has(id) ? id : 0;
}

export function syncPulvisPanelChannels(panel) {
    const engine = panel?.parentSystem?.csoundEngine;
    if (!engine || engine.state !== 'running') return;
    const key = `${panel.moduleId}:display`;
    const generator = panel.parentSystem?.csoundGen;
    const id = generator?._pulvisScopeTables?.get(key);
    if (!id || typeof engine.setChannel !== 'function') return;
    const { sourceRoot, scaleMode, scale } = effectivePitchSettings(panel);
    const channels = {
        scale,
        scalemode: scaleMode,
        keyroot: panel.pulvisKeyRoot || 0,
        srcroot: sourceRoot,
        sync: panel.pulvisSync || 0,
        tone: panel.pulvisTone || 0,
    };
    if (panel.jsonName === 'GrainOsc' && projectWaves(panel.parentSystem)) {
        channels.wavetable = selectedWave(panel);
    }
    return Promise.all(Object.entries(channels).map(([key, value]) =>
        engine.setChannel(`pulvis_${id}_${key}`, value)));
}

function clampOption(value, min, max) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : 0;
}

function restorePulvisSettings(panel, settings) {
    if (panel.jsonName === 'GrainOsc') {
        const id = settings?.wavetable;
        panel.pulvisWavetable = validTableId(id) && projectWaves(panel.parentSystem)?.has(id) ? id : 0;
    }
    if (!settings || typeof settings !== 'object') return;
    panel.pulvisScaleMode = panel.jsonName !== 'GrainFreeze' && settings.scaleMode === 1 ? 1 : 0;
    const choices = panel.pulvisScaleMode ? KEY_SCALES : REL_INTERVALS;
    panel.pulvisScale = choices.some(item => item.idx === settings.scale)
        ? settings.scale : (panel.pulvisScaleMode ? 5 : 0);
    panel.pulvisKeyRoot = Math.round(clampOption(settings.keyRoot, 0, 11));
    panel.pulvisSync = Math.round(clampOption(settings.sync, 0, 8));
    panel.pulvisTone = clampOption(settings.tone, -1, 1);
    panel.pulvisSlotRoots = {};
    panel.pulvisSlotDetunes = {};
    for (let slot = 1; slot <= 8; slot++) {
        const root = Number(settings.slotRoots?.[slot]);
        if (Number.isInteger(root) && root >= SAMPLE_ROOT_MIN && root <= SAMPLE_ROOT_MAX) {
            panel.pulvisSlotRoots[slot] = root;
        }
        const cents = Math.round(clampOption(settings.slotDetunes?.[slot], -50, 50));
        if (cents) panel.pulvisSlotDetunes[slot] = cents;
    }
    panel.pulvisFft = settings.spectrum === true;
}

export function applyPulvisEngineOption(panel, key, value) {
    const system = panel?.parentSystem;
    if (key === 'quality') {
        const preference = ['auto', '0', '1', '2'].includes(String(value)) ? String(value) : 'auto';
        try { globalThis.localStorage?.setItem(QUALITY_STORAGE_KEY, preference); } catch {}
        const engine = system?.csoundEngine;
        if (engine?.state === 'running') engine.setChannel?.('pulvis_quality', getPulvisQuality());
    } else {
        const number = Number(value) || 0;
        if (key === 'wavetable') {
            if (panel.jsonName !== 'GrainOsc' || system?.locked) return;
            panel.pulvisWavetable = validTableId(number) && projectWaves(system)?.has(number) ? number : 0;
        } else if (key === 'scale') panel.pulvisScale = Math.max(0, Math.min(7, Math.round(number)));
        else if (key === 'scaleMode') {
            panel.pulvisScaleMode = number >= 1 ? 1 : 0;
            const choices = panel.pulvisScaleMode ? KEY_SCALES : REL_INTERVALS;
            if (!choices.some(item => item.idx === panel.pulvisScale)) panel.pulvisScale = panel.pulvisScaleMode ? 5 : 0;
        } else if (key === 'keyRoot') panel.pulvisKeyRoot = ((Math.round(number) % 12) + 12) % 12;
        else if (key === 'slotRoot') {
            const slot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
            panel.pulvisSlotRoots ||= {};
            panel.pulvisSlotRoots[slot] = number > 0 ? Math.round(clampOption(number, SAMPLE_ROOT_MIN, SAMPLE_ROOT_MAX)) : 0;
        } else if (key === 'slotDetune') {
            const slot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
            panel.pulvisSlotDetunes ||= {};
            panel.pulvisSlotDetunes[slot] = Math.round(clampOption(number, -50, 50));
        } else if (key === 'sync') panel.pulvisSync = Math.round(clampOption(number, 0, 8));
        else if (key === 'tone') panel.pulvisTone = clampOption(number, -1, 1);
        syncPulvisPanelChannels(panel);
    }
    panel?.setDirty?.(true);
    system?.forceRedraw?.();
}

function formatMidiNote(midi) {
    if (!midi || midi <= 0) return '';
    return `${NOTE_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

export function buildPulvisEngineMenu(system, panel, t) {
    const group = document.createElement('div');
    group.className = 'pulvis-engine-group';
    group.style.cssText = 'border-top:1px solid rgba(255,255,255,.08);margin-top:4px;padding-top:4px;';
    const addSelect = (caption, options, value, onChange) => {
        const row = document.createElement('label');
        row.className = 'pulvis-engine-option';
        const captionElement = document.createElement('span');
        captionElement.className = 'pulvis-engine-label';
        captionElement.textContent = t(caption);
        const select = document.createElement('select');
        for (const [optionValue, label] of options) select.add(new Option(label, String(optionValue)));
        select.value = String(value);
        select.onchange = () => onChange(select.value);
        row.append(captionElement, select);
        group.append(row);
        return select;
    };
    const sample = panel.jsonName === 'GrainSample';
    const freeze = panel.jsonName === 'GrainFreeze';
    const waves = panel.jsonName === 'GrainOsc' && projectWaves(system);
    if (waves) {
        const options = [[0, t({ en: 'Built-in (Wave)', zh: '内置（波形旋钮）', ru: 'Встроенная (Волна)' })]];
        for (const id of [...waves.keys()].filter(validTableId).sort((a, b) => a - b)) {
            const table = waves.get(id);
            options.push([id, `WT ${id} · GEN ${table.gen} · ${table.size || system.wavetableSize}`]);
        }
        const select = addSelect({ en: 'Project table', zh: '工程波表', ru: 'Таблица проекта' },
            options, selectedWave(panel), value => applyPulvisEngineOption(panel, 'wavetable', value));
        select.disabled = Boolean(system.locked);
    }
    if (sample) {
        const slot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
        const roots = [[0, t({ en: 'Unset (Relative)', zh: '未指定（相对）', ru: 'Не задан (отн.)' })]];
        for (let note = SAMPLE_ROOT_MIN; note <= SAMPLE_ROOT_MAX; note++) roots.push([note, formatMidiNote(note)]);
        addSelect({ en: `Slot #${slot} root`, zh: `槽 #${slot} 原音`, ru: `Тон слота #${slot}` }, roots,
            panel.pulvisSlotRoots?.[slot] || 0, value => {
                applyPulvisEngineOption(panel, 'slotRoot', value);
                system.moduleContextMenu?.updateMenuContent?.();
            });
        if (panel.pulvisSlotRoots?.[slot] > 0) {
            const row = document.createElement('label');
            row.className = 'pulvis-engine-option pulvis-engine-slider';
            const detune = Number(panel.pulvisSlotDetunes?.[slot]) || 0;
            const caption = document.createElement('span');
            const label = value => `${t({ en: 'Fine', zh: '微调', ru: 'Тонк.' })} (${value > 0 ? '+' : ''}${value}c)`;
            caption.textContent = label(detune);
            const slider = document.createElement('input');
            Object.assign(slider, { type: 'range', min: '-50', max: '50', step: '1', value: String(detune) });
            slider.style.cssText = 'width:82px;accent-color:#d6a45b;cursor:pointer;';
            slider.oninput = () => { caption.textContent = label(slider.value); applyPulvisEngineOption(panel, 'slotDetune', slider.value); };
            slider.ondblclick = () => { slider.value = '0'; caption.textContent = label(0); applyPulvisEngineOption(panel, 'slotDetune', 0); };
            row.append(caption, slider);
            group.append(row);
        }
    }
    if (freeze) {
        addSelect({ en: 'Interval quantize', zh: '移调音程', ru: 'Интервалы' },
            REL_INTERVALS.map(item => [item.idx, t(item)]), panel.pulvisScale || 0,
            value => applyPulvisEngineOption(panel, 'scale', value));
    } else {
        const canKeyLock = panel.jsonName === 'GrainOsc' || activeSampleRoot(panel) > 0;
        const mode = canKeyLock && panel.pulvisScaleMode === 1 ? 1 : 0;
        if (canKeyLock) addSelect({ en: 'Pitch quantize', zh: '音高量化', ru: 'Квантизация' }, [
            [0, t({ en: 'Relative interval', zh: '相对音程', ru: 'Отн. интервал' })],
            [1, t({ en: 'Lock to key', zh: '锁定到调', ru: 'В тональность' })],
        ], mode, value => {
            applyPulvisEngineOption(panel, 'scaleMode', value);
            system.moduleContextMenu?.updateMenuContent?.();
        });
        if (mode === 1) {
            addSelect({ en: 'Key root', zh: '主音', ru: 'Тоника' }, NOTE_NAMES.map((name, i) => [i, name]),
                panel.pulvisKeyRoot || 0, value => applyPulvisEngineOption(panel, 'keyRoot', value));
            addSelect({ en: 'Scale', zh: '音阶', ru: 'Лад' }, KEY_SCALES.map(item => [item.idx, t(item)]),
                panel.pulvisScale || 5, value => applyPulvisEngineOption(panel, 'scale', value));
        } else {
            addSelect({ en: 'Interval', zh: '音程', ru: 'Интервал' }, REL_INTERVALS.map(item => [item.idx, t(item)]),
                panel.pulvisScale || 0, value => applyPulvisEngineOption(panel, 'scale', value));
        }
    }
    addSelect({ en: 'Tempo sync', zh: '节拍同步', ru: 'Синхр. BPM' },
        PULVIS_SYNCS.map((item, i) => [i, t(item)]), panel.pulvisSync || 0,
        value => applyPulvisEngineOption(panel, 'sync', value));
    if (freeze) {
        const row = document.createElement('label');
        row.className = 'pulvis-engine-option pulvis-engine-slider';
        const value = Number(panel.pulvisTone) || 0;
        const caption = document.createElement('span');
        const label = amount => `${t({ en: 'Wet tone', zh: '湿声音色', ru: 'Тон влажн.' })} (${amount > 0 ? '+' : ''}${Math.round(amount * 100)}%)`;
        caption.textContent = label(value);
        const slider = document.createElement('input');
        Object.assign(slider, { type: 'range', min: '-100', max: '100', step: '5', value: String(Math.round(value * 100)) });
        slider.style.cssText = 'width:82px;accent-color:#9e82c8;cursor:pointer;';
        slider.oninput = () => { const v = Number(slider.value) / 100; caption.textContent = label(v); applyPulvisEngineOption(panel, 'tone', v); };
        slider.ondblclick = () => { slider.value = '0'; caption.textContent = label(0); applyPulvisEngineOption(panel, 'tone', 0); };
        row.append(caption, slider);
        group.append(row);
    }
    const qualityOptions = [
        ['auto', t({ en: 'Auto (Device)', zh: '自动（按设备）', ru: 'Авто (устройство)' })],
        ['0', t({ en: 'Balanced', zh: '均衡模式', ru: 'Баланс' })],
        ['1', t({ en: 'Eco (Low-CPU)', zh: '省电（低性能）', ru: 'Эко (CPU)' })],
        ['2', t({ en: 'Studio HQ', zh: '录音室（高质量）', ru: 'Студия (HQ)' })],
    ];
    const quality = detectHardwareQuality();
    qualityOptions[0][1] += ` → ${['BAL', 'ECO', 'HQ'][quality]}`;
    addSelect({ en: 'CPU mode', zh: '性能模式', ru: 'Режим CPU' }, qualityOptions,
        getPulvisQualityPreference(), value => applyPulvisEngineOption(panel, 'quality', value));
    return group;
}

export function configurePulvisPanelSettings(panel) {
    if (!panel || panel.__pulvisEngineSettings) return;
    panel.__pulvisEngineSettings = true;
    panel.pulvisScale ??= 0;
    panel.pulvisScaleMode ??= 0;
    panel.pulvisKeyRoot ??= 0;
    panel.pulvisSync ??= 0;
    panel.pulvisTone ??= 0;
    panel.pulvisSlotRoots ||= {};
    panel.pulvisSlotDetunes ||= {};
    panel.syncPulvisChannels = () => syncPulvisPanelChannels(panel);
    panel.getPulvisSettings = () => ({
        ...(panel.jsonName === 'GrainOsc' && selectedWave(panel)
            ? { wavetable: panel.pulvisWavetable } : {}),
        scale: panel.pulvisScale, scaleMode: panel.pulvisScaleMode,
        keyRoot: panel.pulvisKeyRoot, sync: panel.pulvisSync, tone: panel.pulvisTone,
        slotRoots: { ...panel.pulvisSlotRoots }, slotDetunes: { ...panel.pulvisSlotDetunes },
        spectrum: Boolean(panel.pulvisFft),
        sampleManifest: panel.parentSystem?.csoundEngine?.grainSamples?.manifest?.() ?? null,
    });
    panel.restorePulvisSettings = settings => restorePulvisSettings(panel, settings);
    attachPulvisPanelInteraction(panel);
}

function parseHexRgb(color, fallback = [108, 170, 210]) {
    if (typeof color !== 'string') return fallback;
    const c = color.trim();
    const rgbMatch = c.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (rgbMatch) {
        return [
            Math.max(0, Math.min(255, Math.round(Number(rgbMatch[1])))),
            Math.max(0, Math.min(255, Math.round(Number(rgbMatch[2])))),
            Math.max(0, Math.min(255, Math.round(Number(rgbMatch[3])))),
        ];
    }
    const hslMatch = c.match(/^hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%/i);
    if (hslMatch) {
        const h = ((Number(hslMatch[1]) % 360) + 360) % 360;
        const s = Math.max(0, Math.min(1, Number(hslMatch[2]) / 100));
        const l = Math.max(0, Math.min(1, Number(hslMatch[3]) / 100));
        const ch = (1 - Math.abs(2 * l - 1)) * s;
        const x = ch * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - ch / 2;
        const [r1, g1, b1] = h < 60 ? [ch, x, 0]
            : h < 120 ? [x, ch, 0]
            : h < 180 ? [0, ch, x]
            : h < 240 ? [0, x, ch]
            : h < 300 ? [x, 0, ch]
            : [ch, 0, x];
        return [
            Math.round((r1 + m) * 255),
            Math.round((g1 + m) * 255),
            Math.round((b1 + m) * 255),
        ];
    }
    let h = c.replace(/^#/, '');
    if (h.length === 3) h = h.split('').map(ch => ch + ch).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return fallback;
    return [
        parseInt(h.slice(0, 2), 16),
        parseInt(h.slice(2, 4), 16),
        parseInt(h.slice(4, 6), 16),
    ];
}

function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

function darkenHex(color, factor = 0.72) {
    const [r, g, b] = parseHexRgb(color);
    const k = Math.max(0, Math.min(1, 1 - factor));
    return rgbToHex(r * k, g * k, b * k);
}

function blendHex(baseColor, tintColor, tintRatio = 0.16) {
    const [br, bg, bb] = parseHexRgb(baseColor);
    const [tr, tg, tb] = parseHexRgb(tintColor);
    const a = Math.max(0, Math.min(1, tintRatio));
    return rgbToHex(
        br * (1 - a) + tr * a,
        bg * (1 - a) + tg * a,
        bb * (1 - a) + tb * a,
    );
}

function hexToRgba(hex, alpha = 1) {
    const [r, g, b] = parseHexRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function fillRoundedPath(ctx, x, y, w, h, r = 0) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function' && (Array.isArray(r) || r > 0)) {
        ctx.roundRect(x, y, w, h, r);
    } else {
        ctx.rect(x, y, w, h);
    }
    ctx.fill();
}

function strokeRoundedPath(ctx, x, y, w, h, r = 0) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function' && (Array.isArray(r) || r > 0)) {
        ctx.roundRect(x, y, w, h, r);
    } else {
        ctx.rect(x, y, w, h);
    }
    ctx.stroke();
}

function getPulvisPalette(panel) {
    const custom = panel?.customColor || null;
    if (panel.pulvisPalette && panel.pulvisPalette.customColor === custom) return panel.pulvisPalette;
    const modName = panel.jsonName;
    // Restrained, desaturated hardware silkscreen accents (easy on the eyes for long sessions).
    const accent = modName === 'GrainFreeze'
        ? '#a78ec9'
        : modName === 'GrainSample'
            ? '#d1a25b'
            : '#6caad2';
    const accentDeep = modName === 'GrainFreeze'
        ? '#654f85'
        : modName === 'GrainSample'
            ? '#8a6731'
            : '#37688a';
    const accentSoft = modName === 'GrainFreeze'
        ? '#c2afd9'
        : modName === 'GrainSample'
            ? '#dfc08b'
            : '#94c3e0';

    const chassisTop = custom ? blendHex('#1e2128', custom, 0.36) : '#1e2128';
    const chassisBottom = custom ? blendHex('#15181e', custom, 0.28) : '#15181e';
    const headerBg = custom ? blendHex('#13161c', custom, 0.22) : '#13161c';
    const deckBg = custom ? blendHex('#171a21', custom, 0.18) : '#171a21';
    const footerBg = custom ? blendHex('#13161c', custom, 0.20) : '#13161c';

    return panel.pulvisPalette = {
        customColor: custom,
        accent,
        accentDeep,
        accentSoft,
        chassisTop,
        chassisBottom,
        chassisBorder: 'rgba(255, 255, 255, 0.11)',
        chassisBevel: 'rgba(255, 255, 255, 0.07)',
        headerBg,
        oledBg: '#0c0f14',
        oledGrid: 'rgba(255, 255, 255, 0.045)',
        oledBorder: 'rgba(255, 255, 255, 0.09)',
        deckBg,
        deckHeaderBg: 'rgba(255, 255, 255, 0.028)',
        deckBorder: 'rgba(255, 255, 255, 0.068)',
        footerBg,
        titleText: '#edf0f5',
        sectionText: '#cfd6e0',
        labelText: '#c5cdd8',
        mutedText: '#96a0b0',
        valueText: '#e1e7ef',
        sectionAccent: accent,
        pillBg: '#0e1116',
        pillBorder: 'rgba(255, 255, 255, 0.09)',
        pillBorderActive: hexToRgba(accent, 0.65),
        controlBg: '#202530',
        controlBgHover: '#2a303e',
        controlBgActive: accentDeep,
        controlBorder: 'rgba(255, 255, 255, 0.13)',
        knobTrack: 'rgba(255, 255, 255, 0.11)',
        knobCapTop: '#2e3442',
        knobCapBottom: '#1b1f28',
        knobArc: accent,
        knobNeedle: '#f1f5f9',
        divider: 'rgba(255, 255, 255, 0.05)',
    };
}

function pitchToNoteAndHz(semitones) {
    const midi = Math.round(57 + semitones);
    const note = NOTE_NAMES[((midi % 12) + 12) % 12];
    const octave = Math.floor(midi / 12) - 1;
    const hz = 220 * Math.pow(2, semitones / 12);
    return { note: `${note}${octave}`, hz: hz >= 1000 ? `${(hz / 1000).toFixed(2)}kHz` : `${hz.toFixed(1)}Hz`, rawHz: hz };
}

export function formatPulvisKnobValue(knob, panel, detailed = false) {
    const v = Number(knob?.value) || 0;
    const key = knob?.csoundName || '';
    const lang = panel?.uiLanguage || getPulvisLanguage();
    const modName = panel?.jsonName || '';

    if (key === 'Wave') {
        const table = validTableId(v) ? v : selectedWave(panel);
        if (table) return `WT ${table}`;
        const idx = Math.max(0, Math.min(3, Math.round(v)));
        const shortNames = lang === 'zh'
            ? ['正弦', '三角', '锯齿', '方波']
            : lang === 'ru'
                ? ['Син', 'Треуг', 'Пила', 'Меандр']
                : ['Sine', 'Tri', 'Saw', 'Sq'];
        if (!detailed) return shortNames[idx];
        const fullNames = lang === 'zh'
            ? ['0 · 正弦波 (Sine)', '1 · 三角波 (Triangle)', '2 · 锯齿波 (Saw)', '3 · 方波 (Square)']
            : lang === 'ru'
                ? ['0 · Синусоида', '1 · Треугольник', '2 · Пила', '3 · Меандр']
                : ['0 · Sine wave', '1 · Triangle wave', '2 · Sawtooth wave', '3 · Square wave'];
        return fullNames[idx];
    }
    if (key === 'Slot') {
        const slot = Math.max(1, Math.min(8, Math.round(v)));
        const entry = panel?.parentSystem?.csoundEngine?.grainSamples?.slots?.get?.(slot);
        if (!detailed) return `#${slot}${entry ? '●' : '○'}`;
        if (entry?.name) return `#${slot} · ${entry.name}`;
        return `#${slot} · ${localize({ en: 'Empty', zh: '空槽', ru: 'Пусто' }, lang)}`;
    }
    if (key === 'Pitch') {
        const rounded = Math.round(v * 10) / 10;
        const sign = rounded > 0 ? '+' : '';
        const stText = `${sign}${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}st`;
        if (!detailed) return `${sign}${Math.round(v)}st`;
        if (modName === 'GrainOsc') {
            const { note, hz } = pitchToNoteAndHz(v);
            return `${stText} · ${hz} (${note})`;
        }
        const ratio = Math.pow(2, v / 12).toFixed(2);
        return `${stText} (${ratio}×)`;
    }
    if (key === 'PitchJitter') return `±${Math.round(v)}st`;
    if (key === 'Density') return `${Math.round(v)}/s`;
    if (key === 'Size') return `${Math.round(v)}ms`;
    if (key === 'Position' || key === 'PhaseWarp') {
        const pct = Math.round((v / 127) * 100);
        if (!detailed) return `${pct}%`;
        if (modName === 'GrainFreeze') return `${pct}% (-${((v / 127) * 8).toFixed(2)}s / 8.0s)`;
        return `${pct}%`;
    }
    if (key === 'PosJitter') return `±${Math.round((v / 127) * 100)}%`;
    if (key === 'Pan') {
        const p = Math.round(v);
        if (p === 64) return detailed ? (lang === 'zh' ? 'C (居中)' : lang === 'ru' ? 'C (Центр)' : 'C (Center)') : 'C';
        if (p < 64) return `L${Math.round(((64 - p) / 64) * 50)}`;
        return `R${Math.round(((p - 64) / 63) * 50)}`;
    }
    if (key === 'Spread' || key === 'Mix') return `${Math.round((v / 127) * 100)}%`;
    if (key === 'Level') {
        const db = Math.round(v * 10) / 10;
        const sign = db > 0 ? '+' : '';
        return detailed ? `${sign}${db.toFixed(1)} dB` : `${sign}${Math.round(v)}dB`;
    }
    if (key === 'Feedback') return `${Math.round(v * 100)}%`;
    if (key === 'TimeJitter') return `${Math.round(v)}%`;
    if (key === 'Scan') {
        const sc = Math.round(v);
        const sign = sc > 0 ? '+' : '';
        return `${sign}${sc}%`;
    }
    if (key === 'Seed') return `#${Math.round(v)}`;
    return knob.min >= 0 && knob.max <= 1 ? v.toFixed(2) : String(Math.round(v));
}

function readPanelVal(panel, id, fallback = 0) {
    const c = panel.components?.find(item => String(item.id) === String(id));
    if (!c) return fallback;
    if (c.csoundName === 'Slot' || String(id) === '14') return getPulvisSlotNumber(panel) || fallback;
    const v = c.getValue?.() ?? c.value ?? c.currentIndex ?? c.selectedIndex ?? (c.isActive ? 1 : 0);
    return Number.isFinite(Number(v)) ? Number(v) : fallback;
}

function getChoiceIndex(control) {
    const index = Number(control?.currentIndex);
    if (Number.isFinite(index)) return Math.round(index);
    const value = Number(control?.getValue?.() ?? control?.value ?? control?.selectedIndex);
    return Number.isFinite(value) ? Math.round(value) : 0;
}

function setChoiceIndex(control, requestedIndex) {
    const count = control?.items?.length;
    if (!Number.isInteger(count) || count < 1) return false;
    const index = ((Math.round(requestedIndex) % count) + count) % count;
    if (typeof control.setIndex === 'function') {
        control.setIndex(index);
        return true;
    }
    if (typeof control.setValueDirect === 'function') {
        const previous = getChoiceIndex(control);
        control.setValueDirect(index);
        if (previous !== index) {
            control.sendToCsound?.();
            control.callOnChange?.(previous);
        }
        return true;
    }
    if (typeof control.setValue === 'function') {
        control.setValue(index);
        return true;
    }
    return false;
}

export function applyPulvisDefinitionLanguage(panel, definition, language) {
    localizeDefinition(definition, language);
    panel.uiLanguage = language;
    panel.title = definition.displayName ?? panel.title;
    const specs = new Map((definition.components || []).map(item => [String(item.id), item]));
    for (const comp of panel.components || []) {
        const spec = specs.get(String(comp.id))
            || (comp.csoundName && definition.components?.find(item => item.csoundName === comp.csoundName));
        if (!spec) continue;
        if (spec.textI18n) comp.text = spec.text;
        if (spec.connectorNameI18n) comp.label = spec.ConnectorName;
        if (spec.itemsI18n) {
            const items = String(spec.items || '').split(',');
            if (!items.length || items.length === 1 && !items[0]) continue;
            const selected = Math.max(0, Math.min(items.length - 1, getChoiceIndex(comp)));
            comp.items = items;
            if ('currentIndex' in comp) comp.currentIndex = selected;
            if ('selectedIndex' in comp) comp.selectedIndex = selected;
            if ('currentItem' in comp) comp.currentItem = items[selected];
        }
    }
    panel.setDirty?.(true);
}

function getPulvisSlotNumber(panel) {
    const control = panel?.pulvisControls?.get('Slot');
    if (!control) return 0;
    const item = Number(control.currentItem);
    if (Number.isFinite(item) && item >= 1 && item <= 8) return Math.round(item);
    const index = Number(control.currentIndex);
    if (Array.isArray(control.items) && Number.isFinite(index)) {
        return Math.max(1, Math.min(8, Math.round(index) + 1));
    }
    const value = Number(control.getValue?.() ?? control.value);
    if (Number.isFinite(value)) return Math.max(1, Math.min(8, Math.round(value)));
    if (Number.isFinite(index)) return Math.max(1, Math.min(8, Math.round(index) + 1));
    return 0;
}

// The command bus addresses project IDs. Respect a rejected command (including
// a locked patch) instead of replaying the edit through the old control path.
function editControl(panel, control, value) {
    const system = panel.parentSystem;
    if (system?.locked) return false;
    const bus = system?.commandBus;
    const parameter = control?.parameterId ?? control?.id;
    if (panel.jsonId != null && parameter != null && bus?.has?.('set') && typeof bus.execute === 'function') {
        const addr = `${panel.jsonId}:${parameter}`;
        void bus.execute('set', { addr, value }).then(reply => {
            if (!reply.ok) system.showNotification?.(reply.error);
        });
        return true;
    }
    if (control?.items?.length) return setChoiceIndex(control, value);
    if (typeof control?.setValue !== 'function') return false;
    control.setValue(value);
    return true;
}

function setPulvisSlotNumber(panel, control, slot) {
    if (typeof control?.setValue === 'function' && !Array.isArray(control.items)) {
        return editControl(panel, control, Math.max(1, Math.min(8, Math.round(slot))));
    }
    return editControl(panel, control, Math.max(0, Math.min(7, Math.round(slot) - 1)));
}

function cycleDisplayControl(panel, control, count) {
    const choices = control.items?.length || count;
    const next = (getChoiceIndex(control) + 1) % Math.min(choices, count);
    return editControl(panel, control, next);
}

// Read-only plots. Every signal, marker and window value comes from the module's Csound tables.
function trace(ctx, points, x, width, yAt, color, lineWidth = 1.3) {
    ctx.beginPath();
    for (let i = 0; i < points; i++) {
        const px = x + i * width / (points - 1);
        const py = yAt(i);
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
}

function drawSpectrum(ctx, bins, rate, x, y, width, height, palette) {
    const binHz = rate / (2 * (bins.length - 1));
    const minHz = binHz, maxHz = Math.min(20000, rate / 2);
    const ratio = maxHz / minHz;
    const bottom = y + height - 9;
    ctx.font = `500 8px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    for (const [hz, tick] of [[100,'100'],[1000,'1k'],[10000,'10k']]) {
        const tx = x + width * Math.log(hz / minHz) / Math.log(ratio);
        ctx.fillStyle = palette.oledGrid;
        ctx.fillRect(tx, y, 1, bottom - y);
        ctx.fillStyle = palette.mutedText;
        ctx.fillText(tick, tx, y + height + 1);
    }
    // Interpolate sparse bass bins, retain the largest measured bin in each treble pixel.
    trace(ctx, width, x, width, i => {
        const bin = ratio ** (i / (width - 1));
        const first = Math.floor(bin);
        const end = Math.min(bins.length - 1, Math.floor(ratio ** ((i + 1) / (width - 1))));
        let peak = bins[first] + (bin - first) * (bins[Math.min(first + 1, bins.length - 1)] - bins[first]);
        for (let j = first + 1; j <= end; j++) peak = Math.max(peak, bins[j]);
        const db = 20 * Math.log10(Math.max(peak, 0.00001));
        return bottom - Math.max(0, Math.min(1, (db + 72) / 72)) * (bottom - y);
    }, palette.accentSoft);
}

function drawOscGrains(ctx, frame, x, y, width, palette) {
    const pixelsPerMs = width / GRAIN_WINDOW_MS;
    const now = x + width / 2;
    ctx.fillStyle = hexToRgba(palette.accent, 0.24);
    ctx.fillRect(now, y, 1, 7);
    for (let i = 0; i < frame[1]; i++) {
        const size = frame[672 + i] * pixelsPerMs;
        if (!(size > 0)) continue;
        const age = frame[209 + 3 * i] * size;
        const onset = now - age;
        const left = Math.max(x, onset);
        const right = Math.min(x + width, onset + size);
        if (right <= left) continue;
        ctx.fillStyle = hexToRgba(palette.accent, 0.35 + frame[210 + 3 * i] * 0.55);
        ctx.fillRect(left, y + 2 * (i % 3), right - left, 1.5);
    }
}

function drawGrainWindows(ctx, frame, windowIndex, intervalMs, sizeMs, x, y, width, height, palette) {
    if (!Number.isFinite(intervalMs) || !(sizeMs > 0)) return;
    const grainWidth = width * sizeMs / GRAIN_WINDOW_MS;
    const spacing = width * intervalMs / GRAIN_WINDOW_MS;
    if (!(spacing > 0)) return;
    const steps = Math.max(4, Math.min(32, Math.ceil(grainWidth / 2)));
    const amplitude = phase => {
        if (frame) return frame[400 + Math.round(phase * 64)];
        if (windowIndex === 1) return 1 - Math.abs(2 * phase - 1);
        if (windowIndex === 2) return 0.42 - 0.5 * Math.cos(2 * Math.PI * phase) + 0.08 * Math.cos(4 * Math.PI * phase);
        return 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height + 1);
    ctx.clip();
    ctx.beginPath();
    for (let offset = 0; offset < width; offset += spacing) {
        for (let step = 0; step <= steps; step++) {
            const phase = step / steps;
            const px = x + offset + phase * grainWidth;
            const py = y + height - amplitude(phase) * (height - 3);
            if (step === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
    }
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
}

function drawSource(ctx, frame, output, mode, x, y, w, h, palette) {
    const osc = mode === 'GrainOsc', live = mode === 'GrainFreeze';
    const plotHeight = osc ? h - 8 : h;
    const mid = y + plotHeight / 2;
    const yAt = value => mid - Math.max(-1, Math.min(1, value)) * (plotHeight / 2 - 2);
    const wrap = value => value - Math.floor(value);
    const reverse = frame[8] >= 0.5;
    const scopeFrames = osc ? Math.min(4095, Math.round(frame[12] * OSC_SCOPE_SECONDS)) : 0;
    const cycles = osc ? 220 * 2 ** (frame[10] / 12) * scopeFrames / frame[12] : 0;
    const phaseAt = t => wrap((reverse ? -cycles : cycles) * t);
    const carrier = phase => frame[16 + Math.floor(phase * 192) % 192];
    if (osc) {
        trace(ctx, w, x, w, i => yAt(carrier(phaseAt(i / (w - 1)))), hexToRgba(palette.accent, 0.55));
        if (output?.length >= 4097) {
            const head = Math.round(output[4096]) % 4096;
            trace(ctx, w, x, w, i => {
                const index = (head + 4095 - scopeFrames + Math.round(i * scopeFrames / (w - 1))) % 4096;
                return yAt(4 * output[index]);
            }, palette.accentSoft, 1);
            ctx.font = `600 8px ${MONO_FONT}`;
            ctx.fillStyle = palette.accentSoft;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText('×4', x + 2, y + 1);
        }
        drawOscGrains(ctx, frame, x, y + plotHeight + 1, w, palette);
    } else {
        const count = live ? 192 : Math.min(192, frame[14]);
        let peak = 0;
        for (let i = 0; i < count; i++) {
            peak = Math.max(peak, Math.abs(frame[16 + i]), live ? 0 : Math.abs(frame[465 + i]));
        }
        const gain = peak > 0 ? 2 ** Math.max(0, Math.min(5, Math.floor(-Math.log2(peak)))) : 1;
        ctx.fillStyle = hexToRgba(palette.accent, 0.58);
        for (let i = 0; i < count; i++) {
            const top = yAt(gain * frame[16 + i]);
            const bottom = yAt(gain * (live ? -frame[16 + i] : frame[465 + i]));
            if (bottom === top && frame[16 + i] === 0) continue;
            ctx.fillRect(x + i * w / 192, top, w / 192 + 0.3, Math.max(1, bottom - top));
        }
        const pos = live ? wrap(frame[4] - frame[2] * frame[5]) : frame[2];
        const radius = frame[3] * (live ? frame[5] : 1);
        ctx.fillStyle = hexToRgba(palette.accent, 0.13);
        for (const shift of live ? [-1, 0, 1] : [0]) {
            const lo = Math.max(0, pos + shift - radius);
            const hi = Math.min(1, pos + shift + radius);
            if (hi > lo) ctx.fillRect(x + lo * w, y, (hi - lo) * w, h);
        }
        ctx.fillStyle = palette.accentSoft;
        ctx.fillRect(x + pos * w, y, 1, h);
        if (live) {
            ctx.fillStyle = '#f8f8f8';
            ctx.fillRect(x + frame[4] * w, y, 1.5, h);
        }
        if (gain > 1) {
            ctx.font = `600 8px ${MONO_FONT}`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            const label = `×${gain}`;
            ctx.fillStyle = palette.oledBg;
            ctx.fillRect(x, y, ctx.measureText(label).width + 4, 10);
            ctx.fillStyle = palette.mutedText;
            ctx.fillText(label, x + 2, y + 1);
        }
    }
    for (let i = 0; i < frame[1]; i++) {
        const pos = frame[208 + 3 * i];
        if (pos < 0) continue;
        const progress = frame[209 + 3 * i];
        const amp = frame[210 + 3 * i];
        if (!osc) {
            const span = frame[672 + i];
            if (span) {
                const start = wrap(pos - progress * span);
                const end = start + span;
                ctx.fillStyle = hexToRgba(palette.accent, 0.14 + 0.2 * amp);
                for (const shift of [-1, 0, 1]) {
                    const left = Math.max(0, Math.min(start, end) + shift);
                    const right = Math.min(1, Math.max(start, end) + shift);
                    if (right > left) ctx.fillRect(x + left * w, mid - 3, (right - left) * w, 6);
                }
            }
        }
        const px = osc ? wrap(reverse ? -pos : pos) / Math.max(cycles, 1e-9) : pos;
        if (px > 1) continue;
        const dotY = osc ? yAt(carrier(pos)) : mid;
        ctx.fillStyle = palette.accentSoft;
        ctx.beginPath();
        ctx.arc(x + px * w, dotY, 1.3 + 1.8 * amp, 0, 2 * Math.PI);
        ctx.fill();
    }
}

function drawPulvisStudioChassisAndOled(panel, ctx, palette) {
    const px = panel.pixelX;
    const py = panel.pixelY;
    const w = panel.width;
    const h = panel.height;
    const lang = panel.uiLanguage || getPulvisLanguage();
    const modName = panel.jsonName || '';

    const engine = panel.parentSystem.csoundEngine;
    const tr = (en, zh, ru) => localize({ en, zh, ru }, lang);
    const running = engine.state === 'running' && !engine.isRecompiling;
    const data = running && engine.getScopeBuffer(panel.moduleId + ':display');
    const frame = data?.[0] === 1 ? data : null;
    const winIdx = frame ? frame[7] : Math.round(readPanelVal(panel, 7));

    ctx.save();

    // 1. Matte Anodized Graphite Chassis (strictly rounded — no square corners poking out).
    const theme = getCurrentTheme();
    const baseSurface = panel.customColor || (theme.isLcd && theme.getSurfaceColor()) || '#15181e';
    ctx.fillStyle = darkenHex(baseSurface, 0.72);
    fillRoundedPath(ctx, px, py, w, h, 8);

    const grad = ctx.createLinearGradient(px, py, px, py + h);
    grad.addColorStop(0, hexToRgba(palette.chassisTop, 0.94));
    grad.addColorStop(1, hexToRgba(palette.chassisBottom, 0.98));
    ctx.fillStyle = grad;
    fillRoundedPath(ctx, px, py, w, h, 8);

    // 2. Clean Hardware Header Bar (y = 0..27) — no top-right pill badge, no harsh neon bar.
    ctx.fillStyle = palette.headerBg;
    fillRoundedPath(ctx, px + 1, py + 1, w - 2, 26, [7, 7, 0, 0]);

    ctx.strokeStyle = palette.chassisBevel;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 9, py + 1.5);
    ctx.lineTo(px + w - 9, py + 1.5);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.moveTo(px + 1, py + 27.5);
    ctx.lineTo(px + w - 1, py + 27.5);
    ctx.stroke();

    // Subtle machined LED indicator dot + crisp title.
    ctx.beginPath();
    ctx.arc(px + 15, py + 14.5, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(palette.accent, 0.16);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + 15, py + 14.5, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.fillStyle = palette.titleText;
    ctx.font = `600 12px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(panel.title, px + 26, py + 15, w - 40);

    const fft = Boolean(panel.pulvisFft);

    // 3. Recessed Full-Width OLED Display (x = 10..490, y = 32..90)
    const ox = px + 10;
    const oy = py + 32;
    const ow = w - 20;
    const oh = 58;

    ctx.fillStyle = palette.oledBg;
    fillRoundedPath(ctx, ox, oy, ow, oh, 6);

    // Subtle top inner glass shadow.
    const oledShade = ctx.createLinearGradient(ox, oy, ox, oy + 12);
    oledShade.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
    oledShade.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = oledShade;
    fillRoundedPath(ctx, ox + 1, oy + 1, ow - 2, 12, [5, 5, 0, 0]);

    ctx.strokeStyle = palette.oledBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, ox + 0.5, oy + 0.5, ow - 1, oh - 1, 6);

    const envX = ox + ow - 134;
    ctx.strokeStyle = palette.oledGrid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = ox + 36; gx < envX - 8; gx += 36) {
        ctx.moveTo(gx + 0.5, oy + 5);
        ctx.lineTo(gx + 0.5, oy + oh - 5);
    }
    ctx.moveTo(ox + 8, Math.round(oy + 20 + (oh - 26) / 2) + 0.5);
    ctx.lineTo(envX - 10, Math.round(oy + 20 + (oh - 26) / 2) + 0.5);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(envX - 6.5, oy + 7);
    ctx.lineTo(envX - 6.5, oy + oh - 7);
    ctx.stroke();

    const scopeX = ox + 10;
    const scopeY = oy + 20;
    const scopeW = envX - scopeX - 14;
    const scopeH = oh - 26;

    const activeSlot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
    const slotsMap = engine.grainSamples.slots;
    const activeEntry = slotsMap.get(activeSlot);
    const isSample = modName === 'GrainSample';
    const oledHover = panel._pulvisOledHover || null;
    if (isSample) {
        const slotW = 19;
        const slotGap = 2;
        for (let s = 1; s <= 8; s++) {
            const sx = scopeX + (s - 1) * (slotW + slotGap);
            const sy = oy + 4;
            const isSel = s === activeSlot;
            const isLoaded = Boolean(slotsMap?.get?.(s));
            const isHovered = oledHover === `slot-${s}`;
            ctx.fillStyle = isSel ? hexToRgba(palette.accent, 0.24) : isHovered ? '#1e2430' : isLoaded ? '#172220' : '#161a22';
            fillRoundedPath(ctx, sx, sy, slotW, 13, 2.5);
            ctx.strokeStyle = isSel ? palette.accent : isHovered ? hexToRgba(palette.accent, 0.72) : isLoaded ? '#49997b' : 'rgba(255, 255, 255, 0.09)';
            ctx.lineWidth = isSel ? 1.2 : 0.9;
            strokeRoundedPath(ctx, sx + 0.5, sy + 0.5, slotW - 1, 12, 2.5);

            ctx.fillStyle = isSel ? '#f4f7fa' : isLoaded ? '#86cfa8' : isHovered ? '#cbd5e1' : '#8590a2';
            ctx.font = `600 9px ${MONO_FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`#${s}`, sx + slotW / 2, sy + 6.8);
        }

        ctx.font = `500 9.5px ${UI_FONT}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = activeEntry ? palette.valueText : palette.mutedText;
        const sampleInfo = frame && frame[659] === activeSlot && activeEntry
            ? `${activeEntry.name} · ${frame[657].toFixed(2)}s · ${(frame[658] / 1000).toFixed(1)} kHz`
            : activeEntry?.name || tr('Empty', '空槽', 'Пусто');
        ctx.fillText(sampleInfo, scopeX + scopeW, oy + 11, scopeW - 172);
    } else {
        const isOsc = modName === 'GrainOsc';
        const source = isOsc
            ? formatPulvisKnobValue(frame ? {csoundName:'Wave', value:frame[659]} : panel.pulvisControls.get('Wave'), panel)
            : frame ? (frame[11] ? tr('Snapshot', '快照', 'Снимок') : tr('Live', '实时', 'Вход'))
                : panel.pulvisControls.get('Source').currentItem;
        ctx.font = `600 10px ${UI_FONT}`;
        ctx.fillStyle = oledHover === 'source' ? '#ffffff' : palette.accentSoft;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const pitch = frame && pitchToNoteAndHz(frame[10]);
        const oscHarmonics = frame && frame[659]
            ? (frame[664] > 0 ? Math.round(frame[664]) : ([24, 12, 6, 3, 1][frame[660]] ?? 1))
            : 1;
        const harmonics = isOsc && frame && !validTableId(frame[659]) ? ` · ${oscHarmonics}H` : '';
        const detail = isOsc && frame ? ` · ${pitch.note} ${pitch.hz}${harmonics}` : '';
        ctx.fillText(source + detail, scopeX, oy + 11, scopeW * 0.56);
        if (frame) {
            const state = frame[9] >= 0.5 ? tr('Hold', '锁定', 'Удерж.')
                : isOsc ? tr('Warp', '扭曲', 'Изгиб')
                : frame[11] ? tr('Position', '位置', 'Позиция') : tr('Record', '录入', 'Запись');
            ctx.textAlign = 'right';
            ctx.fillText(`${state} · ${Math.round(frame[2] * 100)}% ${frame[8] ? '◀' : '▶'}`,
                scopeX + scopeW, oy + 11, scopeW * 0.44);
        }
    }

    if (isSample && !activeEntry) {
        const btnW = 160;
        const btnX = scopeX + Math.round((scopeW - btnW) / 2);
        const label = tr('Open WAV…', '导入 WAV…', 'Открыть WAV…');
        ctx.fillStyle = oledHover === 'open-wav' ? hexToRgba(palette.accent, 0.2) : '#1b2029';
        fillRoundedPath(ctx, btnX, scopeY + 6, btnW, 20, 4);
        ctx.strokeStyle = oledHover === 'open-wav' ? palette.accent : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        strokeRoundedPath(ctx, btnX + 0.5, scopeY + 6.5, btnW - 1, 19, 4);
        ctx.fillStyle = oledHover === 'open-wav' ? '#ffffff' : palette.accentSoft;
        ctx.font = `600 9.5px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, btnX + btnW / 2, scopeY + 16.5, btnW - 12);
    } else {
        const slotReady = !isSample || (activeEntry && frame?.[659] === activeSlot);
        const bins = frame && fft && slotReady && engine.getScopeBuffer(panel.moduleId + ':spectrum');
        if (fft && bins?.length > 1) {
            drawSpectrum(ctx, bins, frame[12], scopeX, scopeY, scopeW, scopeH, palette);
        } else if (!fft && frame?.[6] && slotReady) {
            drawSource(ctx, frame, engine.getScopeBuffer(panel.moduleId), modName, scopeX, scopeY, scopeW, scopeH, palette);
        } else {
            const status = !running ? (engine.state === 'error' ? tr('Csound error', 'Csound 错误', 'Ошибка Csound')
                : tr('Csound stopped', 'Csound 已停止', 'Csound остановлен'))
                : frame && !frame[6] ? tr('No snapshot captured', '尚未捕捉快照', 'Нет снимка')
                : tr('Waiting for Csound', '等待读取 Csound', 'Ожидание Csound');
            ctx.fillStyle = palette.mutedText;
            ctx.font = `500 10px ${UI_FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(status, scopeX + scopeW / 2, scopeY + scopeH / 2);
        }
    }

    // Grain Window Envelope Preview (right pane of OLED)
    const winNames = lang === 'zh'
        ? ['汉宁窗', '三角窗', '布莱克曼']
        : lang === 'ru'
            ? ['Ханн', 'Треуг.', 'Блэкман']
            : ['Hann', 'Triangle', 'Blackman'];
    const ew = 122;
    const eh = 27;
    const ex = envX + 2;
    const ey = oy + 20;

    ctx.fillStyle = oledHover === 'window' ? palette.accentSoft : palette.mutedText;
    ctx.font = `600 9px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(winNames[winIdx], ex, oy + 11, 56);

    ctx.fillStyle = palette.accentSoft;
    ctx.font = `600 9px ${MONO_FONT}`;
    ctx.textAlign = 'right';
    const densityKnob = panel.pulvisControls.get('Density')?.getValue?.() ?? panel.pulvisControls.get('Density')?.value ?? 0;
    const tempoDivision = TEMPO_DIVISIONS[panel.pulvisSync || 0];
    const bpm = panel.parentSystem.getBPM?.() || 120;
    const previewDensity = densityKnob > 0 && tempoDivision ? bpm * tempoDivision / 60 : densityKnob;
    const density = frame ? frame[662] : previewDensity;
    const sizeMs = frame ? frame[663] : panel.pulvisControls.get('Size')?.getValue?.() ?? panel.pulvisControls.get('Size')?.value ?? 80;
    const intervalMs = density > 0 ? 1000 / density : Infinity;
    const formatMs = value => Math.round(value * 10) / 10;
    const intervalLabel = Number.isFinite(intervalMs) ? formatMs(intervalMs) : '—';
    ctx.fillText(`${intervalLabel} / ${formatMs(sizeMs)} ms`, ex + ew, oy + 11, 69);
    drawGrainWindows(ctx, frame, winIdx, intervalMs, sizeMs, ex, ey, ew, eh, palette);

    // 4. Two Side-by-Side Matte Hardware Control Decks (Left: x=10..246, Right: x=254..490, y=96..262)
    [px + 10, px + 254].forEach((deckX, deckIdx) => {
        const deckY = py + 96;
        const deckW = 236;
        const deckH = 166;

        ctx.fillStyle = palette.deckBg;
        fillRoundedPath(ctx, deckX, deckY, deckW, deckH, 6);

        ctx.fillStyle = palette.deckHeaderBg;
        fillRoundedPath(ctx, deckX + 1, deckY + 1, deckW - 2, 19, [5, 5, 0, 0]);
        ctx.fillStyle = hexToRgba(palette.accent, 0.78);
        fillRoundedPath(ctx, deckX + 6, deckY + 5, 2.5, 11, 1.2);

        ctx.strokeStyle = palette.deckBorder;
        ctx.lineWidth = 1;
        strokeRoundedPath(ctx, deckX + 0.5, deckY + 0.5, deckW - 1, deckH - 1, 6);

        ctx.strokeStyle = palette.divider;
        ctx.beginPath();
        ctx.moveTo(deckX + 8, py + 115.5);
        ctx.lineTo(deckX + deckW - 8, py + 115.5);
        if (modName === 'GrainOsc' && deckIdx === 1) {
            // GrainOsc right deck has 2 spacious 3-column rows centered vertically.
            ctx.moveTo(deckX + 8, py + 188.5);
            ctx.lineTo(deckX + deckW - 8, py + 188.5);
        } else {
            ctx.moveTo(deckX + 8, py + 163.5);
            ctx.lineTo(deckX + deckW - 8, py + 163.5);
            ctx.moveTo(deckX + 8, py + 211.5);
            ctx.lineTo(deckX + deckW - 8, py + 211.5);
        }
        ctx.stroke();
    });

    // 5. Quiet Recessed Audio Bus Footer Bar (x = 10..490, y = 266..294)
    ctx.fillStyle = palette.footerBg;
    fillRoundedPath(ctx, px + 10, py + 266, w - 20, 28, 5);
    ctx.strokeStyle = palette.deckBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, px + 10.5, py + 266.5, w - 21, 27, 5);

    // Subtle machined outer perimeter frame
    ctx.strokeStyle = palette.chassisBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, px + 0.5, py + 0.5, w - 1, h - 1, 8);

    ctx.restore();
}

function drawTextLabel(ctx) {
    const panel = this.parent;
    const palette = getPulvisPalette(panel);

    const idNum = Number(this.id);

    ctx.save();
    if (idNum === 900 || idNum === 901) {
        ctx.restore();
        return;
    }
    if (idNum >= 910 && idNum <= 919) {
        ctx.fillStyle = palette.sectionText;
        ctx.font = `600 10px ${UI_FONT}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const cleanTitle = String(this.text || '').replace(/^0?[1-9]\s*[·•.]\s*/, '');
        ctx.fillText(cleanTitle, this.x + 5, panel.pixelY + 106.5, 214);
        ctx.restore();
        return;
    }
    if (idNum === 932) {
        // Right-aligned bus caption so Russian/English/Chinese text never touches the L/R output labels.
        ctx.fillStyle = palette.mutedText;
        ctx.font = `600 9.5px ${UI_FONT}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.text, panel.pixelX + 402, panel.pixelY + 280.5, 230);
        ctx.restore();
        return;
    }
    if (idNum >= 600) {
        ctx.fillStyle = palette.titleText;
        ctx.font = `600 10px ${UI_FONT}`;
        ctx.textBaseline = 'middle';
        if (idNum === 701) {
            ctx.textAlign = 'right';
            ctx.fillText(this.text, panel.pixelX + 418, panel.pixelY + 280.5, 16);
        } else if (idNum === 702) {
            ctx.textAlign = 'right';
            ctx.fillText(this.text, panel.pixelX + 460, panel.pixelY + 280.5, 16);
        } else {
            ctx.textAlign = 'left';
            ctx.fillText(this.text, panel.pixelX + 20, panel.pixelY + 280.5, 76);
        }
        ctx.restore();
        return;
    }

    // Parameter labels: crisp weight + 68px maxWidth keeps a clean >=8px gutter between all columns.
    // Freeze's Feedback label (id 316) spans above the unlabelled Capture button, so it has wide clearance.
    const maxW = (panel.jsonName === 'GrainFreeze' && idNum === 316) ? 136 : 68;
    ctx.font = `600 9.8px ${UI_FONT}`;
    ctx.fillStyle = palette.labelText;
    ctx.textAlign = this.align || 'left';
    ctx.textBaseline = this.baseline || 'top';
    ctx.fillText(this.text, this.x, this.y - 1, maxW);
    ctx.restore();
}

function drawInput(ctx) {
    const panel = this.parentModule || this.parent;
    const palette = getPulvisPalette(panel);
    const center = this.center;
    const isAudio = this.type === 'audio';
    const r = isAudio ? 6 : 5;

    ctx.save();
    ctx.beginPath();
    ctx.arc(center.x, center.y, r, 0, Math.PI * 2);
    ctx.fillStyle = isAudio ? hexToRgba(palette.accent, 0.16) : '#0e1116';
    ctx.fill();
    ctx.strokeStyle = (this.connected || isAudio) ? palette.accent : 'rgba(182, 192, 206, 0.36)';
    ctx.lineWidth = isAudio ? 1.5 : 1.15;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(center.x, center.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = this.connected ? palette.accent : '#06080c';
    ctx.fill();
    ctx.restore();
}

function drawOutput(ctx) {
    const panel = this.parentModule || this.parent;
    const palette = getPulvisPalette(panel);
    const center = this.center;
    const sz = 11.5;

    ctx.save();
    ctx.fillStyle = hexToRgba(palette.accent, 0.18);
    fillRoundedPath(ctx, center.x - sz / 2, center.y - sz / 2, sz, sz, 3);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.4;
    strokeRoundedPath(ctx, center.x - sz / 2, center.y - sz / 2, sz, sz, 3);

    ctx.beginPath();
    ctx.arc(center.x, center.y, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = this.connected ? '#f8fafc' : '#080b10';
    ctx.fill();
    ctx.restore();
}

function drawButtonIncDec(ctx) {
    const palette = getPulvisPalette(this.parent);
    const h = this.height;
    ctx.save();
    ctx.fillStyle = this.isPressed
        ? palette.controlBgActive
        : this.isHovered
            ? palette.controlBgHover
            : palette.controlBg;
    fillRoundedPath(ctx, this.x, this.y, this.width, h, 3.5);

    ctx.strokeStyle = this.isHovered ? palette.pillBorderActive : palette.controlBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, this.x + 0.5, this.y + 0.5, this.width - 1, h - 1, 3.5);

    const arrowColX = this.x + this.width - 11;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(arrowColX + 0.5, this.y + 2.5);
    ctx.lineTo(arrowColX + 0.5, this.y + h - 2.5);
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.rect(this.x + 2, this.y, this.width - 13, h);
    ctx.clip();
    ctx.fillStyle = palette.titleText;
    ctx.font = `600 10px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.currentItem ?? '', this.x + 4, this.y + h / 2 + 0.3, this.width - 16);
    ctx.restore();

    const ax = arrowColX + 3;
    ctx.fillStyle = palette.mutedText;
    ctx.beginPath();
    ctx.moveTo(ax + 2.5, this.y + 3.5);
    ctx.lineTo(ax + 5, this.y + 6.8);
    ctx.lineTo(ax, this.y + 6.8);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(ax, this.y + 9.2);
    ctx.lineTo(ax + 5, this.y + 9.2);
    ctx.lineTo(ax + 2.5, this.y + 12.5);
    ctx.closePath();
    ctx.fill();

    if (this.items?.length > 1) {
        const segW = (this.width - 11) / this.items.length;
        ctx.fillStyle = hexToRgba(palette.sectionAccent, 0.85);
        fillRoundedPath(ctx, this.x + this.currentIndex * segW + 1.5, this.y + h - 2, Math.max(4, segW - 3), 1.6, 0.8);
    }
    ctx.restore();
}

function drawButtonText(ctx) {
    const palette = getPulvisPalette(this.parent);
    const by = this.y;
    const bh = this.height;
    ctx.save();
    ctx.fillStyle = (this.isActive || this.isPressed)
        ? palette.controlBgActive
        : this.isHovered
            ? palette.controlBgHover
            : palette.controlBg;
    fillRoundedPath(ctx, this.x, by, this.width, bh, 4);

    ctx.strokeStyle = (this.isActive || this.isHovered) ? palette.sectionAccent : hexToRgba(palette.sectionAccent, 0.55);
    ctx.lineWidth = 1.1;
    strokeRoundedPath(ctx, this.x + 0.5, by + 0.5, this.width - 1, bh - 1, 4);

    // Keep full text on the component model while displaying a crisp, legible button caption.
    const rawText = this.text || '';
    const btnText = rawText === 'Сохранить снимок'
        ? 'Снимок'
        : rawText === 'Capture snapshot'
            ? 'Capture'
            : rawText;
    const innerW = this.width - 8;
    ctx.font = `600 10px ${UI_FONT}`;
    ctx.fillStyle = '#f1f5f9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(btnText, this.x + this.width / 2, by + bh / 2 + 0.3, innerW);
    ctx.restore();
}

function drawKnob(ctx) {
    const panel = this.parent;
    const palette = getPulvisPalette(panel);

    const r = this.width / 2;
    const cx = this.x + r;
    const cy = this.y + r;
    const span = Math.max(1e-9, this.max - this.min);
    const norm = Math.max(0, Math.min(1, (this.value - this.min) / span));
    const active = this.isHovered || this.isDragging;

    ctx.save();

    // Recessed matte numeric readout well (calm hairline border, highlights softly on interaction).
    const noCv = this.csoundName === 'Seed';
    const pillX = this.x + this.width + 2;
    const pillY = this.y + 2.5;
    const pillW = noCv ? 42 : 31;
    const pillH = 15;
    ctx.fillStyle = palette.pillBg;
    fillRoundedPath(ctx, pillX, pillY, pillW, pillH, 3);
    ctx.strokeStyle = active ? palette.pillBorderActive : palette.pillBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, pillX + 0.5, pillY + 0.5, pillW - 1, pillH - 1, 3);

    const shortText = formatPulvisKnobValue(this, panel, false);
    ctx.fillStyle = active ? palette.accentSoft : palette.valueText;
    ctx.font = `600 9.5px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shortText, pillX + pillW / 2, pillY + pillH / 2 + 0.4, pillW - 3);

    // Knob arc track
    const aStart = -Math.PI * 1.25;
    const aEnd = aStart + Math.PI * 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 0.5, aStart, aEnd);
    ctx.strokeStyle = palette.knobTrack;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();

    const aVal = aStart + norm * Math.PI * 1.5;
    const aOrigin = (this.min < 0 && this.max > 0)
        ? aStart + ((0 - this.min) / span) * Math.PI * 1.5
        : aStart;
    if (Math.abs(aVal - aOrigin) > 0.03) {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 0.5, Math.min(aOrigin, aVal), Math.max(aOrigin, aVal));
        ctx.strokeStyle = palette.knobArc;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.stroke();
    }

    // Subtle zero-detent pip tucked onto the arc rim (never overlaps the parameter label above).
    if (this.showZeroIndicator) {
        const isZero = Math.abs(this.value) < 0.5;
        const zx = cx + Math.cos(aOrigin) * (r + 0.5);
        const zy = cy + Math.sin(aOrigin) * (r + 0.5);
        ctx.beginPath();
        ctx.arc(zx, zy, isZero ? 1.8 : 1.3, 0, Math.PI * 2);
        ctx.fillStyle = isZero ? palette.accentSoft : 'rgba(255, 255, 255, 0.28)';
        ctx.fill();
    }

    // Machined aluminum rotary cap
    const capGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    capGrad.addColorStop(0, palette.knobCapTop);
    capGrad.addColorStop(1, palette.knobCapBottom);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.fillStyle = capGrad;
    ctx.fill();
    ctx.strokeStyle = active ? palette.accent : 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Pointer line
    const needleAngle = aVal + Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAngle);
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, -r + 2.4);
    ctx.strokeStyle = palette.knobNeedle;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    ctx.restore();
}

function drawTooltip(ctx) {
    const palette = getPulvisPalette(this.parent);
    const valueText = formatPulvisKnobValue(this, this.parent, true);
    ctx.save();
    ctx.font = `600 11px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const padding = 9;
    const h = 23;
    const w = ctx.measureText(valueText).width + padding * 2;
    const tx = this.x + this.width / 2;
    const ty = this.y - h - 8;

    ctx.fillStyle = 'rgba(15, 18, 24, 0.96)';
    fillRoundedPath(ctx, tx - w / 2, ty, w, h, 5);
    ctx.strokeStyle = hexToRgba(palette.accent, 0.65);
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, tx - w / 2 + 0.5, ty + 0.5, w - 1, h - 1, 5);

    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(valueText, tx, ty + h / 2 + 0.3);
    ctx.restore();
}

export function selectPulvisWav(system, slot, expectedHash = null) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.wav,audio/wav,audio/wave,audio/x-wav';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        await system.csoundEngine.loadGrainSample(slot, file,
          expectedHash ? { expectedHash } : undefined);
        const bank = system.csoundEngine.grainSamples;
        const entry = bank.slots.get(slot) || bank.pendingSlots?.get(slot);
        if (expectedHash) bank.missingSlots = bank.missingSlots.filter(item => item.slot !== slot);
        system.showNotification(localizePulvis({
          en: entry?.pendingUntilStopped
            ? `${expectedHash ? 'Original WAV restored' : 'WAV checked'} for slot ${slot}. Stop playback to apply it${entry.persisted ? '. It is saved on this device.' : '. It is available until the app closes.'}`
            : expectedHash
              ? `Restored the original WAV for slot ${slot}${entry.persisted ? ' and saved it on this device.' : '; it is available until the app closes.'}`
            : `Loaded ${file.name} into slot ${slot}${entry?.persisted ? '. Saved on this device.' : '. Available until the app closes.'}`,
          zh: entry?.pendingUntilStopped
            ? `采样槽 ${slot} 的${expectedHash ? '原 WAV 已匹配' : 'WAV 已验证'}，停止播放后生效${entry.persisted ? '，文件已保存在此设备。' : '，文件仅在本次应用运行期间可用。'}`
            : expectedHash
              ? `已恢复采样槽 ${slot} 的原 WAV${entry?.persisted ? '，并保存在此设备。' : '；文件仅在本次应用运行期间可用。'}`
            : `已将 ${file.name} 导入采样槽 ${slot}${entry?.persisted ? '，已保存在此设备。' : '，仅在本次应用运行期间可用。'}`,
          ru: entry?.pendingUntilStopped
            ? `${expectedHash ? 'Исходный WAV для слота ' + slot + ' подтверждён' : 'Файл для слота ' + slot + ' проверен'}. Остановите воспроизведение, чтобы применить его${entry.persisted ? '. Файл сохранён на этом устройстве.' : '. Файл доступен до закрытия приложения.'}`
            : expectedHash
              ? `Исходный WAV для слота ${slot} восстановлен${entry?.persisted ? ' и сохранён на этом устройстве.' : '; он доступен до закрытия приложения.'}`
            : `${file.name} загружен в слот ${slot}${entry?.persisted ? '. Сохранён на этом устройстве.' : '. Доступен до закрытия приложения.'}`,
        }));
      } catch (error) {
        system.showNotification(error.message);
      }
    };
    input.click();
}

const drawControl = { Knob: drawKnob, TextLabel: drawTextLabel, ButtonIncDec: drawButtonIncDec,
    ButtonText: drawButtonText, Input: drawInput, Output: drawOutput, Line() {} };

function hitTestOled(panel, x, y) {
    const relX = x - panel.pixelX, relY = y - panel.pixelY;
    if (relX < 10 || relX > 490 || relY < 32 || relY > 90) return null;
    const controls = panel.pulvisControls;
    if (relX >= 356) return 'window';
    if (relY < 52) {
        if (controls.has('Slot')) {
            const slotX = relX - 20;
            if (relY >= 36 && relY <= 49 && slotX >= 0 && slotX < 168 && slotX % 21 < 19) {
                return `slot-${Math.floor(slotX / 21) + 1}`;
            }
        } else if (relX < 200) return 'source';
    } else if (relX >= 20 && relX <= 342) {
        const slot = getPulvisSlotNumber(panel);
        if (slot && !panel.parentSystem?.csoundEngine?.grainSamples?.slots?.has(slot)) {
            if (relY >= 58 && relY <= 78 && relX >= 101 && relX <= 261) return 'open-wav';
        } else if (!panel.pulvisFft) return 'waveform';
    }
    return null;
}

function attachPulvisPanelInteraction(panel) {
    if (!panel || panel.__pulvisMouseInteraction || typeof panel.handleMouseMove !== 'function') return;
    panel.__pulvisMouseInteraction = true;
    const handleMouseMove = panel.handleMouseMove.bind(panel);
    panel.handleMouseMove = (x, y, ...args) => {
        const previous = panel.components?.map(comp => (comp.isHovered ? 1 : 0) | (comp.showTooltip ? 2 : 0)) || [];
        const previousOled = panel._pulvisOledHover || null;
        const result = handleMouseMove(x, y, ...args);
        panel._pulvisOledHover = hitTestOled(panel, x, y);
        if (panel._pulvisOledHover !== previousOled
            || panel.components?.some((comp, i) => ((comp.isHovered ? 1 : 0) | (comp.showTooltip ? 2 : 0)) !== previous[i])) {
            panel.setDirty?.(true);
        }
        return result;
    };
}

function getDisplayInteraction(panel, x, y) {
    const relX = x - panel.pixelX, relY = y - panel.pixelY;
    if (panel.parentSystem?.locked) return null;
    if (relX < 10 || relX > 490 || relY < 32 || relY > 90) return null;
    const controls = panel.pulvisControls;
    if (relX >= 356) {
        const selector = controls.get('Window');
        if (!selector?.items?.length) return null;
        return { activate: () => cycleDisplayControl(panel, selector, selector.items.length) };
    } else if (relY < 52) {
        if (controls.has('Slot')) {
            const slotX = relX - 20;
            if (relY >= 36 && relY <= 49 && slotX >= 0 && slotX < 168 && slotX % 21 < 19) {
                const slot = controls.get('Slot');
                if (!slot) return null;
                return { activate: () => setPulvisSlotNumber(panel, slot, Math.floor(slotX / 21) + 1) };
            }
        } else if (relX < 200) {
            const selector = controls.get('Wave') || controls.get('Source');
            if (!selector) return null;
            return { activate: () => cycleDisplayControl(panel, selector, controls.has('Wave') ? 4 : 2) };
        }
    } else if (relY >= 52 && relX >= 20 && relX <= 342) {
        const system = panel.parentSystem;
        const slot = getPulvisSlotNumber(panel);
        const slots = system?.csoundEngine?.grainSamples?.slots;
        if (slot && !slots?.has?.(slot)) {
            if (relY >= 58 && relY <= 78 && relX >= 101 && relX <= 261) {
                return { activate: () => selectPulvisWav(system, slot) };
            }
        } else if (!panel.pulvisFft && (controls.has('Position') || controls.has('PhaseWarp'))) {
            return { waveform: true };
        }
    }
    return null;
}

function setDisplayWaveformPosition(panel, worldX) {
    const controls = panel.pulvisControls;
    const system = panel.parentSystem;
    const knob = controls.get('Position') || controls.get('PhaseWarp');
    if (!knob) return false;
    const pos = Math.max(0, Math.min(1, (worldX - panel.pixelX - 20) / (panel.width - 178)));
    const frame = system?.csoundEngine?.state === 'running'
        && system.csoundEngine.getScopeBuffer?.(panel.moduleId + ':display');
    let value = pos;
    if (panel.jsonName === 'GrainFreeze' && frame?.[5] > 0) {
        const age = (frame[4] - pos + 1) % 1;
        value = Math.min(1, age / frame[5]);
    }
    if (!editControl(panel, knob, Math.round(127 * value))) return false;
    panel.setDirty?.(true);
    return true;
}

function beginPulvisPanelDrag(panel, startX, startY, system, startPanelDrag) {
    const existingDrag = startPanelDrag(startX, startY, system);
    if (existingDrag && typeof existingDrag.handleDrag === 'function') return existingDrag;

    // Some stock/embedded Panel implementations return null for OLED hit areas.
    // The OLED is inside the panel and already passed the lock check above, so
    // initialize the same constrained grid drag through the public Panel method.
    const grid = system?.grid;
    if (!grid || typeof grid.snapToGrid !== 'function' || typeof panel.handlePanelDrag !== 'function') {
        return existingDrag;
    }
    const snapped = grid.snapToGrid(startX, startY);
    if (!snapped || !Number.isFinite(panel.gridX) || !Number.isFinite(panel.gridY)) return existingDrag;

    panel._dragStartGridX = panel.gridX;
    panel._dragStartGridY = panel.gridY;
    panel.isDragging = true;
    panel.dragOffsetGridX = snapped.gridX - panel.gridX;
    panel.dragOffsetGridY = snapped.gridY - panel.gridY;
    return {
        type: 'drag',
        module: panel,
        handleDrag: (worldX, worldY) => panel.handlePanelDrag(worldX, worldY, system),
        endDrag: () => { panel.isDragging = false; },
    };
}

function createDisplayWaveformGesture(panel, startX, startY, system, startPanelDrag) {
    let moved = false;
    const panelDrag = beginPulvisPanelDrag(panel, startX, startY, system, startPanelDrag);
    return {
        type: 'drag',
        module: panel,
        handleDrag(worldX, worldY) {
            const zoom = Math.max(0.25, Number(system?.scale) || 1);
            const deltaX = worldX - startX;
            const deltaY = worldY - startY;
            if (Math.hypot(deltaX, deltaY) < 6 / zoom) return;

            moved = true;
            panelDrag?.handleDrag?.(worldX, worldY);
        },
        endDrag() {
            panelDrag?.endDrag?.();
            if (!moved) setDisplayWaveformPosition(panel, startX);
        },
    };
}

function createDisplayClickGesture(panel, interaction, startX, startY, system, startPanelDrag) {
    let moved = false;
    const panelDrag = beginPulvisPanelDrag(panel, startX, startY, system, startPanelDrag);
    return {
        // Start through the stock panel API on pointer-down. The movement
        // threshold only decides whether the release also activates the click.
        type: 'drag',
        module: panel,
        handleDrag(worldX, worldY) {
            const zoom = Math.max(0.25, Number(system?.scale) || 1);
            if (Math.hypot(worldX - startX, worldY - startY) < 6 / zoom) return;
            moved = true;
            panelDrag?.handleDrag?.(worldX, worldY);
        },
        endDrag() {
            panelDrag?.endDrag?.();
            if (!moved) interaction.activate();
            panel.setDirty(true);
        },
    };
}

export function attachPulvisPanelDrag(panel) {
    if (!panel || panel.__pulvisDragGestureRuntime || typeof panel.startDrag !== 'function') return false;
    // Preserve an active instance-level adapter supplied by the host. Prefer a
    // previously captured original only when reattaching after an older runtime;
    // reaching for the prototype here bypassed such adapters (notably on WKWebView).
    const startDrag = panel.__pulvisOriginalStartDrag || panel.startDrag.bind(panel);
    panel.__pulvisOriginalStartDrag = startDrag;
    panel.__pulvisDragGestureRuntime = true;
    panel.startDrag = (x, y, system) => {
        const interaction = getDisplayInteraction(panel, x, y);
        if (!interaction) return startDrag(x, y, system);
        if (interaction.waveform) return createDisplayWaveformGesture(panel, x, y, system, startDrag);
        return createDisplayClickGesture(panel, interaction, x, y, system, startDrag);
    };
    return true;
}

function openPulvisNumericInput(panel, comp, spec) {
    const system = panel?.parentSystem;
    const canvas = system?.canvas;
    if (!canvas || typeof document === 'undefined') return;
    document.getElementById('pulvis-inline-input')?.remove();
    const rect = canvas.getBoundingClientRect();
    const scale = Number(system.scale) || 1;
    const input = document.createElement('input');
    input.id = 'pulvis-inline-input';
    input.type = 'number';
    input.step = ['Wave', 'Seed', 'Pan'].includes(spec.csoundName) ? '1' : '0.1';
    input.min = String(comp.min);
    input.max = String(comp.max);
    input.value = String(Math.round(comp.value * 100) / 100);
    Object.assign(input.style, {
        position: 'fixed',
        left: `${Math.round(rect.left + (comp.x + comp.width + 2) * scale + (system.offsetX || 0))}px`,
        top: `${Math.round(rect.top + (comp.y + 1) * scale + (system.offsetY || 0))}px`,
        width: '62px', height: '20px', padding: '0 4px', fontSize: '11px', fontFamily: MONO_FONT,
        color: '#f8fafc', background: '#11151c', border: '1px solid #60a5fa', borderRadius: '4px',
        outline: 'none', zIndex: '20000', boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
    });
    const commit = () => {
        const value = Number(input.value);
        if (Number.isFinite(value)) {
            const clamped = Math.max(comp.min, Math.min(comp.max, value));
            editControl(panel, comp, ['Wave', 'Slot', 'Seed'].includes(spec.csoundName) ? Math.round(clamped) : clamped);
            panel.setDirty(true);
            system.forceRedraw?.();
        }
        input.remove();
    };
    input.onkeydown = event => {
        event.stopPropagation();
        if (event.key === 'Enter') commit();
        else if (event.key === 'Escape') input.remove();
    };
    input.onblur = () => input.remove();
    document.body.appendChild(input);
    input.focus();
    input.select();
}

export function configurePulvisPanel(panel, definition) {
    configurePulvisPanelSettings(panel);
    const language = getPulvisLanguage();
    localizeDefinition(definition, language);
    panel.jsonName = definition.type;
    applyPulvisDefinitionLanguage(panel, definition, language);
    panel.pulvisControls = new Map();
    for (const comp of panel.components) {
        const spec = definition.components.find(item => String(item.id) === comp.id);
        if (!spec) continue;
        if (spec.connectorNameI18n) comp.label = spec.ConnectorName;
        if (spec.csoundName) {
            comp.csoundName = spec.csoundName;
            panel.pulvisControls.set(spec.csoundName, comp);
            if (['Slot', 'Wave'].includes(spec.csoundName) && !comp.__pulvisSourceSync) {
                comp.__pulvisSourceSync = true;
                const changed = () => {
                    if (spec.csoundName === 'Slot') panel.syncPulvisChannels();
                    else if (panel.pulvisWavetable) applyPulvisEngineOption(panel, 'wavetable', 0);
                };
                if (typeof comp.addChangeListener === 'function') comp.addChangeListener(changed);
                else {
                    const onChange = comp.onChange;
                    comp.onChange = function(...args) {
                        onChange?.apply(this, args);
                        changed();
                    };
                }
            }
        }
        if (drawControl[spec.componentType]) comp.draw = drawControl[spec.componentType];
        if (spec.componentType === 'ButtonText' && spec.csoundName === 'Capture' && typeof comp.setActive === 'function') {
            comp.getValue ??= () => Number(comp.isActive);
            comp.setValue ??= value => comp.setActive(Number(value) >= 0.5);
        }
        if (spec.componentType === 'ButtonIncDec') {
            comp.height = 16;
            // Legacy host integrations supply a generic getter that always
            // returns zero for selectors. Persist the actual selected index.
            comp.getValue = () => comp.currentIndex;
            comp.setValue ??= value => comp.setIndex(Math.round(Number(value)));
            if (!panel.parentSystem?.commandBus || !comp.setValueDirect) comp.setValueDirect = value => {
                comp.currentIndex = Math.max(0, Math.min(comp.items.length - 1, Math.round(Number(value))));
                comp.currentItem = comp.items[comp.currentIndex];
            };
            comp.handleClick = (x, y) => {
                if (!comp.isPointInside(x, y)) return false;
                if (x >= comp.x + comp.width - 11 && y >= comp.y + comp.height / 2) comp.decrement();
                else comp.increment();
                panel.setDirty(true);
                return { type: 'component-click', component: comp };
            };
        }
        if (spec.componentType === 'Knob') {
            comp.drawTooltip = drawTooltip;
            const click = comp.handleClick.bind(comp);
            comp.handleClick = (x, y) => {
                if (comp.isPointInside(x, y)) {
                    if (pulvisAltPressed) {
                        openPulvisNumericInput(panel, comp, spec);
                        return { type: 'component-drag', endDrag() {} };
                    }
                    const now = performance.now();
                    if (now - (comp.lastPulvisClick ?? -Infinity) < 320) {
                        comp.lastPulvisClick = -Infinity;
                        editControl(panel, comp, spec.defaultValue);
                        return {type:'component-drag', endDrag() {}};
                    }
                    comp.lastPulvisClick = now;
                }
                const drag = click(x, y);
                if (!drag) return drag;
                let rawValue = comp.value, previousY = y;
                drag.handleDrag = (_worldX, worldY, fine) => {
                    const precise = fine === true || pulvisShiftPressed;
                    const step = (comp.max - comp.min) * comp.verticalSensitivity / 400;
                    rawValue = Math.max(comp.min, Math.min(comp.max, rawValue + (previousY - worldY) * step * (precise ? 0.2 : 1)));
                    previousY = worldY;
                    const discrete = ['Wave', 'Slot', 'Seed'].includes(spec.csoundName)
                        || (!precise && ['Pitch', 'PitchJitter'].includes(spec.csoundName));
                    comp.setValue(discrete ? Math.round(rawValue) : rawValue);
                };
                return drag;
            };
        }
    }
    attachPulvisPanelDrag(panel);
    attachPulvisPanelInteraction(panel);
    attachPulvisPanelRenderer(panel);
}

export function attachPulvisPanelRenderer(panel) {
    if (!panel || panel.__pulvisRuntimeRenderer) return;
    panel.__pulvisRuntimeRenderer = true;
    panel.draw = function(ctx) {
        if (!this.dirty || this.pixelX === null || this.pixelY === null) return;
        ctx.save();
        ctx.globalAlpha = this.opacity;
        drawPulvisStudioChassisAndOled(this, ctx, getPulvisPalette(this));
        for (const control of this.components) control.draw(ctx);
        for (const control of this.pulvisControls.values()) {
            if (control.showTooltip || control.isDragging) control.drawTooltip?.(ctx);
        }
        ctx.restore();
        this.dirty = false;
    };
}

export function switchPulvisLanguage(system, preference) {
    setPulvisPreference(preference);
    const language = getPulvisLanguage();
    const registry = system?.moduleFactory?.moduleRegistry || {};
    const definitions = Object.values(registry);
    for (const definition of Object.values(registry)) {
        if (definition?.pulvisStudio === true || definition?.library === 'pulvis') {
            localizeDefinition(definition, language);
        }
    }
    for (const panel of system?.components || []) {
        if (!panel.pulvisControls) continue;
        const names = [panel.jsonName, panel.originalName, panel.type].filter(Boolean).map(String);
        const definition = names.map(name => registry[name]).find(Boolean)
            || definitions.find(item => item?.pulvisStudio === true
                && names.includes(String(item.type || item.originalName || '')));
        if (!definition) continue;
        applyPulvisDefinitionLanguage(panel, definition, language);
    }
    system?.forceRedraw?.();
}
