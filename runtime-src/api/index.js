// The production Pulvis context menu hides the development-only module editor.
// Keep the imported API inert so the bundled menu does not reach into host internals.
export const libraryStore = Object.freeze({
    async loadModule() { return null; },
});
