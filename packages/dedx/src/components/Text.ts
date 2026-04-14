// ─────────────────────────────────────────────────────────────────────────────
// dedx/packages/dedx/src/components/Text.ts
// Text component — renders a string of text.
// ─────────────────────────────────────────────────────────────────────────────

import type { IRStyle } from '../ir/types';

/**
 * Props for the <Text> host element.
 * Text is a leaf node — it must not have children.
 * Content is provided via the `children` prop (a plain string).
 */
export interface TextProps {
  style?: IRStyle;
  children?: string;
}

/**
 * Host element type string used by the reconciler to identify Text nodes.
 */
export const TEXT_TYPE = 'text' as const;
