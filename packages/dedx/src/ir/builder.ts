// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/ir/builder.ts
// Utilities for constructing IR nodes programmatically.
// ─────────────────────────────────────────────────────────────────────────────

import { v4 as uuidv4 } from 'uuid';
import type { IRNode, IRNodeType, IRNodeProps } from './types';

/**
 * Create a new IR node with a unique auto-generated ID.
 */
export function createIRNode(
  type: IRNodeType,
  props: IRNodeProps = {},
  children: IRNode[] = [],
): IRNode {
  return {
    id: uuidv4(),
    type,
    props,
    children,
  };
}

/**
 * Deep-clone an IR node, assigning fresh IDs to every node in the subtree.
 * Useful for diffing / snapshotting.
 */
export function cloneIRNode(node: IRNode): IRNode {
  return {
    id: uuidv4(),
    type: node.type,
    props: { ...node.props, style: node.props.style ? { ...node.props.style } : undefined },
    children: node.children.map(cloneIRNode),
  };
}

/**
 * Serialise an IR tree to a JSON string.
 * This is the format sent over the bridge.
 */
export function serialiseIRTree(root: IRNode): string {
  return JSON.stringify(root);
}

/**
 * Deserialise a JSON string back into an IR tree.
 */
export function deserialiseIRTree(json: string): IRNode {
  return JSON.parse(json) as IRNode;
}
