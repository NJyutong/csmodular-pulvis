// Also embedded in the module definition. CsModular may configure the
// first panel before the asynchronous runtime import finishes.
export function attachSettingsRestore(loader) {
    if (!loader || typeof loader.configureModule !== 'function' || loader.__pulvisSettingsRestore) return;
    const configure = loader.configureModule;
    function configureWithSettings(panel, definition, ...rest) {
        const result = configure.call(this, panel, definition, ...rest);
        if (typeof panel?.restorePulvisSettings === 'function') {
            panel.restorePulvisSettings(definition?.pulvisSettings);
        } else if (panel?.library === 'pulvis' && definition?.pulvisSettings) {
            panel.__pulvisPendingSettings = definition.pulvisSettings;
        }
        return result;
    }
    loader.configureModule = configureWithSettings;
    loader.__pulvisSettingsRestore = true;
}
