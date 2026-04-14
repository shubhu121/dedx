// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/ir/types.ts
// Intermediate Representation type definitions
//
// This is the canonical IR schema shared between the JS layer and the Rust
// runtime. Every field here must remain JSON-serializable. Functions, class
// instances, and circular references are forbidden.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The set of host element types recognised by the dedx renderer.
 * Rust mirrors this as an enum with serde rename.
 */
export type IRNodeType = 'view' | 'text' | 'button';

/**
 * Style properties that can be applied to any IR node.
 * All numeric values are in logical pixels.
 */
export interface IRStyle {
  width?: number;
  height?: number;
  background?: string;   // CSS-style hex colour, e.g. "#1a1a2e"
  color?: string;         // Text colour
  padding?: number;
  gap?: number;
  fontSize?: number;
  borderRadius?: number;
}

/**
 * Props attached to an IR node. Event handlers are represented as string IDs
 * that reference functions stored in the JS-side handler registry.
 */
export interface IRNodeProps {
  text?: string;
  onClick?: string;       // Handler ID (not a function)
  style?: IRStyle;
}

/**
 * A single node in the IR tree. This is the fundamental unit of the dedx
 * rendering pipeline — every React host element is converted into one of
 * these before crossing the bridge to Rust.
 */
export interface IRNode {
  id: string;
  type: IRNodeType;
  props: IRNodeProps;
  children: IRNode[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Bridge protocol message types
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sent from JS → Rust whenever the React tree commits.
 */
export interface RenderMessage {
  type: 'render';
  payload: {
    root: IRNode;
  };
}

/**
 * Sent from Rust → JS when a user interaction is detected on a node.
 */
export interface EventMessage {
  type: 'event';
  payload: {
    nodeId: string;
    event: 'click';       // v0.1: click only
  };
}

/**
 * Union of all messages that can cross the bridge in either direction.
 */
export type BridgeMessage = RenderMessage | EventMessage;
