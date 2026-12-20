// CsModular's host interface is English-only, so Pulvis's default follows the host.
const supported = new Set(['zh', 'ru', 'en']);

export function getUiLanguage(languages = undefined) {
    const preferences = languages ?? (typeof navigator !== 'undefined'
        ? [...(navigator.languages || []), navigator.language]
        : []);
    for (const preference of Array.isArray(preferences) ? preferences : [preferences]) {
        const code = String(preference || '').toLowerCase().split(/[-_]/, 1)[0];
        if (supported.has(code)) return code;
    }
    return 'en';
}

export function localize(text, language = getUiLanguage()) {
    if (!text || typeof text !== 'object' || Array.isArray(text)) return text ?? '';
    return text[language] ?? text.en ?? text.zh ?? text.ru ?? '';
}

const preferenceKey = 'pulvis-ui-language';
let pulvisPreference = 'auto';
try {
    const saved = globalThis.window?.localStorage?.getItem(preferenceKey);
    if (supported.has(saved)) pulvisPreference = saved;
} catch {}

export const getPulvisPreference = () => pulvisPreference;
export const getPulvisLanguage = () => pulvisPreference === 'auto' ? 'en' : pulvisPreference;
export const localizePulvis = text => localize(text, getPulvisLanguage());

export function setPulvisPreference(value) {
    if (value !== 'auto' && !supported.has(value)) return;
    pulvisPreference = value;
    try {
        if (value === 'auto') globalThis.window?.localStorage?.removeItem(preferenceKey);
        else globalThis.window?.localStorage?.setItem(preferenceKey, value);
    } catch {}
}

export function localizeDefinition(definition, language) {
    definition.uiLanguage = language;
    if (definition.displayNameI18n) definition.displayName = localize(definition.displayNameI18n, language);
    if (definition.tooltipI18n) definition.tooltip = localize(definition.tooltipI18n, language);
    for (const item of definition.components || []) {
        if (item.itemsI18n) item.items = localize(item.itemsI18n, language);
        if (item.textI18n) item.text = localize(item.textI18n, language);
        if (item.connectorNameI18n) item.ConnectorName = localize(item.connectorNameI18n, language);
    }
}
