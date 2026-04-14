// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/index.ts
// Public API for the dedx framework.
//
// This is what developers import:
//   import { render, View, Text, Button } from 'dedx';
// ─────────────────────────────────────────────────────────────────────────────

// ─── Render API ──────────────────────────────────────────────────────────────
export { render, unmount } from './renderer/render';

// ─── Component type strings ─────────────────────────────────────────────────
// These are used as JSX element types in the reconciler.
// Usage: <View style={...}> or React.createElement('view', { style: ... })
export const View = 'view';
export const Text = 'text';
export const Button = 'button';

// ─── Component prop types ───────────────────────────────────────────────────
export type { ViewProps } from './components/View';
export type { TextProps } from './components/Text';
export type { ButtonProps } from './components/Button';

// ─── IR types (for advanced users / tooling) ────────────────────────────────
export type {
  IRNode,
  IRNodeType,
  IRNodeProps,
  IRStyle,
  RenderMessage,
  EventMessage,
  BridgeMessage,
} from './ir/types';

// ─── IR utilities (for advanced users / tooling) ────────────────────────────
export {
  createIRNode,
  validateIRTree,
  serialiseIRTree,
  deserialiseIRTree,
} from './ir';

// ─── Bridge (for advanced users / tooling) ──────────────────────────────────
export { BridgeManager } from './bridge/manager';

// ─── Events (for advanced users / tooling) ───────────────────────────────────
export { handlerRegistry } from './events/registry';

// ─── JSX type augmentation ──────────────────────────────────────────────────
// This allows TypeScript to recognise <view>, <text>, <button> in JSX.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      view: import('./components/View').ViewProps;
      text: import('./components/Text').TextProps;
      button: import('./components/Button').ButtonProps;
    }
  }
}
