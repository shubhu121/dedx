// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/bridge/sender.ts
// Sends IR render messages to the Rust runtime via stdin.
// ─────────────────────────────────────────────────────────────────────────────

import type { ChildProcess } from 'child_process';
import type { IRNode } from '../ir/types';
import { encodeRenderMessage } from './protocol';

/**
 * Writes a render message to the Rust runtime's stdin.
 * The message is encoded as a single-line JSON terminated by '\n'.
 */
export function sendRenderToProcess(process: ChildProcess, root: IRNode): boolean {
  if (!process.stdin || process.stdin.destroyed) {
    console.error('dedx bridge: Cannot write to runtime stdin — stream unavailable');
    return false;
  }

  const encoded = encodeRenderMessage(root);
  return process.stdin.write(encoded);
}
