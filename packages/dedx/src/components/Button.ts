// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/components/Button.ts
// Button component — a clickable interactive element.
// ─────────────────────────────────────────────────────────────────────────────

import type { IRStyle } from '../ir/types';

/**
 * Props for the <Button> host element.
 * Supports click handling via the onClick callback.
 */
export interface ButtonProps {
  style?: IRStyle;
  onClick?: () => void;
  children?: string;
}

/**
 * Host element type string used by the reconciler to identify Button nodes.
 */
export const BUTTON_TYPE = 'button' as const;
