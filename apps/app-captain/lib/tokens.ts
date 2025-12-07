/**
 * Design Tokens for React Native Captain App
 * Re-exports from shared design system
 */

export { colors, typography, tokens } from '@bthwani/ui';

// Import spacing from the theme module directly to get the simple spacing object
import { spacing as spacingScale } from '@bthwani/ui';

// Export spacing as a simple object for React Native usage (spacing[6], etc.)
export const spacing = spacingScale.spacing;

