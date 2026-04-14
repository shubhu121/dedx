// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/renderer/render.ts
// The top-level render() function — the public entry point for dedx apps.
//
// Usage:
//   import { render } from 'dedx';
//   render(<App />);
// ─────────────────────────────────────────────────────────────────────────────

import type { ReactElement } from 'react';
import { DedxReconciler } from './reconciler';
import type { DedxContainer } from './hostConfig';
import type { IRNode } from '../ir/types';
import { BridgeManager } from '../bridge/manager';

let container: any = null;
let bridgeManager: BridgeManager | null = null;

/**
 * Callback invoked after every React commit. Sends the committed IR tree
 * to the Rust runtime via the bridge.
 */
function onCommit(root: IRNode): void {
  if (bridgeManager) {
    bridgeManager.sendRender(root);
  }
}

/**
 * Renders a React element tree into a native dedx window.
 *
 * This function:
 * 1. Creates a dedx container (if first call)
 * 2. Initialises the bridge to the Rust runtime
 * 3. Renders the React tree through the custom reconciler
 * 4. Sends the resulting IR to Rust for GPU rendering
 */
export function render(element: ReactElement): void {
  // Initialise bridge manager (spawns Rust runtime process)
  if (!bridgeManager) {
    bridgeManager = new BridgeManager();
    bridgeManager.start();
  }

  // Create the container on first render
  if (!container) {
    const dedxContainer: DedxContainer = {
      children: [],
      onCommit,
    };

    container = DedxReconciler.createContainer(
      dedxContainer,
      0,     // ConcurrentRoot tag (LegacyRoot = 0)
      null,  // hydrationCallbacks
      false, // isStrictMode
      null,  // concurrentUpdatesByDefaultOverride
      '',    // identifierPrefix
      (error: Error) => { console.error('dedx: Recoverable error:', error); },
      null,  // transitionCallbacks
    );
  }

  // Perform the render
  DedxReconciler.updateContainer(element, container, null, () => {
    // Render complete callback
  });
}

/**
 * Unmount the current dedx application and clean up resources.
 */
export function unmount(): void {
  if (container) {
    DedxReconciler.updateContainer(null, container, null, () => {});
    container = null;
  }
  if (bridgeManager) {
    bridgeManager.stop();
    bridgeManager = null;
  }
}
