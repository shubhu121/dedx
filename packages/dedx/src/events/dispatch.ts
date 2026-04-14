// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/events/dispatch.ts
// Event dispatch — routes incoming events from Rust to registered handlers.
// ─────────────────────────────────────────────────────────────────────────────

import type { EventMessage } from '../ir/types';
import { handlerRegistry } from './registry';

/**
 * Process an incoming event message from the Rust runtime.
 * Looks up the handler for the given node + event, and invokes it.
 */
export function dispatchEvent(message: EventMessage): void {
  const { nodeId, event } = message.payload;

  // Build the handler ID. Convention: "{nodeId}:{event}"
  // This matches the ID format used by the reconciler when registering handlers.
  const handlerId = `${nodeId}:${event}`;

  handlerRegistry.invoke(handlerId);
}
