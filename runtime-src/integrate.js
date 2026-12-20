const DISPLAY_BASE = 50000;
const DISPLAY_FRAME_LENGTH = 736;
const SOURCE_SCOPE_LENGTH = 4097;
const SPECTRUM_LENGTH = 1025;
const HOST_CSOUND_RUNTIME_URL = 'https://www.unpkg.com/@csound/browser@7.0.0-beta33/dist/csound.js';
const MODULE_NAMES = new Set(['GrainFreeze', 'GrainSample', 'GrainOsc']);
import { attachSettingsRestore } from './restore.js';
import { PulvisGrainSamples } from './audio/GrainSamples.js';
import { localizePulvis } from './utils/locale.js';
import { positionContextMenu } from './ui/positionContextMenu.js';

function isPulvisDefinition(definition) {
    return definition?.pulvisStudio === true;
}

function localizeDefinitions(api, definition, type) {
    if (!isPulvisDefinition(definition)) return;
    definition.library = 'pulvis';
    definition.type ||= type;
    api.localizeDefinition?.(definition, api.getPulvisLanguage?.());
}

function preloadHostCsound(system) {
    const host = globalThis.window;
    const engine = system?.csoundEngine;
    if (!host?.__TAURI_INTERNALS__?.invoke || !engine
        || engine.state === 'running' || engine.state === 'initializing'
        || host.__PULVIS_CSOUND_PRELOAD_PROMISE__) return host?.__PULVIS_CSOUND_PRELOAD_PROMISE__ || null;

    host.__PULVIS_CSOUND_PRELOAD_STATUS__ = 'loading';
    host.__PULVIS_CSOUND_PRELOAD_PROMISE__ = import(/* @vite-ignore */ HOST_CSOUND_RUNTIME_URL)
        .then(() => {
            host.__PULVIS_CSOUND_PRELOAD_STATUS__ = 'ready';
            return true;
        })
        .catch(error => {
            host.__PULVIS_CSOUND_PRELOAD_STATUS__ = 'unavailable';
            host.__PULVIS_CSOUND_PRELOAD_PROMISE__ = null;
            console.warn('[Pulvis] The pinned Csound module could not be preloaded. Playback can retry the load.', error);
            system.showNotification?.(localizePulvis({
                en: 'Csound could not be preloaded. Check network access, then retry from the Pulvis menu. Playback will also try loading it.',
                zh: 'Csound 预加载失败。请检查网络，然后在 Pulvis 菜单中重试。开始播放时也会尝试载入。',
                ru: 'Не удалось предварительно загрузить Csound. Проверьте сеть и повторите попытку в меню Pulvis. При запуске воспроизведения загрузка также будет повторена.',
            }));
            return false;
        });
    return host.__PULVIS_CSOUND_PRELOAD_PROMISE__;
}

function retryPulvisCsoundPreload(system) {
    const host = globalThis.window;
    if (!host) return null;
    if (system?.csoundEngine?.state === 'running' || system?.csoundEngine?.state === 'initializing') {
        system.showNotification?.(localizePulvis({
            en: 'Stop playback before retrying the Csound download.',
            zh: '请先停止播放，再重试下载 Csound。',
            ru: 'Остановите воспроизведение перед повторной загрузкой Csound.',
        }));
        return Promise.resolve(false);
    }
    host.__PULVIS_CSOUND_PRELOAD_PROMISE__ = null;
    host.__PULVIS_CSOUND_PRELOAD_STATUS__ = 'idle';
    return preloadHostCsound(system);
}

// Stock 0.2.2 chooses a position using its 13-cell default before the
// factory knows the Pulvis width. Keep the row and find the closest free
// horizontal position using the completed footprint, including on late attach.
function fitPanelOnRow(system, panel, layer) {
    const peers = system.layerManager?.layers?.[layer]?.modules;
    if (!peers || !system.isGridCellFree) return;
    const { gridX, gridY, gridWidth, gridHeight } = panel;
    const free = x => system.isGridCellFree(layer, x, gridY, gridWidth, gridHeight, panel);
    if (free(gridX)) return;
    const step = system.grid?.snap ? system.grid.multX || 1 : 1;
    const edges = [];
    for (const p of peers) {
        if (p === panel || gridY >= p.gridY + p.gridHeight || p.gridY >= gridY + gridHeight) continue;
        edges.push(Math.floor((p.gridX - gridWidth) / step) * step,
            Math.ceil((p.gridX + p.gridWidth) / step) * step);
    }
    const x = edges.sort((a, b) => Math.abs(a - gridX) - Math.abs(b - gridX)).find(free);
    if (x === undefined) return;
    panel.gridX = panel.lastValidGridX = x;
    panel.setPixelPosition?.(x * 20, gridY * 15);
}

