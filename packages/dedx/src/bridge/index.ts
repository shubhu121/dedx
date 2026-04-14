// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/bridge/index.ts
// Barrel export for the bridge module
// ─────────────────────────────────────────────────────────────────────────────

export { BridgeManager } from './manager';
export { encodeRenderMessage, decodeMessage, isEventMessage, isRenderMessage } from './protocol';
export { sendRenderToProcess } from './sender';
export { attachEventReceiver } from './receiver';
