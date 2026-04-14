// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/renderer/hostConfig.ts
// react-reconciler host configuration for dedx.
//
// This is the heart of the framework. It teaches React how to create, update,
// and destroy dedx host elements (View, Text, Button) and assemble them into
// an IR tree that can be serialised and sent to the Rust runtime.
//
// Key design decisions:
//   - Each host instance is a mutable IRNode
//   - The container holds a single root node and a commit callback
//   - On every commit, the full IR tree is serialised and sent to the bridge
//   - Event handlers (functions) are extracted from props, stored in the
//     handler registry, and replaced with string IDs in the IR
// ─────────────────────────────────────────────────────────────────────────────

import type { HostConfig } from 'react-reconciler';
import { v4 as uuidv4 } from 'uuid';
import type { IRNode, IRNodeType, IRNodeProps, IRStyle } from '../ir/types';
import { handlerRegistry } from '../events/registry';

// ─── Internal types ──────────────────────────────────────────────────────────

/**
 * A host instance is a mutable IR node. The reconciler mutates this in place
 * during the "mutation" commit phase.
 */
export interface DedxInstance {
  id: string;
  type: IRNodeType;
  props: IRNodeProps;
  children: DedxInstance[];
}

/**
 * Text instances are used for raw string children. In dedx we wrap them
 * in a synthetic "text" node automatically.
 */
export interface DedxTextInstance {
  id: string;
  type: 'text';
  props: IRNodeProps;
  children: [];
}

/**
 * The container is the root of the dedx tree. It holds a single root child
 * and a callback that is invoked whenever the tree is committed.
 */
export interface DedxContainer {
  children: DedxInstance[];
  onCommit: (root: IRNode) => void;
}

// ─── Prop processing ─────────────────────────────────────────────────────────

/**
 * Convert React props to IR props. Extracts functions into the handler
 * registry and replaces them with string IDs.
 */
function processProps(id: string, rawProps: Record<string, any>): IRNodeProps {
  const irProps: IRNodeProps = {};

  // Style
  if (rawProps.style && typeof rawProps.style === 'object') {
    const s = rawProps.style;
    const style: IRStyle = {};
    if (s.width !== undefined) style.width = s.width;
    if (s.height !== undefined) style.height = s.height;
    if (s.background !== undefined) style.background = s.background;
    if (s.color !== undefined) style.color = s.color;
    if (s.padding !== undefined) style.padding = s.padding;
    if (s.gap !== undefined) style.gap = s.gap;
    if (s.fontSize !== undefined) style.fontSize = s.fontSize;
    if (s.borderRadius !== undefined) style.borderRadius = s.borderRadius;
    irProps.style = style;
  }

  // onClick handler
  if (typeof rawProps.onClick === 'function') {
    const handlerId = `${id}:click`;
    handlerRegistry.register(handlerId, rawProps.onClick);
    irProps.onClick = handlerId;
  }

  // Text content (for text/button nodes). React passes children as a prop.
  if (typeof rawProps.children === 'string') {
    irProps.text = rawProps.children;
  }

  return irProps;
}

/**
 * Convert a DedxInstance tree into a pure IRNode tree (no mutation references).
 */
function toIRNode(instance: DedxInstance | DedxTextInstance): IRNode {
  return {
    id: instance.id,
    type: instance.type,
    props: { ...instance.props },
    children: instance.children.map(toIRNode),
  };
}

// ─── Host Config ─────────────────────────────────────────────────────────────

type Type = string;
type Props = Record<string, any>;
type Container = DedxContainer;
type Instance = DedxInstance;
type TextInstance = DedxTextInstance;
type SuspenseInstance = never;
type HydratableInstance = never;
type PublicInstance = DedxInstance;
type HostContext = Record<string, never>;
type UpdatePayload = Props;
type ChildSet = never;
type TimeoutHandle = ReturnType<typeof setTimeout>;
type NoTimeout = -1;

export const hostConfig: HostConfig<
  Type,
  Props,
  Container,
  Instance,
  TextInstance,
  SuspenseInstance,
  HydratableInstance,
  PublicInstance,
  HostContext,
  UpdatePayload,
  ChildSet,
  TimeoutHandle,
  NoTimeout