function configurePanel(api, system, panel, definition, placementLayer) {
    if (!panel || !isPulvisDefinition(definition)) return false;
    panel.parentSystem ||= system;
    panel.library = 'pulvis';
    panel.jsonName = definition.type || panel.jsonName || panel.originalName;
    panel.width = panel.originalWidth = panel.originalPixelWidth = Number(definition.width) || 500;
    panel.height = panel.originalHeight = panel.originalPixelHeight = Number(definition.height) || panel.height || 300;
    panel.gridWidth = Math.ceil(panel.width / 20);
    panel.gridHeight = Number(definition.gridHeight) || Math.ceil(panel.height / 15);
    if (placementLayer) fitPanelOnRow(system, panel, placementLayer);
    panel.pulvisFft ??= false;
    const hasPulvisRenderer = panel.pulvisControls instanceof Map
        && String(panel.draw).includes('drawPulvisStudioChassisAndOled');
    if (hasPulvisRenderer) {
        api.configurePulvisPanelSettings?.(panel);
        api.applyPulvisDefinitionLanguage?.(panel, definition, api.getPulvisLanguage?.());
        api.attachPulvisPanelRenderer?.(panel);
    }
    else api.configurePulvisPanel(panel, definition);
    if (panel.__pulvisPendingSettings && panel.restorePulvisSettings) {
        panel.restorePulvisSettings(panel.__pulvisPendingSettings);
        delete panel.__pulvisPendingSettings;
    }
    api.attachPulvisPanelDrag?.(panel);
    panel.setDirty?.(true);
    return true;
}

function patchFactory(api, system) {
    const factory = system.moduleFactory;
    if (!factory || factory.__pulvisRuntimePatched) return;
    factory.__pulvisRuntimePatched = true;

    if (typeof factory.registerModule === 'function') {
        const registerModule = factory.registerModule;
        factory.registerModule = function(type, definition, ...rest) {
            localizeDefinitions(api, definition, type);
            return registerModule.call(this, type, definition, ...rest);
        };
    }

    if (typeof factory.createModule === 'function') {
        const createModule = factory.createModule;
        factory.createModule = function(type, ...args) {
            const panel = createModule.call(this, type, ...args);
            configurePanel(api, system, panel, this.moduleRegistry?.[type], args[2]);
            return panel;
        };
    }

    if (typeof factory.refreshPanel === 'function') {
        const refreshPanel = factory.refreshPanel;
        factory.refreshPanel = function(panel, definition, ...rest) {
            const result = refreshPanel.call(this, panel, definition, ...rest);
            configurePanel(api, system, panel, definition);
            return result;
        };
    }

    for (const definition of Object.values(factory.moduleRegistry || {})) {
        localizeDefinitions(api, definition, definition?.type);
    }
}

function applyExistingPanels(api, system) {
    const definitions = system.moduleFactory?.moduleRegistry || {};
    for (const panel of system.components || []) {
        if (panel?.constructor?.name !== 'Panel') continue;
        const key = panel.jsonName || panel.originalName || panel.type;
        const definition = definitions[key] || Object.values(definitions).find(item =>
            isPulvisDefinition(item) && item.type === key);
        configurePanel(api, system, panel, definition, panel.layer);
    }
}

