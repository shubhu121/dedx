// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/ir/validator.ts
// Runtime validation for IR trees before they cross the bridge.
// ─────────────────────────────────────────────────────────────────────────────

import type { IRNode, IRNodeType } from './types';

const VALID_TYPES: Set<IRNodeType> = new Set(['view', 'text', 'button']);

export interface ValidationError {
  path: string;
  message: string;
}

/**
 * Validate an entire IR tree. Returns an array of validation errors
 * (empty array = valid).
 */
export function validateIRTree(root: IRNode): ValidationError[] {
  const errors: ValidationError[] = [];
  validateNode(root, 'root', errors);
  return errors;
}

function validateNode(node: IRNode, path: string, errors: ValidationError[]): void {
  // id
  if (typeof node.id !== 'string' || node.id.length === 0) {
    errors.push({ path, message: 'Node must have a non-empty string id' });
  }

  // type
  if (!VALID_TYPES.has(node.type)) {
    errors.push({ path, message: `Invalid node type: "${node.type}"` });
  }

  // props
  if (node.props === null || typeof node.props !== 'object') {
    errors.push({ path, message: 'Node props must be an object' });
  } else {
    validateProps(node, path, errors);
  }

  // children
  if (!Array.isArray(node.children)) {
    errors.push({ path, message: 'Node children must be an array' });
  } else {
    for (let i = 0; i < node.children.length; i++) {
      validateNode(node.children[i], `${path}.children[${i}]`, errors);
    }
  }
}

function validateProps(node: IRNode, path: string, errors: ValidationError[]): void {
  const { props } = node;

  // text must be a string if present
  if (props.text !== undefined && typeof props.text !== 'string') {
    errors.push({ path: `${path}.props.text`, message: 'text must be a string' });
  }

  // onClick must be a string ID if present
  if (props.onClick !== undefined && typeof props.onClick !== 'string') {
    errors.push({ path: `${path}.props.onClick`, message: 'onClick must be a handler ID string' });
  }

  // style validation
  if (props.style !== undefined) {
    const style = props.style;
    if (typeof style !== 'object' || style === null) {
      errors.push({ path: `${path}.props.style`, message: 'style must be an object' });
    } else {
      const numericFields = ['width', 'height', 'padding', 'gap', 'fontSize', 'borderRadius'] as const;
      for (const field of numericFields) {
        if (style[field] !== undefined && typeof style[field] !== 'number') {
          errors.push({ path: `${path}.props.style.${field}`, message: `${field} must be a number` });
        }
      }
      const stringFields = ['background', 'color'] as const;
      for (const field of stringFields) {
        if (style[field] !== undefined && typeof style[field] !== 'string') {
          errors.push({ path: `${path}.props.style.${field}`, message: `${field} must be a string` });
        }
      }
    }
  }

  // text nodes should have text content
  if (node.type === 'text' && (props.text === undefined || props.text === '')) {
    errors.push({ path: `${path}.props.text`, message: 'Text node should have text content' });
  }

  // text nodes should not have children
  if (node.type === 'text' && node.children && node.children.length > 0) {
    errors.push({ path, message: 'Text nodes must not have children' });
  }
}