> = {
  // ─── Configuration ─────────────────────────────────────────────────────
  supportsMutation: true,
  supportsPersistence: false,
  supportsHydration: false,
  isPrimaryRenderer: true,

  // ─── Context ───────────────────────────────────────────────────────────
  getRootHostContext(): HostContext {
    return {};
  },

  getChildHostContext(_parentContext: HostContext): HostContext {
    return {};
  },

  // ─── Instance creation ─────────────────────────────────────────────────
  createInstance(
    type: Type,
    props: Props,
    _rootContainer: Container,
    _hostContext: HostContext,
  ): Instance {
    const validTypes: Set<string> = new Set(['view', 'text', 'button']);
    if (!validTypes.has(type)) {
      throw new Error(`dedx: Unknown element type "${type}". Valid types: view, text, button`);
    }

    const id = uuidv4();
    const irProps = processProps(id, props);

    return {
      id,
      type: type as IRNodeType,
      props: irProps,
      children: [],
    };
  },

  createTextInstance(
    text: string,
    _rootContainer: Container,
    _hostContext: HostContext,
  ): TextInstance {
    const id = uuidv4();
    return {
      id,
      type: 'text',
      props: { text },
      children: [],
    };
  },

  // ─── Tree assembly (mutation mode) ─────────────────────────────────────
  appendInitialChild(parent: Instance, child: Instance | TextInstance): void {
    parent.children.push(child as DedxInstance);
  },

  appendChild(parent: Instance, child: Instance | TextInstance): void {
    parent.children.push(child as DedxInstance);
  },

  appendChildToContainer(container: Container, child: Instance | TextInstance): void {
    container.children.push(child as DedxInstance);
  },

  removeChild(parent: Instance, child: Instance | TextInstance): void {
    const idx = parent.children.indexOf(child as DedxInstance);
    if (idx !== -1) {
      parent.children.splice(idx, 1);
    }
  },

  removeChildFromContainer(container: Container, child: Instance | TextInstance): void {
    const idx = container.children.indexOf(child as DedxInstance);
    if (idx !== -1) {
      container.children.splice(idx, 1);
    }
  },

  insertBefore(
    parent: Instance,
    child: Instance | TextInstance,
    beforeChild: Instance | TextInstance,
  ): void {
    const idx = parent.children.indexOf(beforeChild as DedxInstance);
    if (idx !== -1) {
      parent.children.splice(idx, 0, child as DedxInstance);
    } else {
      parent.children.push(child as DedxInstance);
    }
  },

  insertInContainerBefore(
    container: Container,
    child: Instance | TextInstance,
    beforeChild: Instance | TextInstance,
  ): void {
    const idx = container.children.indexOf(beforeChild as DedxInstance);
    if (idx !== -1) {
      container.children.splice(idx, 0, child as DedxInstance);
    } else {
      container.children.push(child as DedxInstance);
    }
  },

  // ─── Update detection ──────────────────────────────────────────────────
  prepareUpdate(
    _instance: Instance,
    _type: Type,
    oldProps: Props,
    newProps: Props,
  ): UpdatePayload | null {
    // Simple prop comparison — return newProps if anything differs
    const oldKeys = Object.keys(oldProps).filter(k => k !== 'children');
    const newKeys = Object.keys(newProps).filter(k => k !== 'children');

    if (oldKeys.length !== newKeys.length) return newProps;

    for (const key of newKeys) {
      if (oldProps[key] !== newProps[key]) return newProps;
    }

    return null;
  },

  commitUpdate(
    instance: Instance,
    updatePayload: UpdatePayload,
    _type: Type,
    _oldProps: Props,
    _newProps: Props,
  ): void {
    // Re-process props and update the instance in-place
    const newIRProps = processProps(instance.id, updatePayload);
    instance.props = newIRProps;
  },

  commitTextUpdate(
    textInstance: TextInstance,
    _oldText: string,
    newText: string,
  ): void {
    textInstance.props.text = newText;
  },

  // ─── Finalisation ──────────────────────────────────────────────────────
  finalizeInitialChildren(): boolean {
    return false;
  },

  // ─── Commit ────────────────────────────────────────────────────────────
  prepareForCommit(): Record<string, any> | null {
    return null;
  },

  resetAfterCommit(container: Container): void {
    // After React finishes a commit, serialise the entire tree and push
    // it to the bridge via the container's onCommit callback.
    if (container.children.length > 0) {
      // Wrap all root children in a synthetic root view if there are multiple
      const root: IRNode =
        container.children.length === 1
          ? toIRNode(container.children[0])
          : {
              id: 'root',
              type: 'view',
              props: {},
              children: container.children.map(toIRNode),
            };

      container.onCommit(root);
    }
  },

  // ─── Public instance ───────────────────────────────────────────────────
  getPublicInstance(instance: Instance): PublicInstance {
    return instance;
  },

  // ─── Scheduling ────────────────────────────────────────────────────────
  scheduleTimeout: setTimeout,
  cancelTimeout: clearTimeout,
  noTimeout: -1 as NoTimeout,

  shouldSetTextContent(_type: Type, props: Props): boolean {
    // Let React handle text children for text and button types
    return typeof props.children === 'string';
  },

  // ─── Misc ──────────────────────────────────────────────────────────────
  clearContainer(container: Container): void {
    container.children.length = 0;
  },

  preparePortalMount(): void {
    // No portals in v0.1
  },

  getCurrentEventPriority(): number {
    return 0; // DefaultEventPriority
  },

  getInstanceFromNode(): null {
    return null;
  },

  beforeActiveInstanceBlur(): void {
    // no-op
  },

  afterActiveInstanceBlur(): void {
    // no-op
  },

  prepareScopeUpdate(): void {
    // no-op
  },

  getInstanceFromScope(): null {
    return null;
  },

  detachDeletedInstance(): void {
    // no-op
  },
};