function installPulvisMenu(api, system) {
    const menu = system.moduleContextMenu;
    const prototype = api.ModuleContextMenu?.prototype;
    if (!menu || !prototype || menu.__pulvisRuntimeMenu) return false;
    if (typeof menu.updateMenuContent !== 'function' || typeof menu.show !== 'function') return false;

    const updateMenuContent = menu.updateMenuContent;
    const updateSource = String(updateMenuContent);
    const existingAdder = typeof menu.addPulvisSettings === 'function' ? menu.addPulvisSettings : null;
    const alreadyAddsPulvisSettings = Boolean(existingAdder && /\baddPulvisSettings\s*\(/.test(updateSource));

    if (existingAdder) {
        const addPulvisSettings = existingAdder;
        menu.addPulvisSettings = function(...args) {
            const result = addPulvisSettings.apply(this, args);
            const panel = this.currentModule;
            const element = this.menuElement;
            if (panel?.pulvisControls && typeof api.buildPulvisEngineMenu === 'function'
                && !element?.querySelector?.('.pulvis-engine-group')) {
                const translate = typeof this.t === 'function' ? this.t.bind(this) : value => value.en || value;
                element?.append?.(api.buildPulvisEngineMenu(system, panel, translate));
            }
            return result;
        };
    }

    // Keep CsModular's own menu and add the existing Pulvis actions to it.
    for (const name of ['t', 'showPulvisAbout', 'addPulvisSettings']) {
        if (typeof menu[name] !== 'function' && typeof prototype[name] === 'function') {
            menu[name] = prototype[name];
        }
    }
    if (!alreadyAddsPulvisSettings) menu.updateMenuContent = function(...args) {
        const result = updateMenuContent.apply(this, args);
        if (!this.currentModule?.pulvisControls) return result;

        const menuElement = this.menuElement;
        let pulvisItems;
        this.menuElement = document.createDocumentFragment();
        try {
            this.addPulvisSettings();
            const panel = this.currentModule;
            if (panel?.jsonName === 'GrainSample' && typeof this.createMenuItem === 'function'
                && typeof api.selectPulvisWav === 'function') {
                const slotControl = panel.pulvisControls?.get('Slot');
                const rawSlot = slotControl?.getValue?.() ?? slotControl?.value
                    ?? (Number.isFinite(slotControl?.currentIndex) ? slotControl.currentIndex + 1 : 1);
                const slot = Math.max(1, Math.min(8, Math.round(Number(rawSlot) || 1)));
                const bank = system.csoundEngine?.grainSamples;
                const missing = bank?.missingSlots?.find(item => item.slot === slot);
                if (missing) {
                    const labels = [
                        [{ en: `Locate original WAV for slot ${slot}…`, zh: `重新定位采样槽 ${slot} 的原 WAV…`, ru: `Найти исходный WAV для слота ${slot}…` }, missing.sha256],
                        [{ en: `Replace missing WAV in slot ${slot}…`, zh: `替换采样槽 ${slot} 的缺失 WAV…`, ru: `Заменить отсутствующий WAV в слоте ${slot}…` }, null],
                    ];
                    const translate = typeof this.t === 'function' ? this.t.bind(this) : value => value.en;
                    pulvisItems = this.menuElement;
                    for (const [label, expectedHash] of labels) {
                        pulvisItems.append(this.createMenuItem(translate(label),
                            () => api.selectPulvisWav(system, slot, expectedHash)));
                    }
                } else if (bank?.slots?.has(slot)) {
                    const label = {
                        en: `Replace WAV in slot ${slot}…`,
                        zh: `替换采样槽 ${slot} 的 WAV…`,
                        ru: `Заменить WAV в слоте ${slot}…`,
                    };
                    const translate = typeof this.t === 'function' ? this.t.bind(this) : value => value.en;
                    pulvisItems = this.menuElement;
                    pulvisItems.append(this.createMenuItem(translate(label),
                        () => api.selectPulvisWav(system, slot)));
                }
            }
        } finally {
            pulvisItems ||= this.menuElement;
            this.menuElement = menuElement;
        }

        const deleteItem = Array.from(menuElement.children).find(item => /delete module/i.test(item.textContent || ''));
        const separator = this.createSeparator?.();
        if (separator) menuElement.insertBefore(separator, deleteItem || null);
        menuElement.insertBefore(pulvisItems, deleteItem || null);
        return result;
    };

    const show = menu.show;
    menu.show = function(module, x, y, ...args) {
        this.anchor = { x, y };
        const result = show.call(this, module, x, y, ...args);
        if (this.currentModule?.pulvisControls && this.menuElement?.style
            && typeof this.menuElement.getBoundingClientRect === 'function') {
            positionContextMenu(this.menuElement, x, y);
        }
        return result;
    };

    menu.__pulvisRuntimeMenu = true;
    return true;
}

function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pulvisPanelFor(generator, module) {
    const panel = generator.getPanelById?.(module.instanceId)
        || generator.system?.components?.find(item => item?.jsonId === module.instanceId);
    if (panel?.pulvisControls) return panel;
    if (!panel && MODULE_NAMES.has(module.typeId)) {
        return generator.system?.components?.find(item => item?.moduleId === module.instanceId && item.pulvisControls);
    }
    return null;
}

function prepareDisplays(generator) {
    const previousIds = generator._pulvisDisplayIds || new Map();
    const ids = new Map(previousIds);
    const scopes = new Map();
    const declarations = [];
    let next = Math.max(DISPLAY_BASE, ...[...ids.values()].map(id => id + 3));

    for (const module of generator.modules?.values?.() || []) {
        const panel = pulvisPanelFor(generator, module);
        if (!panel) continue;
        let display = ids.get(panel.moduleId);
        if (display === undefined) {
            display = next;
            next += 3;
            ids.set(panel.moduleId, display);
        }
        scopes.set(`${panel.moduleId}:display`, display);
        scopes.set(panel.moduleId, display + 1);
        scopes.set(`${panel.moduleId}:spectrum`, display + 2);
        declarations.push(`giPulvisDisplay_${display} ftgen ${display}, 0, -${DISPLAY_FRAME_LENGTH}, -2, 0`);
        declarations.push(`giPulvisSource_${display + 1} ftgen ${display + 1}, 0, -${SOURCE_SCOPE_LENGTH}, -2, 0`);
        declarations.push(`giPulvisSpectrum_${display + 2} ftgen ${display + 2}, 0, -${SPECTRUM_LENGTH}, -2, 0`);
    }

    generator._pulvisDisplayIds = ids;
    generator._pulvisScopeTables = scopes;
    generator._pulvisDisplayDeclarations = declarations;
}

function patchGenerator(system) {
    const generator = system.csoundGen;
    if (!generator || generator.__pulvisRuntimePatched) return;
    generator.__pulvisRuntimePatched = true;
    generator._pulvisDisplayIds = new Map();
    generator._pulvisScopeTables = new Map();

    if (typeof generator.formatModuleLine === 'function') {
        const formatModuleLine = generator.formatModuleLine;
        generator.formatModuleLine = function(module, voiceId = 0, layer = 'voice') {
            const result = formatModuleLine.call(this, module, voiceId, layer);
            const panel = pulvisPanelFor(this, module);
            if (!panel) return result;
            const display = this._pulvisScopeTables.get(`${panel.moduleId}:display`);
            if (display === undefined) return result;
            const moduleName = module.typeId || panel.jsonName;
            const pattern = new RegExp(`(^[\\t ]*${escapeRegExp(moduleName)}[\\t ]+[^\\r\\n]*)`, 'm');
            const table = layer === 'fx' ? display : voiceId === 0 ? display : -display;
            return result.replace(pattern, (_line, callLine) => `${callLine}, ${table}`);
        };
    }

    if (typeof generator.generateOrc === 'function') {
        const generateOrc = generator.generateOrc;
        generator.generateOrc = async function(...args) {
            prepareDisplays(this);
            let orc = await generateOrc.apply(this, args);
            const tables = [];
            if (this._pulvisDisplayDeclarations.length) {
                tables.push(`; Pulvis display tables\n${this._pulvisDisplayDeclarations.join('\n')}`);
            }

            const sampleEngine = this.system?.csoundEngine;
            const sampleBank = sampleEngine?.grainSamples;
            const hasSampleModule = /\bopcode\s+GrainSample\s*,/m.test(orc);
            if (hasSampleModule && sampleBank?.pulvisRuntime === true) {
                if (sampleBank.slots.size) {
                    const csound = sampleEngine.instance || globalThis.window?.csound;
                    if (!csound) throw new Error(localizePulvis({
                        en: 'Csound is not ready to load this WAV. Start playback and try again.',
                        zh: 'Csound 尚未准备好载入 WAV，请先启动播放后重试。',
                        ru: 'Csound не готов загрузить WAV. Запустите воспроизведение и повторите попытку.',
                    }));
                    await sampleBank.upload(csound);
                }
                tables.push(`; Pulvis sample tables\n${sampleBank.orchestra()}`);
            }

            if (!tables.length) return orc;
            const header = /^[ \t]*0dbfs[ \t]*=[ \t]*[^\r\n]*/m.exec(orc);
            if (!header) {
                if (hasSampleModule && sampleBank?.pulvisRuntime === true) {
                    throw new Error(localizePulvis({
                        en: 'Pulvis could not add WAV tables because the CsModular orchestra layout is not recognized.',
                        zh: '无法识别 CsModular 的 orchestra 结构，因此没有添加 WAV 采样表。',
                        ru: 'Не удалось добавить таблицы WAV: формат оркестра CsModular не распознан.',
                    }));
                }
                console.warn('[Pulvis] Display tables were skipped because the CsModular orchestra layout is unknown.');
                this._pulvisScopeTables.clear();
                return orc;
            }
            const insertion = header.index + header[0].length;
            return orc.slice(0, insertion) + `\n${tables.join('\n')}\n` + orc.slice(insertion);
        };
    }
}

function installSampleRuntime(system) {
    const engine = system.csoundEngine;
    if (!engine) return false;
    if (engine.grainSamples?.pulvisRuntime === true && typeof engine.loadGrainSample === 'function') return true;
    if (typeof engine.loadGrainSample === 'function' && typeof engine.grainSamples?.orchestra === 'function') return true;

    const existingSlots = engine.grainSamples?.slots instanceof Map ? engine.grainSamples.slots : null;
    const bank = new PulvisGrainSamples();
    if (existingSlots) bank.slots = existingSlots;
    engine.grainSamples = bank;

    const flush = () => {
        if (engine.state === 'running' || !engine._pulvisPendingSamples?.size) return;
        for (const [slot, entry] of engine._pulvisPendingSamples) {
            bank.slots.set(slot, entry);
            bank.pendingSlots.delete(slot);
        }
        engine._pulvisPendingSamples.clear();
    };
    if (typeof engine.onStateChange === 'function') {
        engine.onStateChange(flush);
    } else {
        for (const name of ['stop', 'init']) {
            const original = engine[name];
            if (typeof original !== 'function') continue;
            engine[name] = function(...args) {
                if (name === 'init') flush();
                const result = original.apply(this, args);
                if (name === 'init') return result;
                if (result?.then) return result.then(value => { flush(); return value; });
                flush();
                return result;
            };
        }
    }

    engine.loadGrainSample = async function(slot, file, options = {}) {
        if (this._pulvisSampleLoading || this.isRecompiling || this.state === 'initializing') {
            throw new Error(localizePulvis({
                en: 'Wait for the current audio operation to finish.',
                zh: '请等待当前音频操作完成。',
                ru: 'Дождитесь завершения текущей операции со звуком.',
            }));
        }

        this._pulvisSampleLoading = true;
        try {
            const entry = await bank.prepare(slot, file, options?.expectedHash ?? null);
            if (this.state === 'running') {
                this._pulvisPendingSamples ||= new Map();
                this._pulvisPendingSamples.set(slot, entry);
                bank.pendingSlots.set(slot, entry);
                entry.pendingUntilStopped = true;
            } else {
                bank.slots.set(slot, entry);
            }
            return entry;
        } catch (error) {
            throw error;
        } finally {
            this._pulvisSampleLoading = false;
        }
    };
    return true;
}

function useHostScopePolling(system) {
    const engine = system.csoundEngine;
    if (!engine || !['registerScopeTable', 'unregisterScopeTable', 'getScopeBuffer', 'getScopeVersion']
        .every(name => typeof engine[name] === 'function')) return;

    // The host owns tableCopyOut and the buffers. Only track the registrations
    // owned by these panels, never clear scopes belonging to cables.
    const active = new Map();
    let previous;
    const remove = key => {
        engine.unregisterScopeTable(key);
        active.delete(key);
    };
    const refresh = () => {
        const scopes = system.csoundGen?._pulvisScopeTables;
        const panels = new Map();
        if (engine.state === 'running' && !engine.isRecompiling && scopes?.size) {
            for (const panel of system.components || []) {
                if (panel?.pulvisControls) panels.set(panel.moduleId, panel);
            }
        }
        // The generator replaces its map on each compile, even when the new
        // project reuses module IDs. Drop stale host buffers before reusing IDs.
        for (const [key, entry] of active) {
            const panel = panels.get(entry.id);
            if (previous !== scopes || !panel || (entry.fft && !panel.pulvisFft)) remove(key);
        }
        previous = scopes;
        if (!panels.size) return;
        for (const [id, panel] of panels) {
            let dirty = false;
            for (const key of [id + ':display', id, id + ':spectrum']) {
                const fft = key === id + ':spectrum';
                const table = scopes.get(key);
                if (table === undefined) continue;
                if (fft && !panel.pulvisFft) {
                    // A host copy already in flight can finish after unregister.
                    if (engine.getScopeVersion(key)) remove(key);
                    continue;
                }
                if (!active.has(key)) {
                    engine.registerScopeTable(key, table);
                    active.set(key, { id, fft, last: 0 });
                }
                const entry = active.get(key);
                const frame = engine.getScopeVersion(key);
                if (frame && entry.last !== frame) dirty = true;
                entry.last = frame;
            }
            if (dirty) {
                panel.setDirty?.(true);
                if (panel.layer === 'fx') system._fxDirty = true;
                else system._voiceDirty = true;
            }
        }
    };
    const changeState = state => {
        clearInterval(engine._pulvisRuntimeTimer);
        refresh();
        if (state === 'running') engine._pulvisRuntimeTimer = setInterval(refresh, 33);
    };
    if (typeof engine.onStateChange === 'function') engine.onStateChange(changeState);
    else engine._pulvisRuntimeTimer = setInterval(refresh, 33);
}

function patchPulvisPersistence(system) {
    attachSettingsRestore(system.patchLoader);

    if (typeof system.collectModulesForExport === 'function' && !system.__pulvisSettingsExport) {
        system.__pulvisSettingsExport = true;
        const collectModulesForExport = system.collectModulesForExport;
        system.collectModulesForExport = function(...args) {
            const modules = collectModulesForExport.apply(this, args);
            if (!Array.isArray(modules)) return modules;
            const panels = new Map((this.components || [])
                .filter(panel => panel?.getPulvisSettings)
                .map(panel => [String(panel.jsonId), panel]));
            for (const module of modules) {
                const panel = panels.get(String(module.id));
                if (panel) module.pulvisSettings = panel.getPulvisSettings();
            }
            return modules;
        };
    }
}

function patchPulvisChannelRestore(api, system) {
    const engine = system.csoundEngine;
    if (!engine || engine.__pulvisChannelRestore) return;
    engine.__pulvisChannelRestore = true;

    const restore = async () => {
        if (engine.state !== 'running' || typeof engine.setChannel !== 'function') return;
        const tasks = [engine.setChannel('pulvis_quality', api.getPulvisQuality?.() ?? 0)];
        for (const panel of system.components || []) {
            if (panel?.pulvisControls && panel.syncPulvisChannels) tasks.push(panel.syncPulvisChannels());
        }
        const results = await Promise.allSettled(tasks);
        for (const result of results) {
            if (result.status === 'rejected') console.warn('[Pulvis] Could not restore an engine option:', result.reason);
        }
    };

    // A reset/recompile can keep the engine in 'running' throughout.
    const observesState = typeof engine.onStateChange === 'function';
    if (observesState) engine.onStateChange(state => {
        if (state === 'running') void restore();
    });
    for (const name of observesState ? ['recompile'] : ['init', 'recompile']) {
        if (typeof engine[name] !== 'function') continue;
        const original = engine[name];
        engine[name] = async function(...args) {
            const result = await original.apply(this, args);
            if (result !== false && this.state === 'running') await restore();
            return result;
        };
    }
}

function copyUndoHistory(manager) {
    if (!manager || !Array.isArray(manager._undo) || !Array.isArray(manager._redo)) return null;
    return { undo: manager._undo.slice(), redo: manager._redo.slice(), applying: manager._isApplying };
}

function restoreUndoHistory(manager, history) {
    if (!manager || !history) return;
    manager._undo.splice(0, manager._undo.length, ...history.undo);
    manager._redo.splice(0, manager._redo.length, ...history.redo);
    manager._isApplying = history.applying;
    manager.system?.lowerBar?.refreshState?.();
}

function patchLoadIssue(data, system) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Patch data must be an object.';
    if (!Array.isArray(data.modules)) return 'Patch data must contain a modules array.';
    const ids = new Set();
    const modulesById = new Map();
    const definitionsById = new Map();
    const registry = system?.moduleFactory?.moduleRegistry;
    for (let index = 0; index < data.modules.length; index++) {
        const module = data.modules[index];
        if (!module || typeof module !== 'object' || Array.isArray(module)
            || typeof module.name !== 'string' || !module.name.trim()) {
            return `Module ${index + 1} is missing a valid name.`;
        }
        if (module.id === undefined || module.id === null || !Number.isFinite(Number(module.id))) {
            return `Module ${module.name} is missing a valid ID.`;
        }
        const moduleId = String(module.id);
        if (ids.has(moduleId)) return `Module ID ${moduleId} is duplicated.`;
        const definition = registry?.[module.name];
        if (module.area !== undefined && typeof module.area !== 'string') {
            return `Module ${module.name} has an invalid layer.`;
        }
        ids.add(moduleId);
        modulesById.set(moduleId, module);
        definitionsById.set(moduleId, definition);
        if (module.midiMappings !== undefined) {
            if (!Array.isArray(module.midiMappings)) return `Module ${module.name} has invalid MIDI mappings.`;
            for (const mapping of module.midiMappings) {
                if (!mapping || typeof mapping !== 'object'
                    || !Number.isInteger(Number(mapping.cc)) || Number(mapping.cc) < 0 || Number(mapping.cc) > 127
                    || !Number.isInteger(Number(mapping.channel)) || Number(mapping.channel) < 1 || Number(mapping.channel) > 16) {
                    return `Module ${module.name} has an out-of-range MIDI mapping.`;
                }
            }
        }
    }
    if (data.cables !== undefined) {
        if (!Array.isArray(data.cables)) return 'Patch cables must be an array.';
        for (let index = 0; index < data.cables.length; index++) {
            const cable = data.cables[index];
            for (const [endpoint, direction, expectedPin] of [
                [cable?.from, 'outputs', 'out'],
                [cable?.to, 'inputs', 'in'],
            ]) {
                if (!endpoint || !ids.has(String(endpoint.id))
                    || !Number.isInteger(Number(endpoint.jack)) || Number(endpoint.jack) < 0) {
                    return `Cable ${index + 1} has an invalid endpoint.`;
                }
                if (endpoint.pin !== undefined && endpoint.pin !== expectedPin) {
                    return `Cable ${index + 1} has an invalid ${expectedPin === 'out' ? 'output' : 'input'} endpoint.`;
                }
                const moduleId = String(endpoint.id);
                const definition = definitionsById.get(moduleId);
                const ports = definition?.[direction];
                if (Array.isArray(ports) && Number(endpoint.jack) >= ports.length) {
                    return localizePulvis({
                        en: `Cable ${index + 1} refers to a missing ${expectedPin === 'out' ? 'output' : 'input'} jack on ${modulesById.get(moduleId)?.name}.`,
                        zh: `连线 ${index + 1} 指向模块 ${modulesById.get(moduleId)?.name} 不存在的${expectedPin === 'out' ? '输出' : '输入'}插孔。`,
                        ru: `Кабель ${index + 1} подключён к отсутствующему ${expectedPin === 'out' ? 'выходному' : 'входному'} разъёму модуля ${modulesById.get(moduleId)?.name}.`,
                    });
                }
            }
        }
    }
    const image = data.design?.background?.image;
    if (image !== undefined && image !== null && typeof image !== 'string') {
        return 'Patch background image must be a string or null.';
    }
    return null;
}

