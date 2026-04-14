// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/bridge/protocol.ts
// Bridge protocol message definitions and serialisation.
//
// Messages are encoded as newline-delimited JSON (NDJSON).
// Each message is a single JSON object followed by '\n'.
// ─────────────────────────────────────────────────────────────────────────────

import type { IRNode, RenderMessage, EventMessage, BridgeMessage } from '../ir/types';

/**
 * Encode a render message for transmission to the Rust runtime.
 */
export function encodeRenderMessage(root: IRNode): string {
  const msg: RenderMessage = {
    type: 'render',
    payload: { root },
  };
  return JSON.stringify(msg) + '\n';
}

/**
 * Decode an incoming message from the Rust runtime.
 * Returns null if the message is malformed.
 */
export function decodeMessage(line: string): BridgeMessage | null {
  try {
    const trimmed = line.trim();
    if (trimmed.length === 0) return null;

    const parsed = JSON.parse(trimmed);

    if (parsed.type === 'render' || parsed.type === 'event') {
      return parsed as BridgeMessage;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Type guard for EventMessage.
 */
export function isEventMessage(msg: BridgeMessage): msg is EventMessage {
  return msg.type === 'event';
}

/**
 * Type guard for RenderMessage.
 */
export function isRenderMessage(msg: BridgeMessage): msg is RenderMessage {
  return msg.type === 'render';
}
