// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/bridge/manager.ts
// Bridge Manager — orchestrates the lifecycle of the Rust runtime process.
//
// Responsibilities:
//   1. Spawn the Rust runtime binary as a child process
//   2. Set up stdin/stdout IPC channels
//   3. Forward IR render trees to Rust
//   4. Route events from Rust back to React handlers
//   5. Handle process exit and error conditions
// ─────────────────────────────────────────────────────────────────────────────

import { spawn, type ChildProcess } from 'child_process';
import * as path from 'path';
import type { IRNode } from '../ir/types';
import { sendRenderToProcess } from './sender';
import { attachEventReceiver } from './receiver';

/**
 * Resolves the path to the Rust runtime binary.
 *
 * Search order:
 * 1. DEDX_RUNTIME_PATH environment variable (development override)
 * 2. Relative to the dedx package: ../../runtime/target/release/dedx-runtime
 * 3. Relative to the dedx package: ../../runtime/target/debug/dedx-runtime
 */
function resolveRuntimePath(): string {
  if (process.env.DEDX_RUNTIME_PATH) {
    return process.env.DEDX_RUNTIME_PATH;
  }

  const ext = process.platform === 'win32' ? '.exe' : '';

  // In production, the runtime binary is alongside the JS bundle
  const releasePath = path.resolve(__dirname, '..', '..', '..', '..', 'runtime', 'target', 'release', `dedx-runtime${ext}`);
  const debugPath = path.resolve(__dirname, '..', '..', '..', '..', 'runtime', 'target', 'debug', `dedx-runtime${ext}`);

  // Try release first, fall back to debug
  try {
    require('fs').accessSync(releasePath);
    return releasePath;
  } catch {
    return debugPath;
  }
}

export class BridgeManager {
  private process: ChildProcess | null = null;
  private runtimePath: string;

  constructor(runtimePath?: string) {
    this.runtimePath = runtimePath ?? resolveRuntimePath();
  }

  /**
   * Spawn the Rust runtime process and set up IPC channels.
   */
  start(): void {
    if (this.process) {
      console.warn('dedx bridge: Runtime already started');
      return;
    }

    this.process = spawn(this.runtimePath, [], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    // Forward runtime stderr to console for debugging
    if (this.process.stderr) {
      this.process.stderr.on('data', (data: Buffer) => {
        process.stderr.write(`[dedx-runtime] ${data.toString()}`);
      });
    }

    // Set up event receiver (reads stdout)
    attachEventReceiver(this.process);

    // Handle process exit
    this.process.on('exit', (code: number | null, signal: string | null) => {
      if (code !== 0 && code !== null) {
        console.error(`dedx bridge: Runtime exited with code ${code}`);
      }
      this.process = null;
    });

    this.process.on('error', (err: Error) => {
      console.error('dedx bridge: Failed to start runtime:', err.message);
      this.process = null;
    });
  }

  /**
   * Send an IR tree to the Rust runtime for rendering.
   */
  sendRender(root: IRNode): void {
    if (!this.process) {
      console.error('dedx bridge: Cannot send render — runtime not started');
      return;
    }

    sendRenderToProcess(this.process, root);
  }

  /**
   * Gracefully stop the Rust runtime process.
   */
  stop(): void {
    if (this.process) {
      this.process.kill('SIGTERM');
      this.process = null;
    }
  }

  /**
   * Check if the runtime process is running.
   */
  isRunning(): boolean {
    return this.process !== null && !this.process.killed;
  }
}