async function restoreProjectSamples(system, data) {
    const sampleModules = (data.modules || []).filter(module => module?.name === 'GrainSample'
        && ['pulvis', 'granular'].includes(module.library));
    if (!sampleModules.length) return;
    const manifests = sampleModules
        .filter(module => module.pulvisSettings?.sampleManifest)
        .map(module => module.pulvisSettings.sampleManifest);
    const bank = system.csoundEngine?.grainSamples;
    if (bank?.pulvisRuntime !== true || typeof bank.restoreManifest !== 'function') return;
    if (!manifests.length) {
        bank.clear?.();
        system.csoundEngine._pulvisPendingSamples?.clear();
        system.showNotification?.(localizePulvis({
            en: 'This older project has no WAV list. Reload its Grain Sample files, then save the project to record them.',
            zh: '此旧工程没有 WAV 清单。请重新载入 Grain Sample 文件并保存工程，以记录采样信息。',
            ru: 'В старом проекте нет списка WAV. Загрузите файлы Grain Sample и сохраните проект, чтобы записать сведения о них.',
        }));
        return;
    }
    const serialized = new Set(manifests.map(manifest => JSON.stringify(manifest)));
    if (serialized.size !== 1) {
        throw new Error('This project contains conflicting Pulvis sample manifests. The previous project was restored.');
    }
    const missing = await bank.restoreManifest(manifests[0]);
    system.csoundEngine._pulvisPendingSamples?.clear();
    if (missing.length) {
        const slots = missing.map(item => `${item.slot}: ${item.name}`).join(', ');
        system.showNotification?.(localizePulvis({
            en: `Missing Pulvis WAV files. Reload these slots: ${slots}.`,
            zh: `找不到 Pulvis WAV 文件，请重新载入以下采样槽：${slots}。`,
            ru: `Файлы WAV Pulvis не найдены. Загрузите файлы в слоты: ${slots}.`,
        }));
    }
}

