// Minimal preload — the app is fully self-contained (no Node APIs needed).
// Kept for future IPC (e.g. native save dialogs) without relaxing sandboxing.
// No ESM syntax on purpose: sandboxed preloads are loaded as CommonJS.
