// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/renderer/index.ts
// Barrel export for the renderer module
// ─────────────────────────────────────────────────────────────────────────────

export { render, unmount } from './render';
export { DedxReconciler } from './reconciler';
export { hostConfig } from './hostConfig';
export type { DedxInstance, DedxTextInstance, DedxContainer } from './hostConfig';
