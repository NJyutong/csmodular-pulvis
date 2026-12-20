const fallbackTheme = {
    isLcd: false,
    getSurfaceColor: () => '#15181e',
};

export function getCurrentTheme() {
    try {
        return globalThis.window?.__theme__?.get?.() || fallbackTheme;
    } catch {
        return fallbackTheme;
    }
}
