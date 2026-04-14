// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/components/View.ts
// View component — a generic container element.
// ─────────────────────────────────────────────────────────────────────────────

import type { IRStyle } from '../ir/types';

/**
 * Props for the <View> host element.
 * View is the primary layout container in dedx, analogous to <div>.
 */
export interface ViewProps {
  style?: IRStyle;
  children?: any;
}

/**
 * Host element type string used by the reconciler to identify View nodes.
 */
export const VIEW_TYPE = 'view' as const;