function protectFailedProjectLoads(system) {
    const loader = system.patchLoader;
    if (!loader || typeof loader.loadPatch !== 'function' || loader.__pulvisTransactionalLoads) return;
    loader.__pulvisTransactionalLoads = true;
    const originalLoadPatch = loader.loadPatch;

    loader.loadPatch = async function(data, ...args) {
        const issue = patchLoadIssue(data, system);
        if (issue) throw new Error(issue);

        let snapshotText = null;
        try { snapshotText = JSON.stringify(system.exportPatchToJson?.()); } catch {}
        const filename = system.currentPatchFilename;
        const history = copyUndoHistory(system.undoManager);

        const restore = async () => {
            try {
                if (snapshotText) {
                    const currentText = JSON.stringify(system.exportPatchToJson?.());
                    if (currentText !== snapshotText) {
                        await originalLoadPatch.call(this, JSON.parse(snapshotText));
                    }
                    system.currentPatchFilename = filename;
                    system.forceRedraw?.();
                }
            } finally {
                restoreUndoHistory(system.undoManager, history);
            }
        };

        try {
            const result = await originalLoadPatch.call(this, data, ...args);
            const loadedModules = result?.byLayer
                ? (result.byLayer.voice?.length || 0) + (result.byLayer.fx?.length || 0)
                : null;
            const expectedCables = Array.isArray(data.cables) ? data.cables.length : 0;
            const loadedCables = Array.isArray(system.patchManager?.cables)
                ? system.patchManager.cables.length
                : null;
            if ((loadedModules !== null && loadedModules !== data.modules.length)
                || (loadedCables !== null && loadedCables !== expectedCables)) {
                throw new Error('The patch could not be fully loaded. The previous project was restored.');
            }
            await restoreProjectSamples(system, data);
            return result;
        } catch (error) {
            try { await restore(); }
            catch (restoreError) {
                console.error('[Pulvis] Could not restore the previous project after a failed load:', restoreError);
            }
            throw error;
        }
    };

    const loadJsonPatch = system.loadJsonPatch;
    if (typeof loadJsonPatch === 'function' && !system.__pulvisLoadJsonPatchProtected) {
        system.__pulvisLoadJsonPatchProtected = true;
        system.loadJsonPatch = async function(...args) {
            const history = copyUndoHistory(this.undoManager);
            try {
                const result = await loadJsonPatch.apply(this, args);
                if (result === false) restoreUndoHistory(this.undoManager, history);
                else if (result === true) this.undoManager?.clear();
                return result;
            } catch (error) {
                restoreUndoHistory(this.undoManager, history);
                throw error;
            }
        };
    }
}

function installPulvisRuntime(api, system) {
    if (!system) return false;
    if (system.__pulvisRuntimeInstalled) return true;
    system.__pulvisRuntimeInstalled = true;

    protectFailedProjectLoads(system);
    patchFactory(api, system);
    applyExistingPanels(api, system);
    installPulvisMenu(api, system);
    installSampleRuntime(system);
    patchPulvisPersistence(system);
    patchPulvisChannelRestore(api, system);
    // CsModular 0.2.2 imports the same pinned Csound module on first Play.
    // Load it while the user is editing so a cold CDN fetch does not block playback.
    preloadHostCsound(system);
    patchGenerator(system);
    useHostScopePolling(system);
    console.info('[Pulvis] Installed user-library OLED and module menu runtime.');
    return true;
}

export { installPulvisRuntime, retryPulvisCsoundPreload };
