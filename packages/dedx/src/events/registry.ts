// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/events/registry.ts
// Handler registry — maps string IDs to callback functions.
//
// When React sets an onClick prop, the reconciler extracts the function,
// stores it here under a unique ID, and puts only the ID into the IR tree.
// When Rust dispatches an event with that ID, we look it up here and invoke.
// ─────────────────────────────────────────────────────────────────────────────

type EventHandler = (...args: any[]) => void;

/**
 * Global handler registry. Singleton — shared across the entire application.
 *
 * Key design decision: functions cannot cross the JSON bridge, so we store
 * them on the JS side and send only their IDs to Rust. This keeps the IR
 * pure JSON while still supporting full JS callback semantics.
 */
class HandlerRegistry {
  private handlers: Map<string, EventHandler> = new Map();

  /**
   * Register a handler and return its ID.
   * If the handler is already registered (same reference), returns existing ID.
   */
  register(id: string, handler: EventHandler): void {
    this.handlers.set(id, handler);
  }

  /**
   * Look up a handler by ID.
   */
  get(id: string): EventHandler | undefined {
    return this.handlers.get(id);
  }

  /**
   * Remove a handler (called during unmount / cleanup).
   */
  unregister(id: string): void {
    this.handlers.delete(id);
  }

  /**
   * Invoke a handler by its ID. No-op if the ID is not found.
   */
  invoke(id: string, ...args: any[]): void {
    const handler = this.handlers.get(id);
    if (handler) {
      handler(...args);
    }
  }

  /**
   * Clear all handlers (used during testing or full reset).
   */
  clear(): void {
    this.handlers.clear();
  }

  /**
   * Returns the number of registered handlers.
   */
  get size(): number {
    return this.handlers.size;
  }
}

/**
 * Singleton instance exported for use by the reconciler and bridge.
 */
export const handlerRegistry = new HandlerRegistry();
