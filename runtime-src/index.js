import {
    applyPulvisDefinitionLanguage,
    applyPulvisEngineOption,
    attachPulvisPanelDrag,
    attachPulvisPanelRenderer,
    buildPulvisEngineMenu,
    configurePulvisPanel,
    configurePulvisPanelSettings,
    detectHardwareQuality,
    getPulvisQuality,
    selectPulvisWav,
    switchPulvisLanguage,
} from './ui/PulvisPanel.js';
import { ModuleContextMenu } from './ui/ModuleContextMenu.js';
import { installPulvisRuntime, retryPulvisCsoundPreload } from './integrate.js';
import { getPulvisLanguage, localizeDefinition } from './utils/locale.js';
import pulvisIcon from '../assets/pulvis-icon.png';

globalThis.window.__PULVIS_ICON_DATA_URL__ = pulvisIcon;
globalThis.window.__PULVIS_RUNTIME__ = Object.freeze({
    applyPulvisDefinitionLanguage,
    configurePulvisPanel,
    configurePulvisPanelSettings,
    attachPulvisPanelRenderer,
    selectPulvisWav,
    switchPulvisLanguage,
    applyPulvisEngineOption,
    attachPulvisPanelDrag,
    buildPulvisEngineMenu,
    detectHardwareQuality,
    getPulvisQuality,
    ModuleContextMenu,
    installPulvisRuntime,
    retryCsoundPreload: retryPulvisCsoundPreload,
    getPulvisLanguage,
    localizeDefinition,
});

const api = globalThis.window.__PULVIS_RUNTIME__;
const attach = () => {
    const system = globalThis.window.modularSystem
        || globalThis.window.system
        || globalThis.window.modularSystemInstance;
    if (!system) return false;
    const installed = installPulvisRuntime(api, system);
    if (installed || system.__pulvisRuntimeInstalled) {
        globalThis.window.__PULVIS_RUNTIME_STATUS__ = 'installed';
        return true;
    }
    return false;
};

if (!attach()) {
    globalThis.window.__PULVIS_RUNTIME_STATUS__ = 'waiting-for-host';
    let attempts = 0;
    const timer = setInterval(() => {
        attempts++;
        if (attach() || attempts >= 240) {
            clearInterval(timer);
            if (attempts >= 240 && globalThis.window.__PULVIS_RUNTIME_STATUS__ !== 'installed') {
                globalThis.window.__PULVIS_RUNTIME_STATUS__ = 'host-not-ready';
                console.warn('[Pulvis] CsModular runtime was not ready; restart the host after installing Pulvis.');
            }
        }
    }, 50);
}
