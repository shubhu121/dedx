// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/ir/index.ts
// Barrel export for the IR module
// ─────────────────────────────────────────────────────────────────────────────

export type {
  IRNode,
  IRNodeType,
  IRNodeProps,
  IRStyle,
  RenderMessage,
  EventMessage,
  BridgeMessage,
} from './types';

export {
  createIRNode,
  cloneIRNode,
  serialiseIRTree,
  deserialiseIRTree,
} from './builder';

export { validateIRTree, type ValidationError } from './validator';
