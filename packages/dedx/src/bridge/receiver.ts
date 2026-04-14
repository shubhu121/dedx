// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/bridge/receiver.ts
// Reads event messages from the Rust runtime via stdout.
// ─────────────────────────────────────────────────────────────────────────────

import type { ChildProcess } from 'child_process';
import { createInterface } from 'readline';
import { decodeMessage, isEventMessage } from './protocol';
import { dispatchEvent } from '../events/dispatch';

/**
 * Attaches a line-by-line reader to the Rust runtime's stdout.
 * Each line is expected to be a JSON-encoded BridgeMessage.
 * EventMessages are dispatched to registered handlers.
 */
export function attachEventReceiver(process: ChildProcess): void {
  if (!process.stdout) {
    console.error('dedx bridge: Cannot read from runtime stdout — stream unavailable');
    return;
  }

  const rl = createInterface({
    input: process.stdout,
    crlfDelay: Infinity,
  });

  rl.on('line', (line: string) => {
    const message = decodeMessage(line);
    if (!message) return;

    if (isEventMessage(message)) {
      dispatchEvent(message);
    }
    // Other message types can be handled here in the future
  });

  rl.on('error', (err: Error) => {
    console.error('dedx bridge: Read error:', err.message);
  });

  rl.on('close', () => {
    // Runtime process closed its stdout — likely exiting
  });
}
